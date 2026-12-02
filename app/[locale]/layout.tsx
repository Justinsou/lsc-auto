import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import '../globals.css';
import { Nav } from '@/components/layout/Nav';
import { IntroProvider } from '@/components/motion/Intro';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { getDict, isLocale, LOCALES } from '@/lib/i18n';
import { SITE } from '@/lib/site';

// Polices Fontshare : Amulya (titres) + Synonym (texte)
const FONTSHARE = 'https://api.fontshare.com/v2/css?f[]=amulya@400,700,701&f[]=synonym@400,500,600,700&display=swap';

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  return {
    metadataBase: new URL(SITE.url),
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: `/${locale}`, languages: { 'fr-CA': '/fr', 'en-CA': '/en' } },
    openGraph: {
      title: t.meta.title,
      description: t.meta.description,
      type: 'website',
      locale: locale === 'fr' ? 'fr_CA' : 'en_CA',
      images: [{ url: 'https://images.unsplash.com/photo-1486006920555-c77dcf18193c?auto=format&fit=crop&w=1200&h=630&q=80', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image' },
  };
}

export const viewport: Viewport = { themeColor: '#07111F' };

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);

  return (
    <html lang={locale === 'fr' ? 'fr-CA' : 'en-CA'}>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTSHARE} />
      </head>
      <body>
        <IntroProvider>
          <SmoothScroll>
            <Nav t={t.nav} locale={locale} />
            {children}
          </SmoothScroll>
        </IntroProvider>
      </body>
    </html>
  );
}
