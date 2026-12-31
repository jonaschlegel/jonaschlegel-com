import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  areas,
  areaKeys,
  careerRows,
  distinct,
  during,
  isResearch,
  makeRecord,
  normaliseMetric,
  points,
  profile,
  publicRecords,
  weightedScore,
} from './impact-model.ts';

const base = {
  source: 'cv',
  title: 'Article',
  type: 'Journal article',
  date: '2024',
  peerReviewed: true,
};
const record = (fields = {}) => makeRecord({ ...base, ...fields }, 2026);

await test('publication classification and roles require explicit evidence', () => {
  assert.ok(isResearch(record()));
  assert.equal(points(record()), null);
  for (const [role, expected] of [
    ['Sole author', 15],
    ['First author', 12],
    ['Shared first author', 10],
    ['Co-author', 3],
  ]) {
    assert.equal(
      points(record({ roles: [role, 'Corresponding author'] })),
      expected,
    );
  }
  assert.equal(
    points(record({ peerReviewed: false, roles: ['First author'] })),
    null,
  );
  assert.equal(
    points(record({ type: 'Edited volume', roles: ['Co-editor'] })),
    6,
  );
  assert.equal(points(record({ type: 'Podcast episode' })), null);
  assert.equal(points(record({ type: 'Research software' })), 6);
});
await test('deduplicate IDs and DOI, preserve separate event formats', () => {
  const eventId = 'example';
  const records = publicRecords(
    [
      { ...base, id: 'a', url: 'https://doi.org/10.1234/ABC' },
      { ...base, id: 'b', url: 'https://doi.org/10.1234/abc' },
      { ...base, id: 'a' },
      { ...base, id: 'c', type: 'Presentation', eventId },
      {
        ...base,
        id: 'd',
        type: 'Conference abstract',
        eventId,
        relatedIds: ['c'],
      },
    ],
    2026,
  );
  assert.equal(records.length, 3);
  assert.equal(distinct(records.map((r) => r.eventId)), 1);
  assert.ok(records.some((r) => r.relatedIds?.includes('c')));
});
await test('ongoing projects cross periods without new start dates', () => {
  const r = record({ date: 'March 2022', endDate: 'Present' });
  assert.equal(r.year, 2022);
  assert.ok(during(r, 2025, 2025));
  assert.ok(!during(r, 2027, 2028));
  assert.ok(!during(record({ date: '' }), 2020, 2026));
  assert.ok(during(record({ date: '2021–2025' }), 2023, 2023));
});
await test('unknown is omitted, measured zero is retained and values are capped', () => {
  for (const v of [null, undefined, NaN, -2, Infinity]) {
    assert.equal(normaliseMetric(v, 20), null);
  }
  assert.equal(normaliseMetric(1, 0), null);
  assert.equal(normaliseMetric(0, 5), 0);
  assert.equal(normaliseMetric(8, 4), 100);
  assert.equal(weightedScore([{ value: null, weight: 1 }]), null);
  assert.equal(
    weightedScore([
      { value: 0, weight: 3 },
      { value: 100, weight: 1 },
      { value: NaN, weight: 1 },
    ]),
    25,
  );
});
await test('category coverage, weighting and all-empty behaviour', () => {
  assert.equal(profile([]).total, null);
  assert.equal(
    areaKeys.reduce((sum, k) => sum + areas[k][1], 0),
    100,
  );
  const list = [
    record({ roles: ['First author'] }),
    record({ type: 'Dataset' }),
  ];
  const result = profile(list);
  const research = result.scores.find((s) => s.area === 'research');
  assert.equal(research.available, 2);
  assert.equal(research.value, 17.5);
  assert.equal(result.total, weightedScore(result.scores));
  assert.deepEqual(profile([...list, ...list]), result);
  assert.notEqual(result.total, profile(list, true).total);
  assert.equal(profile([record({ includeInScore: false })]).total, null);
});
await test('visibility, status and evidence filtering precede scoring and funding disclosure', () => {
  const grant = {
    role: 'recipient',
    fundingType: 'startup-grant',
    status: 'awarded',
    funder: 'Agency',
    amountAwarded: 500,
  };
  const invalid = [
    { visibility: 'private' },
    { visibility: 'draft' },
    { status: 'planned' },
    { status: 'cancelled' },
    { date: '2027' },
    { evidence: 'pending-verification' },
    { funding: { ...grant, status: 'rejected' } },
  ];
  assert.equal(
    publicRecords(
      invalid.map((x) => ({ ...base, ...x })),
      2026,
    ).length,
    0,
  );
  const list = publicRecords(
    [
      { ...base, id: 'grant', type: 'Individual grant', funding: grant },
      {
        ...base,
        id: 'campaign',
        type: 'Crowdfunding',
        funding: {
          ...grant,
          fundingType: 'crowdfunding',
          status: 'unsuccessful',
        },
      },
    ],
    2026,
  );
  assert.equal(list.length, 2);
  assert.equal(list.filter((r) => r.funding.status === 'awarded').length, 1);
  assert.ok(!JSON.stringify(list).includes('500'));
  assert.ok(list.every((r) => !r.areas.includes('independence')));
});
await test('Scholar snapshots and linked work citations reconcile independently of other providers', async () => {
  const load = async (file) =>
    JSON.parse(await readFile(new URL(file, import.meta.url), 'utf8'));
  const data = await load('./impact.json');
  const works = await load('./cv/publications.json');
  const prior = data.bibliometrics.find((s) => s.platform === 'google-scholar');
  assert.equal((prior.citations / prior.publications).toFixed(2), '2.09');
  assert.equal(
    works.reduce((sum, r) => sum + (r.scholarCitations ?? 0), 0),
    data.current.academic.totalCitations,
  );
  assert.equal(new Set(works.map((r) => r.id)).size, works.length);
  assert.equal(
    distinct(
      works
        .filter((r) => r.type === 'Conference poster')
        .map((r) => r.workId ?? r.id),
    ),
    3,
  );
});

await test('career rows combine appointments and HTW fieldwork without filling gaps', () => {
  const role = {
    source: 'position',
    type: 'Appointment',
    organisation:
      'Ludwig Boltzmann Institute for Archaeological Prospection and Virtual Archaeology',
  };
  const htw = 'Hochschule für Technik und Wirtschaft';
  const rows = careerRows([
    record({ ...role, title: 'Researcher', date: '2018', endDate: '2023' }),
    record({
      ...role,
      title: 'Student Assistant',
      date: '2017',
      endDate: '2018',
    }),
    record({
      ...role,
      title: 'Student Assistant',
      organisation: htw + ', Berlin, Germany',
      date: '2014',
    }),
    record({
      source: 'project',
      type: 'Project',
      organisation: htw + ' / Freie Universität',
      date: '2017',
    }),
  ]);
  assert.deepEqual(
    rows.map((row) => row.label),
    ['LBI ArchPro', 'HTW Berlin'],
  );
  assert.equal(rows[0].years.size, 7);
  assert.equal(rows[0].roles.size, 2);
  assert.deepEqual([...rows[1].years], [2014, 2017]);
});
