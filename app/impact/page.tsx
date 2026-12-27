import styles from './impact.module.css';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Metadata } from 'next';
import Link from 'next/link';
import PublicationsTimeline from '../components/impact/PublicationsTimeline';
import ImpactRadar from '../components/impact/ImpactRadar';
import { buildCoverage, impactIndex } from '../data/impact-coverage';
import {
  buildPublicationTimeline,
  collectMedia,
  derivePublicationCounts,
  type PublicationRecord,
} from '../data/impact-utils';
import blog from '../data/archaeoink-blog.json';
import posts from '../data/archaeoink-posts.json';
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
  const coverage = buildCoverage(
    Number(lastUpdated.slice(0, 4)),
    publications,
    [...highlights, ...impactData.instagramChallenges],
    media,
    jobs.flatMap((job) =>
      (job['connected project(s)'] ?? []).flatMap((project) =>
        project.startDate && project.endDate
          ? [
              {
                title: project.title,
                url: 'url' in project ? project.url : undefined,
                startDate: project.startDate,
                endDate: project.endDate,
              },
            ]
          : [],
      ),
    ),
  );
  const profile = impactIndex(
    coverage,
    current,
    highlights,
    guestAppearances,
    impactData.indexEvidence,
  );
  const counts = derivePublicationCounts(publications);
  const social = current.digitalPresence.platformMetrics;
  const followers = social.reduce(
    (sum, item) => sum + (item.followers ?? 0),
    0,
  );
  const outcomes = highlights
    .filter(
      (item) =>
        ['Recognition', 'Workshop', 'Illustration'].includes(item.category) &&
        item.url,
    )
    .slice(0, 3);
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
        <ImpactRadar profile={profile} />
        <section>
          <h2 className={heading}>Output by year</h2>
          <p className="mb-4 text-sm text-gray-600">
            Distinct records by area. Projects appear in their first recorded
            year in this period. Expand a row for sources.
          </p>
          <div className="grid grid-cols-[38%_repeat(5,1fr)] text-center text-xs sm:text-sm">
            <span />
            {profile.years.map((year) => (
              <strong key={year}>{year}</strong>
            ))}
          </div>
          {profile.rows.map((row) => (
            <details key={row.area}>
              <summary className={styles.year}>
                <span className="pr-2 text-xs sm:text-sm">{row.label}</span>
                {row.cells.map((cell) => (
                  <span
                    key={cell.year}
                    className="mx-0.5 rounded py-2 text-center tabular-nums"
                    style={{
                      backgroundColor: `rgba(0,130,95,${Math.min(0.38, Math.sqrt(cell.items.length) * 0.11)})`,
                    }}
                  >
                    <span className="sr-only">{cell.year}: </span>
                    {cell.items.length || '–'}
                  </span>
                ))}
              </summary>
              {row.cells
                .slice()
                .reverse()
                .map(
                  (cell) =>
                    cell.items.length > 0 && (
                      <div key={cell.year} className="mb-4 flex gap-4 text-sm">
                        <strong>{cell.year}</strong>
                        <ul className="space-y-2">
                          {cell.items.map((item) => (
                            <li key={item.title}>
                              {item.url ? (
                                <a className={link} href={item.url}>
                                  {item.title}
                                </a>
                              ) : (
                                item.title
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ),
                )}
            </details>
          ))}
        </section>
        <PublicationsTimeline
          timeline={buildPublicationTimeline([...publications, ...media])}
        />
        <section>
          <h2 className={heading}>Selected work</h2>
          <ul className="grid gap-5 sm:grid-cols-3">
            {outcomes.map((item) => (
              <li key={item.title} className="border-t border-gray-300 pt-3">
                <p className="mb-1 text-sm text-gray-600">
                  {item.category} · {item.date.slice(-4)}
                </p>
                <a className={link} href={item.url}>
                  {item.title}
                </a>
                <p className="mt-2 text-sm">{item.description}</p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className={heading}>Work and reach</h2>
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
          {Object.entries({
            academic: 'Research profiles',
            social: 'Social accounts',
            content: 'Blogs & newsletters',
            community: 'Community',
            commerce: 'Shops & support',
            code: 'Code',
          }).map(([category, label]) => (
            <details key={category}>
              <summary>
                <span>{label}</span>
              </summary>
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
            </details>
          ))}
        </section>
        <section>
          <h2 className={heading}>Writing and guest appearances</h2>
          {[
            { label: 'archaeoINK blog', items: blog },
            { label: 'archaeoINK on Substack', items: posts },
            { label: 'Guest podcasts', items: guestAppearances },
          ].map(({ label, items }) => (
            <details key={label}>
              <summary>
                <span>
                  {label} ({items.length})
                </span>
              </summary>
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
            </details>
          ))}
        </section>

        <details>
          <summary>
            <span>Sources and calculation</span>
          </summary>
          <div className="max-w-3xl space-y-3">
            <p>
              The index averages six areas. Within each area, output weighs 40%,
              reach or adoption 35% and recognition 25%. Missing indicators are
              omitted and the remaining weights scale up.
            </p>
            <p>
              Each indicator scores 100 × log(1 + count) / log(1 + target),
              capped at 100. Larger counts add progressively less. Targets are
              personal goals, not professional benchmarks.
            </p>
            <p>
              Five-year output targets range from one project to ten
              publications or episodes per year. The CV, blog and podcast supply
              dated records. Cross-posts count once. A project can contribute to
              several areas for different roles. Guest episodes, invited talks,
              session chairs and the HackaLOD prize count as recognition only in
              the index.
            </p>
            <p>
              Reach uses the latest recorded platform totals, including lifetime
              citations. Followers and subscribers describe potential audiences.
              Earlier years lack comparable reach data, so the annual table
              shows output only. A dash means no recorded output.
            </p>
          </div>
        </details>
      </div>
    </>
  );
};
export default ImpactPage;
