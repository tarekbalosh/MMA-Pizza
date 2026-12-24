import { getTranslations } from 'next-intl/server';
import {
  PIZZA_SIZES,
  getLocalized,
  getVisibleCategories,
  getVisibleItems,
  type MenuDocument
} from '@/lib/menuData';
import { readPublicMenu } from '@/lib/menuStorage';
import { type Locale } from '@/i18n/routing';
import { SITE_URL, absoluteUrl } from '@/lib/seo';

export default async function RestaurantSchema({
  locale,
  menu
}: {
  locale: Locale;
  menu?: MenuDocument;
}) {
  const t = await getTranslations({ locale, namespace: 'meta' });
  const l = locale;
  const doc = menu ?? (await readPublicMenu());
  const visibleCategories = getVisibleCategories(doc);
  const visibleItems = getVisibleItems(doc);

  const catalogSections = visibleCategories
    .map(cat => {
      const items = visibleItems.filter(item => item.category === cat.id);
      if (!items.length) return null;
      return {
        '@type': 'OfferCatalog',
        name: getLocalized(cat.name, l),
        itemListElement: items.map(item => ({
          '@type': 'Offer',
          availability: item.soldOut
            ? 'https://schema.org/OutOfStock'
            : 'https://schema.org/InStock',
          itemOffered: {
            '@type': 'Product',
            name: getLocalized(item.name, l),
            ...(item.ingredients
              ? { description: getLocalized(item.ingredients, l) }
              : {}),
            image: `${SITE_URL}${item.image}`
          },
          ...(item.sizePrices
            ? {
                priceSpecification: PIZZA_SIZES.map(sz => ({
                  '@type': 'UnitPriceSpecification',
                  name: sz,
                  price: item.sizePrices![sz].toFixed(2),
                  priceCurrency: 'MYR'
                }))
              }
            : {
                price: item.price.toFixed(2),
                priceCurrency: 'MYR'
              })
        }))
      };
    })
    .filter(Boolean);

  // OnlineBusiness avoids implying a physical storefront / dine-in place.
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'OnlineBusiness',
    '@id': `${SITE_URL}/#organization`,
    name: 'MMA Pizza',
    description: t('homeDescription'),
    url: absoluteUrl('/', l),
    image: `${SITE_URL}/images/og-mma-pizza.jpg`,
    logo: `${SITE_URL}/images/mma-pizza-logo.webp`,
    inLanguage: l,
    telephone: '+60182991650',
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+60182991650',
      contactType: 'customer service',
      availableLanguage: ['Arabic', 'English']
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      '@id': `${absoluteUrl('/menu', l)}#catalog`,
      name: t('menuTitle'),
      itemListElement: catalogSections
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
