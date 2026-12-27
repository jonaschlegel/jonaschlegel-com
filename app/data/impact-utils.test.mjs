import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  buildPublicationTimeline,
  computeDerivedStats,
  derivePublicationCounts,
  getHeadlineStats,
} from './impact-utils.ts';

await test('CV record counts include every category and software in the timeline', async () => {
  const publications = JSON.parse(
    await readFile(new URL('./cv/publications.json', import.meta.url), 'utf8'),
  );
  const impact = JSON.parse(
    await readFile(new URL('./impact.json', import.meta.url), 'utf8'),
  );
  const counts = derivePublicationCounts(publications);
  const timeline = buildPublicationTimeline(publications);
  const headline = getHeadlineStats(
    impact.current,
    computeDerivedStats(impact),
    impact.platforms.length,
    counts,
  ).find((stat) => stat.name === 'CV Records');

  assert.equal(
    counts.academicPublications +
      counts.conferencePresentations +
      counts.podcastEpisodes +
      counts.otherOutputs,
    publications.length,
  );
  assert.equal(
    timeline.years.reduce((total, year) => total + year.total, 0),
    publications.length,
  );
  assert.equal(
    timeline.legend.find((item) => item.type === 'Research software')?.total,
    1,
  );
  assert.match(headline.detail, new RegExp(`${counts.otherOutputs} other`));
});

await test('the bibliography has one record for each merged goINDIGO DOI', async () => {
  const publications = JSON.parse(
    await readFile(new URL('./cv/publications.json', import.meta.url), 'utf8'),
  );
  for (const doi of ['10.5281/zenodo.6578470', '10.5281/zenodo.6574796']) {
    assert.equal(
      publications.filter((item) => item.url.includes(doi)).length,
      1,
    );
  }
});

await test('coverage counts each area once per year and ignores undated or out-of-window work', async () => {
  const { buildCoverage } = await import('./impact-coverage.ts');
  const post = { title: 'Post', date: '2024' };
  const grid = buildCoverage(
    2026,
    [],
    [],
    [
      post,
      post,
      { ...post, title: 'Second' },
      { ...post, date: '' },
      { ...post, date: '2021' },
      { ...post, date: '2027' },
    ],
    [],
  );
  assert.equal(grid.total, 30);
  assert.equal(grid.covered, 1);
  assert.equal(
    grid.rows.find((row) => row.area === 'communication').cells[2].items.length,
    2,
  );
});

await test('ongoing projects span only their documented areas and years', async () => {
  const { buildCoverage } = await import('./impact-coverage.ts');
  const grid = buildCoverage(
    2026,
    [],
    [],
    [],
    [
      {
        title: 'Suriname Time Machine',
        startDate: 'December 2025',
        endDate: 'Present',
      },
    ],
  );
  assert.equal(grid.covered, 4);
  assert.deepEqual(
    grid.rows
      .filter((row) => row.cells.some((cell) => cell.items.length))
      .map((row) => row.area),
    ['digital', 'community'],
  );
});

await test('2024 includes blog and Substack writing once per article', async () => {
  const { collectMedia } = await import('./impact-utils.ts');
  const load = async (name) =>
    JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'));
  const blog = await load('./archaeoink-blog.json');
  const posts = await load('./archaeoink-posts.json');
  const guests = (await load('./impact.json')).guestAppearances;
  const publications = await load('./cv/publications.json');
  const media = collectMedia(publications, [...blog, ...posts], guests);
  const timeline = buildPublicationTimeline([...publications, ...media]);
  const year = timeline.years.find((row) => row.year === 2024);
  assert.equal(
    year.segments.find((segment) => segment.type === 'Blog post').count,
    10,
  );
  assert.equal(year.total, 14);
  assert.equal(
    timeline.legend.find((segment) => segment.type === 'Guest podcast').total,
    3,
  );
  assert.equal(
    collectMedia([{ ...posts[1], type: 'News blog' }], [...blog, ...posts], [])
      .length,
    13,
  );
});

await test('index caps counts, preserves real zeroes and rescales missing inputs', async () => {
  const { weightedScore } = await import('./impact-coverage.ts');
  const metric = (value, weight) => ({
    label: 'Example',
    value,
    weight,
    target: 10,
  });
  assert.equal(weightedScore([metric(null, 40)]), null);
  assert.equal(weightedScore([metric(100, 40), metric(null, 35)]), 100);
  assert.equal(
    weightedScore([metric(0, 40), metric(10, 35), metric(10, 25)]),
    60,
  );
  assert.ok(weightedScore([metric(5, 40)]) > 50);
});

await test('profile balances six areas and excludes repeated projects and guest credits from output', async () => {
  const { buildCoverage, impactIndex } = await import('./impact-coverage.ts');
  const { collectMedia } = await import('./impact-utils.ts');
  const load = async (name) =>
    JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'));
  const data = await load('./impact.json');
  const records = await load('./cv/publications.json');
  const highlights = await load('./cv/highlights.json');
  const jobs = await load('./cv/work-experience.json');
  const media = collectMedia(
    records,
    [
      ...(await load('./archaeoink-blog.json')),
      ...(await load('./archaeoink-posts.json')),
    ],
    data.guestAppearances,
  );
  const grid = buildCoverage(
    2026,
    records,
    [...highlights, ...data.instagramChallenges],
    media,
    jobs
      .flatMap((j) => j['connected project(s)'] ?? [])
      .filter((p) => p.startDate && p.endDate),
  );
  const profile = impactIndex(
    grid,
    data.current,
    highlights,
    data.guestAppearances,
    data.indexEvidence,
  );
  assert.equal(profile.rows.length, 6);
  for (const challenge of data.instagramChallenges) {
    assert.deepEqual(
      profile.rows
        .filter((row) =>
          row.cells.some(
            (cell) =>
              cell.year === 2026 &&
              cell.items.some((item) => item.title === challenge.title),
          ),
        )
        .map((row) => row.area),
      ['design', 'community'],
    );
  }
  assert.equal(
    profile.score,
    profile.rows.reduce((sum, row) => sum + row.score, 0) / 6,
  );
  const community = profile.rows.find((row) => row.area === 'community');
  assert.equal(
    community.cells
      .flatMap((c) => c.items)
      .filter((item) => item.title === 'PastForwardHub').length,
    1,
  );
  const writing = profile.rows.find((row) => row.area === 'communication');
  assert.equal(writing.indicators[2].value, 3);
  assert.ok(
    !writing.cells
      .flatMap((c) => c.items)
      .some((item) =>
        data.guestAppearances.some((g) => g.title === item.title),
      ),
  );
  const measured = impactIndex(
    grid,
    data.current,
    highlights,
    data.guestAppearances,
    { ...data.indexEvidence, verifiedMembers: 0 },
  );
  assert.ok(measured.score < profile.score);
  const empty = buildCoverage(2026, [], [], [], []);
  assert.equal(
    impactIndex(empty, data.current, [], [], data.indexEvidence).score,
    null,
  );
});
