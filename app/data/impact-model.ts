export const areas = {
  research: ['Research and scholarly output', 20],
  independence: ['Research independence and funding', 15],
  teaching: ['Knowledge exchange and teaching', 15],
  digital: ['Digital development and infrastructure', 15],
  leadership: ['Leadership and entrepreneurship', 10],
  communication: ['Science communication', 10],
  design: ['Creative practice', 10],
  community: ['Community engagement', 5],
} as const;
export type Area = keyof typeof areas;
export const areaKeys = Object.keys(areas) as Area[];
export interface FundingRecord {
  funder: string;
  programme?: string;
  fundingType:
    | 'research-grant'
    | 'startup-grant'
    | 'fellowship'
    | 'travel-grant'
    | 'innovation-grant'
    | 'crowdfunding'
    | 'other';
  role: 'principal-applicant' | 'co-applicant' | 'contributor' | 'recipient';
  status:
    | 'planned'
    | 'submitted'
    | 'under-review'
    | 'awarded'
    | 'rejected'
    | 'withdrawn'
    | 'unsuccessful';
  applicationDate?: string;
  decisionDate?: string;
  amountRequested?: number;
  amountAwarded?: number;
  currency?: string;
  publicAmount?: boolean;
}
export interface ImpactRecord {
  id: string;
  title: string;
  date: string;
  type: string;
  year: number | null;
  end: number | null;
  areas: Area[];
  roles: string[];
  description?: string;
  organisation?: string;
  project?: string;
  location?: string;
  presence?: string;
  url?: string;
  relatedIds?: string[];
  eventId?: string;
  workId?: string;
  topic?: string;
  credit?: string[];
  openAccess?: boolean;
  peerReviewed?: boolean;
  scholarCitations?: number;
  durationSeconds?: number;
  externalReuse?: number;
  repository?: string;
  funding?: FundingRecord;
  evidenceUrl?: string;
  evidence: string;
  status?: 'planned' | 'completed' | 'published' | 'ongoing' | 'cancelled';
  visibility?: 'public' | 'private' | 'draft';
  includeInScore?: boolean;
  source: 'cv' | 'project' | 'position' | 'media' | 'highlight';
  participants?: number;
  teachingHours?: number;
}
export type Input = Partial<ImpactRecord> &
  Pick<ImpactRecord, 'title' | 'date' | 'type' | 'source'> & {
    kind?: string;
    endDate?: string;
  };
export const yearOf = (date: string) =>
  Number(date.match(/\d{4}/)?.[0]) || null;
const formats: Record<string, Area[]> = {
  'Individual grant': ['leadership'],
  Crowdfunding: ['leadership'],
  'Business registration': ['leadership'],
  'Conference organisation': ['leadership', 'teaching'],
  'Session chair': ['teaching', 'leadership'],
  'Field leadership': ['leadership', 'research'],
  'Sub-project coordination': ['independence', 'digital', 'leadership'],
  Consultancy: ['leadership', 'digital'],
  Mapathon: ['community', 'leadership'],
  'Community event': ['community'],
  'Instagram challenge': ['design', 'community'],
  'Public programme': ['design', 'community'],
  'Recurring commission': ['design', 'leadership'],
  Illustration: ['design'],
  'Published cover': ['design'],
  Design: ['design'],
  'Web design': ['digital', 'design'],
  'Research interface': ['digital'],
  Development: ['digital'],
  'Research software': ['digital'],
  Dataset: ['digital'],
  'Controlled vocabulary': ['digital'],
  'Invited presentation': ['teaching'],
  Teaching: ['teaching'],
  Workshop: ['teaching', 'community'],
  'Workshop contribution': ['teaching'],
  Presentation: ['teaching'],
  'Conference presentation': ['teaching'],
  'Conference poster': ['teaching'],
  'Panel discussion': ['teaching'],
  'Conference abstract': ['research', 'teaching'],
  'Conference Contribution': ['teaching'],
  'Podcast episode': ['communication'],
  'Guest podcast': ['communication'],
  'Blog post': ['communication'],
  'News blog': ['communication'],
  Video: ['communication'],
  Booklet: ['communication'],
  Recognition: ['digital', 'community'],
  'Research project': ['digital'],
  Leadership: ['leadership'],
};
const projects: Record<string, Area[]> = {
  'Project INDIGO': ['research', 'digital'],
  'Necessary Reunions': ['digital', 'research'],
  'Things We Threw Away': ['communication'],
  PastForwardHub: ['leadership', 'digital', 'community', 'design'],
  'Suriname Time Machine': ['digital', 'community'],
  'GIS, Harris Matrix and 3D landscape survey tutoring': ['teaching'],
};
export const researchTypes = [
  'Journal article',
  'Edited volume',
  'Research monograph',
  'Book chapter',
  'Conference paper',
  'Editorial',
  'Research report',
  'Excavation report',
  'Academic book review',
  'Preprint',
  'Book',
];
export const isResearch = (r: Pick<ImpactRecord, 'type'>) =>
  researchTypes.includes(r.type);
export function publishable(r: Input) {
  return (
    (!r.visibility || r.visibility === 'public') &&
    !['pending-verification', 'estimated'].includes(r.evidence ?? '') &&
    !['cancelled', 'planned'].includes(r.status ?? '') &&
    (!r.funding ||
      r.funding.status === 'awarded' ||
      (r.funding.fundingType === 'crowdfunding' &&
        r.funding.status === 'unsuccessful'))
  );
}
export function makeRecord(input: Input, asOf: number): ImpactRecord {
  const { title, date, source } = input;
  const type = input.kind ?? input.type;
  const year = yearOf(date);
  const end =
    input.endDate === 'Present'
      ? asOf
      : (yearOf(input.endDate ?? '') ??
        (Number(date.match(/\d{4}/g)?.at(-1)) || year));
  const roles = input.roles ?? [];
  const assigned: Area[] =
    input.areas ??
    (source === 'project'
      ? (projects[title] ?? ['research'])
      : (formats[type] ?? (source === 'cv' ? ['research'] : [])));
  const domains = new Set(assigned);
  if (
    isResearch({ type }) &&
    roles.some((r) =>
      [
        'First author',
        'Sole author',
        'Shared first author',
        'Corresponding author',
      ].includes(r),
    )
  ) {
    domains.add('independence');
  }
  if (
    input.funding?.fundingType === 'research-grant' &&
    input.funding.role !== 'contributor'
  ) {
    domains.add('independence');
  }
  const grant = input.funding;
  return {
    id:
      input.id ??
      [source, type, title, date, input.location, input.organisation].join('|'),
    title,
    date,
    type,
    year,
    end,
    source,
    areas: [...domains],
    roles,
    description: input.description,
    organisation: input.organisation,
    project: input.project,
    location: input.location,
    presence: input.presence,
    url: input.url,
    relatedIds: input.relatedIds,
    eventId: input.eventId,
    workId: input.workId,
    credit: input.credit,
    topic: input.topic,
    openAccess: input.openAccess,
    peerReviewed: input.peerReviewed,
    scholarCitations: input.scholarCitations,
    durationSeconds: input.durationSeconds,
    externalReuse: input.externalReuse,
    repository: input.repository,
    evidenceUrl: input.evidenceUrl,
    evidence: input.evidence ?? 'CV record',
    includeInScore: input.includeInScore,
    status:
      input.status ??
      (input.endDate === 'Present'
        ? 'ongoing'
        : source === 'cv'
          ? 'published'
          : 'completed'),
    participants: input.participants,
    teachingHours: input.teachingHours,
    funding: grant
      ? {
          funder: grant.funder,
          programme: grant.programme,
          fundingType: grant.fundingType,
          role: grant.role,
          status: grant.status,
          applicationDate: grant.applicationDate,
          decisionDate: grant.decisionDate,
          ...(grant.publicAmount && grant.status === 'awarded'
            ? { amountAwarded: grant.amountAwarded, currency: grant.currency }
            : {}),
        }
      : undefined,
  };
}
export const doi = (url?: string) =>
  url
    ?.match(/doi\.org\/(10\.\d+\/[^?#]+)/i)?.[1]
    ?.toLowerCase()
    .replace(/\/$/, '');
export function publicRecords(inputs: Input[], asOf: number) {
  const ids = new Set<string>();
  const dois = new Set<string>();
  const result: ImpactRecord[] = [];
  for (const input of inputs.filter(publishable)) {
    const r = makeRecord(input, asOf);
    const key = r.source === 'cv' ? doi(r.url) : undefined;
    if (
      ids.has(r.id) ||
      (key && dois.has(key)) ||
      (r.year !== null && r.year > asOf)
    ) {
      continue;
    }
    ids.add(r.id);
    if (key) dois.add(key);
    result.push(r);
  }
  return result.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
}
export function during(r: ImpactRecord, from: number, to: number) {
  return r.year !== null && r.year <= to && (r.end ?? r.year) >= from;
}
export const distinct = (values: (string | undefined)[]) =>
  new Set(values.filter(Boolean)).size;
export const contributionWeights = {
  sole: 15,
  first: 12,
  shared: 10,
  co: 3,
  monograph: 25,
  leadEditor: 12,
  editor: 6,
  firstChapter: 8,
  chapter: 4,
  firstAbstract: 2,
  abstract: 1,
  report: 4,
  digital: 6,
  review: 3,
};
export function points(r: ImpactRecord, w = contributionWeights) {
  const has = (role: string) => r.roles.includes(role);
  const lead = has('First author') || has('Sole author');
  switch (r.type) {
    case 'Journal article':
      return r.peerReviewed !== true
        ? null
        : has('Sole author')
          ? w.sole
          : has('Shared first author')
            ? w.shared
            : lead
              ? w.first
              : has('Co-author')
                ? w.co
                : null;
    case 'Research monograph':
      return w.monograph;
    case 'Edited volume':
      return has('Lead editor')
        ? w.leadEditor
        : has('Co-editor')
          ? w.editor
          : null;
    case 'Book chapter':
    case 'Conference paper':
      return lead ? w.firstChapter : has('Co-author') ? w.chapter : null;
    case 'Conference abstract':
      return lead ? w.firstAbstract : has('Co-author') ? w.abstract : null;
    case 'Research report':
    case 'Excavation report':
      return w.report;
    case 'Research software':
    case 'Dataset':
    case 'Controlled vocabulary':
      return w.digital;
    case 'Academic book review':
      return w.review;
    default:
      return null;
  }
}
export function normaliseMetric(
  value: number | null | undefined,
  target: number,
) {
  if (
    value == null ||
    !Number.isFinite(value) ||
    !Number.isFinite(target) ||
    value < 0 ||
    target <= 0
  ) {
    return null;
  }
  return Math.min((value / target) * 100, 100);
}
export function weightedScore(
  metrics: { value: number | null; weight: number }[],
) {
  let sum = 0;
  let weight = 0;
  for (const m of metrics) {
    if (
      m.value === null ||
      !Number.isFinite(m.value) ||
      !Number.isFinite(m.weight) ||
      m.weight <= 0
    ) {
      continue;
    }
    sum += m.value * m.weight;
    weight += m.weight;
  }
  return weight ? sum / weight : null;
}
export const method = { version: '1.0', from: 2022, to: 2026 };
// Explicit, editable trial reference levels for the full five-year window.
export function profile(records: ImpactRecord[], equal = false) {
  const rows = Array.from(
    new Map(records.map((r) => [r.id, r])).values(),
  ).filter(
    (r) =>
      r.includeInScore !== false &&
      publishable(r) &&
      r.year !== null &&
      r.year >= method.from &&
      r.year <= method.to,
  );
  const count = (predicate: (r: ImpactRecord) => boolean) =>
    rows.filter(predicate).length || null;
  const type = (name: string) => count((r) => r.type === name);
  const role = (name: string) => count((r) => r.roles.includes(name));
  const researchPoints = rows
    .filter((r) => r.source === 'cv')
    .map((r) => points(r))
    .filter((n) => n !== null);
  const indicators: Record<Area, [string, number | null, number][]> = {
    research: [
      [
        'Contribution points',
        researchPoints.length
          ? researchPoints.reduce((a, b) => a + b, 0)
          : null,
        60,
      ],
      ['Scholarly works', count(isResearch), 20],
    ],
    independence: [
      [
        'First-author works',
        count((r) => isResearch(r) && r.roles.includes('First author')),
        2,
      ],
      ['Sub-projects coordinated', role('Sub-project coordinator'), 2],
      [
        'Research grants awarded',
        count(
          (r) =>
            r.funding?.fundingType === 'research-grant' &&
            r.funding.status === 'awarded' &&
            r.funding.role !== 'contributor',
        ),
        1,
      ],
    ],
    teaching: [
      ['Teaching engagements', type('Teaching'), 5],
      [
        'Workshops facilitated',
        count((r) =>
          r.roles.some((x) => ['Facilitator', 'Co-facilitator'].includes(x)),
        ),
        5,
      ],
      ['Teaching hours', sumKnown(rows.map((r) => r.teachingHours)), 100],
    ],
    digital: [
      ['Software releases', type('Research software'), 3],
      ['Datasets', type('Dataset'), 3],
      [
        'Documented external reuse',
        sumKnown(rows.map((r) => r.externalReuse)),
        5,
      ],
    ],
    leadership: [
      ['Symposia co-organised', type('Conference organisation'), 3],
      ['Businesses registered', type('Business registration'), 1],
      ['Projects co-founded', role('Co-founder'), 2],
    ],
    communication: [
      ['Podcast episodes', type('Podcast episode'), 20],
      ['Articles', type('Blog post'), 20],
      ['Guest episodes', type('Guest podcast'), 5],
    ],
    design: [
      ['Illustration credits', type('Illustration'), 5],
      ['Recurring commissions', type('Recurring commission'), 2],
      ['Published covers', type('Published cover'), 4],
    ],
    community: [
      ['Mapping events', type('Mapathon'), 3],
      ['Drawing challenges', type('Instagram challenge'), 5],
      [
        'Participation instances',
        sumKnown(
          rows
            .filter((r) => r.areas.includes('community'))
            .map((r) => r.participants),
        ),
        100,
      ],
    ],
  };
  const scores = areaKeys.map((area) => {
    const metrics = indicators[area].map(([label, value, target]) => ({
      label,
      value,
      target,
      score: normaliseMetric(value, target),
    }));
    return {
      area,
      metrics,
      weight: equal ? 1 : areas[area][1],
      value: weightedScore(metrics.map((m) => ({ value: m.score, weight: 1 }))),
      available: metrics.filter((m) => m.score !== null).length,
    };
  });
  return { scores, total: weightedScore(scores) };
}

export function sumKnown(values: (number | undefined | null)[]) {
  const numbers = values.filter(
    (value): value is number =>
      value != null && Number.isFinite(value) && value >= 0,
  );
  return numbers.length ? numbers.reduce((sum, n) => sum + n, 0) : null;
}
export const pointLabels: Record<keyof typeof contributionWeights, string> = {
  sole: 'Sole author · reviewed article',
  first: 'First author · reviewed article',
  shared: 'Shared first author · reviewed article',
  co: 'Co-author · reviewed article',
  monograph: 'Research monograph',
  leadEditor: 'Lead editor',
  editor: 'Co-editor',
  firstChapter: 'Lead chapter or proceedings paper',
  chapter: 'Co-authored chapter or paper',
  firstAbstract: 'Lead conference abstract',
  abstract: 'Co-authored abstract',
  report: 'Research or excavation report',
  digital: 'Software, vocabulary or dataset',
  review: 'Academic book review',
};

// Group only the chart rows. Yearly records retain the original roles and dates.
export function careerRows(items: ImpactRecord[]) {
  const rows = new Map<
    string,
    { label: string; roles: Set<string>; years: Set<number>; ongoing: boolean }
  >();
  for (const item of [...items].sort(
    (a, b) => (a.year ?? 0) - (b.year ?? 0) || (a.end ?? 0) - (b.end ?? 0),
  )) {
    if (item.year === null || item.end === null) continue;
    const org = item.organisation;
    const htw = org?.startsWith('Hochschule für Technik und Wirtschaft');
    const appointment = item.type === 'Appointment';
    if (!appointment && item.source !== 'project') continue;
    if (!appointment && !htw && item.end === item.year) continue;
    const label = htw
      ? 'HTW Berlin'
      : appointment && org
        ? org.startsWith(
            'Ludwig Boltzmann Institute for Archaeological Prospection',
          )
          ? 'LBI ArchPro'
          : org
        : item.title;
    const id = htw || appointment ? 'institution:' + label : item.id;
    const row = rows.get(id) ?? {
      label,
      roles: new Set<string>(),
      years: new Set<number>(),
      ongoing: false,
    };
    if (htw) row.roles.add(appointment ? item.title : 'Fieldwork');
    else if (appointment) row.roles.add(item.title);
    for (let y = item.year; y <= item.end; y++) row.years.add(y);
    row.ongoing ||= item.status === 'ongoing';
    rows.set(id, row);
  }
  return Array.from(rows.values())
    .filter((row) => row.years.size > 1)
    .sort((a, b) => Math.max(...b.years) - Math.max(...a.years));
}
