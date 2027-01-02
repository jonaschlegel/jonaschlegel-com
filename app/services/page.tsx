import { connection } from 'next/server';
import { mailSettings } from '../lib/contact-server';
import type { Metadata } from 'next';
import { generateSEOMetadata } from '../lib/seo';
import ServicesContent from './ServicesContent';

/** SEO metadata for the Services page. */
export const metadata: Metadata = generateSEOMetadata({
  title: 'Illustration and web development',
  description:
    'Illustration and web development for researchers, museums and publishers.',
  canonical: 'https://jonaschlegel.com/services',
  keywords: [
    'archaeological illustration',
    'archaeological drawing',
    'archaeological sketching',
    'archaeology journaling',
    'archaeology ink drawing',
    'archaeology web development',
    'archaeology web design',
    'visual science communication',
    'archaeology website',
    'archaeology fullstack developer',
    'visual science communication archaeology',
    'archaeology painting',
    'freelance archaeological illustrator',
    'heritage web development',
    'digital archaeology platforms',
    'landscape archaeology data visualisation',
    'CIDOC CRM data modelling',
    'reconstruction drawing',
    'photogrammetry archaeology',
    'archaeology brand identity',
    'archaeological illustration freelance',
    'science communication archaeology',
  ],
  ogType: 'website',
});

const servicesStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'archaeoINK – Archaeological Illustration & Archaeology Web Development',
  url: 'https://jonaschlegel.com/services',
  description:
    'Archaeological illustration and web development by Jona Schlegel.',
  provider: {
    '@type': 'Person',
    name: 'Jona Schlegel',
    url: 'https://jonaschlegel.com',
    jobTitle: 'Archaeological Illustrator & Archaeology Web Developer',
  },
  areaServed: 'Worldwide',
  serviceType: [
    'Visual Communication for Archaeology',
    'Digital Heritage Product Design and Development',
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Visual Communication & Digital Heritage Services',
    itemListElement: [
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Visual Communication',
          description:
            'Drawings of finds, archaeological reconstructions and journal covers.',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Web development',
          description:
            'Websites, interactive maps and searchable collections for research teams and museums.',
        },
      },
    ],
  },
};

/** Services page component. */
export default async function ServicesPage() {
  await connection();
  return (
    <>
      <ServicesContent canSend={Boolean(mailSettings())} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(servicesStructuredData),
        }}
      />
    </>
  );
}
