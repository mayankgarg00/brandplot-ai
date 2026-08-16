import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { DemoTourProvider } from '@/context/DemoTourContext';
import { DemoTourOverlay } from '@/components/demo/DemoTour';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    template: '%s | BrandPilot AI',
    default: 'BrandPilot AI — Autonomous Social Media Operations',
  },
  description:
    'BrandPilot AI autonomously manages your brand\'s social media presence — from strategy to content creation, scheduling, engagement, and continuous learning.',
  keywords: ['social media AI', 'autonomous marketing', 'AI content generation', 'brand management'],
  authors: [{ name: 'BrandPilot AI' }],
  robots: 'noindex,nofollow',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={inter.className}>
        <DemoTourProvider>
          {children}
          <DemoTourOverlay />
        </DemoTourProvider>
      </body>
    </html>
  );
}
