import type { Metadata, Viewport } from 'next';
import { Cairo, Changa, Inter, Oswald, Roboto } from 'next/font/google';
import '../globals.css';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '700'],
  variable: '--font-cairo'
});

const changa = Changa({
  subsets: ['arabic', 'latin'],
  weight: ['700', '800'],
  variable: '--font-changa'
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter'
});

const oswald = Oswald({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-oswald'
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-roboto'
});

export const metadata: Metadata = {
  title: 'MMA Pizza — لوحة إدارة القائمة | Admin',
  robots: {
    index: false,
    follow: false
  }
};

export const viewport: Viewport = {
  themeColor: '#1B1918',
  colorScheme: 'dark'
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${changa.variable} ${inter.variable} ${oswald.variable} ${roboto.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#1B1918] text-[#FFF6E9] antialiased font-sans min-h-screen"
      >
        {children}
      </body>
    </html>
  );
}
