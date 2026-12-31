import type { ReactNode } from 'react';
import github from '../../data/github-public.json';
import { snapshots } from '../../data/impact-records';
import type { ImpactRecord } from '../../data/impact-model';

export function Bibliometrics({ data }: { data: ImpactData }) {
  const history = snapshots(data);
  return (
    <section className="mt-6" id="citations">
      <h3 className="font-semibold">Citation sources</h3>
      <div className="overflow-x-auto">
        <table>
          <caption>
            Snapshots across all years. Each database has its own coverage.
          </caption>
          <thead>
            <tr>
              {[
                'Source',
                'Recorded',
                'Records',
                'Citations',
                'Per record',
                'h-index',
                'i10-index',
                'Highly influential',
              ].map((label) => (
                <th key={label}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {history.map((s) => (
              <tr key={s.platform + (s.recordedAt ?? '')}>
                <th scope="row">
                  <a className="underline" href={s.sourceUrl}>
                    {data.platforms.find((p) => p.id === s.platform)?.name ??
                      'OpenAlex'}
                  </a>
                </th>
                <td>{s.recordedAt ?? 'Undated'}</td>
                <td>{s.publications ?? '—'}</td>
                <td>{s.citations ?? '—'}</td>
                <td>
                  {s.publications && s.citations != null
                    ? (s.citations / s.publications).toFixed(2)
                    : '—'}
                </td>
                <td>{s.hIndex ?? '—'}</td>
                <td>{s.i10Index ?? '—'}</td>
                <td>{s.highlyInfluentialCitations ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-gray-600">
        Google Scholar’s i10-index counts works cited at least ten times. Counts
        from other databases are kept separate.
      </p>
    </section>
  );
}

export function GithubActivity() {
  const repositories: Record<
    string,
    Record<string, number[]>
  > = github.repositories;
  const rows = Object.entries(repositories).map(([repo, activity]) => ({
    repo,
    activity: activity,
  }));
  const years = Array.from(
    new Set(rows.flatMap((row) => Object.keys(row.activity))),
  ).sort();
  const total = rows.reduce(
    (sum, row) => sum + Object.values(row.activity).flat().length,
    0,
  );
  return (
    <section id="code">
      <h2 className="mb-3 font-merriweather text-2xl font-semibold">
        Public software contributions
      </h2>
      <p>
        {total} authored pull requests merged in {rows.length} public
        repositories. Reviewed {github.reviewed} pull requests by other
        contributors.
      </p>
      <div className="overflow-x-auto">
        <table>
          <caption>By merge year · GitHub snapshot {github.recordedAt}</caption>
          <thead>
            <tr>
              <th>Repository</th>
              <th>Ownership</th>
              {years.map((y) => (
                <th key={y}>{y}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.repo}>
                <th scope="row">
                  <a
                    className="underline"
                    href={
                      'https://github.com/' +
                      row.repo +
                      '/pulls?q=is%3Apr+is%3Amerged+author%3A' +
                      github.account
                    }
                  >
                    {row.repo}
                  </a>
                </th>
                <td>
                  {row.repo.startsWith(github.account + '/')
                    ? 'Personal'
                    : 'External'}
                </td>
                {years.map((y) => (
                  <td key={y}>{row.activity[y]?.length ?? '–'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-gray-600">
        Public work only. Reviews count distinct pull requests. Automated
        dependency updates are filtered out.
      </p>
    </section>
  );
}

export function FundingAndSources({
  data,
  records,
  children,
}: {
  data: ImpactData;
  records: ImpactRecord[];
  children: ReactNode;
}) {
  const grants = records.filter((r) => r.funding);
  return (
    <>
      <section id="funding">
        <h2 className="font-merriweather text-2xl font-semibold">
          Funding and crowdfunding
        </h2>
        <div className="overflow-x-auto">
          <table>
            <caption>Public decisions and campaigns</caption>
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
        <p className="mt-3 text-sm">
          The start-up grant supported my practice. The crowdfunding campaign
          did not reach its target. No amount or application success rate is
          reported.
        </p>
      </section>
      <section id="audience">
        <h2 className="font-merriweather text-2xl font-semibold">
          Audience snapshots
        </h2>
        <div className="overflow-x-auto">
          <table>
            <caption>
              Followers by account. The same person may follow several accounts.
            </caption>
            <thead>
              <tr>
                <th>Channel</th>
                <th>Earlier</th>
                <th>Latest</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              {data.current.digitalPresence.platformMetrics.map((m) => {
                const before = data.socialHistory
                  .filter((s) => s.platformId === m.platformId)
                  .sort((a, b) => b.date.localeCompare(a.date))[0];
                const delta =
                  before && m.followers != null
                    ? m.followers - before.followers
                    : null;
                return (
                  <tr key={m.platformId}>
                    <th scope="row">
                      {data.platforms.find((p) => p.id === m.platformId)?.name}
                    </th>
                    <td>
                      {before ? `${before.followers} · ${before.date}` : '—'}
                    </td>
                    <td>
                      {m.followers} · {m.recordedAt ?? 'Undated'}
                    </td>
                    <td>
                      {delta !== null && before
                        ? `${delta > 0 ? '+' : ''}${delta}${before.followers ? ' (' + ((100 * delta) / before.followers).toFixed(1) + '%)' : ''}`
                        : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm">
          {data.current.sciComm.newsletterSubscribers} newsletter subscribers.
          Snapshot dates do not support a monthly growth series.
        </p>
      </section>
      {children}
    </>
  );
}
