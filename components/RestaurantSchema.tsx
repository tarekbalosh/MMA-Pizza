import { getTranslations } from 'next-intl/server';
import { menuItems, categories, PIZZA_SIZES, getLocalized } from '@/lib/menuData';
import { type Locale } from '@/i18n/routing';
import { SITE_URL, absoluteUrl } from '@/lib/seo';
import { OPENS_AT, CLOSES_AT } from '@/lib/hours';

export default async function RestaurantSchema({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'meta' });
  const l = locale;

  const sections = categories
    .map(cat => {
      const items = menuItems.filter(item => item.category === cat.id);
      if (!items.length) return null;
      return {
        '@type': 'MenuSection',
        name: getLocalized(cat.name, l),
        hasMenuItem: items.map(item => ({
          '@type': 'MenuItem',
          name: getLocalized(item.name, l),
          ...(item.ingredients
            ? { description: getLocalized(item.ingredients, l) }
            : {}),
          image: `${SITE_URL}${item.image}`,
          offers: item.sizePrices
            ? PIZZA_SIZES.map(sz => ({
                '@type': 'Offer',
                name: sz,
                price: item.sizePrices![sz].toFixed(2),
                priceCurrency: 'MYR'
              }))
            : {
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
    name: 'MMA Pizza',
    description: t('homeDescription'),
    url: absoluteUrl('/', l),
    image: `${SITE_URL}/images/og-mma-pizza.jpg`,
    logo: `${SITE_URL}/images/mma-pizza-logo.webp`,
    inLanguage: l,
    telephone: '+60182991650',
    priceRange: 'RM',
    servesCuisine:
      locale === 'ar'
        ? ['بيتزا', 'شاورما', 'مأكولات عربية', 'حلال']
        : ['Pizza', 'Shawarma', 'Arabic', 'Halal'],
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
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday'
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
