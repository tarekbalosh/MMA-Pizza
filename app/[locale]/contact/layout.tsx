import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CONTACT_KEYWORDS } from '@/lib/seoKeywords';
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
    title: t('contactTitle'),
    description: t('contactDescription'),
    keywords: CONTACT_KEYWORDS,
    alternates: alternatesFor('/contact', l),
    openGraph: {
      title: t('contactTitle'),
      description: t('contactDescription'),
      siteName: 'MMA Pizza',
      locale: l === 'ar' ? 'ar_MY' : 'en_MY',
      type: 'website',
      url: absoluteUrl('/contact', l),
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
      title: t('contactTitle'),
      description: t('contactDescription'),
      images: ['/images/og-mma-pizza.jpg']
    }
  };
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
