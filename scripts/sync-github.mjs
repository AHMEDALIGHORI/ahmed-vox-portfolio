import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const USER = 'AHMEDALIGHORI';
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'github-stats.json');

function getToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execSync('gh auth token', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

async function fetchJson(url, headers) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${url}`);
  return res.json();
}

async function main() {
  const token = getToken();
  const headers = {
    'User-Agent': 'ahmed-vox-portfolio-sync',
    Accept: 'application/vnd.github+json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const repos = [];
  for (let page = 1; page <= 5; page++) {
    const batch = await fetchJson(
      `https://api.github.com/users/${USER}/repos?per_page=100&type=owner&page=${page}`,
      headers
    );
    if (!batch.length) break;
    repos.push(...batch);
    if (batch.length < 100) break;
  }

  const own = repos.filter((r) => !r.fork);
  const langCounts = {};
  for (const r of own) {
    if (!r.language) continue;
    langCounts[r.language] = (langCounts[r.language] || 0) + 1;
  }

  const langs = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({
      name,
      count,
      q: name.toLowerCase(),
    }));

  const tsjs = (langCounts.TypeScript || 0) + (langCounts.JavaScript || 0);
  const now = new Date();
  const pulledAt = now.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const payload = {
    username: USER,
    pulledAt,
    repos: own.length,
    tsjs,
    langs,
  };

  fs.writeFileSync(OUT, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Synced @${USER}: ${own.length} repos (${tsjs} TS/JS) -> ${path.relative(process.cwd(), OUT)}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
