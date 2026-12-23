import type { Metadata } from 'next';
import { DM_Sans, Plus_Jakarta_Sans } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LingoBridge — Clases de inglés online 1 a 1 por suscripción mensual',
  description:
    'Plataforma web que conecta estudiantes con profesores de inglés freelance mediante clases online 1 a 1 por suscripción mensual.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-icon.png', type: 'image/png', sizes: '180x180' }],
  },
  openGraph: {
    title: 'LingoBridge — Clases de inglés online 1 a 1 por suscripción mensual',
    description:
      'Plataforma web que conecta estudiantes con profesores de inglés freelance mediante clases online 1 a 1 por suscripción mensual.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LingoBridge — Clases de inglés online 1 a 1 por suscripción mensual',
    description:
      'Plataforma web que conecta estudiantes con profesores de inglés freelance mediante clases online 1 a 1 por suscripción mensual.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${plusJakartaSans.variable} ${dmSans.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-white text-slate-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900"
      >
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
