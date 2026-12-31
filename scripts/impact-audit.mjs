import { readFile, writeFile } from 'node:fs/promises';
import { doi, yearOf } from '../app/data/impact-model.ts';
const load = async (file) =>
  JSON.parse(await readFile('app/data/' + file + '.json', 'utf8'));
const pubs = await load('cv/publications');
const highlights = await load('cv/highlights');
const data = await load('impact');
const jobs = [
  ...(await load('cv/work-experience')),
  ...(await load('cv/educational-experience')),
];
const findings = [];
function add(record, missing, priority, source) {
  findings.push(
    [record, missing, priority, source]
      .map((value) => value.replaceAll('|', '/'))
      .join(' | '),
  );
}
const seen = new Set();
for (const item of [...pubs, ...highlights]) {
  const id = item.id;
  if (!id || seen.has(id)) {
    add(item.title, 'Missing or repeated ID', 'High', 'CV');
  }
  seen.add(id);
  const key = doi(item.url);
  if (key && seen.has(key)) {
    add(item.title, 'Repeated DOI', 'High', 'Publisher');
  }
  if (key) seen.add(key);
  if (!yearOf(item.date)) add(item.title, 'Year', 'High', 'CV');
  if (!item.url) add(item.title, 'Source URL', 'Medium', 'Original record');
  if (item.eventId) {
    const event = [item.eventId, item.title].join('/');
    if (seen.has(event)) {
      add(item.title, 'Possible duplicate event', 'High', 'Programme');
    }
    seen.add(event);
  }
  if (item.funding && !item.funding.programme) {
    add(item.title, 'Programme', 'High', 'Award letter');
  }
  if (item.category === 'Workshop' && item.participants == null) {
    add(item.title, 'Participant count', 'Medium', 'Attendance register');
  }
  if (item.evidence === 'Self-reported') {
    add(
      item.title,
      'Independent evidence for personal role',
      'Medium',
      'Organiser or project record',
    );
  }
  if (item.type === 'Research software' && !item.repository) {
    add(item.title, 'Release repository', 'Medium', 'Software citation');
  }
  if (item.category === 'Recurring commission' && !item.organisation) {
    add(
      item.title,
      'Commissioning organisation and published issue links',
      'Medium',
      'Magazine credits',
    );
  }
  if (/Conference|Presentation/i.test(item.type)) {
    if (!item.location) {
      add(item.title, 'Venue or remote status', 'Medium', 'Programme');
    }
    if (
      !item.roles?.some((role) =>
        ['Presenter', 'Invited speaker'].includes(role),
      ) &&
      !item.details?.startsWith('Presented by')
    ) {
      add(
        item.title,
        'Presenter or contributor status',
        'High',
        'Conference programme',
      );
    }
  }
  if (item.type && !item.roles?.length && item.type !== 'Podcast episode') {
    add(
      item.title,
      'Author or contributor roles',
      'Medium',
      'Contribution statement',
    );
  }
  if (
    item.type === 'Journal article' &&
    (item.peerReviewed == null || item.openAccess == null)
  ) {
    add(item.title, 'Review or access status', 'Medium', 'Publisher');
  }
}
for (const job of jobs) {
  for (const item of job['connected project(s)'] ?? []) {
    if (!item.startDate || !item.endDate) {
      add(
        item.title + ' · ' + item.location,
        'Project dates',
        'Medium',
        'Field report',
      );
    }
    if (!item.description && !item['role(s)']?.length) {
      add(item.title, 'Contribution', 'Medium', 'Project archive');
    }
  }
}
for (const platform of data.platforms.filter(
  (p) =>
    p.category === 'academic' &&
    p.id !== 'google-scholar' &&
    (p.citations || p['sum of times cited']),
)) {
  add(platform.name, 'Date of citation snapshot', 'High', 'Profile export');
}
if (Date.now() - Date.parse(data.current.date) > 180 * 86400000) {
  add('Google Scholar', 'Refresh snapshot', 'High', 'Scholar profile');
}
const pending = [
  'April · Rijksmuseum data sprint',
  '8 May · HDSC',
  '5 June · De Balie',
  'July · Stadsherstel',
  '1 October · Jodensavanne',
  '2 October · Anton de Kom University',
  '5 October · Anton de Kom University',
  '6 October · Commewijne',
  '7 October · Frederiksdorp',
];
for (const event of pending) {
  add(
    '2026 · ' + event,
    'Exact date, activity type and personal role. Excluded.',
    'High',
    'Team programme or personal calendar',
  );
}
add(
  'ECSA Oulu 2026',
  'Separate published abstract or DOI. Programme abstract linked to talk only.',
  'Medium',
  'Proceedings',
);
add(
  'Roman market 2018',
  'Verify whether two versions are identical and who presented at each venue',
  'Medium',
  'CHNT and Digital Heritage programmes',
);
add(
  'Vienna Business Agency Startup Grant 2024',
  'Programme confirmed. Personal award self-reported. No public amount.',
  'Medium',
  'Award letter',
);
add(
  'Adventuress Archaeology',
  'Issue, title, publication date, commissioning credit, process and link for each cover. Quarterly publication from March 2027 is prospective.',
  'Medium',
  'Magazine archive',
);
add(
  'UpLeveled',
  '11 March and 28 October 2026 in CV. Confirm dates against lecture invitations.',
  'Medium',
  'Teaching calendar',
);
const header = `# Impact data audit

Internal maintenance report. Generated with \`node scripts/impact-audit.mjs\`. Do not import into the site.

## Evidence register

- Existing CV records include the two UpLeveled lectures, the 2021 surveying semester, two 2018 and two 2026 poster credits, the September Paramaribo workshop and team HackaLOD prize.
- [Tieschen report](https://www.tieschen.gv.at/fileadmin/user_upload/gemeindezeitung/Gde-Ztg_Tieschen_20S_18.10.21.pdf#page=10) supports University of Vienna field leadership in 2021. [DH Benelux](https://2026.dhbenelux.org/workshops/) lists Storytellers by Design. [Zenodo](https://zenodo.org/records/20346108) identifies Spatial Anchors as a poster, not a second talk.
- [Oulu programme](https://nomadit.co.uk/conference/ecsa2026/paper/92948) supports the presentation credit. [Huygens](https://www.huygens.knaw.nl/medewerkers/jona-schlegel/) documents institutional work. [Launch listing](https://www.huygens.knaw.nl/en/evenementen/launch-of-the-sranan-story-collective/) supports the event, not a lead role. The stated personal part was limited.
- GitHub public PR search and [OpenAlex](https://openalex.org/A5070976567) were checked on 31 December 2026. Scholar counts matched by title on that date. Per-work counts are snapshots, not annual citations. Existing 26 December snapshot retained.
- The Huygens full-time change and the records below are self-reported unless their stated evidence supports more. Programme links alone do not verify personal award, presentership or attendance.
- Planned goals are off by default. Other community activities below remain outside the published dataset. No contract terms or personal career plans belong in the public data.
- Duplicate checks join project/highlight entries by exact title, cross-posts by URL, publication DOI and event identifiers. Sessions remain distinct from organisation. A role or URL match alone is not grounds to merge records.

## Reconciled additions

- [INDIGO 2.0](https://journals.wisethorough.com/index.php/GSA/article/view/1459), 12 December 2026. The publisher names Schlegel as co-author. Peer review is unclassified pending confirmation.
- [ACH slides](https://zenodo.org/records/20809454) link to the existing Jamaica conference record. Deposit and presentation count once.
- [Mapathon](https://nl.linkedin.com/posts/thunnis_participatie-suriname-tijdmachine-activity-7437150125497425921-JPRh) credits the co-organising team. [Paramaribo workshop](https://www.huygens.knaw.nl/en/in-media/suriname-time-machine-in-the-surinamese-media/) confirms the presentation. [HackaLOD](https://www.huygens.knaw.nl/onderzoekers-van-suriname-tijdmachine-winnen-juryprijs-hackalod-2026/) names the team.
- [Things We Threw Away](https://thingswethrewaway.substack.com/feed) matched 15 CV records by URL. Dates come from the public feed. Durations come from linked episode page metadata, rounded to the nearest second.
- Dates for prior social snapshots come from the 11 April 2026 data in Git history. The December snapshots retain their own dates.
- [INDIGO terminology database](https://zenodo.org/records/8419328) does not credit Schlegel as creator. Thesaurus work is included as a project role only.

## Self-reported and event-linked professional records

${highlights
  .filter((r) => r.evidence?.startsWith('Self-reported'))
  .map((r) => '- ' + r.date + ' · ' + r.title + ' · ' + r.roles.join(', '))
  .join('\n')}

## Checks

| Record | Missing information | Priority | Suggested source |
| --- | --- | --- | --- |
`;
await writeFile(
  'docs/impact-data-audit.md',
  header + findings.map((row) => '| ' + row + ' |').join('\n') + '\n',
);
