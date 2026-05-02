// src/utils/formatters.ts

export function formatPrice(amount: number): string {
  return '\u20a6' + amount.toLocaleString('en-NG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function formatPriceInput(raw: string): string {
  // Remove non-numeric characters
  const numeric = raw.replace(/[^0-9]/g, '');
  if (!numeric) return '';
  // Add comma separators
  return parseInt(numeric, 10).toLocaleString('en-NG');
}

export function parsePriceInput(formatted: string): number {
  return parseFloat(formatted.replace(/,/g, '')) || 0;
}

export function formatRelativeTime(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(timestamp).toLocaleDateString('en-NG', {
    day: 'numeric', month: 'short',
  });
}
