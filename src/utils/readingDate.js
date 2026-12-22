export function formatReadingDate(value, options = {}) {
  if (!value) return '—';
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options
  }).format(date);
}

export function dateKey(value) {
  return String(value || '').slice(0, 10);
}
