const categories = {
  research: 'Research',
  communication: 'Science communication',
  teaching: 'Knowledge sharing',
  design: 'Creative practice',
  digital: 'Digital development',
  community: 'Community & engagement',
};

type Area = keyof typeof categories;
type Evidence = { title: string; url?: string; date: string };
type Project = {
  title: string;
  url?: string;
  startDate: string;
  endDate: string;
};

const highlightAreas: Record<string, Area> = {
  Teaching: 'teaching',
  Workshop: 'teaching',
  'Session chair': 'teaching',
  'Invited presentation': 'teaching',
  Leadership: 'community',
  'Web design': 'digital',
  Illustration: 'design',
  Design: 'design',
  'Public programme': 'design',
  'Research project': 'digital',
  'Field leadership': 'research',
  Recognition: 'digital',
};

const projectAreas: Record<string, Area[]> = {
  'HMC project': ['research'],
  'Project INDIGO': ['research', 'digital'],
  'Suriname Time Machine': ['community', 'digital'],
  PastForwardHub: ['community', 'design', 'digital'],
  'Necessary Reunions': ['digital'],
};

function publicationArea(type: string): Area | undefined {
  switch (type) {
    case 'Research software':
    case 'Dataset':
      return 'digital';
    case 'Podcast episode':
    case 'News blog':
    case 'Video':
    case 'Booklet':
      return 'communication';
    case 'Presentation':
    case 'Conference presentation':
    case 'Panel discussion':
    case 'Conference poster':
    case 'Conference abstract':
    case 'Conference Contribution':
      return 'teaching';
    case 'Journal article':
    case 'Book':
    case 'Editorial':
    case 'Conference paper':
    case 'Master thesis':
    case 'Bachelor thesis':
      return 'research';
    default:
      return undefined;
  }
}

export function buildCoverage(
  endYear: number,
  publications: (Evidence & { type: string })[],
  highlights: (Evidence & { category: string })[],
  media: Evidence[],
  projects: Project[],
  roles: Project[] = [],
) {
  const years = Array.from({ length: 5 }, (value, i) => endYear - 4 + i);
  const rows = (Object.keys(categories) as Area[]).map((area) => ({
    area,
    label: categories[area],
    cells: years.map((year) => ({ year, items: [] as Evidence[] })),
  }));
  function add(
    area: Area | undefined,
    item: Evidence,
    start: number,
    end = start,
  ) {
    const row = rows.find((r) => r.area === area);
    for (const cell of row?.cells ?? []) {
      if (!(cell.year >= start && cell.year <= end)) continue;
      if (!cell.items.some((i) => i.title === item.title)) {
        cell.items.push(item);
      }
    }
  }
  const yearOf = (date: string) => Number(date.match(/\d{4}/)?.[0]);
  for (const p of publications) add(publicationArea(p.type), p, yearOf(p.date));
  for (const item of media) add('communication', item, yearOf(item.date));
  for (const h of highlights) {
    if (h.category === 'Instagram challenge') {
      add('design', h, yearOf(h.date));
      add('community', h, yearOf(h.date));
      continue;
    }
    const dates = h.date.match(/\d{4}/g);
    add(
      highlightAreas[h.category],
      h,
      Number(dates?.[0]),
      Number(dates?.at(-1)),
    );
  }
  for (const p of projects) {
    for (const area of projectAreas[p.title] ?? []) {
      add(
        area,
        { ...p, date: p.startDate },
        yearOf(p.startDate),
        p.endDate === 'Present' ? endYear : yearOf(p.endDate),
      );
    }
  }
  for (const role of roles) {
    add(
      'research',
      { ...role, date: role.startDate },
      yearOf(role.startDate),
      role.endDate === 'Present' ? endYear : yearOf(role.endDate),
    );
  }
  const covered = rows.reduce(
    (n, row) => n + row.cells.filter((c) => c.items.length).length,
    0,
  );
  return { years, rows, covered, total: years.length * rows.length };
}

export type Indicator = {
  label: string;
  value: number | null;
  target: number;
  weight: number;
};

export function weightedScore(metrics: Indicator[]) {
  let points = 0;
  let weight = 0;
  for (const metric of metrics) {
    if (metric.value === null) continue;
    const fraction =
      Math.log1p(Math.min(metric.value, metric.target)) /
      Math.log1p(metric.target);
    points += fraction * metric.weight;
    weight += metric.weight;
  }
  return weight ? (100 * points) / weight : null;
}

type Measure = [label: string, value: number | null, target: number];

export function impactIndex(
  coverage: ReturnType<typeof buildCoverage>,
  snapshot: ImpactSnapshot,
  highlights: (Evidence & { category: string })[],
  guests: Evidence[],
  evidence: ImpactData['indexEvidence'],
) {
  const recent = (item: Evidence) =>
    coverage.years.includes(Number(item.date.match(/\d{4}/)?.[0]));
  const selected = highlights.filter(recent);
  const invitations = selected.filter((h) =>
    ['Invited presentation', 'Session chair'].includes(h.category),
  );
  const prizes = selected.filter(
    (h) => h.category === 'Recognition' && h.title.includes('HackaLOD'),
  );
  const appearances = guests.filter(recent);
  const excluded = new Set(
    [...invitations, ...appearances, ...prizes].map((item) => item.title),
  );
  // Personal five-year output goals: 1, 2, 4 or 10 records per year.
  const goals: Record<
    Area,
    { output: number; reach: Measure; recognition: Measure }
  > = {
    research: {
      output: 20,
      reach: [
        'Scholar citations, all years',
        snapshot.academic.totalCitations,
        200,
      ],
      recognition: ['Research awards', evidence.researchAwards, 5],
    },
    teaching: {
      output: 20,
      reach: ['Participants', evidence.participants, 500],
      recognition: ['Invited talks and chairs', invitations.length || null, 5],
    },
    communication: {
      output: 50,
      reach: [
        'Newsletter subscribers',
        snapshot.sciComm.newsletterSubscribers,
        1000,
      ],
      recognition: ['Guest episodes', appearances.length || null, 10],
    },
    design: {
      output: 10,
      reach: [
        'Instagram followers',
        snapshot.digitalPresence.platformMetrics.find(
          (p) => p.platformId === 'instagram-archaeoink',
        )?.followers ?? null,
        5000,
      ],
      recognition: ['Design awards', evidence.designAwards, 5],
    },
    digital: {
      output: 10,
      reach: ['Repository forks', evidence.verifiedForks, 50],
      recognition: ['HackaLOD prizes', prizes.length || null, 5],
    },
    community: {
      output: 5,
      reach: ['Community members', evidence.verifiedMembers, 500],
      recognition: ['Community awards', evidence.communityAwards, 5],
    },
  };
  const rows = coverage.rows.map((row) => {
    const goal = goals[row.area];
    const seen = new Set<string>();
    const cells = row.cells.map((cell) => ({
      ...cell,
      items: cell.items.filter((item) => {
        if (excluded.has(item.title) || seen.has(item.title)) return false;
        seen.add(item.title);
        return true;
      }),
    }));
    const measure = ([label, value, target]: Measure, weight: number) => ({
      label,
      value,
      target,
      weight,
    });
    const indicators = [
      measure(
        ['Distinct outputs and projects', seen.size || null, goal.output],
        40,
      ),
      measure(goal.reach, 35),
      measure(goal.recognition, 25),
    ];
    return { ...row, cells, indicators, score: weightedScore(indicators) };
  });
  const scores = rows.flatMap((row) => (row.score === null ? [] : [row.score]));
  return {
    years: coverage.years,
    rows,
    score:
      scores.length === rows.length
        ? scores.reduce((sum, n) => sum + n, 0) / rows.length
        : null,
    available: rows
      .flatMap((row) => row.indicators)
      .filter((m) => m.value !== null).length,
  };
}
