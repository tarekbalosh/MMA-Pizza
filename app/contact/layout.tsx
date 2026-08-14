import type { Metadata } from 'next';
import { CONTACT_KEYWORDS } from '@/lib/seoKeywords';

export const metadata: Metadata = {
  title: 'تواصل معنا | مطعم بركات المدينة - أمبانج جايا، سيلانجور',
  description:
    'تواصل مع مطعم بركات المدينة: العنوان 15_L1, Persiaran Putra Sulaiman, 68000 Ampang Jaya، هاتف وواتساب +60 11 6937 149، يومياً من 11:00 صباحاً حتى 2:00 بعد منتصف الليل، مع حجز الطاولات والاستفسارات عبر الواتساب.',
  keywords: CONTACT_KEYWORDS,
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
