import type { Locale } from '@/i18n/routing';

/**
 * Formats Malaysian Ringgit prices cleanly (e.g. `RM13`, `RM54`, or `RM13.50`
 * if fractional sen exist). Uses Latin digits in both locales and should be
 * wrapped in `.num` (`direction: ltr; unicode-bidi: isolate`) so RTL layout
 * never flips `RM` to the wrong side.
 */
export function formatPrice(amount: number, _locale?: Locale): string {
  const isWhole = Number.isInteger(amount) || Math.abs(amount - Math.round(amount)) < 1e-6;
  const formatted = isWhole ? String(Math.round(amount)) : amount.toFixed(2);
  return `RM${formatted}`;
}

/** Bare numeric amount without the `RM` prefix. */
export function formatAmount(amount: number, _locale?: Locale): string {
  const isWhole = Number.isInteger(amount) || Math.abs(amount - Math.round(amount)) < 1e-6;
  return isWhole ? String(Math.round(amount)) : amount.toFixed(2);
}
