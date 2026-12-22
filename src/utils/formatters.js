export function formatGlucose(value) {
  const number = Number(value);
  return Number.isFinite(number) ? `${number} mg/dL` : '--';
}

export function formatAverage(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number.toFixed(1) : '--';
}

export function getGlucoseStatus(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) return 'unknown';
  if (number < 70) return 'low';
  if (number > 180) return 'high';
  return 'in-range';
}

export function formatNumber(value) {
  const number = Number(value);
  return Number.isFinite(number)
    ? new Intl.NumberFormat('en-IN').format(number)
    : '--';
}
