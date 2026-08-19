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
      locale: l === 'ar' ? 'ar_MY' : 'en_MY',
      type: 'website',
      url: absoluteUrl('/contact', l)
    }
  };
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
