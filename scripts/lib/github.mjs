// The contribution calendar. Falls back to data/cache.json when offline or without a token.
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const QUERY = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
  weeks { contributionDays { date contributionCount } } } } } }`;

function token() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

async function fetchDays(tok, login) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${tok}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (!json.data?.user) throw new Error(json.errors?.[0]?.message ?? `no GitHub user "${login}"`);
  return json.data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount }));
}

export async function loadDays(login, cacheUrl) {
  const tok = token();
  try {
    if (!tok) throw new Error('no GitHub token');
    const days = await fetchDays(tok, login);
    await mkdir(new URL('./', cacheUrl), { recursive: true });
    await writeFile(cacheUrl, `${JSON.stringify({ login, days })}\n`);
    return days;
  } catch (e) {
    const cache = await readFile(cacheUrl, 'utf8').then(JSON.parse).catch(() => null);
    if (cache?.login !== login) throw new Error(`GitHub fetch failed (${e.message}) and data/cache.json has nothing for ${login}`);
    console.warn(`GitHub fetch failed (${e.message}); using data/cache.json`);
    return cache.days;
  }
}
