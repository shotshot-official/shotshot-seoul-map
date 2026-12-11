import type { Metadata, Viewport } from 'next';
import { Libre_Franklin, Marcellus, Noto_Sans_KR } from 'next/font/google';
import './globals.css';

const marcellus = Marcellus({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-marcellus',
  display: 'swap',
});

const libreFranklin = Libre_Franklin({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-libre',
  display: 'swap',
});

const notoSansKr = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-noto-kr',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SHOTSHOT MAP — Seoul Sports, Saunas & Photo Spots',
  description:
    'Free interactive Seoul discovery atlas for international visitors and residents: local boxing clubs, gyms, traditional jjimjilbangs, and walkable photo routes.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f3eee5',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${marcellus.variable} ${libreFranklin.variable} ${notoSansKr.variable}`}
    >
      <body className="bg-[#f3eee5] text-[#2c2824] antialiased">{children}</body>
    </html>
  );
}
