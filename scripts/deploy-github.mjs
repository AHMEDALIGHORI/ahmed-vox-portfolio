import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const OWNER = 'AHMEDALIGHORI';
const REPO = 'ahmed-vox-portfolio';
const DESC =
  'Vox-style scroll-driven explainer portfolio for Ahmed Ali Ghori — paper, highlighter, camera keyframes, Web Audio foley, Film Mode & Google Flow AI assets.';

const token = execSync('gh auth token', { encoding: 'utf8' }).trim();
const headers = {
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github+json',
  'User-Agent': 'ahmed-vox-portfolio-deploy',
};

async function api(url, opts = {}) {
  const res = await fetch(`https://api.github.com${url}`, {
    ...opts,
    headers: { ...headers, ...(opts.headers || {}) },
  });
  const txt = await res.text();
  const data = txt ? JSON.parse(txt) : null;
  if (!res.ok) {
    const err = new Error(`GitHub ${res.status} ${url}: ${data?.message || txt}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// 1. Ensure repo exists (auto_init: true so Git Data API has a base branch)
let repoExists = true;
try {
  await api(`/repos/${OWNER}/${REPO}`);
  console.log(`Repo ${OWNER}/${REPO} already exists.`);
} catch (e) {
  if (e.status === 404) {
    repoExists = false;
    await api('/user/repos', {
      method: 'POST',
      body: JSON.stringify({
        name: REPO,
        description: DESC,
        homepage: `https://${OWNER.toLowerCase()}.github.io/${REPO}/`,
        private: false,
        auto_init: true,
      }),
    });
    console.log(`Created repo ${OWNER}/${REPO}.`);
  } else {
    throw e;
  }
}

// 2. Collect all project files (skip node_modules, dist, raw-assets, .git)
const IGNORE = new Set(['node_modules', 'dist', 'raw-assets', '.git', '.DS_Store']);
function walk(dir, rel = '') {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    const p = rel ? `${rel}/${ent.name}` : ent.name;
    if (ent.isDirectory()) out.push(...walk(full, p));
    else out.push({ full, p });
  }
  return out;
}

const files = walk(ROOT);
console.log(`Uploading ${files.length} files to ${OWNER}/${REPO}...`);

// 3. Get current main HEAD ref
const ref = await api(`/repos/${OWNER}/${REPO}/git/ref/heads/main`);
const parentSha = ref.object.sha;

// 4. Create blobs in small concurrent batches
const treeEntries = [];
const BATCH = 8;
for (let i = 0; i < files.length; i += BATCH) {
  const chunk = files.slice(i, i + BATCH);
  const res = await Promise.all(
    chunk.map(async ({ full, p }) => {
      const content = fs.readFileSync(full).toString('base64');
      const blob = await api(`/repos/${OWNER}/${REPO}/git/blobs`, {
        method: 'POST',
        body: JSON.stringify({ content, encoding: 'base64' }),
      });
      return { path: p, mode: '100644', type: 'blob', sha: blob.sha };
    })
  );
  treeEntries.push(...res);
}

// 5. Create tree, commit, and update main ref
const tree = await api(`/repos/${OWNER}/${REPO}/git/trees`, {
  method: 'POST',
  body: JSON.stringify({ tree: treeEntries }),
});

const commit = await api(`/repos/${OWNER}/${REPO}/git/commits`, {
  method: 'POST',
  body: JSON.stringify({
    message: repoExists
      ? 'Update Vox-style explainer portfolio with Film Mode, Web Audio foley, Exhibit Modal & OG card'
      : 'Initial release: Vox-style scroll-driven explainer portfolio',
    tree: tree.sha,
    parents: [parentSha],
  }),
});

await api(`/repos/${OWNER}/${REPO}/git/refs/heads/main`, {
  method: 'PATCH',
  body: JSON.stringify({ sha: commit.sha, force: true }),
});
console.log(`Pushed commit ${commit.sha.slice(0, 7)} to main.`);

// 6. Enable GitHub Pages via GitHub Actions workflow
try {
  await api(`/repos/${OWNER}/${REPO}/pages`, {
    method: 'POST',
    body: JSON.stringify({ build_type: 'workflow' }),
  });
  console.log('Enabled GitHub Pages (workflow build).');
} catch (e) {
  if (e.status === 409) {
    await api(`/repos/${OWNER}/${REPO}/pages`, {
      method: 'PUT',
      body: JSON.stringify({ build_type: 'workflow' }),
    });
    console.log('Updated GitHub Pages to workflow build.');
  } else {
    console.warn('Pages setup warning:', e.message);
  }
}

console.log(`Live URL (after workflow finishes ~45s): https://${OWNER.toLowerCase()}.github.io/${REPO}/`);
console.log(`Repo URL: https://github.com/${OWNER}/${REPO}`);
