import styles from './impact.module.css';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import ImpactExplorer from '../components/impact/ImpactExplorer';
import {
  Bibliometrics,
  FundingAndSources,
  GithubActivity,
} from '../components/impact/ImpactSources';
import { dashboardRecords } from '../data/impact-records';
import { method, contributionWeights, pointLabels } from '../data/impact-model';
import cover from '../images/archive/adventuress-cover.jpg';
import survey from '../images/archive/geophysical-prospection.webp';
import suriname from '../images/archive/suriname-tijdmachine-1.webp';
import reunions from '../images/archive/necessary-reunions.png';
import hub from '../images/archive/pastforwardhub-1.webp';
import blog from '../data/archaeoink-blog.json';
import posts from '../data/archaeoink-posts.json';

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
  const impactData: ImpactData = JSON.parse(
    await fs.readFile(dataPath, 'utf8'),
  );
  const { platforms, current, lastUpdated, guestAppearances } = impactData;
  const social = current.digitalPresence.platformMetrics;
  const records = dashboardRecords(impactData);
  const link = 'text-primary-green underline underline-offset-4';
  const heading = 'font-merriweather text-2xl font-semibold mb-4';
  const stats = [
    ['Google Scholar citations', current.academic.totalCitations],
    ['h-index', current.academic.hIndex],
    ['i10-index', current.academic.i10Index],
    ['Public repositories', current.openSource.publicRepos],
  ] as const;
  const gallery = [
    [
      survey,
      'Geophysical survey map',
      'Geophysical prospection',
      '/projects/geophysical-prospection-study',
      'First author · interpretation and maps',
    ],
    [
      reunions,
      'Historical map annotation interface',
      'Necessary Reunions',
      '/projects/necessary-reunions',
      'Development · IIIF and linked data',
    ],
    [
      cover,
      'Women in archaeology across time',
      'Adventuress Archaeology',
      '/projects/adventuress-cover',
      'Cover design · research and illustration',
    ],
    [
      hub,
      'PastForwardHub platform',
      'PastForwardHub',
      'https://pastforwardhub.com/',
      'Co-founder · design and development',
    ],
    [
      suriname,
      'Suriname Time Machine research interface',
      'Suriname Time Machine',
      'https://surinametijdmachine.org/',
      'Community mapping · heritage data',
    ],
  ] as const;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: 'Impact – Jona Schlegel',
    url: 'https://jonaschlegel.com/impact',
    mainEntity: {
      '@type': 'Person',
      name: 'Jona Schlegel',
      jobTitle: 'Researcher and archaeological illustrator',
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

        <nav
          aria-label="Impact sections"
          className="flex flex-wrap gap-x-5 gap-y-3 text-sm"
        >
          {Object.entries({
            overview: 'Overview',
            career: 'Career',
            areas: 'Areas',
            development: 'Trends',
            research: 'Research',
            independence: 'Independence',
            leadership: 'Leadership',
            teaching: 'Teaching',
            digital: 'Software',
            design: 'Illustration',
            communication: 'Media',
            community: 'Community',
            locations: 'Locations',
            selected: 'Highlights',
            methods: 'Methods',
          }).map(([id, label]) => (
            <a key={id} className={link} href={'#' + id}>
              {label}
            </a>
          ))}
        </nav>
        <section aria-label="Latest figures">
          <p className="mb-4 text-lg">
            I work across archaeology, digital humanities and illustration, from
            field surveys to research tools and public workshops.
          </p>
          <dl className="grid grid-cols-2 gap-4 bg-primary-cream p-5 sm:grid-cols-4">
            {stats.map(([label, value]) => (
              <div key={label} className="flex flex-col">
                <dt className="text-sm">{label}</dt>
                <dd className="order-first text-3xl font-bold">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-gray-600">
            Latest platform snapshots · all years
          </p>
        </section>
        <ImpactExplorer
          records={records}
          citations={impactData.citationHistory}
          asOf={Number(lastUpdated.slice(0, 4))}
        >
          <Bibliometrics data={impactData} />
        </ImpactExplorer>
        <GithubActivity />
        <FundingAndSources data={impactData} records={records}>
          <section id="selected">
            <h2 className={heading}>Selected work and recognition</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map(([src, alt, title, url, description]) => (
                <figure key={title}>
                  <Image
                    src={src}
                    alt={alt}
                    className="mb-3 aspect-[3/2] w-full object-contain bg-primary-cream"
                    sizes="(max-width: 640px) 90vw, 300px"
                  />
                  <figcaption>
                    <a href={url} className={link}>
                      {title}
                    </a>
                    <p className="mt-1 text-sm">{description}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
            {records
              .filter((r) => r.type === 'Recognition')
              .map((r) => (
                <p key={r.id} className="mt-5">
                  <a className={link} href={r.url}>
                    {r.title}
                  </a>{' '}
                  · {r.description}
                </p>
              ))}
          </section>
        </FundingAndSources>
        {impactData.targets.visible && (
          <section id="plans">
            <h2 className={heading}>Plans for {impactData.targets.year}</h2>
            {Object.entries(impactData.targets.goals).map(([name, value]) => (
              <p key={name}>
                {name} · {value}
              </p>
            ))}
          </section>
        )}
        <section id="methods">
          <h2 className={heading}>Sources and methods</h2>
          <div className="max-w-3xl space-y-3 text-sm">
            <p>
              The CV supplies publications, employment and projects. Roles come
              from documented credits or my own account. Author order alone does
              not establish a role. A project can have several roles. Each
              linked event counts once in the event total.
            </p>
            <p>
              Model {method.version} measures progress against proposed personal
              reference levels for {method.from}–{method.to}. For each available
              indicator, divide the recorded value by its target and cap at
              100%. Average within each area, then average the areas using the
              selected weights. Missing indicators carry no weight. Coverage
              measures available data, not confidence or academic standing.
            </p>
            <p>
              Years with no entries show no recorded activity. Undated projects
              appear only under all years. Teams share project outcomes. Plans,
              unconfirmed claims and private information are excluded.
            </p>
          </div>
          <details>
            <summary>
              <span>Research contribution weights</span>
            </summary>
            <p className="text-sm">
              Articles need an explicit peer-review status and authorship
              credit. Digital outputs can contribute to both research and
              software indicators.
            </p>
            <div className="grid gap-2 text-sm sm:grid-cols-3">
              {Object.entries(contributionWeights).map(([key, n]) => (
                <div key={key}>
                  {pointLabels[key as keyof typeof pointLabels]} · {n}
                </div>
              ))}
            </div>
          </details>
        </section>
        <details>
          <summary>
            <span>Platform sources and media links</span>
          </summary>
          <div className="grid gap-8 sm:grid-cols-2">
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
