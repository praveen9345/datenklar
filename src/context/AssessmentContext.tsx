import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { SupportedLocale } from '../config/business';
import {
  DEFAULT_ASSESSMENT_INPUT,
  type AssessmentInput,
} from '../domain/assessmentEngine';

export interface OutputDetailsState {
  requiredColumns: string;
  kpiNames: string[];
  desiredCharts: string;
  existingExcel: boolean;
  existingPowerQuery: boolean;
  existingPowerBi: boolean;
  otherTools: string;
}

export interface PrivacyChecksState {
  anonymisedConfirmed: boolean;
  minimalDataConfirmed: boolean;
  privacyReadConfirmed: boolean;
  personalDataAckConfirmed: boolean;
}

export interface ContactState {
  companyName: string;
  contactPerson: string;
  businessEmail: string;
  telephone: string;
  city: string;
  country: string;
  preferredLanguage: SupportedLocale | null;
  preferredContactMethod: 'email' | 'phone' | 'video_call';
  projectNote: string;
}

export interface WizardDraftState {
  currentStep: number;
  assessment: AssessmentInput;
  outputDetails: OutputDetailsState;
  privacy: PrivacyChecksState;
  contact: ContactState;
}

const DRAFT_STORAGE_KEY = 'tabklar_assessment_draft_v1';

function createInitialDraft(): WizardDraftState {
  return {
    currentStep: 1,
    assessment: { ...DEFAULT_ASSESSMENT_INPUT },
    outputDetails: {
      requiredColumns: '',
      kpiNames: ['', '', ''],
      desiredCharts: '',
      existingExcel: true,
      existingPowerQuery: false,
      existingPowerBi: false,
      otherTools: '',
    },
    privacy: {
      anonymisedConfirmed: false,
      minimalDataConfirmed: false,
      privacyReadConfirmed: false,
      personalDataAckConfirmed: false,
    },
    contact: {
      companyName: '',
      contactPerson: '',
      businessEmail: '',
      telephone: '',
      city: '',
      country: 'DE',
      preferredLanguage: null,
      preferredContactMethod: 'email',
      projectNote: '',
    },
  };
}

interface AssessmentContextValue {
  draft: WizardDraftState;
  restoreFailed: boolean;
  setStep: (step: number) => void;
  updateAssessment: (patch: Partial<AssessmentInput>) => void;
  updateOutputDetails: (patch: Partial<OutputDetailsState>) => void;
  updatePrivacy: (patch: Partial<PrivacyChecksState>) => void;
  updateContact: (patch: Partial<ContactState>) => void;
  applyQueryPreselectionOnce: (search: string, patch: Partial<AssessmentInput>) => void;
  resetDraft: () => void;
}

const AssessmentContext = createContext<AssessmentContextValue | null>(null);

export function AssessmentProvider({ children }: { children: React.ReactNode }) {
  const [restoreFailed, setRestoreFailed] = useState(false);
  const appliedQueryRef = useRef<string | null>(null);
  const [draft, setDraft] = useState<WizardDraftState>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<WizardDraftState>;
          const base = createInitialDraft();
          return {
            currentStep: typeof parsed.currentStep === 'number' ? Math.min(8, Math.max(1, parsed.currentStep)) : 1,
            assessment: { ...base.assessment, ...(parsed.assessment ?? {}) },
            outputDetails: { ...base.outputDetails, ...(parsed.outputDetails ?? {}) },
            privacy: { ...base.privacy, ...(parsed.privacy ?? {}) },
            contact: { ...base.contact, ...(parsed.contact ?? {}) },
          };
        }
      }
    } catch {
      setRestoreFailed(true);
    }
    return createInitialDraft();
  });

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        // Never persist uploaded files in localStorage
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      }
    } catch {
      // ignore storage quota failures
    }
  }, [draft]);

  const setStep = useCallback((step: number) => {
    setDraft((prev) => ({ ...prev, currentStep: Math.min(8, Math.max(1, step)) }));
  }, []);

  const updateAssessment = useCallback((patch: Partial<AssessmentInput>) => {
    setDraft((prev) => ({
      ...prev,
      assessment: { ...prev.assessment, ...patch },
    }));
  }, []);

  const updateOutputDetails = useCallback((patch: Partial<OutputDetailsState>) => {
    setDraft((prev) => ({
      ...prev,
      outputDetails: { ...prev.outputDetails, ...patch },
    }));
  }, []);

  const updatePrivacy = useCallback((patch: Partial<PrivacyChecksState>) => {
    setDraft((prev) => ({
      ...prev,
      privacy: { ...prev.privacy, ...patch },
    }));
  }, []);

  const updateContact = useCallback((patch: Partial<ContactState>) => {
    setDraft((prev) => ({
      ...prev,
      contact: { ...prev.contact, ...patch },
    }));
  }, []);

  const applyQueryPreselectionOnce = useCallback((search: string, patch: Partial<AssessmentInput>) => {
    if (!search || appliedQueryRef.current === search) {
      return;
    }
    appliedQueryRef.current = search;
    setDraft((prev) => ({
      ...prev,
      assessment: { ...prev.assessment, ...patch },
    }));
  }, []);

  const resetDraft = useCallback(() => {
    appliedQueryRef.current = null;
    const fresh = createInitialDraft();
    setDraft(fresh);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  return (
    <AssessmentContext.Provider
      value={{
        draft,
        restoreFailed,
        setStep,
        updateAssessment,
        updateOutputDetails,
        updatePrivacy,
        updateContact,
        applyQueryPreselectionOnce,
        resetDraft,
      }}
    >
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessmentDraft(): AssessmentContextValue {
  const ctx = useContext(AssessmentContext);
  if (!ctx) {
    throw new Error('useAssessmentDraft must be used inside AssessmentProvider');
  }
  return ctx;
}
