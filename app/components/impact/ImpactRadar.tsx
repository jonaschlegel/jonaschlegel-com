import type { impactIndex } from '../../data/impact-coverage';

type Profile = ReturnType<typeof impactIndex>;
const labels = {
  research: 'Research',
  communication: 'Science comm.',
  teaching: 'Teaching',
  design: 'Creative',
  digital: 'Digital',
  community: 'Community',
};
function point(index: number, score: number) {
  const angle = (index * Math.PI) / 3 - Math.PI / 2;
  return {
    x: 210 + score * 1.25 * Math.cos(angle),
    y: 165 + score * 1.25 * Math.sin(angle),
  };
}

export default function ImpactRadar({ profile }: { profile: Profile }) {
  const { rows, score, available } = profile;
  const polygon = (level?: number) =>
    rows
      .map((row, i) => {
        const { x, y } = point(i, level ?? row.score ?? 0);
        return `${x},${y}`;
      })
      .join(' ');
  return (
    <section aria-label="Personal impact index">
      <div className="grid items-center gap-6 md:grid-cols-2">
        <div className="rounded-xl bg-primary-cream p-4">
          <p className="text-center text-sm font-semibold">
            Personal impact index · {profile.years[0]}–{profile.years.at(-1)}
          </p>
          <p className="text-center text-5xl font-bold tabular-nums">
            {score === null ? 'Incomplete' : Math.round(score)}
            {score !== null && (
              <span className="text-xl text-gray-600"> / 100</span>
            )}
          </p>
          <svg
            viewBox="0 0 420 330"
            className="mx-auto w-full max-w-md"
            aria-hidden="true"
          >
            {[20, 40, 60, 80, 100].map((n) => (
              <polygon
                key={n}
                points={polygon(n)}
                fill="none"
                stroke="#bacac6"
              />
            ))}
            {rows.map((row, i) => {
              const end = point(i, 100);
              return (
                <line
                  key={row.area}
                  x1="210"
                  y1="165"
                  x2={end.x}
                  y2={end.y}
                  stroke="#b3c9be"
                />
              );
            })}
            {score !== null && (
              <polygon
                points={polygon()}
                fill="#00785c"
                fillOpacity=".18"
                stroke="#00634d"
                strokeWidth="2"
              />
            )}
            {rows.map((row, i) => {
              const pos = point(i, score === null ? 0 : (row.score ?? 0));
              const label = point(i, 118);
              return (
                <g key={row.area}>
                  {score !== null && (
                    <circle cx={pos.x} cy={pos.y} r="4" fill="#00634d" />
                  )}
                  <text
                    x={label.x}
                    y={label.y + 4}
                    textAnchor="middle"
                    fontSize="14"
                    fill="#163b34"
                  >
                    {labels[row.area]}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="text-center text-sm">
            Provisional · {available} of {rows.length * 3} indicators available
          </p>
        </div>
        <div>
          <h2 className="font-merriweather text-2xl font-semibold">
            Impact by area
          </h2>
          <p className="my-3 text-sm text-gray-600">
            Each area has equal weight. Expand a score to see the figures and
            personal targets.
          </p>
          {rows.map((row) => (
            <details key={row.area}>
              <summary>
                <span>
                  <span className="float-right tabular-nums">
                    {row.score === null ? '—' : Math.round(row.score)} / 100
                  </span>
                  {row.label}
                  {row.indicators[0]?.value != null &&
                    row.indicators.slice(1).every((m) => m.value === null) && (
                      <span className="ml-2 text-xs font-normal text-gray-600">
                        Output only
                      </span>
                    )}
                </span>
              </summary>
              <dl className="space-y-2 text-sm">
                {row.indicators.map((m) => (
                  <div key={m.label} className="flex justify-between gap-2">
                    <dt>{m.label}</dt>
                    <dd className="whitespace-nowrap tabular-nums">
                      {m.value === null
                        ? 'No data / ' + String(m.target)
                        : `${m.value} / ${m.target}`}
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
