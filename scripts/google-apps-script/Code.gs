/**
 * TabKlar — Google Apps Script Web App Backend (Usage Counter + Feedback)
 *
 * Setup (inside your "TabKlar Usage & Feedback" Google Sheet):
 * 1. Extensions -> Apps Script -> paste this entire file into Code.gs and Save.
 * 2. Run `initializeSheets` from the top toolbar to create Dashboard, Usage_Events, and Feedback tabs.
 * 3. (Optional) Run `sendTestSampleData` once to see sample rows appear in your Sheet immediately.
 * 4. Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL (https://script.google.com/macros/s/.../exec) into `src/config/telemetry.ts`.
 */

var SHEET_NAMES = {
  DASHBOARD: 'Dashboard',
  USAGE: 'Usage_Events',
  FEEDBACK: 'Feedback',
  ASSESSMENTS: 'Assessments',
};

// Notification mode for feedback submissions:
// 'all'          -> email NOTIFY_EMAIL on every feedback submission
// 'low_or_reply' -> email only when rating <= 2 or user entered a replyEmail
// 'none'         -> store in Google Sheet only, do not send email alerts
var EMAIL_MODE = 'all';
var DEFAULT_NOTIFY_EMAIL = 'gratis.webseite26@gmail.com';

// Optional Script Properties (Project Settings -> Script properties):
// - NOTIFY_EMAIL: override alert recipient
// - ALLOWED_ORIGINS: comma-separated origin allowlist (e.g. "https://tabklar.com,https://www.tabklar.com")
// - SPREADSHEET_ID: only needed if you created a standalone script instead of Extensions -> Apps Script
function getScriptConfig_() {
  var props = PropertiesService.getScriptProperties();
  var notifyEmail = props.getProperty('NOTIFY_EMAIL') || DEFAULT_NOTIFY_EMAIL;
  var spreadsheetId = (props.getProperty('SPREADSHEET_ID') || '').trim();
  var allowedRaw = props.getProperty('ALLOWED_ORIGINS') || '';
  var allowedOrigins = allowedRaw
    .split(',')
    .map(function (s) {
      return s.trim().toLowerCase();
    })
    .filter(Boolean);
  return {
    notifyEmail: notifyEmail,
    spreadsheetId: spreadsheetId,
    allowedOrigins: allowedOrigins,
  };
}

function getTargetSpreadsheet_() {
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  var cfg = getScriptConfig_();
  if (cfg.spreadsheetId) {
    return SpreadsheetApp.openById(cfg.spreadsheetId);
  }
  throw new Error(
    'No active Google Sheet found. Open your Sheet first and launch Extensions -> Apps Script, or set Script Property SPREADSHEET_ID.'
  );
}

/**
 * One-time setup helper: run manually in Apps Script Editor to create Dashboard, Usage_Events & Feedback tabs
 * and remove the blank default Sheet1 / Tabellenblatt1.
 */
function initializeSheets() {
  var ss = getTargetSpreadsheet_();

  // 1. Usage_Events tab
  var usageSheet = ss.getSheetByName(SHEET_NAMES.USAGE) || ss.insertSheet(SHEET_NAMES.USAGE);
  if (usageSheet.getLastRow() === 0) {
    usageSheet.appendRow([
      'Timestamp_UTC',
      'Event_ID',
      'Tool',
      'Action',
      'Locale',
      'Is_Sample',
      'Scale_Bucket',
      'Origin',
    ]);
    usageSheet.setFrozenRows(1);
    usageSheet.getRange('A1:H1').setFontWeight('bold').setBackground('#e2e8f0');
    usageSheet.setColumnWidths(1, 8, 165);
  }

  // 2. Feedback tab
  var feedbackSheet = ss.getSheetByName(SHEET_NAMES.FEEDBACK) || ss.insertSheet(SHEET_NAMES.FEEDBACK);
  if (feedbackSheet.getLastRow() === 0) {
    feedbackSheet.appendRow([
      'Timestamp_UTC',
      'Feedback_ID',
      'Rating_1_to_5',
      'Tool',
      'Category',
      'Message',
      'Reply_Email_Optional',
      'Locale',
      'Page_Path',
      'Origin',
      'Status',
    ]);
    feedbackSheet.setFrozenRows(1);
    feedbackSheet.getRange('A1:K1').setFontWeight('bold').setBackground('#e2e8f0');
    feedbackSheet.setColumnWidths(1, 5, 145);
    feedbackSheet.setColumnWidth(6, 380);
    feedbackSheet.setColumnWidths(7, 5, 165);
  }

  // 3. Dashboard tab
  var dashSheet = ss.getSheetByName(SHEET_NAMES.DASHBOARD) || ss.insertSheet(SHEET_NAMES.DASHBOARD);
  dashSheet.clearContents();
  var dashRows = [
    ['TabKlar Usage & Feedback KPI Dashboard', 'Value', 'Formula / Notes'],
    ['Total Successful Real Exports (excl. Sample)', '=COUNTIF(Usage_Events!F:F, FALSE)', 'Live count excluding sample test runs'],
    ['Total Exports (incl. Sample)', '=MAX(0, COUNTA(Usage_Events!A:A)-1)', 'All recorded export events (real + sample)'],
    ['Excel & CSV Cleanup Exports (Real)', '=COUNTIFS(Usage_Events!C:C, "cleanup", Usage_Events!F:F, FALSE)', 'Tab 1 real user downloads'],
    ['PDF to Excel Exports (Real)', '=COUNTIFS(Usage_Events!C:C, "pdf", Usage_Events!F:F, FALSE)', 'Tab 2 real user downloads'],
    ['Monthly Report Exports (Real)', '=COUNTIFS(Usage_Events!C:C, "report", Usage_Events!F:F, FALSE)', 'Tab 3 real user downloads + recipes'],
    ['E-Invoice Validations (Real)', '=COUNTIFS(Usage_Events!C:C, "einvoice", Usage_Events!F:F, FALSE)', 'Completed XRechnung/EN 16931 validations'],
    ['German Market (de-DE) Real Exports', '=COUNTIFS(Usage_Events!E:E, "de-DE", Usage_Events!F:F, FALSE)', 'DACH users'],
    ['European English (en-GB) Real Exports', '=COUNTIFS(Usage_Events!E:E, "en-GB", Usage_Events!F:F, FALSE)', 'EU English users'],
    ['Total Feedback Submissions', '=MAX(0, COUNTA(Feedback!A:A)-1)', 'User feedback dialog count'],
    ['Average User Rating (1-5)', '=IFERROR(ROUND(AVERAGE(Feedback!C:C), 2), 0)', 'Mean star rating across all feedback'],
  ];
  dashSheet.getRange(1, 1, dashRows.length, 3).setValues(dashRows);
  dashSheet.setFrozenRows(1);
  dashSheet.getRange('A1:C1').setFontWeight('bold').setBackground('#1d4ed8').setFontColor('#ffffff');
  dashSheet.getRange('B2:B11').setFontWeight('bold').setHorizontalAlignment('right');
  dashSheet.setColumnWidth(1, 340);
  dashSheet.setColumnWidth(2, 140);
  dashSheet.setColumnWidth(3, 300);

  // Order tabs cleanly: Dashboard (1), Usage_Events (2), Feedback (3)
  ss.setActiveSheet(dashSheet);
  ss.moveActiveSheet(1);
  ss.setActiveSheet(usageSheet);
  ss.moveActiveSheet(2);
  ss.setActiveSheet(feedbackSheet);
  ss.moveActiveSheet(3);
  ss.setActiveSheet(dashSheet);

  // Remove untouched empty default tab (English "Sheet1" or German "Tabellenblatt1") if present
  var defaultNames = ['Sheet1', 'Tabellenblatt1', 'Feuille 1', 'Hoja 1'];
  for (var i = 0; i < defaultNames.length; i++) {
    var emptyDefault = ss.getSheetByName(defaultNames[i]);
    if (emptyDefault && emptyDefault.getLastRow() === 0 && ss.getSheets().length > 1) {
      ss.deleteSheet(emptyDefault);
    }
  }

  return 'Initialized Dashboard, Usage_Events, and Feedback tabs successfully.';
}

/**
 * Optional verification helper: run manually from Apps Script Editor to confirm rows & formulas
 * appear immediately in Usage_Events, Feedback, and Dashboard (marked Is_Sample = TRUE).
 */
function sendTestSampleData() {
  var ss = ensureSheetsExist_();
  var nowIso = new Date().toISOString();

  var usageSheet = ss.getSheetByName(SHEET_NAMES.USAGE);
  usageSheet.appendRow([
    nowIso,
    'USE-TEST-' + Math.floor(1000 + Math.random() * 9000),
    'cleanup',
    'export_xlsx',
    'de-DE',
    true,
    '1-100-rows',
    'https://tabklar.com',
  ]);

  var feedbackSheet = ss.getSheetByName(SHEET_NAMES.FEEDBACK);
  feedbackSheet.appendRow([
    nowIso,
    'FB-TEST-' + Math.floor(1000 + Math.random() * 9000),
    5,
    'cleanup',
    'praise',
    '[TEST] Verifizierungseintrag aus Apps Script — kann jederzeit gelöscht werden.',
    '',
    'de-DE',
    '/de/werkzeug',
    'https://tabklar.com',
    'Test',
  ]);

  return 'Added 1 test Usage_Events row (Is_Sample=TRUE) and 1 test Feedback row. Check your Sheet tabs!';
}

function escapeSheetFormula_(value) {
  var str = String(value == null ? '' : value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function cleanString_(value, maxLen) {
  var str = String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  if (str.length > maxLen) {
    str = str.slice(0, maxLen);
  }
  return escapeSheetFormula_(str);
}

function isAllowedEnum_(value, allowed) {
  return allowed.indexOf(String(value)) !== -1;
}

function isOriginPermitted_(originStr, allowedOrigins) {
  if (!allowedOrigins || allowedOrigins.length === 0) return true;
  var clean = String(originStr || '').trim().toLowerCase();
  return allowedOrigins.indexOf(clean) !== -1;
}

function checkRateLimit_(bucketKey, maxPerMinute) {
  var cache = CacheService.getScriptCache();
  var key = 'rl_' + bucketKey;
  var current = Number(cache.get(key) || '0');
  if (current >= maxPerMinute) {
    return false;
  }
  cache.put(key, String(current + 1), 60);
  return true;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function ensureSheetsExist_() {
  var ss = getTargetSpreadsheet_();
  if (
    !ss.getSheetByName(SHEET_NAMES.USAGE) ||
    !ss.getSheetByName(SHEET_NAMES.FEEDBACK) ||
    !ss.getSheetByName(SHEET_NAMES.DASHBOARD)
  ) {
    initializeSheets();
  }
  return ss;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var rawBody = '';
    if (e && e.postData && e.postData.contents) {
      rawBody = e.postData.contents;
    } else if (e && e.parameter && e.parameter.payload) {
      rawBody = e.parameter.payload;
    }

    if (!rawBody || rawBody.length > 65536) {
      return jsonResponse_({ ok: false, error: 'invalid_payload_size' });
    }

    var payload = JSON.parse(rawBody);
    if (!payload || typeof payload !== 'object') {
      return jsonResponse_({ ok: false, error: 'invalid_json' });
    }

    // Silent honeypot check for spam bots
    if (payload.website && String(payload.website).trim() !== '') {
      return jsonResponse_({ ok: true, ignored: true });
    }

    var config = getScriptConfig_();
    var originRaw = String(payload.origin || '').trim().slice(0, 160);
    if (!isOriginPermitted_(originRaw, config.allowedOrigins)) {
      return jsonResponse_({ ok: false, error: 'origin_not_allowed' });
    }

    var ss = ensureSheetsExist_();
    var nowIso = new Date().toISOString();

    if (payload.type === 'usage') {
      if (!checkRateLimit_('usage', 120)) {
        return jsonResponse_({ ok: false, error: 'rate_limited' });
      }
      if (
        !isAllowedEnum_(payload.tool, ['cleanup', 'pdf', 'report', 'einvoice']) ||
        !isAllowedEnum_(payload.action, ['export_xlsx', 'export_csv', 'export_recipe', 'validate']) ||
        !isAllowedEnum_(payload.locale, ['de-DE', 'en-GB'])
      ) {
        return jsonResponse_({ ok: false, error: 'invalid_usage_fields' });
      }

      var usageSheet = ss.getSheetByName(SHEET_NAMES.USAGE);
      usageSheet.appendRow([
        nowIso,
        cleanString_(payload.eventId || Utilities.getUuid(), 64),
        String(payload.tool),
        String(payload.action),
        String(payload.locale),
        Boolean(payload.isSample),
        cleanString_(payload.scaleBucket || 'unspecified', 40),
        cleanString_(originRaw, 160),
      ]);

      CacheService.getScriptCache().remove('summary_v1');
      return jsonResponse_({ ok: true, kind: 'usage' });
    }

    if (payload.type === 'feedback') {
      if (!checkRateLimit_('feedback', 30)) {
        return jsonResponse_({ ok: false, error: 'rate_limited' });
      }
      var rating = Number(payload.rating);
      var messageRaw = String(payload.message || '').trim();
      if (
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5 ||
        !isAllowedEnum_(payload.tool, ['cleanup', 'pdf', 'report', 'einvoice', 'general']) ||
        !isAllowedEnum_(payload.category, ['praise', 'bug_or_format', 'feature_request']) ||
        !isAllowedEnum_(payload.locale, ['de-DE', 'en-GB']) ||
        messageRaw.length < 3
      ) {
        return jsonResponse_({ ok: false, error: 'invalid_feedback_fields' });
      }

      var replyEmailRaw = String(payload.replyEmail || '').trim().slice(0, 160);
      if (replyEmailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyEmailRaw)) {
        return jsonResponse_({ ok: false, error: 'invalid_email' });
      }

      var feedbackId = cleanString_(payload.feedbackId || 'FB-' + Utilities.getUuid().slice(0, 8).toUpperCase(), 64);
      var cleanMessage = cleanString_(messageRaw, 2000);
      var cleanReplyEmail = replyEmailRaw ? cleanString_(replyEmailRaw, 160) : '';
      var cleanPagePath = cleanString_(payload.pagePath || '/', 160);

      var feedbackSheet = ss.getSheetByName(SHEET_NAMES.FEEDBACK);
      feedbackSheet.appendRow([
        nowIso,
        feedbackId,
        rating,
        String(payload.tool),
        String(payload.category),
        cleanMessage,
        cleanReplyEmail,
        String(payload.locale),
        cleanPagePath,
        cleanString_(originRaw, 160),
        'New',
      ]);

      CacheService.getScriptCache().remove('summary_v1');

      var shouldEmail =
        EMAIL_MODE === 'all' ||
        (EMAIL_MODE === 'low_or_reply' && (rating <= 2 || cleanReplyEmail !== ''));
      if (shouldEmail && config.notifyEmail) {
        try {
          MailApp.sendEmail({
            to: config.notifyEmail,
            subject: '[TabKlar Feedback] ' + rating + '/5 (' + payload.category + ' · ' + payload.tool + ')',
            body:
              'Feedback ID: ' + feedbackId + '\n' +
              'Time (UTC): ' + nowIso + '\n' +
              'Rating: ' + rating + ' / 5\n' +
              'Tool: ' + payload.tool + '\n' +
              'Category: ' + payload.category + '\n' +
              'Locale: ' + payload.locale + '\n' +
              'Page: ' + cleanPagePath + '\n' +
              'Reply Email: ' + (cleanReplyEmail || '(none provided)') + '\n\n' +
              'Message:\n' + messageRaw.slice(0, 2000),
          });
        } catch (mailErr) {
          // Do not fail sheet logging if email quota is temporarily exhausted
          console.warn('Email notification failed:', mailErr);
        }
      }

      return jsonResponse_({ ok: true, kind: 'feedback', feedbackId: feedbackId });
    }


    if (payload.type === 'assessment') {
      if (!checkRateLimit_('assessment', 30)) {
        return jsonResponse_({ ok: false, error: 'rate_limited' });
      }
      var company = String(payload.companyName || '').trim();
      var email = String(payload.businessEmail || '').trim().slice(0, 160);
      if (!company || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        return jsonResponse_({ ok: false, error: 'invalid_assessment_fields' });
      }
      var sheet = ss.getSheetByName(SHEET_NAMES.ASSESSMENTS) || ss.insertSheet(SHEET_NAMES.ASSESSMENTS);
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(['Received (UTC)','Reference','Company','Contact','Email','Telephone','City','Country','Language','Contact method','Goal','Frequency','File type','Complexity','Score','Package','Note','Summary JSON','Status']);
        sheet.setFrozenRows(1);
      }
      sheet.appendRow([
        nowIso,
        cleanString_(payload.projectReference || '', 40),
        cleanString_(company, 200),
        cleanString_(payload.contactPerson || '', 200),
        cleanString_(email, 160),
        cleanString_(payload.telephone || '', 60),
        cleanString_(payload.city || '', 120),
        cleanString_(payload.country || '', 60),
        cleanString_(payload.preferredLanguage || '', 20),
        cleanString_(payload.preferredContactMethod || '', 40),
        cleanString_(payload.goal || '', 120),
        cleanString_(payload.frequency || '', 60),
        cleanString_(payload.fileType || '', 60),
        cleanString_(payload.complexity || '', 60),
        cleanString_(payload.suitabilityScore || '', 20),
        cleanString_(payload.recommendedPackage || '', 40),
        cleanString_(payload.projectNote || '', 2000),
        cleanString_(payload.assessmentSummaryJson || '', 8000),
        'New',
      ]);
      if (config.notifyEmail) {
        try {
          MailApp.sendEmail({
            to: config.notifyEmail,
            subject: '[TabKlar Anfrage] ' + cleanString_(payload.projectReference || '', 40) + ' - ' + company.slice(0, 80),
            body: 'Company: ' + company + '\nContact: ' + String(payload.contactPerson || '') +
              '\nEmail: ' + email + '\nTelephone: ' + String(payload.telephone || '-') +
              '\nPackage: ' + String(payload.recommendedPackage || '') +
              '\nGoal: ' + String(payload.goal || '') +
              '\nNote: ' + String(payload.projectNote || '-').slice(0, 2000),
          });
        } catch (mailErr) {
          console.warn('Assessment email notification failed:', mailErr);
        }
      }
      return jsonResponse_({ ok: true, kind: 'assessment' });
    }

    return jsonResponse_({ ok: false, error: 'unknown_event_type' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: 'server_error', detail: String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_ignored) {}
  }
}

/**
 * Optional read-only aggregate KPI endpoint (cached 5 minutes, zero PII).
 */
function doGet() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get('summary_v1');
  if (cached) {
    return ContentService.createTextOutput(cached).setMimeType(ContentService.MimeType.JSON);
  }

  var ss = ensureSheetsExist_();
  var usageSheet = ss.getSheetByName(SHEET_NAMES.USAGE);
  var feedbackSheet = ss.getSheetByName(SHEET_NAMES.FEEDBACK);

  var usageValues = usageSheet.getDataRange().getValues();
  var realTotal = 0;
  var byTool = { cleanup: 0, pdf: 0, report: 0, einvoice: 0 };
  for (var i = 1; i < usageValues.length; i++) {
    var row = usageValues[i];
    var isSample = row[5] === true || String(row[5]).toUpperCase() === 'TRUE';
    if (!isSample) {
      realTotal++;
      var t = String(row[2]);
      if (byTool.hasOwnProperty(t)) {
        byTool[t]++;
      }
    }
  }

  var fbValues = feedbackSheet.getDataRange().getValues();
  var fbCount = Math.max(0, fbValues.length - 1);
  var ratingSum = 0;
  for (var j = 1; j < fbValues.length; j++) {
    ratingSum += Number(fbValues[j][2]) || 0;
  }

  var out = JSON.stringify({
    ok: true,
    totalRealExports: realTotal,
    byTool: byTool,
    feedbackCount: fbCount,
    averageRating: fbCount > 0 ? Math.round((ratingSum / fbCount) * 100) / 100 : 0,
  });
  cache.put('summary_v1', out, 300);
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}
