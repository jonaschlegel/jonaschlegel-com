import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { ProjectType } from '../../../types/global';
import Link from 'next/link';
import ImageGallery from '../../components/ImageGallery';
import { projectsData } from '../../data/content';
import { generateProjectOGImageUrl } from '../../lib/og-utils';
import {
  generateBreadcrumbStructuredData,
  generateCreativeWorkStructuredData,
} from '../../lib/seo';

interface ProjectPageProps {
  params: Promise<Params>;
}

interface Params {
  slug: string;
}

export function generateStaticParams(): Array<{ slug: string }> {
  return projectsData.projectsList.map((project) => ({
    slug: project.slug,
  }));
}

/** Generates dynamic SEO metadata for an individual project page. */
export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const slug = (await params).slug;
  const project: ProjectType | undefined = projectsData.projectsList.find(
    (proj) => proj.slug === slug,
  );

  if (!project) {
    return {
      title: 'Project Not Found',
      description: 'The requested project could not be found.',
    };
  }

  const projectTitle = `${project.name} | Jona Schlegel`;
  const projectDescription = project.description;

  // Create OG image URL with project data
  const ogImageUrl = generateProjectOGImageUrl({
    title: project.name,
    description: project.description,
    services: project.services,
  });

  return {
    title: { absolute: projectTitle },
    description: projectDescription,
    keywords: [
      project.name.toLowerCase(),
      ...project.services.map((s) => s.toLowerCase()),
      ...project.tools.map((t) => t.toLowerCase()),
      ...(project.location ? [project.location.toLowerCase()] : []),
    ],
    openGraph: {
      title: projectTitle,
      description: projectDescription,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${project.name} - Archaeological Project by Jona Schlegel`,
        },
      ],
      type: 'article',
      authors: ['Jona Schlegel'],
      section: 'Projects',
    },
    twitter: {
      card: 'summary_large_image',
      title: projectTitle,
      description: projectDescription,
      images: [ogImageUrl],
      creator: '@jonaschlegel',
    },
    alternates: {
      canonical: `https://jonaschlegel.com/projects/${slug}`,
    },
  };
}

/** Individual project page displaying details, images, and MDX content. */
export default async function ProjectPage({ params }: ProjectPageProps) {
  const slug = (await params).slug;
  const project: ProjectType | undefined = projectsData.projectsList.find(
    (proj) => proj.slug === slug,
  );

  if (!project) {
    notFound();
    return null;
  }

  const infoItems: { label: string; value: string }[] = [
    ...(project.institution
      ? [
          {
            label:
              slug === 'roman-burial'
                ? 'Journal'
                : slug === 'pastrace'
                  ? 'Client'
                  : 'Institution',
            value: project.institution,
          },
        ]
      : []),
    { label: 'Role', value: project.role },
    ...(project.duration
      ? [{ label: 'Duration', value: project.duration }]
      : []),
    { label: 'Tools', value: project.tools.join(', ') },
    { label: 'Date', value: project.year },
    ...(project.location
      ? [{ label: 'Location', value: project.location }]
      : []),
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      <Link className="work-back" href="/projects">
        ← All projects
      </Link>

      {/* Header */}
      <header className="mb-10">
        <h1 className="mb-3 text-3xl font-bold md:text-4xl">{project.name}</h1>
        <p className="max-w-3xl text-lg text-neutral-600 leading-relaxed">
          {project.description}
        </p>
      </header>

      {/* Image + Info table */}
      <div className="mb-12 grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden">
          <Image
            src={project.image}
            alt={`${project.name} – ${project.description}`}
            width={800}
            height={500}
            className="h-auto w-full object-cover"
            priority
          />
        </div>
        <div className="flex flex-col justify-center">
          <p className="mb-5 max-w-prose leading-relaxed">{project.outcome}</p>
          <dl>
            {infoItems.map((item) => (
              <div key={`info-${item.label}`} className="flex gap-4 py-1">
                <dt className="w-28 shrink-0 text-sm text-neutral-600">
                  {item.label}
                </dt>
                <dd className="text-sm text-neutral-800">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Gallery */}
      {project.galleryImages && project.galleryImages.length > 0 && (
        <section className="mb-12">
          <h2 className="sr-only">Gallery</h2>
          <ImageGallery images={project.galleryImages} />
        </section>
      )}

      {/* Publications */}
      {project.publications && project.publications.length > 0 && (
        <section className="mb-12 max-w-3xl">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary-green">
            Related reading
          </h2>
          <ul className="space-y-3">
            {project.publications.map((pub) => (
              <li
                key={`pub-${pub.title.slice(0, 30).replace(/\s+/g, '-')}`}
                className="text-sm text-neutral-700"
              >
                {pub.url ? (
                  <a
                    href={pub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-primary-green underline-offset-2 hover:text-primary-green"
                  >
                    {pub.title}
                  </a>
                ) : (
                  <span>{pub.title}</span>
                )}
                <span className="text-neutral-600"> — {pub.venue}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* External Link */}
      {project.externalUrl &&
        !project.publications?.some(
          (pub) => pub.url === project.externalUrl,
        ) && (
          <section className="mb-12 max-w-3xl">
            <a
              href={project.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="book-action"
            >
              Open project
              <span aria-hidden="true">↗</span>
            </a>
          </section>
        )}

      {/* CreativeWork Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateCreativeWorkStructuredData({
              title: project.name,
              description: project.description,
              url: `https://jonaschlegel.com/projects/${slug}`,
              imageUrl: generateProjectOGImageUrl({
                title: project.name,
                description: project.description,
                services: project.services,
              }),
              keywords: [...project.services, ...project.tools],
            }),
          ).replace(/</g, '\u003c'),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateBreadcrumbStructuredData([
              { name: 'Home', url: 'https://jonaschlegel.com' },
              { name: 'Projects', url: 'https://jonaschlegel.com/projects' },
              { name: project.name },
            ]),
          ).replace(/</g, '\u003c'),
        }}
      />
    </div>
  );
}
