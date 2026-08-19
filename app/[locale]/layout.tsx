import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Cairo, Inter, Roboto } from 'next/font/google';
import '../globals.css';
import { Providers } from '../providers';
import { routing, dirOf, type Locale } from '@/i18n/routing';
import { HOME_KEYWORDS } from '@/lib/seoKeywords';
import RestaurantSchema from '@/components/RestaurantSchema';
import { SITE_URL, alternatesFor } from '@/lib/seo';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-cairo'
});

// Latin UI font for the English locale.
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-inter'
});

// Kept for the mono price column, which reads identically in both languages.
const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-roboto'
});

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
      locale: locale === 'ar' ? 'ar_MY' : 'en_MY',
      type: 'website',
      url: locale === 'ar' ? SITE_URL : `${SITE_URL}/${locale}`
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


  return (
    <html
      lang={locale}
      dir={dirOf(locale)}
      className={`${cairo.variable} ${inter.variable} ${roboto.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#FFFFFF] text-[#333333] antialiased font-sans"
      >
        <NextIntlClientProvider>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
        <RestaurantSchema locale={locale as Locale} />
      </body>
    </html>
  );
}
