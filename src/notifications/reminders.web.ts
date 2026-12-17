/** Reminders are a native feature; the web build keeps the same API as no-ops. */
import type { ProgressState } from '@/store/progress';

export async function requestReminderPermission(): Promise<boolean> {
  return false;
}

export async function syncReminder(_state: ProgressState): Promise<void> {}
