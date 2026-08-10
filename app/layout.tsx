import type {Metadata} from 'next';
import { Cairo, Roboto } from 'next/font/google';
import './globals.css'; // Global styles
import { Providers } from './providers';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-cairo',
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
  variable: '--font-roboto',
});

export const metadata: Metadata = {
  title: 'Berkat Madinah Restaurant | Authentic Arabic Cuisine in Kuala Lumpur',
  description: 'Official website for Berkat Madinah Restaurant in Kuala Lumpur. Serving the best Shawarma, Chicken Mandy, and Roasted Chicken in a casual and authentic environment.',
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
