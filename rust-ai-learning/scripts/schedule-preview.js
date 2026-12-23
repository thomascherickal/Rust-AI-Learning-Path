// Live preview of the schedule modal: the dates of days 1, 30, 60 and 150.

import { nextWeekday, addWeekdays, fmtDate, formatDate } from './dates.js';

const MILESTONES = { prevDay1: 0, prevDay30: 29, prevDay60: 59, prevDay150: 149 };

/** Shows the preview for a "YYYY-MM-DD" start date, or hides it when the date is empty. */
export function updatePreview(value) {
  const preview = document.getElementById('schedulePreview');
  if (!value) {
    preview.setAttribute('hidden', '');
    return;
  }
  const base = nextWeekday(new Date(value + 'T00:00:00'));
  for (const [id, offset] of Object.entries(MILESTONES)) {
    document.getElementById(id).textContent = fmtDate(addWeekdays(base, offset));
  }
  document.getElementById('scheduleCliCmd').textContent = `python3 update_dates.py --start ${formatDate(base)}`;
  preview.removeAttribute('hidden');
}

/** Copies the CLI command to the clipboard, falling back to execCommand without clipboard access. */
export async function copyCliCommand(button, command) {
  try {
    await navigator.clipboard.writeText(command);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = command;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }
  button.textContent = '✅ Copied!';
  setTimeout(() => (button.textContent = '📋 Copy'), 2000);
}
