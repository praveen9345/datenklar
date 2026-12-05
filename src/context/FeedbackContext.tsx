import React, { createContext, useCallback, useContext, useState } from 'react';
import type { FeedbackTool } from '../config/telemetry';
import { markFeedbackPromptHandled, shouldAutoOpenFeedbackPrompt } from '../utils/telemetryClient';

export interface OpenFeedbackOptions {
  tool?: FeedbackTool;
  rating?: number;
  triggeredByExport?: boolean;
}

interface FeedbackContextValue {
  isOpen: boolean;
  defaultTool: FeedbackTool;
  defaultRating: number;
  triggeredByExport: boolean;
  postExportPromptTool: FeedbackTool | null;
  openFeedback: (options?: OpenFeedbackOptions) => void;
  maybePromptAfterExport: (tool: FeedbackTool, isSample: boolean) => void;
  dismissPostExportPrompt: (neverAskAgain?: boolean) => void;
  closeFeedback: () => void;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [defaultTool, setDefaultTool] = useState<FeedbackTool>('general');
  const [defaultRating, setDefaultRating] = useState<number>(5);
  const [triggeredByExport, setTriggeredByExport] = useState(false);
  const [postExportPromptTool, setPostExportPromptTool] = useState<FeedbackTool | null>(null);

  const openFeedback = useCallback((options?: OpenFeedbackOptions) => {
    setDefaultTool(options?.tool ?? 'general');
    setDefaultRating(
      options?.rating && options.rating >= 1 && options.rating <= 5 ? options.rating : 5
    );
    setTriggeredByExport(Boolean(options?.triggeredByExport));
    setPostExportPromptTool(null);
    setIsOpen(true);
  }, []);

  const maybePromptAfterExport = useCallback(
    (tool: FeedbackTool, isSample: boolean) => {
      if (isSample || isOpen) return;
      if (!shouldAutoOpenFeedbackPrompt()) return;
      setPostExportPromptTool(tool);
    },
    [isOpen]
  );

  const dismissPostExportPrompt = useCallback((neverAskAgain = false) => {
    markFeedbackPromptHandled(neverAskAgain ? 'never' : 'dismissed');
    setPostExportPromptTool(null);
  }, []);

  const closeFeedback = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <FeedbackContext.Provider
      value={{
        isOpen,
        defaultTool,
        defaultRating,
        triggeredByExport,
        postExportPromptTool,
        openFeedback,
        maybePromptAfterExport,
        dismissPostExportPrompt,
        closeFeedback,
      }}
    >
      {children}
    </FeedbackContext.Provider>
  );
}

export function useFeedbackDialog(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    return {
      isOpen: false,
      defaultTool: 'general',
      defaultRating: 5,
      triggeredByExport: false,
      postExportPromptTool: null,
      openFeedback: () => {},
      maybePromptAfterExport: () => {},
      dismissPostExportPrompt: () => {},
      closeFeedback: () => {},
    };
  }
  return ctx;
}
