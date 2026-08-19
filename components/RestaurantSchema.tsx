import { getTranslations } from 'next-intl/server';
import { menuItems, categories, getLocalized } from '@/lib/menuData';
import { type Locale } from '@/i18n/routing';
import { SITE_URL, absoluteUrl } from '@/lib/seo';
import { OPENS_AT, CLOSES_AT } from '@/lib/hours';

/**
 * Restaurant + Menu structured data. Google's local results lean on this for
 * cuisine, hours, price range and the menu itself, so both language versions
 * emit their own translated copy rather than sharing one Arabic block.
 *
 * Server component — the JSON is built during render and ships as static
 * markup, adding nothing to the client bundle.
 */
export default async function RestaurantSchema({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'meta' });
  const l = locale;

  const sections = categories
    .filter(cat => cat.id !== 'all')
    .map(cat => {
      const items = menuItems.filter(item => item.category === cat.id);
      if (!items.length) return null;
      return {
        '@type': 'MenuSection',
        name: getLocalized(cat.name, l),
        hasMenuItem: items.map(item => ({
          '@type': 'MenuItem',
          name: getLocalized(item.name, l),
          image: `${SITE_URL}${item.image}`,
          offers: {
            '@type': 'Offer',
            price: item.price.toFixed(2),
            priceCurrency: 'MYR'
          }
        }))
      };
    })
    .filter(Boolean);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${SITE_URL}/#restaurant`,
    name: 'Berkat Madinah Restaurant',
    alternateName: 'مطعم بركات المدينة',
    description: t('homeDescription'),
    url: absoluteUrl('/', l),
    inLanguage: l,
    telephone: '+60116937149',
    priceRange: 'RM',
    servesCuisine: locale === 'ar'
      ? ['مأكولات عربية', 'مأكولات شرق أوسطية', 'حلال']
      : ['Arabic', 'Middle Eastern', 'Halal'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: '15_L1, Persiaran Putra Sulaiman',
      addressLocality: 'Ampang Jaya',
      postalCode: '68000',
      addressRegion: 'Selangor',
      addressCountry: 'MY'
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday', 'Tuesday', 'Wednesday', 'Thursday',
        'Friday', 'Saturday', 'Sunday'
      ],
      opens: OPENS_AT,
      closes: CLOSES_AT
    },
    acceptsReservations: true,
    hasMenu: {
      '@type': 'Menu',
      '@id': `${absoluteUrl('/menu', l)}#menu`,
      name: t('menuTitle'),
      inLanguage: l,
      hasMenuSection: sections
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
