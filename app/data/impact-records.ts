import publications from './cv/publications.json';
import jobs from './cv/work-experience.json';
import education from './cv/educational-experience.json';
import cvHighlights from './cv/highlights.json';
import blog from './archaeoink-blog.json';
import posts from './archaeoink-posts.json';
import { collectMedia } from './impact-utils';
import { publicRecords, publishable, type Input } from './impact-model';

export const highlights = cvHighlights.filter((item) =>
  publishable({ ...item, type: item.category, source: 'highlight' } as Input),
);
export function dashboardRecords(data: ImpactData) {
  const asOf = Number(data.lastUpdated.slice(0, 4));
  const media = collectMedia(
    publications,
    [...blog, ...posts],
    data.guestAppearances,
  );
  const entries: Input[] = [];
  for (const p of publications) {
    const event = /poster|presentation|panel|conference contribution/i.test(
      p.type,
    );
    entries.push({
      ...p,
      source: 'cv',
      project: p.project ?? p.podcast,
      description: [p.conference, p.details].filter(Boolean).join(' · '),
      location: event ? p.location : undefined,
      presence: /online|virtual/i.test(p.location ?? '') ? 'Remote' : undefined,
      eventId:
        p.eventId ??
        (event && p.conference ? p.conference.toLowerCase() : undefined),
    });
  }
  for (const post of media) {
    entries.push({
      ...post,
      source: 'media',
      id: post.url,
      project: post.type === 'Blog post' ? 'archaeoINK' : undefined,
    });
  }
  for (const job of [...jobs, ...education]) {
    const work = 'organization' in job;
    const name = work ? job.organization : job.institution;
    const title = work ? job.title : job.degree;
    if (work || title.startsWith('Doctoral')) {
      entries.push({
        source: 'position',
        title: title === 'Freelancer' ? 'Freelance practice' : title,
        date: job.startDate,
        endDate: job.endDate,
        type: work ? 'Appointment' : 'Studies',
        organisation: name,
        location: job.location,
        url: job.url,
        description: job.description,
        roles: [title],
        areas: title === 'Freelancer' ? ['leadership'] : [],
        id: [name, title, job.startDate, job.location].join('|'),
      });
    }
    if ('milestones' in job) {
      for (const milestone of job.milestones ?? []) {
        entries.push({
          ...milestone,
          source: 'position',
          type: 'Change of role',
          organisation: name,
          evidence: 'Self-reported',
          location: job.location,
          roles: ['Researcher'],
        });
      }
    }
    for (const p of job['connected project(s)'] ?? []) {
      const detail = highlights.find((item) => item.title === p.title);
      entries.push({
        source: 'project',
        title: p.title,
        project: p.title,
        id: 'id' in p && typeof p.id === 'string' ? p.id : undefined,
        date: p.startDate ?? '',
        endDate: p.endDate,
        roles: [
          ...new Set(
            [...(detail?.roles ?? []), ...p['role(s)']].map((role) =>
              role.toLowerCase() === 'co-founder' ? 'Co-founder' : role,
            ),
          ),
        ],
        location: p.location,
        organisation: name,
        type: 'Project',
        description:
          detail?.description ??
          ('description' in p && typeof p.description === 'string'
            ? p.description
            : undefined),
        url: 'url' in p && typeof p.url === 'string' ? p.url : detail?.url,
      });
    }
  }
  for (const item of highlights as (Omit<Input, 'source' | 'type'> & {
    category: string;
  })[]) {
    if (entries.some((r) => r.source === 'project' && r.title === item.title)) {
      continue;
    }
    entries.push({ ...item, source: 'highlight', type: item.category });
  }
  for (const item of data.instagramChallenges) {
    entries.push({
      ...item,
      type: item.category,
      source: 'highlight',
      evidence: 'Self-reported',
    });
  }
  return publicRecords(entries, asOf);
}

export function snapshots(data: ImpactData): BibliometricSnapshot[] {
  const result = [...data.bibliometrics];
  for (const p of data.platforms.filter((platform) =>
    ['google-scholar', 'scopus', 'web-of-science', 'semantic-scholar'].includes(
      platform.id,
    ),
  )) {
    const num = (key: string) =>
      typeof p[key] === 'number' ? p[key] : undefined;
    result.push({
      platform: p.id,
      sourceUrl: p.url,
      recordedAt: p.id === 'google-scholar' ? data.current.date : undefined,
      publications:
        num('publications') ?? num('documents') ?? num('total documents'),
      citations: num('citations') ?? num('sum of times cited'),
      hIndex: num('h-index'),
      i10Index: num('i10-index'),
      highlyInfluentialCitations: num('Highly Influential Citations'),
    });
  }
  return result
    .map((s) => ({
      ...s,
      sourceUrl:
        s.sourceUrl ?? data.platforms.find((p) => p.id === s.platform)?.url,
    }))
    .sort((a, b) => (b.recordedAt ?? '').localeCompare(a.recordedAt ?? ''));
}
