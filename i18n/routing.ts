import { defineRouting } from 'next-intl/routing';

/**
 * Arabic is the default and therefore un-prefixed: `/menu` is Arabic,
 * `/en/menu` is English. The cookie is read before `Accept-Language`,
 * so a guest's explicit choice always wins over their browser setting.
 */
export const routing = defineRouting({
  locales: ['ar', 'en'],
  defaultLocale: 'ar',
  localePrefix: 'as-needed',
  localeDetection: false,
  localeCookie: {
    name: 'NEXT_LOCALE',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax'
  }
});

export type Locale = (typeof routing.locales)[number];

/** Arabic reads right-to-left; English left-to-right. */
export function dirOf(locale: Locale): 'rtl' | 'ltr' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}
