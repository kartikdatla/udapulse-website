import type { Metadata, Viewport } from 'next';
import { Outfit } from 'next/font/google';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { SITE } from '@/lib/site';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-outfit',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'UDA Pulse: track your UDAs, pay and tax', template: '%s | UDA Pulse' },
  description:
    'UDA Pulse is an iPhone app that tracks your NHS UDAs against your target and your private income and pay, day by day, with an estimate of the tax to set aside.',
  applicationName: SITE.name,
  authors: [{ name: SITE.author.name, url: SITE.author.url }],
};

export const viewport: Viewport = {
  themeColor: '#E8EEF5',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={outfit.variable}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
