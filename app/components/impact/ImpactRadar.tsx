import type { outputProfile } from '../../data/impact-coverage';

type Profile = ReturnType<typeof outputProfile>;
const labels = {
  research: 'Research',
  communication: 'Science comm.',
  teaching: 'Teaching',
  design: 'Creative',
  digital: 'Digital',
  community: 'Community',
};
function point(index: number, percent: number) {
  const angle = (index * Math.PI) / 3 - Math.PI / 2;
  return {
    x: 210 + percent * 1.25 * Math.cos(angle),
    y: 165 + percent * 1.25 * Math.sin(angle),
  };
}

export default function ImpactRadar({ profile }: { profile: Profile }) {
  const { rows } = profile;
  const step = Math.max(
    1,
    Math.ceil(Math.max(...rows.map((row) => row.count)) / 5),
  );
  const scale = (count: number) => (count * 20) / step;
  const polygon = (level?: number) =>
    rows
      .map((row, i) => {
        const { x, y } = point(i, level ?? scale(row.count));
        return `${x},${y}`;
      })
      .join(' ');
  return (
    <section aria-label="Recorded work">
      <div className="grid items-center gap-6 md:grid-cols-2">
        <div className="rounded-xl bg-primary-cream p-4">
          <p className="text-center text-sm font-semibold">
            Recorded work · {profile.years[0]}–{profile.years.at(-1)}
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
            <polygon
              points={polygon()}
              fill="#00785c"
              fillOpacity=".18"
              stroke="#00634d"
              strokeWidth="2"
            />
            {rows.map((row, i) => {
              const pos = point(i, scale(row.count));
              const label = point(i, 118);
              return (
                <g key={row.area}>
                  <circle cx={pos.x} cy={pos.y} r="4" fill="#00634d" />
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
            Each ring represents {step} records.
          </p>
        </div>
        <div>
          <h2 className="font-merriweather text-2xl font-semibold">
            Work by area
          </h2>
          <p className="my-3 text-sm text-gray-600">
            Counts describe the volume of work. A project can appear in more
            than one area.
          </p>
          <dl>
            {rows.map((row) => (
              <div
                className="flex justify-between gap-3 border-b border-gray-200 py-3 text-sm"
                key={row.area}
              >
                <dt>{row.label}</dt>
                <dd className="font-semibold tabular-nums">
                  {row.count || '–'}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
