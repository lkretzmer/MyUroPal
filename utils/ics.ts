export type ReminderType = 'stent' | 'psa';

export interface ReminderContent {
  summary: string;
  description: string;
}

const pad = (n: number) => n.toString().padStart(2, '0');

// Format datetime as YYYYMMDDTHHMMSS for timed events
const formatDateTime = (date: Date): string => {
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  return `${year}${month}${day}T${hours}${minutes}${seconds}`;
};

const defaultReminderContent: Record<ReminderType, ReminderContent> = {
  stent: {
    summary: 'Urology: Stent / Nephrostomy Check',
    description:
      'If your ureteric stent or nephrostomy has not yet been removed or exchanged, please contact the hospital urology team.',
  },
  psa: {
    summary: 'Urology: PSA Blood Test Reminder',
    description:
      'Please arrange your PSA (prostate specific antigen) blood test. Contact your GP or hospital urology team if unsure where to attend.',
  },
};

export function getDefaultReminderContent(): Record<ReminderType, ReminderContent> {
  return defaultReminderContent;
}

export function buildReminderICS(
  type: ReminderType,
  reminderDate: Date,
  customContent?: ReminderContent
): string {
  const { summary, description } = customContent || defaultReminderContent[type];

  const start = new Date(reminderDate);
  start.setHours(12, 0, 0, 0); // Set time to 12:00 PM (noon)
  const end = new Date(start);
  end.setHours(end.getHours() + 24); // End 24 hours later

  const dtStart = formatDateTime(start);
  const dtEnd = formatDateTime(end);

  // 24-hour prior alarm
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Reminder',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\n');
}
