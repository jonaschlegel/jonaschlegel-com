import styles from './impact.module.css';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Metadata } from 'next';
import Link from 'next/link';
import PublicationsTimeline from '../components/impact/PublicationsTimeline';
import {
  buildCoverage,
  collectCvProjects,
  outputProfile,
} from '../data/impact-coverage';
import {
  buildPublicationTimeline,
  collectMedia,
  derivePublicationCounts,
  type PublicationRecord,
} from '../data/impact-utils';
import blog from '../data/archaeoink-blog.json';
import posts from '../data/archaeoink-posts.json';
import education from '../data/cv/educational-experience.json';
import jobs from '../data/cv/work-experience.json';
import highlights from '../data/cv/highlights.json';
import { generateImpactOGImageUrl } from '../lib/og-utils';
import { generateSEOMetadata } from '../lib/seo';

/** SEO metadata for the Impact page. */
export const metadata: Metadata = generateSEOMetadata({
  title: 'Impact',
  description:
    'Research, teaching, illustration, public writing and digital heritage projects by Jona Schlegel.',
  canonical: 'https://jonaschlegel.com/impact',
  keywords: [
    'academic impact',
    'h-index',
    'altmetrics',
    'science communication metrics',
    'archaeology researcher profile',
    'freelance academic impact',
    'researcher dashboard',
    'publication metrics',
  ],
  ogType: 'profile',
  ogImage: generateImpactOGImageUrl(),
});

/** Impact dashboard page showing multi-dimensional academic and professional impact. */
const ImpactPage = async () => {
  const dataPath = path.join(process.cwd(), 'app/data/impact.json');
  const pubsPath = path.join(process.cwd(), 'app/data/cv/publications.json');
  const [impactRaw, pubsRaw] = await Promise.all([
    fs.readFile(dataPath, 'utf8'),
    fs.readFile(pubsPath, 'utf8'),
  ]);
  const impactData: ImpactData = JSON.parse(impactRaw);
  const publications: PublicationRecord[] = JSON.parse(pubsRaw);

  const { current, platforms, guestAppearances, lastUpdated } = impactData;
  const media = collectMedia(
    publications,
    [...blog, ...posts],
    guestAppearances,
  );
  const workProjects = collectCvProjects(jobs);
  const studyProjects = collectCvProjects(education);
  const projects = [...workProjects, ...studyProjects];
  const coverage = buildCoverage(
    Number(lastUpdated.slice(0, 4)),
    publications,
    [...highlights, ...impactData.instagramChallenges],
    media,
    projects.flatMap((project) =>
      project.startDate && project.endDate
        ? [
            {
              ...project,
              startDate: project.startDate,
              endDate: project.endDate,
            },
          ]
        : [],
    ),
  );
  const profile = outputProfile(coverage);
  const areaMax = Math.max(
    1,
    ...profile.rows.flatMap((row) =>
      row.cells.map((cell) => cell.items.length),
    ),
  );
  const counts = derivePublicationCounts(publications);
  const social = current.digitalPresence.platformMetrics;
  const followers = social.reduce(
    (sum, item) => sum + (item.followers ?? 0),
    0,
  );
  const outcomes = highlights.filter((item) =>
    ['Individual grant', 'Recognition', 'Workshop'].includes(item.category),
  );
  const timeline = buildPublicationTimeline([...publications, ...media]);
  const heading = 'font-merriweather text-2xl font-semibold mb-4';
  const link = 'text-primary-green underline underline-offset-4';
  const stats = [
    ['Citations', current.academic.totalCitations, 'Google Scholar'],
    ['Podcast episodes', counts.podcastEpisodes, 'Things We Threw Away'],
    ['Public repositories', current.openSource.publicRepos, 'GitHub'],
    ['Followers', followers, 'Across six accounts'],
  ] as const;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: 'Impact – Jona Schlegel',
    url: 'https://jonaschlegel.com/impact',
    mainEntity: {
      '@type': 'Person',
      name: 'Jona Schlegel',
      jobTitle:
        'Freelance Archaeological Illustrator & Archaeology Web Developer',
      url: 'https://jonaschlegel.com',
      sameAs: platforms.filter((p) => p.url).map((p) => p.url),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />

      <div
        className={`${styles.page} container mx-auto max-w-5xl space-y-12 py-12`}
      >
        <header>
          <h1 className="font-merriweather text-4xl font-bold">Impact</h1>
          <p className="mt-3 text-sm text-gray-600">
            Updated{' '}
            {new Date(lastUpdated).toLocaleDateString('en-GB', {
              dateStyle: 'long',
              timeZone: 'UTC',
            })}{' '}
            ·{' '}
            <Link className={link} href="/cv">
              Full CV
            </Link>
          </p>
        </header>

        <section aria-label="Work and reach">
          <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map(([name, value, source]) => (
              <div
                key={name}
                className="flex flex-col rounded-lg bg-primary-cream p-4"
              >
                <dt className="font-semibold">{name}</dt>
                <dd className="order-first text-3xl font-bold tabular-nums">
                  {value.toLocaleString('en-GB')}
                </dd>
                <dd className="text-sm text-gray-600">{source}</dd>
              </div>
            ))}
          </dl>
          <p className="my-4 text-sm text-gray-600">
            Google Scholar, GitHub, Instagram, Bluesky and Mastodon updated in
            December 2026. Other figures are older. Followers may overlap.
          </p>
        </section>
        <PublicationsTimeline
          timeline={timeline}
          citations={impactData.citationHistory}
          source={platforms.find((p) => p.id === 'google-scholar')?.url}
        />
        <section>
          <h2 className={heading}>
            Work by area, {profile.years[0]}–{profile.years.at(-1)}
          </h2>
          <p className="mb-5 text-sm text-gray-600">
            Each chart uses the same scale. Projects count in their first
            recorded year in this period and may appear in several areas. Grants
            and awards are excluded.
          </p>
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {profile.rows.map((row) => (
              <figure key={row.area} className="border-t border-gray-200 pt-3">
                <figcaption className="flex justify-between text-sm font-semibold">
                  {row.label}
                  <span>{row.count} total</span>
                </figcaption>
                <div className="mt-6 flex text-center text-xs tabular-nums">
                  {row.cells.map((cell) => (
                    <div key={cell.year} className="flex-1">
                      <span className="sr-only">
                        {cell.year} contributions:{' '}
                      </span>
                      <span className="relative block h-24 border-b border-gray-300">
                        <span
                          className="absolute inset-x-[20%] bottom-0 rounded-t-sm bg-emerald-800"
                          style={{
                            height: `${(100 * cell.items.length) / areaMax}%`,
                          }}
                        >
                          <span className="absolute inset-x-0 bottom-full mb-1 font-semibold">
                            {cell.items.length}
                          </span>
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-1 block text-gray-600"
                      >
                        {cell.year}
                      </span>
                    </div>
                  ))}
                </div>
              </figure>
            ))}
          </div>
        </section>
        <section>
          <h2 className={heading}>Selected contributions and recognition</h2>
          <ul className="grid gap-5 sm:grid-cols-3">
            {outcomes.map((item) => (
              <li key={item.title} className="border-t border-gray-300 pt-3">
                <p className="mb-1 text-sm text-gray-600">
                  {item.category} · {item.date.slice(-4)}
                </p>
                <a className={link} href={item.url}>
                  {item.title}
                </a>
                {item.category !== 'Individual grant' && (
                  <p className="mt-2 text-sm">{item.description}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className={heading}>Projects across my career</h2>
          <p className="mb-3">
            The CV lists {workProjects.length} project entries from work and{' '}
            {studyProjects.length} from education, including field seasons,
            teaching and software development.
          </p>
          <p className="text-sm text-gray-600">
            {projects.filter((project) => !project.startDate).length} entries
            have no project date and are excluded from yearly counts.{' '}
            <a href="#cv-projects" className={link}>
              View all {projects.length} entries
            </a>
          </p>
        </section>

        <details>
          <summary>
            <span>Sources and individual records</span>
          </summary>
          <div className="grid gap-8 sm:grid-cols-2">
            <section id="cv-projects" className="scroll-mt-24 sm:col-span-2">
              <h3 className="mb-3 font-semibold">CV projects</h3>
              <div className="grid gap-6 sm:grid-cols-2">
                {[
                  { label: 'Work', entries: workProjects },
                  { label: 'Education', entries: studyProjects },
                ].map((group) => (
                  <div key={group.label}>
                    <h4 className="mb-2 font-semibold">{group.label}</h4>
                    <ul className="space-y-3 text-sm">
                      {group.entries.map((project) => (
                        <li
                          key={[
                            project.title,
                            project.location,
                            project.startDate,
                          ].join('|')}
                        >
                          {project.url ? (
                            <a className={link} href={project.url}>
                              {project.title}
                            </a>
                          ) : (
                            <strong>{project.title}</strong>
                          )}
                          <p className="text-gray-600">
                            {project.location}
                            {project.startDate && ` · ${project.startDate}`}
                            {project.endDate &&
                              project.endDate !== project.startDate &&
                              ` – ${project.endDate}`}
                          </p>
                          {project['role(s)']?.join(', ')}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
            {profile.rows.map((row) => (
              <section key={row.area}>
                <h3 className="mb-2 font-semibold">{row.label}</h3>
                <ul className="space-y-2 text-sm">
                  {row.cells
                    .slice()
                    .reverse()
                    .flatMap((cell) =>
                      cell.items.map((item) => (
                        <li key={item.title}>
                          {cell.year} ·{' '}
                          {item.url ? (
                            <a className={link} href={item.url}>
                              {item.title}
                            </a>
                          ) : (
                            item.title
                          )}
                        </li>
                      )),
                    )}
                </ul>
              </section>
            ))}
            {Object.entries({
              academic: 'Research profiles',
              social: 'Social accounts',
              content: 'Blogs & newsletters',
              community: 'Community',
              commerce: 'Shops & support',
              code: 'Code',
            }).map(([category, label]) => (
              <section key={category}>
                <h3 className="mb-2 font-semibold">
                  <span>{label}</span>
                </h3>
                <ul className="space-y-2 text-sm">
                  {platforms
                    .filter((p) => p.category === category)
                    .map((p) => {
                      const metric = social.find((m) => m.platformId === p.id);
                      const detail =
                        metric?.followers?.toLocaleString('en-GB') ??
                        (p.id === 'google-scholar'
                          ? `${current.academic.totalPublications} records · h-index ${current.academic.hIndex}`
                          : p.id === 'ko-fi' &&
                              typeof p['coffees received'] === 'number'
                            ? `${p['coffees received']} coffees`
                            : p.id === 'newsletter-kit'
                              ? `${current.sciComm.newsletterSubscribers} subscribers`
                              : p.id === 'github' &&
                                  typeof p.followers === 'number'
                                ? `${p.followers} followers`
                                : typeof p.citations === 'number'
                                  ? `${p.citations} citations`
                                  : '');
                      return (
                        <li key={p.id} className="flex justify-between gap-3">
                          <a className={link} href={p.url}>
                            {p.name}
                          </a>
                          <span>{detail}</span>
                        </li>
                      );
                    })}
                </ul>
              </section>
            ))}
            {[
              { label: 'archaeoINK blog', items: blog },
              { label: 'archaeoINK on Substack', items: posts },
              { label: 'Guest podcasts', items: guestAppearances },
            ].map(({ label, items }) => (
              <section key={label}>
                <h3 className="mb-2 font-semibold">
                  <span>
                    {label} ({items.length})
                  </span>
                </h3>
                <ul className="space-y-2 text-sm">
                  {items.map((item) => (
                    <li key={item.url}>
                      <time className="mr-3" dateTime={item.date}>
                        {item.date.slice(0, 4)}
                      </time>
                      <a className={link} href={item.url}>
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </details>
      </div>
    </>
  );
};
export default ImpactPage;
