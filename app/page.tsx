import type { Metadata } from 'next';
import ArchiveGrid from './components/ArchiveGrid';
import ArchiveIntroduction from './components/ArchiveIntroduction';
import {
  allWorkAssets,
  archiveAssets,
  landingPageAssets,
} from './content/archive-assets';
import {
  getFeaturedArchiveItems,
  toArchiveGridItems,
} from './content/archive-grid';
import { visualWorks } from './content/works';

export const metadata: Metadata = {
  title: 'Jona Schlegel | Archaeology and illustration',
  description:
    'Drawings, maps and research websites by Jona Schlegel, archaeologist and illustrator.',
  alternates: { canonical: 'https://jonaschlegel.com' },
};

const featuredItems = getFeaturedArchiveItems(
  toArchiveGridItems(
    [...landingPageAssets, ...allWorkAssets, ...archiveAssets],
    visualWorks,
  ),
);

export default function HomePage() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Jona Schlegel | Archaeology and illustration',
    description: 'Drawings, maps and research tools by Jona Schlegel.',
    url: 'https://jonaschlegel.com',
    author: {
      '@type': 'Person',
      '@id': 'https://jonaschlegel.com/#jona',
      name: 'Jona Schlegel',
    },
  };

  return (
    <div className="archive-page home-page">
      <ArchiveIntroduction title="Selected work">
        I am an archaeologist. I draw finds and excavation sites, and I build
        websites where you can search historical maps and records.
      </ArchiveIntroduction>

      <section aria-label="Selected work">
        <ArchiveGrid items={featuredItems} showLabels randomize={false} />
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
    </div>
  );
}
