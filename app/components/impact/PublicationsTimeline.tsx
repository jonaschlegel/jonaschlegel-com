'use client';

import { useState } from 'react';
import { annualSeries } from '../../data/impact-trends';
import type { PublicationTimelineData } from '../../data/impact-utils';

interface Props {
  timeline: PublicationTimelineData;
  citations: { year: number; total: number }[];
  source?: string;
}

export default function PublicationsTimeline({
  timeline,
  citations,
  source,
}: Props) {
  const [mode, setMode] = useState<'annual' | 'cumulative'>('annual');
  const first = Math.min(
    timeline.years[0]?.year ?? Infinity,
    citations[0]?.year ?? Infinity,
  );
  const last = Math.max(
    timeline.years.at(-1)?.year ?? 0,
    citations.at(-1)?.year ?? 0,
  );
  const [selected, setSelected] = useState(last);
  if (!Number.isFinite(first)) return null;
  const citationStart = citations[0]?.year ?? Infinity;
  const outputs = annualSeries(timeline.years, first, last, mode);
  const references = annualSeries(citations, first, last, mode, citationStart);
  const maximum = Math.max(
    ...outputs.map((p) => p.value ?? 0),
    ...references.map((p) => p.value ?? 0),
  );
  const step = maximum <= 20 ? 5 : 20;
  const ceiling = Math.max(step, Math.ceil(maximum / step) * step);
  const current = timeline.years.find((item) => item.year === selected);
  const previous = timeline.years.find((item) => item.year === selected - 1);
  const change = (current?.total ?? 0) - (previous?.total ?? 0);
  const cited = citations.find((item) => item.year === selected);
  const prior = citations.find((item) => item.year === selected - 1);
  const citationChange = cited && prior ? cited.total - prior.total : null;
  const comparison = (delta: number) =>
    delta === 0
      ? 'unchanged'
      : `${Math.abs(delta)} ${delta > 0 ? 'more' : 'fewer'}`;
  return (
    <section aria-label="Publications and citations" className="scroll-mt-20">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-merriweather text-2xl font-semibold">
          Work over time
        </h2>
        <div
          role="group"
          aria-label="Chart totals"
          className="flex rounded-full bg-gray-100 p-1 text-sm"
        >
          {(['annual', 'cumulative'] as const).map((option) => (
            <button
              type="button"
              key={option}
              aria-pressed={mode === option}
              onClick={() => setMode(option)}
              className="cursor-pointer rounded-full px-4 py-2 font-semibold aria-pressed:bg-emerald-900 aria-pressed:text-white"
            >
              {option === 'annual' ? 'By year' : 'Running total'}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-gray-200 bg-white px-2 py-5 sm:px-6">
        {[
          {
            title: 'Publications and media',
            series: outputs,
            color: '#006858',
          },
          { title: 'Citations received', series: references, color: '#38558a' },
        ].map(({ title, series, color }) => (
          <figure key={title} className="mb-6">
            <figcaption
              className="mb-2 flex justify-between gap-2 text-sm font-semibold"
              style={{ color }}
            >
              {title}
              <span>
                {mode === 'annual' ? selected : 'Through ' + String(selected)} ·{' '}
                {series[selected - first]?.value ?? 'No data'}
              </span>
            </figcaption>
            <div className="relative mt-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-6 top-0 flex flex-col justify-between"
              >
                {[ceiling, ceiling / 2, 0].map((tick) => (
                  <div
                    key={tick}
                    className="border-t border-dashed border-gray-200"
                  />
                ))}
              </div>
              <div className="relative flex">
                {series.map(({ year, value }, index) => {
                  const active = selected === year;
                  const height = (100 * (value ?? 0)) / ceiling;
                  const next = series[index + 1]?.value;
                  return (
                    <button
                      key={year}
                      type="button"
                      aria-label={`${title}, ${mode === 'annual' ? 'in' : 'through'} ${year}, ${value ?? 'no data'}`}
                      aria-pressed={active}
                      tabIndex={active ? 0 : -1}
                      onKeyDown={(event) => {
                        const direction =
                          event.key === 'ArrowLeft'
                            ? -1
                            : event.key === 'ArrowRight'
                              ? 1
                              : 0;
                        if (!direction) return;
                        event.preventDefault();
                        const target =
                          event.currentTarget.parentElement?.children[
                            index + direction
                          ];
                        if (target instanceof HTMLButtonElement) target.focus();
                      }}
                      onFocus={() => setSelected(year)}
                      onClick={() => setSelected(year)}
                      className="group relative min-w-0 flex-1 cursor-pointer text-[11px] tabular-nums sm:text-sm"
                    >
                      <span
                        className={`relative block h-32 ${active ? 'bg-slate-100' : 'group-hover:bg-slate-50'}`}
                      >
                        {value !== null && (
                          <>
                            {mode === 'annual' ? (
                              <span
                                className="absolute inset-x-[19%] bottom-0 rounded-t-sm motion-safe:transition-[height]"
                                style={{
                                  height: `${height}%`,
                                  backgroundColor: color,
                                  opacity: active ? 1 : 0.76,
                                }}
                              />
                            ) : (
                              <>
                                {next != null && (
                                  <svg
                                    aria-hidden="true"
                                    viewBox="0 0 100 100"
                                    preserveAspectRatio="none"
                                    className="pointer-events-none absolute top-0 left-1/2 z-10 h-full w-full overflow-visible"
                                  >
                                    <line
                                      x1="0"
                                      y1={100 - height}
                                      x2="100"
                                      y2={100 - (next * 100) / ceiling}
                                      vectorEffect="non-scaling-stroke"
                                      stroke={color}
                                      strokeWidth="2"
                                    />
                                  </svg>
                                )}
                                <span
                                  className="absolute left-1/2 z-10 h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full"
                                  style={{
                                    bottom: `${height}%`,
                                    backgroundColor: color,
                                  }}
                                />
                              </>
                            )}
                            <span
                              className="absolute inset-x-0 z-20 mb-2 font-semibold"
                              style={{ bottom: `${height}%` }}
                            >
                              {value}
                            </span>
                          </>
                        )}
                      </span>
                      <span
                        className={`block h-6 pt-1 ${active ? 'font-bold underline underline-offset-4' : 'text-gray-600'}`}
                      >
                        <span className="sm:hidden">
                          ’{String(year).slice(-2)}
                        </span>
                        <span className="hidden sm:inline">{year}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </figure>
        ))}
        <div
          aria-live="polite"
          className="rounded-lg bg-primary-cream p-4 text-sm"
        >
          <h3 className="font-semibold">
            {selected} {selected > first && `compared with ${selected - 1}`}
          </h3>
          <p className="mt-1">
            {current?.total ?? 0} publications and media items
            {selected > first && ` (${comparison(change)})`}
            {cited &&
              ` · ${cited.total} citation${cited.total === 1 ? '' : 's'}`}
            {citationChange !== null && ` (${comparison(citationChange)})`}
          </p>
          <p className="mt-2 text-gray-700">
            {current?.segments
              .map((s) => `${s.type} × ${s.count}`)
              .join(' · ') ?? 'No outputs recorded.'}
          </p>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-gray-600">
          Select a year or use the arrow keys. Cross-posts count once.{' '}
          <a href={source} className="underline">
            Google Scholar
          </a>{' '}
          {citations.length
            ? `citations shown from ${citationStart}. Running totals start in the selected period.`
            : 'has no citation data for this period.'}
        </p>
        <details>
          <summary>
            <span>Chart data</span>
          </summary>
          <div className="overflow-x-auto">
            <table>
              <caption>
                {mode === 'annual'
                  ? 'Annual figures'
                  : 'Running totals in this period'}
              </caption>
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Outputs</th>
                  <th>Citations</th>
                </tr>
              </thead>
              <tbody>
                {outputs.map((row, i) => (
                  <tr key={row.year}>
                    <th scope="row">{row.year}</th>
                    <td>{row.value}</td>
                    <td>{references[i]?.value ?? 'Unknown'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  );
}
