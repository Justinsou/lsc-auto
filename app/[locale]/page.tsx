import { notFound } from 'next/navigation';
import { Footer } from '@/components/layout/Footer';
import { Preloader } from '@/components/layout/Preloader';
import { About } from '@/components/sections/About';
import { BeforeAfterGallery } from '@/components/sections/BeforeAfterGallery';
import { Faq } from '@/components/sections/Faq';
import { FinalCta } from '@/components/sections/FinalCta';
import { Hero } from '@/components/sections/Hero';
import { Inspection } from '@/components/sections/Inspection';
import { Promises } from '@/components/sections/Promises';
import { Report } from '@/components/sections/Report';
import { Services } from '@/components/sections/Services';
import { getDict, isLocale } from '@/lib/i18n';
import { SITE } from '@/lib/site';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AutoRepair',
    name: SITE.name,
    founder: SITE.owner,
    description: t.meta.description,
    areaServed: SITE.city,
    address: { '@type': 'PostalAddress', addressLocality: 'Montréal', addressRegion: 'QC', addressCountry: 'CA' },
    url: `${SITE.url}/${locale}`,
  };

  return (
    <>
      <Preloader />
      <main id="contenu">
        <Hero t={t.hero} locale={locale} />
        <BeforeAfterGallery t={t.gallery} locale={locale} />
        <Inspection t={t.inspection} locale={locale} />
        <Report t={t.report} locale={locale} />
        <Services t={t.services} g={t.gallery} locale={locale} />
        <About t={t.about} />
        <Promises t={t.promises} />
        <Faq t={t.faq} locale={locale} />
        <FinalCta t={t.cta} locale={locale} />
      </main>
      <Footer t={t.footer} nav={t.nav} locale={locale} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
