import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Cairo, Changa, Inter, Oswald, Roboto } from 'next/font/google';
import '../globals.css';
import { Providers } from '../providers';
import { routing, dirOf, type Locale } from '@/i18n/routing';
import { HOME_KEYWORDS } from '@/lib/seoKeywords';
import RestaurantSchema from '@/components/RestaurantSchema';
import { SITE_URL, alternatesFor } from '@/lib/seo';
import { readPublicMenu } from '@/lib/menuStorage';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '700'],
  variable: '--font-cairo'
});

// Heavy Arabic display face for headings.
const changa = Changa({
  subsets: ['arabic', 'latin'],
  weight: ['700', '800'],
  variable: '--font-changa'
});

// Latin UI font for the English locale body text.
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter'
});

// Bold condensed display font for English headings.
const oswald = Oswald({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-oswald'
});

// Kept for the mono price column, which reads identically in both languages.
const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-roboto'
});

export const viewport: Viewport = {
  themeColor: '#1B1918',
  colorScheme: 'dark'
};

export function generateStaticParams() {
  return routing.locales.map(locale => ({ locale }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: 'meta' });

  return {
    metadataBase: new URL(SITE_URL),
    title: t('homeTitle'),
    description: t('homeDescription'),
    keywords: HOME_KEYWORDS,
    alternates: alternatesFor('/', locale as Locale),
    openGraph: {
      title: t('homeTitle'),
      description: t('homeDescription'),
      siteName: 'MMA Pizza',
      locale: locale === 'ar' ? 'ar_MY' : 'en_MY',
      type: 'website',
      url: locale === 'ar' ? SITE_URL : `${SITE_URL}/${locale}`,
      images: [
        {
          url: '/images/og-mma-pizza.jpg',
          width: 1200,
          height: 630,
          alt: 'MMA Pizza'
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title: t('homeTitle'),
      description: t('homeDescription'),
      images: ['/images/og-mma-pizza.jpg']
    }
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const menu = await readPublicMenu();

  return (
    <html
      lang={locale}
      dir={dirOf(locale)}
      className={`${cairo.variable} ${changa.variable} ${inter.variable} ${oswald.variable} ${roboto.variable} dark scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#1B1918] text-[#FFF6E9] antialiased font-sans"
      >
        <NextIntlClientProvider>
          <Providers initialMenu={menu}>{children}</Providers>
        </NextIntlClientProvider>
        <RestaurantSchema locale={locale as Locale} menu={menu} />
      </body>
    </html>
  );
}
