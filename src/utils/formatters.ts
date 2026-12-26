import type { StoreConfig } from '../types';

export function formatCurrency(
  amount: number,
  store: Pick<StoreConfig, 'currency' | 'currencyLocale'>,
): string {
  try {
    return new Intl.NumberFormat(store.currencyLocale, {
      style: 'currency',
      currency: store.currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${store.currency} ${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`;
  }
}

export function formatDistance(meters: number): string {
  const rounded = Math.max(0, Math.round(meters));
  return `${rounded} m`;
}

export function formatEstimatedTime(minutes: number): string {
  const safeMinutes = Math.max(1, Math.round(minutes));
  return `~${safeMinutes} min`;
}
