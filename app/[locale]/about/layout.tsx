import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ABOUT_KEYWORDS } from '@/lib/seoKeywords';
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
    title: t('aboutTitle'),
    description: t('aboutDescription'),
    keywords: ABOUT_KEYWORDS,
    alternates: alternatesFor('/about', l),
    openGraph: {
      title: t('aboutTitle'),
      description: t('aboutDescription'),
      locale: l === 'ar' ? 'ar_MY' : 'en_MY',
      type: 'website',
      url: absoluteUrl('/about', l)
    }
  };
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
