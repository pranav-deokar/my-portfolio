import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/fraunces/index.css';
import '@fontsource-variable/inter/index.css';
import '@fontsource/jetbrains-mono/400.css';
import '@/styles/globals.css';
import { Analytics } from '@vercel/analytics/react';

export const metadata: Metadata = {
  metadataBase: new URL('https://pranavdeokar.in'),
  title: 'Pranav Deokar | AI and software engineer',
  description:
    'AI and software engineer building LLM evaluation tooling, agentic applications and data pipelines. Nexus, FinPilot AI, AquaSweep and transformer fault prediction.',
  keywords: ['Pranav Deokar', 'AI/ML engineer', 'data engineering', 'analytics engineering', 'computer vision', 'agentic AI', 'Next.js', 'Python'],
  authors: [{ name: 'Pranav Balasaheb Deokar' }],
  openGraph: {
    title: 'Pranav Deokar | Computer engineer',
    description: 'Edge AI, agentic software and data-driven systems.',
    type: 'website',
    locale: 'en_US',
    url: 'https://pranavdeokar.in',
  },
  twitter: { card: 'summary_large_image', title: 'Pranav Deokar | Computer engineer', description: 'Edge AI, agentic software and data-driven systems.' },
  robots: { index: true, follow: true },
  icons: { icon: '/favicon.png' },
};

export const viewport: Viewport = { themeColor: '#05060a', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
