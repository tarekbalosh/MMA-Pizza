import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { absoluteUrl } from '@/lib/seo';

const PAGES = [
  { path: '/', priority: 1.0, changeFrequency: 'weekly' as const },
  { path: '/menu', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/about', priority: 0.6, changeFrequency: 'monthly' as const },
  { path: '/contact', priority: 0.7, changeFrequency: 'monthly' as const }
];

/**
 * Every page listed once per locale, each entry carrying the full set of
 * `alternates.languages` so crawlers can pair the two versions.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap(({ path, priority, changeFrequency }) =>
    routing.locales.map(locale => ({
      url: absoluteUrl(path, locale),
      changeFrequency,
      priority,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map(l => [l, absoluteUrl(path, l)])
        )
      }
    }))
  );
}
