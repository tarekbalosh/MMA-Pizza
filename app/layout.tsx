import type {Metadata} from 'next';
import { Cairo, Roboto } from 'next/font/google';
import './globals.css'; // Global styles
import { Providers } from './providers';
import { HOME_KEYWORDS } from '@/lib/seoKeywords';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-cairo',
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-roboto',
});

export const metadata: Metadata = {
  title: 'Berkat Madinah Restaurant | Authentic Arabic Cuisine in Ampang Jaya',
  description: 'Official website for Berkat Madinah Restaurant at 15_L1, Persiaran Putra Sulaiman, 68000 Ampang Jaya, Selangor. Serving the best Shawarma, Chicken Mandy, and Roasted Chicken in a casual and authentic environment.',
  keywords: HOME_KEYWORDS,
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" dir="ltr" className={`${cairo.variable} ${roboto.variable} scroll-smooth`}>
      <body suppressHydrationWarning className="bg-[#FFFFFF] text-[#333333] antialiased font-sans">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
