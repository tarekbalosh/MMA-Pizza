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
      locale: l === 'ar' ? 'ar_MY' : 'en_MY',
      type: 'website',
      url: absoluteUrl('/menu', l)
    }
  };
}

export default function MenuLayout({ children }: { children: React.ReactNode }) {
  return children;
}
