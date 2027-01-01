'use client';
import { useState } from 'react';
import locations from '../../../public/data/cv/locations.json';
import type { ImpactRecord } from '../../data/impact-model';
import MapWrapper from '../MapWrapper';

const places = [
  ...locations,
  ...[
    ['Paramaribo, Suriname', 5.852, -55.204],
    ['Middelburg, Netherlands', 51.5, 3.61],
    ['Maastricht, Netherlands', 50.85, 5.69],
    ['Oulu, Finland', 65.01, 25.47],
    ['Hamburg, Germany', 53.55, 10],
    ['Karlsruhe, Germany', 49, 8.4],
    ['Shumen, Bulgaria', 43.27, 26.93],
    ['Krems, Austria', 48.41, 15.6],
    ['Ulm, Germany', 48.4, 9.99],
    ['San Francisco, USA', 37.77, -122.42],
    ['Kingston, Jamaica', 17.97, -76.79],
    ['Mantova, Italy', 45.16, 10.79],
    ['Çanakkale, Turkey', 40.15, 26.41],
  ].map(([name, lat, lng]) => ({
    name: String(name),
    coordinates: [Number(lat), Number(lng)],
    type: 'city',
  })),
];
const facets = [
  'Country',
  'Activity',
  'Institution',
  'Project',
  'Role',
  'Participation',
] as const;
type Facet = (typeof facets)[number];
function values(r: ImpactRecord, key: Facet) {
  switch (key) {
    case 'Country':
      return r.presence === 'Remote'
        ? []
        : [
            r.location
              ?.split(', ')
              .at(-1)
              ?.replace(/^The Netherlands$/, 'Netherlands'),
          ];
    case 'Activity':
      return [r.type];
    case 'Institution':
      return [r.organisation];
    case 'Project':
      return [r.project];
    case 'Role':
      return r.roles;
    default:
      return [r.presence ?? 'Location only'];
  }
}
export default function ActivityMap({ items }: { items: ImpactRecord[] }) {
  const [filters, setFilters] = useState<Partial<Record<Facet, string>>>({});
  const [show, setShow] = useState(false);
  const all = items.filter((item) => item.location);
  const rows = all.filter((r) =>
    facets.every(
      (key) => !filters[key] || values(r, key).includes(filters[key]),
    ),
  );
  const mapped = places
    .filter((p) =>
      rows.some((r) => r.location === p.name && r.presence !== 'Remote'),
    )
    .map((p) => ({ ...p, coordinates: p.coordinates as [number, number] }));
  const projectData = Object.fromEntries(
    mapped.map((p) => [
      p.name,
      {
        workProjects: rows
          .filter((r) => r.location === p.name && r.presence !== 'Remote')
          .map((r) => ({
            title: r.title,
            location: p.name,
            'role(s)': r.roles,
            url: r.url,
          })),
        educationProjects: [],
        workExperiences: [],
        educationalExperiences: [],
      },
    ]),
  );
  const countries = new Set(
    rows.flatMap((r) => values(r, 'Country')).filter(Boolean),
  );
  return (
    <section id="locations">
      <h2 className="mb-3 font-merriweather text-2xl font-semibold">
        Collaborations and locations
      </h2>
      <p>
        {countries.size} countries represented. Locations include institutions
        and venues, even for remote work.
      </p>
      <details>
        <summary>
          <span>Filter locations</span>
        </summary>
        <div className="my-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          {facets.map((key) => (
            <label key={key}>
              {key}
              <select
                className="block w-full"
                value={filters[key] ?? ''}
                onChange={(e) =>
                  setFilters({ ...filters, [key]: e.target.value })
                }
              >
                <option value="">All</option>
                {Array.from(
                  new Set(all.flatMap((r) => values(r, key)).filter(Boolean)),
                )
                  .sort()
                  .map((option) => (
                    <option key={option}>{option}</option>
                  ))}
              </select>
            </label>
          ))}
        </div>

        <button
          className="min-h-11 cursor-pointer underline"
          onClick={() => setFilters({})}
          type="button"
        >
          Clear location filters
        </button>
      </details>
      <div className="text-sm">
        <button
          className="min-h-11 cursor-pointer underline"
          type="button"
          aria-expanded={show}
          onClick={() => setShow(!show)}
        >
          {show ? 'Hide map' : 'Show map'}
        </button>
      </div>
      {show &&
        (mapped.length ? (
          <div className="relative isolate my-3 h-80 overflow-hidden rounded-lg">
            <MapWrapper
              key={mapped.map((p) => p.name).join('|')}
              locations={mapped}
              projectData={projectData}
              showClusters
              showDensity={false}
            />
          </div>
        ) : (
          <p>No mapped locations for this selection.</p>
        ))}
      <details>
        <summary>
          <span>{rows.length} location records</span>
        </summary>
        <div className="overflow-x-auto">
          <table>
            <caption>Work and event locations</caption>
            <thead>
              <tr>
                <th>Year</th>
                <th>Place</th>
                <th>Work</th>
                <th>Participation</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.year ?? '—'}</td>
                  <td>{r.location}</td>
                  <td>{r.title}</td>
                  <td>{r.presence ?? 'Location only'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
