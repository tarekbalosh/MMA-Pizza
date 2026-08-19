import type { Locale } from '@/i18n/routing';

/**
 * Prices render identically in both languages: `15.90 RM`.
 *
 * `Intl.NumberFormat('ar-MY')` would emit Arabic-Indic digits (١٥٫٩٠), which
 * breaks the mono price column and the card layout, so Arabic explicitly asks
 * for Latin numerals via the `-u-nu-latn` extension. The currency is appended
 * as a plain suffix rather than using `style: 'currency'` — that would move the
 * symbol to the front (`RM 15.90`) and flip sides between locales.
 */
const FORMATTERS: Record<Locale, Intl.NumberFormat> = {
  ar: new Intl.NumberFormat('ar-MY-u-nu-latn', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }),
  en: new Intl.NumberFormat('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
};

export function formatPrice(amount: number, locale: Locale): string {
  return `${FORMATTERS[locale].format(amount)} RM`;
}

/** Bare number, no currency — used where "RM" already appears alongside. */
export function formatAmount(amount: number, locale: Locale): string {
  return FORMATTERS[locale].format(amount);
}
