/**
 * Formatters for Cameroon Context (XAF/FCFA)
 */

export function formatCurrency(value: number): string {
  // Format with thousand separators and XAF suffix
  const formatted = new Intl.NumberFormat('fr-CM', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value));
  
  return `${formatted} FCFA`;
}

export function formatCurrencyCompact(value: number): string {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2)} Mrd FCFA`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)} M FCFA`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(0)} K FCFA`;
  }
  return `${Math.round(value)} FCFA`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('fr-CM').format(value);
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
