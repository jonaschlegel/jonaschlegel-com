import type { Metadata } from 'next';
import ProjectsGrid, { type ProjectOverview } from '../components/ProjectsGrid';
import { projectsData } from '../data/content';
import { generateSEOMetadata } from '../lib/seo';

/** SEO metadata for the Projects page. */
export const metadata: Metadata = generateSEOMetadata({
  title: 'Selected Projects',
  description:
    'Jona Schlegel’s fieldwork, illustrations and research software.',
  canonical: 'https://jonaschlegel.com/projects',
  keywords: [
    'archaeological illustration portfolio',
    'archaeological illustration projects',
    'archaeological cover art projects',
    'archaeological drawing portfolio',
    'archaeological sketching portfolio',
    'archaeology journaling portfolio',
    'archaeology ink drawing portfolio',
    'archaeology web design portfolio',
    'archaeology web design projects',
    'archaeology knowledge management projects',
    'archaeology web development portfolio',
    'visual science communication portfolio',
    'landscape archaeology projects',
    'digital heritage web development',
    'CIDOC CRM data model',
    'digital archaeology platforms',
    'archaeological research projects',
    'archaeology website examples',
  ],
  ogType: 'website',
});

/** Projects listing page showing all portfolio items with structured data. */
export default function ProjectsPage() {
  const visibleProjects = projectsData.projectsList;
  const projectOverviews: ProjectOverview[] = visibleProjects.map((project) => {
    const services = project.services.join(' ').toLowerCase();
    const category = services.includes('web development')
      ? 'Digital'
      : services.includes('illustration')
        ? 'Visual'
        : 'Research';

    return {
      id: project.id,
      name: project.name,
      slug: project.slug,
      image: project.image,
      description: project.description,
      role: project.role,
      year: project.year,
      category,
    };
  });

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Archaeological Illustration & Web Development Portfolio - Jona Schlegel',
    description:
      'Portfolio of archaeological illustration, archaeology web development, and visual science communication projects',
    url: 'https://jonaschlegel.com/projects',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: visibleProjects.length,
      itemListElement: visibleProjects.map((project, index) => ({
        '@type': 'CreativeWork',
        position: index + 1,
        name: project.name,
        description: project.description,
        url: `https://jonaschlegel.com/projects/${project.slug}`,
        image:
          typeof project.image === 'object' && 'src' in project.image
            ? `https://jonaschlegel.com${(project.image as { src: string }).src}`
            : `https://jonaschlegel.com${String(project.image)}`,
      })),
    },
  };

  return (
    <div className="container mx-auto px-4">
      <header className="pb-10 pt-12 md:pt-20">
        <h1>Projects</h1>
      </header>

      <ProjectsGrid projects={projectOverviews} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
    </div>
  );
}
