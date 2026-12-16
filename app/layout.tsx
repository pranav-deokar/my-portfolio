import type { Metadata } from 'next';
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import '@/styles/globals.css';
import { Analytics } from "@vercel/analytics/react"
const inter = Inter({ subsets: ['latin'], variable: '--font-body' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-display' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'Pranav Deokar | Intelligence, engineered.',
  description: 'Final-year Computer Engineering student (AI/ML Honours) building AI systems, data analytics and software. CGPA: 8.98/10.',
  keywords: [
    'Pranav Deokar',
    'Full-Stack Developer',
    'AI/ML Engineer',
    'Computer Science',
    'React Developer',
    'Next.js',
    'Python',
    'JavaScript',
    'Machine Learning',
    'Web Development',
  ],
  authors: [{ name: 'Pranav Balasaheb Deokar' }],
  openGraph: {
    title: 'Pranav Deokar | AI, Data & Software',
    description: 'AI/ML, data analytics, applied research and AI-native software engineering.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pranav Deokar | AI, Data & Software',
    description: 'AI/ML, data analytics, applied research and AI-native software engineering.',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
        {children}
         <Analytics />
      </body>
    </html>
  );
}
