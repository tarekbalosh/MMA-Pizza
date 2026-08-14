import type { Metadata } from 'next';
import { ABOUT_KEYWORDS } from '@/lib/seoKeywords';

export const metadata: Metadata = {
  title: 'قصتنا وتراثنا | مطعم بركات المدينة في أمبانج جايا',
  description:
    'قصة مطعم بركات المدينة: مطبخ عربي أصيل في أمبانج جايا يجمع بهارات حضرموت والشام، لحوم حلال طازجة يومياً، وخبز صاج يُخبز دقيقة بدقيقة بشهادة حلال ماليزية معتمدة.',
  keywords: ABOUT_KEYWORDS,
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
