/**
 * Centralised date/time formatting for CareerLift.
 * All displayed times use US Eastern Time (America/New_York) — ET/EDT/EST.
 */

const US_TZ = 'America/New_York';

/**
 * Formats a date relative to now (e.g. "5m ago", "1h ago", "2d ago").
 * Falls back to a calendar date in US Eastern Time for dates older than 1 week.
 */
export function formatTimeAgo(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return 'Recently';

  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return 'Recently';

  const now = new Date();
  const diffInSeconds = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));

  if (diffInSeconds < 60) return 'Just now';

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return '1d ago';
  if (diffInDays < 7) return `${diffInDays}d ago`;

  // Older than 1 week — show calendar date in US Eastern Time
  const sameYear = now.getFullYear() === date.getFullYear();
  return new Intl.DateTimeFormat('en-US', {
    timeZone: US_TZ,
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date);
}

/**
 * Formats a date as a short date string in US Eastern Time.
 * e.g. "Oct 24, 2026"
 */
export function formatDate(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return '—';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: US_TZ,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

/**
 * Formats a date as a short month + day (no year) in US Eastern Time.
 * e.g. "Oct 24"
 */
export function formatShortDate(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return '—';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: US_TZ,
    month: 'short',
    day: 'numeric',
  }).format(date);
}

/**
 * Formats date + time in US Eastern Time.
 * e.g. "Oct 24, 2026, 4:15 PM ET"
 */
export function formatUSTime(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return '';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: US_TZ,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZoneName: 'short',
  }).format(date);
}

/**
 * Formats time only in US Eastern Time.
 * e.g. "4:15 PM"
 */
export function formatTime(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return '';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: US_TZ,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}
