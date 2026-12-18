export const NOT_AVAILABLE = 'Not available';

/** Render a dataset value, mapping null / undefined / empty strings to "Not available". */
export function displayValue(value) {
  if (value === null || value === undefined) return NOT_AVAILABLE;
  if (typeof value === 'number' && !Number.isFinite(value)) return NOT_AVAILABLE;
  const text = String(value).trim();
  return text.length ? text : NOT_AVAILABLE;
}

export function isMissing(value) {
  return value === null || value === undefined || (typeof value === 'string' && !value.trim());
}

export function formatNumber(value, digits = 0) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return NOT_AVAILABLE;
  return Number(value).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatPrice(price) {
  if (!price || price.amount === null || price.amount === undefined) return null;
  const symbol = price.currency === 'USD' ? '$' : price.currency === 'EUR' ? '€' : price.currency === 'GBP' ? '£' : `${price.currency} `;
  return `${symbol}${Number(price.amount).toLocaleString('en-US')}`;
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return NOT_AVAILABLE;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function formatSeconds(value, digits = 1) {
  if (value === null || value === undefined) return NOT_AVAILABLE;
  return `${Number(value).toFixed(digits)} s`;
}

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function shortAttribution(line) {
  return displayValue(line);
}

export const METRIC_ROWS = [
  { key: 'powerPs', label: 'Max power', unit: 'PS', better: 'higher' },
  { key: 'torqueNm', label: 'Max torque', unit: 'Nm', better: 'higher' },
  { key: 'zeroTo100', label: '0–100 km/h', unit: 's', better: 'lower', digits: 1 },
  { key: 'topSpeedKph', label: 'Top speed', unit: 'km/h', better: 'higher' },
];
