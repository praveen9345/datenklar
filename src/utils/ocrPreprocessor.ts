export interface OcrPreprocessResult {
  canvas: HTMLCanvasElement;
  scaleFactor: number;
  skewAngleDeg: number;
  appliedBinarization: boolean;
  suppressedGridLines: number;
}

/**
 * Pure client-side DSP image preprocessing pipeline for scanned/skewed/noisy PDFs:
 * 1. Rescales low-res canvases to at least 1800px width for crisp OCR glyph separation
 * 2. Extracts BT.601 luminance grayscale matrix
 * 3. Estimates & corrects page tilt (±12° range) via horizontal projection profile variance maximization
 * 4. Applies fast integral-image Bradley adaptive thresholding (handles shadows/uneven lighting)
 * 5. Suppresses long continuous horizontal/vertical table border lines (>= 45% width/height) so Tesseract reads cell text cleanly
 */
export function preprocessCanvasForOcr(sourceCanvas: HTMLCanvasElement): OcrPreprocessResult {
  const srcW = sourceCanvas.width;
  const srcH = sourceCanvas.height;
  if (srcW === 0 || srcH === 0) {
    return {
      canvas: sourceCanvas,
      scaleFactor: 1,
      skewAngleDeg: 0,
      appliedBinarization: false,
      suppressedGridLines: 0,
    };
  }

  // Step 1: Upscale if narrow (minimum ~1800px target width for ~250-300 DPI readability)
  const scaleFactor = srcW < 1600 ? Math.min(2.0, 1800 / srcW) : 1.0;
  const workW = Math.round(srcW * scaleFactor);
  const workH = Math.round(srcH * scaleFactor);

  const workCanvas = document.createElement('canvas');
  workCanvas.width = workW;
  workCanvas.height = workH;
  const workCtx = workCanvas.getContext('2d');
  if (!workCtx) {
    return {
      canvas: sourceCanvas,
      scaleFactor: 1,
      skewAngleDeg: 0,
      appliedBinarization: false,
      suppressedGridLines: 0,
    };
  }
  workCtx.imageSmoothingEnabled = true;
  workCtx.imageSmoothingQuality = 'high';
  workCtx.drawImage(sourceCanvas, 0, 0, workW, workH);

  // Step 2: Grayscale extraction & downsampled projection-profile deskew estimation
  const imgData = workCtx.getImageData(0, 0, workW, workH);
  const data = imgData.data;
  const gray = new Uint8Array(workW * workH);
  for (let i = 0, p = 0; i < gray.length; i += 1, p += 4) {
    gray[i] = Math.round(0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]);
  }

  const skewAngleDeg = estimateSkewAngleDeg(gray, workW, workH);

  let activeCanvas = workCanvas;
  let activeGray = gray;
  let activeW = workW;
  let activeH = workH;

  if (Math.abs(skewAngleDeg) >= 0.4) {
    const rotated = document.createElement('canvas');
    rotated.width = workW;
    rotated.height = workH;
    const rCtx = rotated.getContext('2d');
    if (rCtx) {
      rCtx.fillStyle = '#ffffff';
      rCtx.fillRect(0, 0, workW, workH);
      rCtx.translate(workW / 2, workH / 2);
      rCtx.rotate((-skewAngleDeg * Math.PI) / 180);
      rCtx.translate(-workW / 2, -workH / 2);
      rCtx.drawImage(workCanvas, 0, 0);
      activeCanvas = rotated;
      activeW = rotated.width;
      activeH = rotated.height;
      const rData = rCtx.getImageData(0, 0, activeW, activeH).data;
      activeGray = new Uint8Array(activeW * activeH);
      for (let i = 0, p = 0; i < activeGray.length; i += 1, p += 4) {
        activeGray[i] = Math.round(0.299 * rData[p] + 0.587 * rData[p + 1] + 0.114 * rData[p + 2]);
      }
    }
  }

  // Step 3: Fast Bradley integral-image adaptive thresholding
  const binary = bradleyAdaptiveThreshold(activeGray, activeW, activeH);

  // Step 4: Suppress long horizontal/vertical solid table rules that split characters in OCR
  const suppressedGridLines = suppressLongGridLines(binary, activeW, activeH);

  const outCtx = activeCanvas.getContext('2d');
  if (!outCtx) {
    return {
      canvas: activeCanvas,
      scaleFactor,
      skewAngleDeg,
      appliedBinarization: false,
      suppressedGridLines: 0,
    };
  }
  const outImg = outCtx.createImageData(activeW, activeH);
  const outBuf = outImg.data;
  for (let i = 0, p = 0; i < binary.length; i += 1, p += 4) {
    const v = binary[i] === 1 ? 0 : 255;
    outBuf[p] = v;
    outBuf[p + 1] = v;
    outBuf[p + 2] = v;
    outBuf[p + 3] = 255;
  }
  outCtx.putImageData(outImg, 0, 0);

  return {
    canvas: activeCanvas,
    scaleFactor,
    skewAngleDeg,
    appliedBinarization: true,
    suppressedGridLines,
  };
}

/**
 * Estimates document skew angle in [-10°, +10°] using coarse-to-fine horizontal projection variance.
 * True horizontal text lines produce sharp white-gap valleys and high row-sum variance when aligned to 0°.
 */
export function estimateSkewAngleDeg(gray: Uint8Array, width: number, height: number): number {
  const sampleStep = Math.max(1, Math.floor(Math.max(width, height) / 480));
  const sW = Math.floor(width / sampleStep);
  const sH = Math.floor(height / sampleStep);
  if (sW < 30 || sH < 30) return 0;

  // Extract foreground ink coordinates (dark pixels < 175)
  const inkX: number[] = [];
  const inkY: number[] = [];
  const cx = sW / 2;
  const cy = sH / 2;
  for (let y = 0; y < sH; y += 1) {
    const rowBase = y * sampleStep * width;
    for (let x = 0; x < sW; x += 1) {
      if (gray[rowBase + x * sampleStep] < 175) {
        inkX.push(x - cx);
        inkY.push(y - cy);
      }
    }
  }
  if (inkX.length < 40 || inkX.length > sW * sH * 0.75) return 0;

  const scoreAngle = (deg: number): number => {
    const rad = (deg * Math.PI) / 180;
    const sinA = Math.sin(rad);
    const cosA = Math.cos(rad);
    const hist = new Float64Array(sH + 40);
    const offset = cy + 20;
    for (let i = 0; i < inkX.length; i += 1) {
      const ry = Math.round(-inkX[i] * sinA + inkY[i] * cosA + offset);
      if (ry >= 0 && ry < hist.length) {
        hist[ry] += 1;
      }
    }
    let sumSq = 0;
    for (let i = 0; i < hist.length; i += 1) {
      sumSq += hist[i] * hist[i];
    }
    return sumSq;
  };

  let bestAngle = 0;
  let bestScore = scoreAngle(0);

  // Coarse sweep: -10 to +10 in 1.0 deg steps
  for (let a = -10; a <= 10; a += 1) {
    const s = scoreAngle(a);
    if (s > bestScore) {
      bestScore = s;
      bestAngle = a;
    }
  }
  // Fine sweep around coarse best: ±1.0 in 0.25 deg steps
  const center = bestAngle;
  for (let a = center - 1.0; a <= center + 1.001; a += 0.25) {
    const s = scoreAngle(a);
    if (s > bestScore) {
      bestScore = s;
      bestAngle = Number(a.toFixed(2));
    }
  }

  return bestAngle;
}

function bradleyAdaptiveThreshold(gray: Uint8Array, width: number, height: number): Uint8Array {
  const integral = new Float64Array((width + 1) * (height + 1));
  const stride = width + 1;

  for (let y = 0; y < height; y += 1) {
    let rowSum = 0;
    const srcRow = y * width;
    const dstRow = (y + 1) * stride;
    const prevRow = y * stride;
    for (let x = 0; x < width; x += 1) {
      rowSum += gray[srcRow + x];
      integral[dstRow + x + 1] = integral[prevRow + x + 1] + rowSum;
    }
  }

  const s = Math.max(12, Math.floor(Math.min(width, height) / 24));
  const halfS = Math.floor(s / 2);
  const t = 0.14;
  const binary = new Uint8Array(width * height);

  for (let y = 0; y < height; y += 1) {
    const y1 = Math.max(0, y - halfS);
    const y2 = Math.min(height - 1, y + halfS);
    for (let x = 0; x < width; x += 1) {
      const x1 = Math.max(0, x - halfS);
      const x2 = Math.min(width - 1, x + halfS);
      const count = (x2 - x1 + 1) * (y2 - y1 + 1);
      const sum =
        integral[(y2 + 1) * stride + (x2 + 1)] -
        integral[y1 * stride + (x2 + 1)] -
        integral[(y2 + 1) * stride + x1] +
        integral[y1 * stride + x1];
      if (gray[y * width + x] * count <= sum * (1 - t)) {
        binary[y * width + x] = 1; // Foreground ink
      }
    }
  }

  return binary;
}

function suppressLongGridLines(binary: Uint8Array, width: number, height: number): number {
  let suppressedCount = 0;
  const minHorizRun = Math.max(80, Math.floor(width * 0.42));
  const minVertRun = Math.max(80, Math.floor(height * 0.42));

  // Erase horizontal table lines (keep intersection safety shallow: only clear thin 1-3px continuous runs)
  const clearMask = new Uint8Array(binary.length);
  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    let runStart = -1;
    for (let x = 0; x <= width; x += 1) {
      const isInk = x < width && binary[row + x] === 1;
      if (isInk && runStart === -1) {
        runStart = x;
      } else if (!isInk && runStart !== -1) {
        if (x - runStart >= minHorizRun) {
          suppressedCount += 1;
          for (let kx = runStart; kx < x; kx += 1) {
            clearMask[row + kx] = 1;
          }
        }
        runStart = -1;
      }
    }
  }

  // Erase vertical table lines
  for (let x = 0; x < width; x += 1) {
    let runStart = -1;
    for (let y = 0; y <= height; y += 1) {
      const isInk = y < height && binary[y * width + x] === 1;
      if (isInk && runStart === -1) {
        runStart = y;
      } else if (!isInk && runStart !== -1) {
        if (y - runStart >= minVertRun) {
          suppressedCount += 1;
          for (let ky = runStart; ky < y; ky += 1) {
            clearMask[ky * width + x] = 1;
          }
        }
        runStart = -1;
      }
    }
  }

  for (let i = 0; i < binary.length; i += 1) {
    if (clearMask[i] === 1) binary[i] = 0;
  }

  return suppressedCount;
}
