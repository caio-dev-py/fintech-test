import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import ThemeInitializer from '@/components/ui/ThemeInitializer';
import ToastContainer from '@/components/ui/Toast';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'NovaPay — Sua Fintech Moderna',
  description:
    'Gerencie suas finanças com segurança e simplicidade. Transferências instantâneas, dashboard inteligente e controle total.',
  keywords: ['fintech', 'pagamentos', 'transferências', 'dashboard', 'finanças'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-300`}>
        <ThemeInitializer />
        <ToastContainer />
        {children}
      </body>
    </html>
  );
}
