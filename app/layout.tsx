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

const SITE_TITLE =
  'LingoBridge — Clases de inglés online 1 a 1 por suscripción mensual';
const SITE_DESCRIPTION =
  'Clases privadas de inglés online 1 a 1 con profesores certificados y horarios flexibles. Reserva tu clase de prueba y empieza a hablar con confianza.';
const OG_IMAGE_ALT = 'LingoBridge — Clases privadas de inglés 1 a 1';
const OG_IMAGE_PATH = '/og-image.jpg';
const DEFAULT_SITE_URL =
  'https://ais-pre-x7gk3z4hrqluxyx73qvek5-755103144097.us-east1.run.app';

function resolveMetadataBase(): URL {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.APP_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    DEFAULT_SITE_URL,
  ];

  for (const raw of candidates) {
    const trimmed = raw?.trim();
    if (!trimmed || trimmed === 'MY_APP_URL') continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return new URL(parsed.origin);
      }
    } catch {
      // Ignore invalid URL candidate and try next fallback
    }
  }

  return new URL(DEFAULT_SITE_URL);
}

export function generateMetadata(): Metadata {
  const metadataBase = resolveMetadataBase();
  const canonicalUrl = metadataBase.toString();

  return {
    metadataBase,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    alternates: {
      canonical: '/',
    },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon.png', type: 'image/png', sizes: '512x512' },
      ],
      shortcut: '/favicon.ico',
      apple: [{ url: '/apple-icon.png', type: 'image/png', sizes: '180x180' }],
    },
    openGraph: {
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      url: canonicalUrl,
      siteName: 'LingoBridge',
      locale: 'es_ES',
      type: 'website',
      images: [
        {
          url: OG_IMAGE_PATH,
          width: 1200,
          height: 630,
          type: 'image/jpeg',
          alt: OG_IMAGE_ALT,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      images: [
        {
          url: OG_IMAGE_PATH,
          alt: OG_IMAGE_ALT,
        },
      ],
    },
  };
}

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
