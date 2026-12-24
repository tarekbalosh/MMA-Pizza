import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { MENU_KEYWORDS } from '@/lib/seoKeywords';
import { alternatesFor, absoluteUrl } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  const t = await getTranslations({ locale: l, namespace: 'meta' });

  return {
    title: t('menuTitle'),
    description: t('menuDescription'),
    keywords: MENU_KEYWORDS,
    alternates: alternatesFor('/menu', l),
    openGraph: {
      title: t('menuTitle'),
      description: t('menuDescription'),
      siteName: 'MMA Pizza',
      locale: l === 'ar' ? 'ar_MY' : 'en_MY',
      type: 'website',
      url: absoluteUrl('/menu', l),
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
      title: t('menuTitle'),
      description: t('menuDescription'),
      images: ['/images/og-mma-pizza.jpg']
    }
  };
}

export default function MenuLayout({ children }: { children: React.ReactNode }) {
  return children;
}
