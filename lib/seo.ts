import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? 'https://berkatmadinah.com';

/** Arabic is un-prefixed (`/menu`); every other locale is prefixed (`/en/menu`). */
export function localizedPath(path: string, locale: Locale): string {
  const clean = path === '/' ? '' : path;
  return locale === routing.defaultLocale ? clean || '/' : `/${locale}${clean}`;
}

export function absoluteUrl(path: string, locale: Locale): string {
  const p = localizedPath(path, locale);
  return `${SITE_URL}${p === '/' ? '' : p}`;
}

/**
 * hreflang block for one page. `x-default` points at Arabic, the default the
 * middleware falls back to when a visitor has no cookie and no matching
 * `Accept-Language`.
 */
export function alternatesFor(path: string, locale: Locale): Metadata['alternates'] {
  return {
    canonical: absoluteUrl(path, locale),
    languages: {
      ar: absoluteUrl(path, 'ar'),
      en: absoluteUrl(path, 'en'),
      'x-default': absoluteUrl(path, routing.defaultLocale)
    }
  };
}
