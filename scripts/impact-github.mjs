// Explicit refresh only. Public search, no authentication or visitor requests.
import { writeFile } from 'node:fs/promises';
const account = 'jonaschlegel';
const merged = {};
const reviewed = new Set();
for (const kind of ['authored', 'reviewed']) {
  const query =
    kind === 'authored'
      ? `author:${account} is:merged`
      : `reviewed-by:${account} -author:${account}`;
  for (let page = 1; page <= 10; page++) {
    const params = new URLSearchParams({
      q: `is:pr is:public ${query}`,
      per_page: '100',
      page: String(page),
      sort: 'created',
      order: 'asc',
    });
    const response = await fetch(
      'https://api.github.com/search/issues?' + params.toString(),
    );
    if (!response.ok) throw Error('GitHub search failed ' + response.status);
    const result = await response.json();
    if (result.incomplete_results || result.total_count > 1000) {
      throw Error('Partial results; split search by year');
    }
    for (const item of result.items) {
      const user = item.user?.login?.toLowerCase();
      if (
        item.user?.type !== 'User' ||
        /dependabot|renovate|^chore\(deps|^bump |^update dependency/i.test(
          user + ' ' + item.title,
        ) ||
        /^(chore\(deps|bump |update dependency)/i.test(item.title)
      ) {
        continue;
      }
      if (kind === 'reviewed') {
        reviewed.add(item.html_url);
        continue;
      }
      const date = item.pull_request?.merged_at;
      if (!date || user !== account) continue;
      const repo = item.repository_url.split('/repos/')[1];
      if (!repo) continue;
      merged[item.html_url] = [repo, Number(date.slice(0, 4)), item.number];
    }
    if (page * 100 >= result.total_count) break;
  }
}
const repositories = {};
for (const [repo, year, id] of Object.values(merged)) {
  repositories[repo] ??= {};
  repositories[repo][year] ??= [];
  repositories[repo][year].push(id);
}
await writeFile(
  'app/data/github-public.json',
  JSON.stringify(
    {
      recordedAt: new Date().toISOString().slice(0, 10),
      account,
      repositories,
      reviewed: reviewed.size,
    },
    null,
    2,
  ) + '\n',
);
console.log(
  Object.keys(merged).length,
  reviewed.size,
  Object.keys(repositories),
);
