import type { Metadata } from 'next';
import { MENU_KEYWORDS } from '@/lib/seoKeywords';

export const metadata: Metadata = {
  title: 'المنيو الكامل | مطعم بركات المدينة - شاورما ومندي في أمبانج جايا',
  description:
    'تصفح المنيو الكامل لمطعم بركات المدينة: شاورما دبل عربي وصاج، مندي دجاج ولحم غنم، بيتزا ومعجنات حجرية، دجاج كريسبي وبطاطا حارة. أضف وجباتك وأكّد طلبك عبر الواتساب.',
  keywords: MENU_KEYWORDS,
};

export default function MenuLayout({ children }: { children: React.ReactNode }) {
  return children;
}
