import fs from 'node:fs/promises';
import path from 'node:path';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Fragment } from 'react';
import CvMap from '../components/CvMap';
import CvTabs from '../components/CvTabs';
import IllustrationBand from '../components/IllustrationBand';
import { jonaConferenceImage } from '../data/content';
import { highlights } from '../data/impact-records';
import { publishable } from '../data/impact-model';
import impactData from '../data/impact.json';
import { generateSEOMetadata } from '../lib/seo';

/** SEO metadata for the CV page. */
export const metadata: Metadata = generateSEOMetadata({
  title: 'CV',
  description:
    'CV of Jona Schlegel – archaeological illustrator, visual science communicator, and web developer. Experience in archaeological drawing, full-stack development, and digital heritage platforms.',
  canonical: 'https://jonaschlegel.com/cv',
  keywords: [
    'archaeological illustrator CV',
    'archaeology web developer resume',
    'freelance archaeological illustrator',
    'archaeology web development experience',
    'visual science communication',
    'archaeology fullstack developer',
    'archaeological drawing experience',
    'publications archaeology',
  ],
  ogType: 'profile',
});

interface Job {
  id: string;
  title: string;
  organization: string;
  startDate: string;
  endDate?: string;
  location: string;
  description: string;
  url?: string;
}

interface Education {
  id: string;
  degree: string;
  institution: string;
  startDate: string;
  endDate?: string;
  location: string;
  description: string;
  url?: string;
}

interface Publication {
  displayDate?: string;
  linkLabel?: string;
  title: string;
  type: string;
  date: string;
  authors: string[];
  url: string;
  conference?: string;
  details?: string;
}

/** CV page displaying work experience, education, publications, and an interactive map. */
const CvPage = async () => {
  const workPath = path.join(process.cwd(), 'app/data/cv/work-experience.json');
  const educationPath = path.join(
    process.cwd(),
    'app/data/cv/educational-experience.json',
  );
  const publicationsPath = path.join(
    process.cwd(),
    'app/data/cv/publications.json',
  );

  const workExperience: Job[] = JSON.parse(await fs.readFile(workPath, 'utf8'));
  const educationalExperience: Education[] = JSON.parse(
    await fs.readFile(educationPath, 'utf8'),
  );
  const bibliography: Publication[] = JSON.parse(
    await fs.readFile(publicationsPath, 'utf8'),
  );
  const publications: Publication[] = [
    ...bibliography.filter((item) => publishable({ ...item, source: 'cv' })),
    ...highlights.map((item) => ({
      title: item.title,
      type: item.category,
      details: item.description,
      // Place ranges in the final year while keeping the original date visible.
      date:
        item.date.includes('–') || item.date.startsWith('From ')
          ? item.date.slice(-4)
          : item.date,
      displayDate: item.date,
      authors: [],
      url: item.url ?? '',
      linkLabel: 'Learn more',
    })),
    ...impactData.guestAppearances.map((episode) => ({
      title: episode.title,
      type: 'Podcast guest',
      date: episode.date,
      conference: episode.show,
      authors: [],
      url: episode.url,
      linkLabel: 'Listen to episode',
    })),
  ];
  const completedEducation = educationalExperience.filter(
    (education) =>
      !/not (completed|finished)/i.test(
        `${education.degree} ${education.description}`,
      ),
  );

  const parseDate = (dateStr: string): Date => {
    if (dateStr.toLowerCase() === 'present') {
      return new Date();
    }
    return new Date(dateStr);
  };

  const getPublicationKey = (publication: Publication): string => {
    return [
      publication.date,
      publication.title,
      publication.url,
      publication.authors.join(','),
    ].join('::');
  };

  const publicationOrder = new Map(
    publications.map((publication, index) => [
      getPublicationKey(publication),
      index,
    ]),
  );

  const comparePublications = (a: Publication, b: Publication): number => {
    const dateDifference =
      parseDate(b.date).getTime() - parseDate(a.date).getTime();

    if (dateDifference !== 0) {
      return dateDifference;
    }

    return (
      (publicationOrder.get(getPublicationKey(b)) ?? -1) -
      (publicationOrder.get(getPublicationKey(a)) ?? -1)
    );
  };

  const allYearsSet = new Set<number>();
  const collectYears = (startDate: Date, endDate: Date) => {
    const years = [];
    const startYear = startDate.getFullYear();
    const endYear = endDate.getFullYear();

    for (let year = startYear; year <= endYear; year++) {
      years.push(year);
      allYearsSet.add(year);
    }

    return years;
  };

  type Entry = {
    id: string;
    type: 'work' | 'education';
    data: Job | Education;
    years: number[];
    startDate: Date;
    endDate: Date;
  };

  const workEntries: Entry[] = workExperience.map((job, index) => {
    const startDate = parseDate(job.startDate);
    const endDate = parseDate(job.endDate || 'Present');
    const years = collectYears(startDate, endDate);
    return {
      id: `work-${index}`,
      type: 'work',
      data: job,
      years,
      startDate,
      endDate,
    };
  });

  const educationEntries: Entry[] = educationalExperience.map((edu, index) => {
    const startDate = parseDate(edu.startDate);
    const endDate = parseDate(edu.endDate || 'Present');
    const years = collectYears(startDate, endDate);
    return {
      id: `education-${index}`,
      type: 'education',
      data: edu,
      years,
      startDate,
      endDate,
    };
  });

  for (const publication of publications) {
    const year = Number(publication.date.match(/\d{4}/)?.[0]);
    if (Number.isFinite(year)) allYearsSet.add(year);
  }

  const sortEntriesByDate = (a: Entry, b: Entry) => {
    const yearDiff = b.startDate.getFullYear() - a.startDate.getFullYear();
    if (yearDiff !== 0) {
      return yearDiff;
    }
    return b.startDate.getMonth() - a.startDate.getMonth();
  };

  const sortedWorkEntries = workEntries.sort(sortEntriesByDate);
  const sortedEducationEntries = educationEntries.sort(sortEntriesByDate);
  const currentWorkEntries = sortedWorkEntries.filter(
    (entry) =>
      ((entry.data as Job).endDate || 'Present').toLowerCase() === 'present',
  );
  const completedWorkEntries = sortedWorkEntries.filter(
    (entry) =>
      ((entry.data as Job).endDate || 'Present').toLowerCase() !== 'present',
  );

  const allYears = Array.from(allYearsSet).sort((a, b) => b - a);

  type TimelineEntry = {
    entry: Entry;
    layer: number;
  };

  type ColumnTimeline = {
    [year: number]: TimelineEntry[];
  };

  const workTimeline: ColumnTimeline = {};
  const educationTimeline: ColumnTimeline = {};

  allYears.forEach((year) => {
    workTimeline[year] = [];
    educationTimeline[year] = [];
  });

  const assignLayers = (entries: Entry[], timeline: ColumnTimeline) => {
    entries.forEach((entry) => {
      entry.years.forEach((year) => {
        const yearEntries = timeline[year];
        let layer = 0;
        const isLayerOccupied = (
          checkLayer: number,
          entriesInYear: TimelineEntry[],
        ) => {
          return entriesInYear.some((e) => e.layer === checkLayer);
        };

        while (yearEntries && isLayerOccupied(layer, yearEntries)) {
          layer++;
        }
        if (yearEntries) {
          yearEntries.push({ entry, layer });
        }
      });
    });
  };

  assignLayers(sortedWorkEntries, workTimeline);
  assignLayers(sortedEducationEntries, educationTimeline);

  const totalLayersPerYear: { [year: number]: number } = {};
  allYears.forEach((year) => {
    const workLayers =
      workTimeline[year] && workTimeline[year].length > 0
        ? Math.max(...workTimeline[year].map((e) => e.layer)) + 1
        : 0;
    const educationLayers =
      (educationTimeline[year]?.length ?? 0) > 0
        ? Math.max(...(educationTimeline[year] ?? []).map((e) => e.layer)) + 1
        : 0;
    totalLayersPerYear[year] = Math.max(workLayers, educationLayers, 1);
  });

  const yearRowStart: { [year: number]: number } = {};
  let currentRow = 2;
  allYears.forEach((year) => {
    yearRowStart[year] = currentRow;
    currentRow += totalLayersPerYear[year] ?? 0;
  });

  const cvStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: 'CV – Jona Schlegel',
    url: 'https://jonaschlegel.com/cv',
    mainEntity: {
      '@type': 'Person',
      name: 'Jona Schlegel',
      jobTitle:
        'Archaeological Illustrator, Visual Science Communicator & Archaeology Web Developer',
      url: 'https://jonaschlegel.com',
      alumniOf: [
        {
          '@type': 'EducationalOrganization',
          name: 'HTW Berlin – University of Applied Sciences',
          url: 'https://krg.htw-berlin.de/',
        },
      ],
      knowsAbout: [
        'Archaeological Illustration',
        'Archaeology Web Development',
        'Visual Science Communication',
        'Full-stack Web Development',
        'Digital Heritage',
        'Landscape Archaeology',
        'Geophysical Prospection',
      ],
      hasCredential: completedEducation.map((edu) => ({
        '@type': 'EducationalOccupationalCredential',
        name: edu.degree,
        credentialCategory: 'degree',
        recognizedBy: {
          '@type': 'EducationalOrganization',
          name: edu.institution,
        },
      })),
      hasOccupation: workExperience.slice(0, 5).map((job) => ({
        '@type': 'Occupation',
        name: job.title,
        description: job.description,
        occupationLocation: {
          '@type': 'Place',
          name: job.location,
        },
      })),
    },
  };

  return (
    <>
      <div className="min-h-screen py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-full md:size-24">
                <Image
                  src={jonaConferenceImage}
                  alt="Jona presenting at an academic conference"
                  fill
                  className="object-cover"
                  sizes="96px"
                />
              </div>
              <div>
                <h1 className="text-4xl font-bold mb-4">Curriculum Vitae</h1>
                <p className="text-lg text-gray-600 max-w-3xl">
                  Comprehensive overview of my professional journey in
                  archaeological research, science communication, and education.
                  Explore my academic background, professional experience, and
                  key contributions to the field of archaeology.
                </p>
                <Link
                  href="/impact"
                  className="mt-3 inline-block text-sm text-primary-green underline"
                >
                  Explore the impact dashboard
                </Link>
              </div>
            </div>
          </header>

          {/* CV Map */}
          <div className="mb-8">
            <CvMap
              workExperience={workExperience}
              educationalExperience={educationalExperience}
            />
          </div>

          <IllustrationBand seed={99} />

          {/* Mobile Tabs */}
          <div className="block md:hidden mt-8">
            <CvTabs
              workEntries={workEntries.map((entry) => ({
                id: entry.id,
                data: entry.data as Job,
              }))}
              educationEntries={educationEntries.map((entry) => ({
                id: entry.id,
                data: entry.data as Education,
              }))}
              publications={[...publications].sort(comparePublications)}
            />
          </div>

          {/* Desktop version with grid */}
          <div
            className="hidden md:grid gap-1 mt-8"
            style={{
              gridTemplateColumns: '100px 1fr 1fr 1fr',
              gridTemplateRows: `repeat(${currentRow - 1}, auto)`,
            }}
          >
            {/* Column headers */}
            <div className="font-bold text-xl" />
            <h2 className="font-bold text-xl">Work</h2>
            <h2 className="font-bold text-xl">Education</h2>
            <h2 className="font-bold text-xl">
              Publications &amp; Contributions
            </h2>

            {/* Render year labels */}
            {allYears.map((year) => (
              <div
                key={`year-${year}`}
                className="border-t border-gray-200 py-2 text-primary-dark font-bold"
                style={{
                  gridColumn: 1,
                  gridRow: `${yearRowStart[year]} / span ${totalLayersPerYear[year]}`,
                }}
              >
                {year}
              </div>
            ))}

            {/* Render work entries */}
            {currentWorkEntries.length > 0 &&
              (() => {
                const newestEndYear = Math.max(
                  ...currentWorkEntries.map((entry) =>
                    entry.endDate.getFullYear(),
                  ),
                );
                const earliestStartYear = Math.min(
                  ...currentWorkEntries.map((entry) =>
                    entry.startDate.getFullYear(),
                  ),
                );
                const rowStart = yearRowStart[newestEndYear] ?? 0;
                const rowEnd =
                  (yearRowStart[earliestStartYear] ?? 0) +
                  (totalLayersPerYear[earliestStartYear] ?? 1);

                return (
                  <div
                    className="rounded-lg bg-gray-50 p-2 shadow"
                    style={{
                      gridColumn: 2,
                      gridRow: `${rowStart} / ${rowEnd}`,
                    }}
                  >
                    <div
                      className="flex flex-col gap-6"
                      style={{ position: 'sticky', top: '10px' }}
                    >
                      {currentWorkEntries.map((entry) => {
                        const job = entry.data as Job;

                        return (
                          <div
                            key={`current-work-${entry.id}`}
                            className="bg-transparent"
                          >
                            <h3 className="text-sm font-semibold text-gray-900">
                              {job.title} at {job.organization}
                            </h3>
                            <p className="text-xs text-gray-700">
                              {job.startDate} - {job.endDate || 'Present'} |{' '}
                              {job.location}
                            </p>
                            <p className="text-gray-700">{job.description}</p>
                            {job.url && (
                              <a
                                href={job.url}
                                className="text-xs text-primary-accent underline"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                View Project or Institution
                              </a>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

            {completedWorkEntries.map((entry) => {
              const startYear = entry.startDate.getFullYear();
              const endYear = entry.endDate.getFullYear();
              const rowStart =
                (yearRowStart[startYear] ?? 0) +
                (workTimeline[startYear]?.find((e) => e.entry.id === entry.id)
                  ?.layer ?? 0) +
                1;
              const rowEnd =
                (yearRowStart[endYear] ?? 0) +
                (workTimeline[endYear]?.find((e) => e.entry.id === entry.id)
                  ?.layer ?? 0);

              return (
                <div
                  key={`work-${entry.id}`}
                  style={{
                    gridColumn: 2,
                    gridRow: `${rowStart} / ${rowEnd}`,
                  }}
                  className="p-2 rounded-lg shadow bg-gray-50"
                >
                  <div
                    style={{
                      position: 'sticky',
                      top: '10px',
                    }}
                  >
                    <h3 className="font-semibold text-gray-900 text-sm">
                      {(entry.data as Job).title} at{' '}
                      {(entry.data as Job).organization}
                    </h3>
                    <p className="text-xs text-gray-700">
                      {(entry.data as Job).startDate} -{' '}
                      {(entry.data as Job).endDate || 'Present'} |{' '}
                      {(entry.data as Job).location}
                    </p>
                    <p className="text-gray-700">
                      {(entry.data as Job).description}
                    </p>
                    {entry.data.url && (
                      <a
                        href={(entry.data as Job).url}
                        className="text-primary-accent underline text-xs"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Project or Institution
                      </a>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Render education entries */}
            {sortedEducationEntries.map((entry) => {
              const startYear = entry.startDate.getFullYear();
              const endYear = entry.endDate.getFullYear();
              const startLayer =
                educationTimeline[startYear]?.find(
                  (e) => e.entry.id === entry.id,
                )?.layer ?? 0;
              const rowStart = (yearRowStart[startYear] ?? 0) + startLayer + 1;
              const endLayer =
                educationTimeline[endYear]?.find((e) => e.entry.id === entry.id)
                  ?.layer ?? 0;
              const rowEnd = (yearRowStart[endYear] ?? 0) + endLayer;

              return (
                <div
                  key={`education-${entry.id}`}
                  style={{
                    gridColumn: 3,
                    gridRow: `${rowStart} / ${rowEnd}`,
                  }}
                  className="p-2 rounded-lg shadow bg-gray-50"
                >
                  <div
                    style={{
                      position: 'sticky',
                      top: '10px',
                    }}
                  >
                    <h3 className="font-semibold text-gray-900 text-sm">
                      {(entry.data as Education).degree} at{' '}
                      {(entry.data as Education).institution}
                    </h3>
                    <p className="text-xs text-gray-700 my-2">
                      {(entry.data as Education).startDate} -{' '}
                      {(entry.data as Education).endDate || 'Present'} |{' '}
                      {(entry.data as Education).location}
                    </p>
                    <p className="text-gray-700">
                      {(entry.data as Education).description}
                    </p>
                    {entry.data.url && (
                      <a
                        href={(entry.data as Education).url}
                        className="text-primary-accent underline text-xs"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Department
                      </a>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Render publications */}
            {allYears.map((year) => {
              const yearPublications = publications
                .filter((pub) => Number(pub.date.match(/\d{4}/)?.[0]) === year)
                .sort(comparePublications);

              return (
                <Fragment key={`pubs-${year}`}>
                  {/* Publications Column */}
                  <div
                    style={{
                      gridColumn: 4,
                      gridRow: `${yearRowStart[year]} / span ${totalLayersPerYear[year]}`,
                    }}
                    className="flex flex-col gap-2"
                  >
                    {yearPublications.map((pub) => (
                      <div
                        key={`publication-${getPublicationKey(pub)}`}
                        className="p-2 rounded-lg shadow bg-gray-50"
                      >
                        <h3 className="font-semibold text-gray-900 text-sm">
                          {pub.title}
                        </h3>
                        <div className="text-xs uppercase my-2 text-gray-700">
                          {pub.type}
                        </div>
                        <div className="text-xs text-gray-700">
                          {pub.displayDate ?? pub.date}
                          {pub.authors.length > 0 &&
                            ` | ${pub.authors.join(', ')}`}
                        </div>
                        {pub.conference && (
                          <p className="mt-1 text-xs text-gray-700">
                            {pub.conference}
                          </p>
                        )}
                        {pub.details && (
                          <p className="mt-1 text-xs text-gray-700">
                            {pub.details}
                          </p>
                        )}
                        {pub.url && (
                          <a
                            href={pub.url}
                            className="text-primary-accent underline text-xs"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {pub.linkLabel ?? 'View Publication'}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(cvStructuredData),
        }}
      />
    </>
  );
};

export default CvPage;
