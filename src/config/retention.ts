export const RETENTION_CONFIG = {
  defaultRetentionDays: 14,
  warningWindowDays: 7,
  projectPiiRedactionGraceDays: 30,
  requireDeletionAuditLog: true,
  neverIncludeFileContentInEmails: true,
  neverIncludeFileContentInLogs: true,
} as const;

export function calculateDeletionDeadline(submittedAtIso: string, retentionDays = RETENTION_CONFIG.defaultRetentionDays): string {
  const baseDate = new Date(submittedAtIso);
  if (Number.isNaN(baseDate.getTime())) {
    throw new Error('Invalid submission timestamp for retention calculation');
  }
  const deadline = new Date(baseDate.getTime() + retentionDays * 24 * 60 * 60 * 1000);
  return deadline.toISOString();
}

export function calculateProjectRedactionDeadline(
  deletionDeadlineIso: string,
  graceDays = RETENTION_CONFIG.projectPiiRedactionGraceDays
): string {
  const baseDate = new Date(deletionDeadlineIso);
  if (Number.isNaN(baseDate.getTime())) {
    throw new Error('Invalid deletion deadline timestamp for redaction calculation');
  }
  return new Date(baseDate.getTime() + graceDays * 24 * 60 * 60 * 1000).toISOString();
}

export type RetentionStatus = 'active' | 'due_soon' | 'overdue' | 'deleted';

export function getRetentionStatus(
  deadlineIso: string | null | undefined,
  deletedAtIso: string | null | undefined,
  now: Date = new Date()
): RetentionStatus {
  if (deletedAtIso) {
    return 'deleted';
  }
  if (!deadlineIso) {
    return 'active';
  }
  const deadline = new Date(deadlineIso);
  if (Number.isNaN(deadline.getTime())) {
    return 'active';
  }
  const diffMs = deadline.getTime() - now.getTime();
  if (diffMs <= 0) {
    return 'overdue';
  }
  const warningMs = RETENTION_CONFIG.warningWindowDays * 24 * 60 * 60 * 1000;
  if (diffMs <= warningMs) {
    return 'due_soon';
  }
  return 'active';
}
