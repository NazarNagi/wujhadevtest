import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from '@/components/providers';
import './globals.css';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Wujha - Discover Saudi Arabia with Local Expert Guides',
    template: '%s | Wujha',
  },
  description:
    'Explore the beauty of Saudi Arabia with certified local guides. Book authentic tours, cultural experiences, and adventure trips across the Kingdom.',
  keywords: [
    'Saudi Arabia tourism',
    'local guides',
    'tour booking',
    'travel experiences',
    'KSA tours',
    'adventure trips',
    'cultural tours',
    'AlUla',
    'Riyadh',
    'Jeddah',
  ],
  authors: [{ name: 'Wujha' }],
  creator: 'Wujha',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://wujha.com',
    siteName: 'Wujha',
    title: 'Wujha - Discover Saudi Arabia with Local Expert Guides',
    description:
      'Explore the beauty of Saudi Arabia with certified local guides. Book authentic tours and experiences.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Wujha - Saudi Arabia Tours',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wujha - Discover Saudi Arabia',
    description: 'Explore Saudi Arabia with certified local guides',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-white font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

