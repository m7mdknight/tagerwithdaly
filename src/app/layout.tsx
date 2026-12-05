import type { Metadata } from 'next';
import { Cairo } from 'next/font/google';
import './globals.css';
import { ClientPixels } from '@/lib/tracking/client-pixels';
import BrandFooter from '@/components/BrandFooter';

const cairo = Cairo({ subsets: ['arabic', 'latin'], weight: ['400', '600', '700', '800'], display: 'swap' });

export const metadata: Metadata = {
  title: 'TagerWithDaly — متجرك المجاني للإعلانات',
  description: 'متجر one-page',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.className}>
      <body>
        <ClientPixels />
        {children}
        <BrandFooter />
      </body>
    </html>
  );
}
