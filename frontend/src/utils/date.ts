/**
 * Formats a date relative to now in US Pacific Time (e.g. "5m ago", "1h ago", "2d ago")
 * similar to LinkedIn and modern job boards.
 * Also provides formatted US local time string.
 */
export function formatTimeAgo(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return 'Recently';

  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return 'Recently';

  const now = new Date();
  const diffInSeconds = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));

  if (diffInSeconds < 60) {
    return 'Just now';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) {
    return '1d ago';
  }
  if (diffInDays < 7) {
    return `${diffInDays}d ago`;
  }

  // For jobs older than 1 week (>= 7 days), display the formatted calendar date in US Pacific Time
  const sameYear = now.getFullYear() === date.getFullYear();
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date);
}

/**
 * Formats date into US Pacific Time (e.g. "Oct 24, 2026, 4:15 PM PDT")
 */
export function formatUSTime(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return '';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}
