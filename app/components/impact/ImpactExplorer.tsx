'use client';
import { useRef, useEffect, useState, type ReactNode } from 'react';
import {
  areaKeys,
  careerRows,
  areas,
  distinct,
  doi,
  during,
  isResearch,
  method,
  points,
  profile,
  sumKnown,
  type Area,
  type ImpactRecord as RecordItem,
} from '../../data/impact-model';
import { buildPublicationTimeline } from '../../data/impact-utils';
import PublicationsTimeline from './PublicationsTimeline';
import ActivityMap from './ActivityMap';
import styles from '../../impact/impact.module.css';

const link = 'text-primary-green underline underline-offset-4';
const heading = 'font-merriweather text-2xl font-semibold mb-3';
const role = (name: string) => (r: RecordItem) => r.roles.includes(name);
function Views({
  label,
  panels,
}: {
  label: string;
  panels: Record<string, [string, ReactNode]>;
}) {
  const [selected, setSelected] = useState(Object.keys(panels)[0]);
  const container = useRef<HTMLDivElement>(null);
  const ids = Object.keys(panels).join(',');
  useEffect(() => {
    function followLink() {
      const hash = window.location.hash.slice(1);
      const id =
        (
          {
            citations: 'research',
            code: 'digital',
            funding: 'independence',
            audience: 'communication',
          } as Record<string, string>
        )[hash] ?? hash;
      if (!ids.split(',').includes(id)) return;
      setSelected(id);
      requestAnimationFrame(() => {
        const target = container.current?.querySelector('#' + hash);
        if (target instanceof HTMLDetailsElement) target.open = true;
        target?.scrollIntoView();
      });
    }
    followLink();
    window.addEventListener('hashchange', followLink);
    return () => window.removeEventListener('hashchange', followLink);
  }, [ids]);
  return (
    <div ref={container}>
      <div className={styles.choices} role="group" aria-label={label}>
        {Object.entries(panels).map(([id, [title]]) => (
          <button
            key={id}
            type="button"
            aria-pressed={selected === id}
            onClick={() => {
              setSelected(id);
              window.history.replaceState(window.history.state, '', '#' + id);
            }}
          >
            {title}
          </button>
        ))}
      </div>
      {Object.entries(panels).map(([id, [, content]]) => (
        <div key={id} hidden={id !== selected} className="mt-5">
          {content}
        </div>
      ))}
    </div>
  );
}
function Title({ item }: { item: RecordItem }) {
  return item.url ? (
    <a className={link} href={item.url}>
      {item.title}
    </a>
  ) : (
    <span>{item.title}</span>
  );
}
function Records({
  items,
  empty = 'No matching records.',
}: {
  items: RecordItem[];
  empty?: string;
}) {
  if (!items.length) return <p className="text-sm text-gray-600">{empty}</p>;
  return (
    <div className="space-y-3 text-sm">
      {items.map((r) => (
        <article key={r.id} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr]">
          <div className="text-gray-600">
            {r.date || 'Undated'}
            {r.status === 'ongoing'
              ? ' – present'
              : r.end && r.end !== r.year && !r.date.includes(String(r.end))
                ? ` – ${r.end}`
                : ''}
            <div>{r.type}</div>
          </div>
          <div>
            <strong>
              <Title item={r} />
            </strong>
            <div>
              {[r.organisation, r.location, ...r.roles]
                .filter(Boolean)
                .join(' · ')}
            </div>
            {r.project && r.project !== r.title && (
              <p className="text-xs text-gray-600">{r.project}</p>
            )}
            {r.description && <p>{r.description}</p>}
            {r.repository && (
              <a className={link} href={r.repository}>
                Repository
              </a>
            )}
            {r.durationSeconds != null && (
              <p>
                {Math.floor(r.durationSeconds / 60)} min{' '}
                {r.durationSeconds % 60} s
              </p>
            )}
            {r.source === 'cv' && points(r) !== null && (
              <p>{points(r)} research points</p>
            )}
            <div className="text-xs text-gray-600">
              {r.evidence}
              {r.evidenceUrl && (
                <>
                  {' '}
                  ·{' '}
                  <a href={r.evidenceUrl} className={link}>
                    Source
                  </a>
                </>
              )}
              {r.credit?.length ? ` · ${r.credit.join(', ')}` : ''}
              {r.scholarCitations != null
                ? ` · ${r.scholarCitations} Scholar citations`
                : ''}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
function Summary({ values }: { values: [string, number | string | null][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
      {values.map(([label, value]) => (
        <div className="flex flex-col " key={label}>
          <dt className="text-sm">{label}</dt>
          <dd className="order-first text-2xl font-semibold tabular-nums">
            {value ?? '—'}
          </dd>
        </div>
      ))}
    </dl>
  );
}
function Score({ records }: { records: RecordItem[] }) {
  const [equal, setEqual] = useState(false);
  const { scores, total } = profile(records, equal);
  return (
    <section id="areas">
      <h2 className={heading}>Personal target progress</h2>
      <p className="mb-4 text-sm">
        Proposed targets for {method.from}–{method.to}, independent of the year
        filter.
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <strong className="text-xl">
          Provisional ·{' '}
          {total === null ? 'Insufficient data' : Math.round(total) + ' / 100'}
        </strong>
        <span className="text-sm">
          {scores.reduce((n, s) => n + s.available, 0)} of{' '}
          {scores.reduce((n, s) => n + s.metrics.length, 0)} indicators
          available
        </span>
        <label className="text-sm">
          <input
            type="checkbox"
            checked={equal}
            onChange={(e) => setEqual(e.target.checked)}
          />{' '}
          Weight areas equally
        </label>{' '}
      </div>
      {scores.map((row) => (
        <div
          key={row.area}
          className="grid grid-cols-[1fr_auto] items-center gap-2 py-2 text-sm sm:grid-cols-[minmax(0,1fr)_30%_4rem_6rem]"
        >
          <a href={'#' + row.area} className="font-medium hover:underline">
            {areas[row.area][0]}
          </a>
          <div className="col-span-2 row-start-2 h-2 overflow-hidden rounded bg-gray-200 sm:col-span-1 sm:row-auto">
            <div
              className="h-full bg-emerald-800"
              style={{ width: (row.value ?? 0) + '%' }}
            />
          </div>
          <span className="tabular-nums">
            {row.value === null ? '—' : Math.round(row.value) + '%'}
          </span>
          <span>
            {row.available}/{row.metrics.length} available
          </span>
        </div>
      ))}
      <details>
        <summary>
          <span>Figures, weights and coverage</span>
        </summary>
        <div className="grid gap-4 sm:grid-cols-2">
          {scores.map((row) => (
            <section key={row.area}>
              <h3 className="text-sm font-semibold">
                {areas[row.area][0]} · {equal ? '12.5' : row.weight}% weight
              </h3>
              <p className="text-xs">
                {Math.round((row.available / row.metrics.length) * 100)}%
                coverage
                {row.available < row.metrics.length ? ' · provisional' : ''}
              </p>
              {row.metrics.map((m) => (
                <div
                  className="flex justify-between gap-2 text-sm"
                  key={m.label}
                >
                  <span>{m.label}</span>
                  <span>
                    {m.value ?? 'Unknown'} / {m.target}
                  </span>
                </div>
              ))}
            </section>
          ))}
        </div>
      </details>
    </section>
  );
}

function Career({
  items,
  from,
  to,
}: {
  items: RecordItem[];
  from: number;
  to: number;
}) {
  const milestones = items.filter(
    (r) =>
      r.source === 'position' ||
      r.source === 'project' ||
      (r.source === 'highlight' && r.roles.length),
  );
  const years = [
    ...new Set(
      milestones
        .map((r) => r.year)
        .filter((y) => y !== null)
        .filter((y) => y >= from),
    ),
  ];
  const [choice, setChoice] = useState<number>();
  const year = choice && years.includes(choice) ? choice : years[0];
  const continuing = items.filter(
    (r) => r.source === 'project' || r.source === 'position',
  );
  const selected = milestones.filter((r) => r.year === year);
  const spans = careerRows(continuing);
  const columns = Array.from({ length: to - from + 1 }, (value, i) => from + i);
  const related = items.filter(
    (r) =>
      r.source === 'cv' &&
      selected.some(
        (m) =>
          (m.eventId && m.eventId === r.eventId) ||
          (m.project && m.project === r.project),
      ),
  );
  return (
    <section id="career">
      <h2 className={heading}>Career progression</h2>
      {spans.length > 0 && (
        <div className="mb-6">
          <p className="mb-2 text-sm text-gray-600">
            Recorded years of work and project activity, {from}–{to}.
          </p>
          {spans.map(({ label, roles, years: activeYears, ongoing }) => {
            const first = Math.min(...activeYears);
            const last = Math.max(...activeYears);
            const dates =
              activeYears.size === last - first + 1
                ? first + '–' + (ongoing ? 'present' : last)
                : Array.from(activeYears).sort().join(', ');
            return (
              <div
                key={label}
                className="grid grid-cols-[44%_1fr] items-center gap-3 py-2 text-xs sm:text-sm"
              >
                <div>
                  {label}
                  {roles.size > 1 && (
                    <div className="text-xs text-gray-600">
                      {Array.from(roles).join(' · ')}
                    </div>
                  )}
                </div>
                <div>
                  <div
                    aria-hidden="true"
                    className="mb-1 flex h-2 overflow-hidden rounded bg-black/5"
                  >
                    {columns.map((y) => (
                      <span
                        key={y}
                        className={
                          activeYears.has(y)
                            ? 'flex-1 bg-emerald-800'
                            : 'flex-1'
                        }
                      />
                    ))}
                  </div>
                  {dates}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <p className="mb-2 text-sm">
        Choose a year to see new roles and milestones.
      </p>
      <div className="mb-3 flex flex-wrap gap-1">
        {years
          .slice()
          .reverse()
          .map((y) => (
            <button
              type="button"
              key={y}
              aria-pressed={year === y}
              onClick={() => setChoice(y)}
              className={styles.yearButton}
            >
              {y}
            </button>
          ))}
      </div>
      <Records
        items={selected}
        empty="No recorded role changes in this period."
      />
      {year !== undefined && (
        <p className="my-3 text-sm text-gray-600">
          Also active in {year}:{' '}
          {continuing
            .filter((r) => r.year !== year && during(r, year, year))
            .map((r) => (r.source === 'position' ? r.organisation : r.title))
            .join(' · ') || 'No earlier roles recorded'}
        </p>
      )}
      {related.length > 0 && (
        <details>
          <summary>
            <span>Related outputs ({related.length})</span>
          </summary>
          <Records items={related} />
        </details>
      )}
    </section>
  );
}

function Development({
  items,
  from,
  to,
}: {
  items: RecordItem[];
  from: number;
  to: number;
}) {
  const [mode, setMode] = useState('area');
  const [cumulative, setCumulative] = useState(false);
  const [chosen, setChosen] = useState<number>();
  const years = Array.from({ length: to - from + 1 }, (v, i) => from + i);
  const active = chosen && years.includes(chosen) ? chosen : to;
  const rows = areaKeys.map((area) => {
    const records = items.filter(
      (r) =>
        r.areas.includes(area) &&
        r.year !== null &&
        r.year >= from &&
        r.year <= to &&
        (mode === 'area' ||
          (mode === 'responsibility' && r.roles.length > 0) ||
          (mode === 'research' && points(r) !== null) ||
          (mode === 'milestone' &&
            ['highlight', 'position', 'project'].includes(r.source))),
    );
    const cells = years.map((year) => {
      const list = records.filter(
        (r) => r.year === year || (cumulative && (r.year ?? Infinity) <= year),
      );
      const count =
        mode === 'research'
          ? list.reduce((sum, r) => sum + (points(r) ?? 0), 0)
          : list.length;
      return { year, count, list };
    });
    return { area, cells };
  });
  const maximum = Math.max(
    1,
    ...rows.flatMap((row) => row.cells.map((c) => c.count)),
  );
  const selected = Array.from(
    new Set(
      rows.flatMap(
        (row) => row.cells.find((c) => c.year === active)?.list ?? [],
      ),
    ),
  );
  return (
    <section id="development">
      <h2 className={heading}>Annual development</h2>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <div className={styles.choices} role="group" aria-label="Measure">
          {Object.entries({
            area: 'Contributions',
            responsibility: 'Roles',
            research: 'Research points',
            milestone: 'Milestones',
          }).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => setMode(id)}
            >
              {label}
            </button>
          ))}
        </div>{' '}
        <label>
          <input
            type="checkbox"
            checked={cumulative}
            onChange={(e) => setCumulative(e.target.checked)}
          />{' '}
          Running total
        </label>
      </div>
      <p className="my-4 text-sm text-gray-600">
        Select a year for records. Contributions can span several areas.
      </p>{' '}
      <div
        className={`grid gap-x-8 gap-y-6 ${years.length > 8 ? 'lg:grid-cols-2' : 'sm:grid-cols-2'}`}
      >
        {rows.map((row) => (
          <figure key={row.area}>
            <figcaption className="text-sm font-semibold">
              {areas[row.area][0]}
            </figcaption>
            <div className="mt-6 flex text-center text-xs tabular-nums">
              {row.cells.map((c) => (
                <button
                  key={c.year}
                  type="button"
                  aria-label={`${areas[row.area][0]}, ${c.year}: ${c.count || 'No record'}`}
                  aria-pressed={active === c.year}
                  tabIndex={active === c.year ? 0 : -1}
                  onKeyDown={(event) => {
                    const target =
                      event.key === 'ArrowRight'
                        ? event.currentTarget.nextElementSibling
                        : event.key === 'ArrowLeft'
                          ? event.currentTarget.previousElementSibling
                          : null;
                    if (target instanceof HTMLButtonElement) {
                      event.preventDefault();
                      target.focus();
                      target.click();
                    }
                  }}
                  onClick={() => setChosen(c.year)}
                  className="min-w-0 flex-1 cursor-pointer aria-pressed:bg-emerald-50"
                >
                  <span className="relative block h-20 border-b border-gray-300">
                    <span
                      className="absolute inset-x-[20%] bottom-0 rounded-t-sm bg-emerald-800"
                      style={{ height: (100 * c.count) / maximum + '%' }}
                    >
                      <span className="absolute inset-x-0 bottom-full mb-1">
                        {c.count || '–'}
                      </span>
                    </span>
                  </span>
                  <span className="block pt-1">
                    {years.length > 8 ? String(c.year).slice(-2) : c.year}
                  </span>
                </button>
              ))}
            </div>
          </figure>
        ))}
      </div>
      <details>
        <summary>
          <span>
            {selected.length} distinct records {cumulative ? 'through' : 'in'}{' '}
            {active} and chart data
          </span>
        </summary>
        <div className="overflow-x-auto">
          <table>
            <caption>Annual development</caption>
            <thead>
              <tr>
                <th>Area</th>
                {years.map((y) => (
                  <th key={y}>{y}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.area}>
                  <th>{areas[row.area][0]}</th>
                  {row.cells.map((c) => (
                    <td key={c.year}>{c.count || '–'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Records items={selected} />
      </details>
    </section>
  );
}

function Breakdown({ items }: { items: RecordItem[] }) {
  const [dimension, setDimension] = useState('type');
  const group = (r: RecordItem) => {
    switch (dimension) {
      case 'roles':
        return r.roles.length ? r.roles : ['Role unrecorded'];
      case 'review':
        return [
          r.peerReviewed == null
            ? 'Unrecorded'
            : r.peerReviewed
              ? 'Peer reviewed'
              : 'Other',
        ];
      case 'access':
        return [
          r.openAccess == null
            ? 'Unrecorded'
            : r.openAccess
              ? 'Open access'
              : 'Closed',
        ];
      case 'institution':
        return [r.organisation ?? 'Unrecorded'];
      case 'topic':
        return [r.topic ?? 'Unrecorded'];
      case 'project':
        return [r.project ?? 'Unrecorded'];
      case 'doi':
        return [doi(r.url) ? 'DOI linked' : 'No DOI link'];
      case 'citations':
        return [
          r.scholarCitations == null
            ? 'Unrecorded'
            : r.scholarCitations >= 10
              ? '10 or more'
              : '1–9',
        ];
      default:
        return [r.type];
    }
  };
  const groups = Array.from(new Set(items.flatMap(group)));
  const years = Array.from(
    new Set(items.map((r) => r.year).filter((y) => y !== null)),
  ).sort();
  return (
    <div className="mt-4">
      <label className="text-sm">
        Group records by{' '}
        <select
          value={dimension}
          onChange={(e) => setDimension(e.target.value)}
        >
          {Object.entries({
            type: 'Format',
            roles: 'Credited role',
            review: 'Peer review',
            access: 'Open access',
            institution: 'Institution',
            topic: 'Topic',
            project: 'Project',
            doi: 'DOI',
            citations: 'Scholar citations',
          }).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="overflow-x-auto">
        <table>
          <caption>
            Recorded credits by year. Multiple roles can overlap.
          </caption>
          <thead>
            <tr>
              <th>Group</th>
              {years.map((y) => (
                <th key={y}>{y}</th>
              ))}
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((name) => {
              const rows = items.filter((r) => group(r).includes(name));
              return (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  {years.map((y) => {
                    const count = rows.filter((r) => r.year === y).length;
                    return (
                      <td
                        key={y}
                        style={{
                          backgroundColor: `rgba(0,110,78,${Math.min(0.32, count * 0.08)})`,
                        }}
                      >
                        {count || '–'}
                      </td>
                    );
                  })}
                  <td>{rows.length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Funding({ records }: { records: RecordItem[] }) {
  const grants = records.filter((r) => r.funding);
  if (!grants.length) {
    return <p id="funding">No funding decisions recorded in this period.</p>;
  }
  return (
    <section id="funding">
      <div className="overflow-x-auto">
        <table>
          <caption>Entrepreneurial funding and crowdfunding</caption>
          <thead>
            <tr>
              <th>Year</th>
              <th>Programme</th>
              <th>Role</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            {grants.map((r) => (
              <tr key={r.id}>
                <td>{r.date}</td>
                <th scope="row">
                  <a href={r.url} className="underline">
                    {r.title}
                  </a>
                </th>
                <td>{r.funding?.role}</td>
                <td>{r.funding?.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function AreaSection({
  area,
  records,
  children,
}: {
  area: Area;
  records: RecordItem[];
  children?: ReactNode;
}) {
  const rows = records.filter((r) => r.areas.includes(area));
  return (
    <section id={area}>
      <h2 className={heading}>{areas[area][0]}</h2>
      {children}
      <details>
        <summary>
          <span>View {rows.length} records</span>
        </summary>
        <Records items={rows} />
      </details>
    </section>
  );
}

export default function ImpactExplorer({
  records,
  citations,
  asOf,
  researchSources,
  code,
  audience,
}: {
  records: RecordItem[];
  citations: { year: number; total: number }[];
  asOf: number;
  researchSources: ReactNode;
  code: ReactNode;
  audience: ReactNode;
}) {
  const earliest = Math.min(asOf, ...records.flatMap((r) => r.year ?? []));
  const [period, setPeriod] = useState('all');
  const [start, setStart] = useState(asOf - 4);
  const [finish, setFinish] = useState(asOf);
  const from =
    period === 'custom'
      ? start
      : period === 'all'
        ? earliest
        : period === 'recent'
          ? asOf - 4
          : period === 'current'
            ? asOf
            : Number(period);
  const to =
    period === 'custom'
      ? finish
      : period === 'all' || period === 'current' || period === 'recent'
        ? asOf
        : from;
  const options = Array.from({ length: asOf - earliest + 1 }, (v, i) => (
    <option key={asOf - i}>{asOf - i}</option>
  ));
  const active = records.filter(
    (r) => during(r, from, to) || (period === 'all' && r.year === null),
  );
  const items = active.filter((r) => !r.year || r.year >= from);
  const pubs = items.filter((r) => r.source === 'cv' || r.source === 'media');
  const research = pubs.filter(isResearch);
  const scholarly = pubs.filter(
    (r) =>
      isResearch(r) ||
      [
        'Dataset',
        'Research software',
        'Conference abstract',
        'Thesis',
        'Controlled vocabulary',
      ].includes(r.type),
  );
  const projects = active.filter((r) => r.source === 'project');
  const events = items.filter((r) => r.eventId);
  const ofType = (name: string) => items.filter((r) => r.type === name);
  const awards = items.filter(
    (r) => r.funding?.status === 'awarded' && r.funding.role !== 'contributor',
  );
  const citationsInRange = citations.filter(
    (c) => c.year >= from && c.year <= to,
  );
  const cited = scholarly
    .filter((r) => r.scholarCitations != null)
    .sort((a, b) => (b.scholarCitations ?? 0) - (a.scholarCitations ?? 0));
  const first = research.filter(role('First author'));
  const leaders = items.filter((r) =>
    r.roles.some((s) => /lead|coordinator|founder|organiser|owner/i.test(s)),
  );
  const timeline = buildPublicationTimeline(pubs);
  const episodes = ofType('Podcast episode');
  const duration = sumKnown(episodes.map((r) => r.durationSeconds));
  const cohosts = episodes.filter(role('Co-host'));
  const attendance = sumKnown(items.map((r) => r.participants));
  const teachingHours = sumKnown(items.map((r) => r.teachingHours));
  const knownOpen = scholarly.filter((r) => r.openAccess != null);
  return (
    <>
      <section id="overview">
        <div className="mb-5 flex flex-wrap items-center gap-3 text-sm">
          <div
            className={styles.choices}
            role="group"
            aria-label="Activity period"
          >
            {Object.entries({
              all: 'All years',
              recent: '5 years',
              current: String(asOf),
              custom: 'Custom',
            }).map(([id, label]) => (
              <button
                type="button"
                key={id}
                aria-pressed={period === id}
                onClick={() => setPeriod(id)}
              >
                {label}
              </button>
            ))}
          </div>{' '}
          {period === 'custom' && (
            <>
              <label>
                From{' '}
                <select
                  value={start}
                  onChange={(e) => {
                    setStart(+e.target.value);
                    setFinish(Math.max(finish, +e.target.value));
                  }}
                >
                  {options}
                </select>
              </label>
              <label>
                To{' '}
                <select
                  value={finish}
                  onChange={(e) => {
                    setFinish(+e.target.value);
                    setStart(Math.min(start, +e.target.value));
                  }}
                >
                  {options}
                </select>
              </label>
            </>
          )}
        </div>
        <Summary
          values={[
            ['Scholarly works', research.length],
            ['Projects', projects.length],
            ['Podcast episodes', ofType('Podcast episode').length],
            ['Blog articles', ofType('Blog post').length],
          ]}
        />
        <details>
          <summary>
            <span>More figures · {from === to ? to : from + '–' + to}</span>
          </summary>
          <Summary
            values={[
              ['First-author credits', first.length || null],
              ['Conference poster credits', ofType('Conference poster').length],
              [
                'Documented presentations',
                items.filter(role('Presenter')).length || null,
              ],
              ['Teaching engagements', ofType('Teaching').length],
              [
                'Workshops co-facilitated',
                items.filter(role('Co-facilitator')).length || null,
              ],
              [
                'Symposia co-organised',
                ofType('Conference organisation').length,
              ],

              [
                'Sub-projects coordinated',
                items.filter(role('Sub-project coordinator')).length || null,
              ],
              ['Individual grants awarded', awards.length],
              ['Software releases', ofType('Research software').length],
              ['Datasets', ofType('Dataset').length],

              ['Guest episodes', ofType('Guest podcast').length],

              [
                'Recurring cover collaborations',
                ofType('Recurring commission').length || null,
              ],
            ]}
          />
          <p className="mt-3 text-sm text-gray-600">
            A dash means insufficient evidence.
          </p>
        </details>
      </section>
      <Views
        label="Progress over time"
        panels={{
          outputs: [
            'Output',
            <div key="outputs" id="outputs">
              {timeline.years.length > 0 ? (
                <PublicationsTimeline
                  key={period + from + to}
                  timeline={timeline}
                  citations={citationsInRange}
                  source="https://scholar.google.com/citations?user=SoRPj4cAAAAJ&hl=en"
                />
              ) : (
                <p>No publications or media recorded in this period.</p>
              )}
            </div>,
          ],
          development: [
            'By area',
            <Development
              key={from + '-' + to}
              items={items}
              from={from}
              to={to}
            />,
          ],
          career: [
            'Career',
            <Career key="career" items={active} from={from} to={to} />,
          ],
          areas: ['Targets', <Score key="areas" records={records} />],
        }}
      />
      <Views
        label="Explore by topic"
        panels={{
          research: [
            'Research',
            <AreaSection key="research" area="research" records={items}>
              <p className="mt-3 text-sm">
                {knownOpen.length
                  ? `Open access: ${Math.round((knownOpen.filter((r) => r.openAccess).length / knownOpen.length) * 100)}% of ${knownOpen.length} classified records (${scholarly.length} in total).`
                  : 'Open-access status is unrecorded.'}{' '}
                {cited[0] && (
                  <>
                    Most cited in this selection · <Title item={cited[0]} /> (
                    {cited[0].scholarCitations} lifetime citations).
                  </>
                )}
              </p>
              {researchSources}
              <details>
                <summary>
                  <span>Research outputs by year</span>
                </summary>
                <Breakdown items={scholarly} />
              </details>
            </AreaSection>,
          ],
          independence: [
            'Funding',
            <AreaSection key="independence" area="independence" records={items}>
              <Funding records={items} />
            </AreaSection>,
          ],
          leadership: [
            'Leadership',
            <AreaSection key="leadership" area="leadership" records={active}>
              <Summary
                values={[
                  ['Leadership roles', leaders.length],
                  [
                    'Projects co-founded',
                    projects.filter(role('Co-founder')).length || null,
                  ],
                  [
                    'Conference organisation',
                    ofType('Conference organisation').length,
                  ],
                  ['Consultancy engagements', ofType('Consultancy').length],
                ]}
              />
            </AreaSection>,
          ],
          teaching: [
            'Teaching',
            <AreaSection key="teaching" area="teaching" records={items}>
              <Summary
                values={[
                  ['Linked events', distinct(events.map((r) => r.eventId))],
                  ['Teaching hours', teachingHours],
                  ['Attendance instances', attendance],
                  ['Unique participants', null],
                  [
                    'Poster works',
                    distinct(
                      ofType('Conference poster').map((r) => r.workId ?? r.id),
                    ),
                  ],
                  [
                    'Invited talks',
                    distinct(
                      items
                        .filter(role('Invited speaker'))
                        .map((r) => r.eventId ?? r.id),
                    ),
                  ],
                  [
                    'Conference abstracts',
                    ofType('Conference abstract').length,
                  ],
                  [
                    'Workshop credits',
                    ofType('Workshop').length +
                      ofType('Workshop contribution').length,
                  ],
                ]}
              />
              <p className="mt-3 text-sm">
                Conference credits do not establish who presented. The two 2018
                Roman market posters have separate venue records. Attendance and
                teaching hours are shown only when recorded.
              </p>
              <Breakdown
                items={items.filter((r) => r.areas.includes('teaching'))}
              />
            </AreaSection>,
          ],
          digital: [
            'Software',
            <AreaSection key="digital" area="digital" records={active}>
              <Summary
                values={[
                  ['Research software', ofType('Research software').length],
                  ['Datasets', ofType('Dataset').length],
                  [
                    'Software and dataset DOIs',
                    distinct(
                      scholarly
                        .filter(
                          (r) =>
                            r.type === 'Dataset' ||
                            r.type === 'Research software',
                        )
                        .map((r) => doi(r.url)),
                    ),
                  ],
                  [
                    'Digital projects',
                    projects.filter((r) => r.areas.includes('digital')).length,
                  ],
                ]}
              />
              {code}
            </AreaSection>,
          ],
          design: [
            'Illustration',
            <AreaSection key="design" area="design" records={active}>
              <Summary
                values={[
                  ['Illustration credits', ofType('Illustration').length],
                  [
                    'Recurring commissions',
                    ofType('Recurring commission').length || null,
                  ],
                  [
                    'Published cover count',
                    ofType('Published cover').length || null,
                  ],
                ]}
              />
              <p className="mt-3">
                Illustration outputs and recurring commissions are separate
                credits. Issue-level totals are incomplete.
              </p>
            </AreaSection>,
          ],
          communication: [
            'Media',
            <AreaSection
              key="communication"
              area="communication"
              records={active}
            >
              <Summary
                values={[
                  ['Episodes published', episodes.length],
                  ['Co-host credits', cohosts.length],
                  [
                    'Recorded audio',
                    duration === null
                      ? null
                      : Math.floor(duration / 3600) +
                        ' h ' +
                        Math.floor((duration % 3600) / 60) +
                        ' min',
                  ],
                  ['Guest appearances', ofType('Guest podcast').length],
                ]}
              />
              <Breakdown
                items={pubs.filter((r) => r.areas.includes('communication'))}
              />
              {audience}
            </AreaSection>,
          ],
          community: [
            'Community',
            <AreaSection key="community" area="community" records={active}>
              <Summary
                values={[
                  ['Mapathons', ofType('Mapathon').length],
                  ['Drawing challenges', ofType('Instagram challenge').length],
                  ['Community events', ofType('Community event').length],
                  ['Team prizes', ofType('Recognition').length],
                ]}
              />
            </AreaSection>,
          ],
        }}
      />
      <ActivityMap key={'locations' + from + '-' + to} items={active} />
    </>
  );
}
