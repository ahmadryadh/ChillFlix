import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
  variable: '--font-dm-sans',
});

export const metadata: Metadata = {
  title: 'CHILLFLIX — Tonton & Download Film Terpopuler',
  description: 'Streaming ribuan film dan serial terbaru kapan saja, di mana saja. Premium dark-mode streaming service.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${dmSans.variable} h-full antialiased`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className="min-h-full bg-[#0a0a0a] text-white flex flex-col font-sans select-none scroll-smooth">
        {children}
      </body>
    </html>
  );
}
