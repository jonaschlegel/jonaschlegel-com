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
};

const projectAreas: Record<string, Area[]> = {
  'Things We Threw Away': ['communication'],
  'GIS, Harris Matrix and 3D landscape survey tutoring': ['teaching'],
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

/** Attribute a continuing project to its first year in the displayed period. */
export function outputProfile(coverage: ReturnType<typeof buildCoverage>) {
  const rows = coverage.rows.map((row) => {
    const seen = new Set<string>();
    const cells = row.cells.map((cell) => ({
      ...cell,
      items: cell.items.filter((item) => {
        if (seen.has(item.title)) return false;
        seen.add(item.title);
        return true;
      }),
    }));
    return { ...row, cells, count: seen.size };
  });
  return { years: coverage.years, rows };
}

type CvProject = {
  title: string;
  location: string;
  startDate?: string;
  endDate?: string;
  url?: string;
  'role(s)'?: string[];
};

export function collectCvProjects(
  entries: { 'connected project(s)'?: CvProject[] }[],
) {
  return entries.flatMap((entry) => entry['connected project(s)'] ?? []);
}
