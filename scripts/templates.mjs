// Collect open-source website templates into src/data/templates.json for the Templates pages.
// Every template is a link to its own repository or site: no code is copied, and each keeps its license.
// Sources: the Hugo theme directory, Start Bootstrap, HTML5 UP, and GitHub topics for templates and themes.
// Needs a GitHub token: GITHUB_TOKEN, else the one `gh auth token` prints.
// Usage: node scripts/templates.mjs
import { writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src', 'data', 'templates.json');
const TOKEN = process.env.GITHUB_TOKEN || execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
const RAW = 'https://raw.githubusercontent.com';

// Licenses that make a repository open source. GitHub reports NOASSERTION (or nothing) when it cannot tell: left out.
const OPEN = new Set([
  'MIT', 'MIT-0', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', 'CC0-1.0', 'Unlicense', '0BSD', 'Zlib',
  'MPL-2.0', 'GPL-2.0', 'GPL-3.0', 'LGPL-2.1', 'LGPL-3.0', 'AGPL-3.0', 'CC-BY-4.0', 'CC-BY-SA-4.0', 'CC-BY-3.0', 'EPL-2.0', 'WTFPL',
]);
// Hugo themes state their license in theme.toml in free text: map the usual spellings to SPDX ids.
const LICENSE_ALIASES = [
  [/^mit/i, 'MIT'],
  [/^apache/i, 'Apache-2.0'],
  [/^(gpl ?v?3|gnu general public license v?3|gpl-3)/i, 'GPL-3.0'],
  [/^(gpl ?v?2|gpl-2)/i, 'GPL-2.0'],
  [/^agpl/i, 'AGPL-3.0'],
  [/^lgpl/i, 'LGPL-3.0'],
  [/^mpl/i, 'MPL-2.0'],
  [/^bsd.?3|^bsd$/i, 'BSD-3-Clause'],
  [/^bsd.?2/i, 'BSD-2-Clause'],
  [/^isc/i, 'ISC'],
  [/^cc0|public domain|unlicense/i, 'CC0-1.0'],
  [/^cc.by.sa/i, 'CC-BY-SA-4.0'],
  [/^cc.by/i, 'CC-BY-4.0'],
];
const spdx = (s) => {
  const t = (s || '').trim();
  if (OPEN.has(t)) return t;
  return (LICENSE_ALIASES.find(([re]) => re.test(t)) || [])[1] || '';
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function gql(query) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { authorization: `bearer ${TOKEN}`, 'content-type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.data) return body.data;
    if (attempt >= 3) throw new Error(`GraphQL ${res.status}: ${JSON.stringify(body.errors || body).slice(0, 300)}`);
    await sleep(3000 * (attempt + 1));
  }
}
async function rest(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`https://api.github.com/${url}`, { headers: { authorization: `bearer ${TOKEN}`, accept: 'application/vnd.github+json' } });
    if (res.ok) return res.json();
    if (attempt >= 3) throw new Error(`${url}: HTTP ${res.status}`);
    await sleep(5000 * (attempt + 1));
  }
}

const REPO_FIELDS = `nameWithOwner name description homepageUrl stargazerCount isArchived isFork pushedAt
  licenseInfo { spdxId } openGraphImageUrl usesCustomOpenGraphImage
  repositoryTopics(first: 20) { nodes { topic { name } } }
  readme: object(expression: "HEAD:README.md") { ... on Blob { text } }
  readmeLower: object(expression: "HEAD:readme.md") { ... on Blob { text } }`;

/** Repository details for many "owner/name" at once; extra(i) adds fields per repository. */
async function repoDetails(list, extra = () => '') {
  const out = new Map();
  for (let i = 0; i < list.length; i += 25) {
    const batch = list.slice(i, i + 25);
    const q = batch
      .map((full, j) => {
        const [owner, name] = full.split('/');
        return `r${j}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { ${REPO_FIELDS} ${extra(i + j)} }`;
      })
      .join('\n');
    let data;
    try {
      data = await gql(`{ ${q} }`);
    } catch {
      // One missing or renamed repository fails the whole batch: retry the batch one by one.
      data = {};
      for (let j = 0; j < batch.length; j++) {
        const [owner, name] = batch[j].split('/');
        try {
          Object.assign(data, await gql(`{ r${j}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { ${REPO_FIELDS} ${extra(i + j)} } }`));
        } catch {}
      }
    }
    batch.forEach((full, j) => data[`r${j}`] && out.set(full, data[`r${j}`]));
    process.stdout.write(`\r  repositories ${Math.min(i + 25, list.length)}/${list.length}`);
  }
  process.stdout.write('\n');
  return out;
}

// ---------- classification ----------
const FRAMEWORKS = [
  ['hugo', /\bhugo\b/i],
  ['jekyll', /\bjekyll\b/i],
  ['astro', /\bastro\b/i],
  ['nextjs', /\bnext(\.?js)?\b/i],
  ['gatsby', /\bgatsby\b/i],
  ['nuxt', /\bnuxt/i],
  ['svelte', /\bsvelte(kit)?\b/i],
  ['vue', /\bvue(js)?\b/i],
  ['react', /\breact(js)?\b/i],
  ['eleventy', /\beleventy\b|\b11ty\b/i],
  ['html', /\b(html5?|css3?|bootstrap|tailwind(css)?|static)\b/i],
];
const USES = [
  ['blog', /\bblog(s|ging)?\b/i],
  ['portfolio', /\bportfolio\b/i],
  ['landing', /\b(landing|startup|marketing|product page|one[- ]page|agency)\b/i],
  ['saas', /\bsaas\b|\bboilerplate\b|\bstarter kit\b/i],
  ['admin', /\b(admin|dashboard)\b/i],
  ['docs', /\b(docs|documentation|knowledge base|wiki)\b/i],
  ['resume', /\b(resume|cv|curriculum vitae)\b/i],
  ['academic', /\b(academic|research|scholar|university)\b/i],
  ['ecommerce', /\b(e-?commerce|shop|store)\b/i],
  ['personal', /\b(personal|profile|bio|link ?in ?bio)\b/i],
];
const frameworkOf = (text, fallback = 'html') => (FRAMEWORKS.find(([, re]) => re.test(text)) || [fallback])[0];
const usesOf = (text) => {
  const u = USES.filter(([, re]) => re.test(text)).map(([k]) => k);
  return u.length ? u.slice(0, 3) : ['website'];
};

// The site is in English: skip descriptions written mostly in Chinese, Japanese or Korean.
const english = (s) => (s.match(/[぀-ヿ㐀-鿿가-힯]/g) || []).length / Math.max(1, s.length) < 0.05;
const clean = (s) => (s || '').replace(/:[a-z0-9_+-]+:/g, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu, '').replace(/\s+/g, ' ').trim();
const cut = (s, n = 200) => (s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : s);
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
const human = (s) => s.replace(/[-_]+/g, ' ').replace(/\b(hugo|theme|jekyll|template)\b/gi, '').replace(/\s+/g, ' ').trim().replace(/\b\w/g, (c) => c.toUpperCase());

/** The first screenshot-like image in a README: not a badge, icon, logo or animated sponsor banner. */
function readmeImage(md, full) {
  if (!md) return '';
  const found = [
    ...md.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g),
    ...md.matchAll(/<img[^>]+src=["']([^"']+)["']/gi),
  ]
    .map((m) => ({ at: m.index, src: m[1] }))
    .sort((a, b) => a.at - b.at);
  for (const { src } of found) {
    if (/shields\.io|badge|badgen|travis|circleci|codecov|netlify\.com\/api|sponsor|buymeacoffee|ko-fi|vercel\.com\/button|deploy|logo|icon|avatar|emoji|contrib\.rocks|star-history|githubusercontent\.com\/u\/|user-attachments|\.svg(\?|$)/i.test(src)) continue;
    if (!/\.(png|jpe?g|webp|gif)(\?|$)/i.test(src) && !/^https:\/\/(i\.imgur|images\.unsplash)/.test(src)) continue;
    if (/^https?:\/\//.test(src)) return src.replace(/^http:/, 'https:').replace(/github\.com\/([^/]+\/[^/]+)\/(blob|raw)\//, 'raw.githubusercontent.com/$1/');
    if (/^(\/\/|data:)/.test(src)) continue;
    return `${RAW}/${full}/HEAD/${src.replace(/^\.?\//, '')}`;
  }
  return '';
}

const entry = (x) => ({
  name: x.name,
  by: x.by,
  desc: cut(clean(x.desc || '')),
  image: x.image,
  // Some homepages are given without a scheme.
  demo: x.demo ? (/^https?:\/\//.test(x.demo) ? x.demo : `https://${x.demo.replace(/^\/+/, '')}`) : '',
  url: x.url,
  license: x.license,
  stars: x.stars || 0,
  framework: x.framework,
  uses: x.uses,
  source: x.source,
  updated: (x.updated || '').slice(0, 10),
});

// ---------- 1. Hugo theme directory ----------
async function hugoThemes() {
  const list = (await (await fetch(`${RAW}/gohugoio/hugoThemesSiteBuilder/main/themes.txt`)).text())
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^github\.com\/[^/]+\/[^/]+/.test(l));
  const themes = list.map((l) => {
    const [, owner, name, ...sub] = l.split('/');
    return { full: `${owner}/${name}`, dir: sub.length ? `${sub.join('/')}/` : '' };
  });
  console.log(`hugo: ${themes.length} themes on GitHub`);
  const extra = (i) => {
    const d = themes[i].dir;
    return `toml: object(expression: ${JSON.stringify(`HEAD:${d}theme.toml`)}) { ... on Blob { text } }
      tn: object(expression: ${JSON.stringify(`HEAD:${d}images/tn.png`)}) { id }
      shot: object(expression: ${JSON.stringify(`HEAD:${d}images/screenshot.png`)}) { id }`;
  };
  // Themes in a subfolder share a repository: look each one up on its own so the extra fields match.
  const details = new Map();
  const byFull = await repoDetails(themes.map((t) => t.full), extra);
  themes.forEach((t) => byFull.get(t.full) && details.set(`${t.full}/${t.dir}`, byFull.get(t.full)));
  const out = [];
  for (const t of themes) {
    const r = details.get(`${t.full}/${t.dir}`);
    if (!r || r.isArchived) continue;
    const toml = r.toml?.text || '';
    const field = (k) => (toml.match(new RegExp(`^${k}\\s*=\\s*["']([^"']*)["']`, 'm')) || [])[1] || '';
    const license = spdx(field('license')) || spdx(r.licenseInfo?.spdxId);
    const img = r.tn ? 'tn.png' : r.shot ? 'screenshot.png' : '';
    if (!license || !img) continue;
    const tags = (toml.match(/^tags\s*=\s*\[([^\]]*)\]/m) || [])[1] || '';
    const desc = field('description') || r.description || '';
    if (!english(desc)) continue;
    const name = field('name') || human(t.dir ? t.dir.split('/').filter(Boolean).pop() : r.name);
    const author = (toml.match(/\[author\][^[]*?name\s*=\s*["']([^"']+)["']/) || [])[1] || r.nameWithOwner.split('/')[0];
    out.push(
      entry({
        name,
        by: author,
        desc,
        image: `${RAW}/${t.full}/HEAD/${t.dir}images/${img}`,
        demo: field('demosite') || r.homepageUrl || '',
        url: `https://github.com/${t.full}${t.dir ? `/tree/HEAD/${t.dir.replace(/\/$/, '')}` : ''}`,
        license,
        stars: r.stargazerCount,
        framework: 'hugo',
        uses: usesOf(`${tags} ${desc} ${name}`),
        source: 'hugo',
        updated: r.pushedAt,
      }),
    );
  }
  return out;
}

// ---------- 2. Start Bootstrap ----------
async function startBootstrap() {
  const repos = [];
  for (let page = 1; page <= 3; page++) {
    const batch = await rest(`orgs/StartBootstrap/repos?per_page=100&page=${page}`);
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  const names = repos.filter((r) => /^startbootstrap-/.test(r.name) && !r.archived && !r.fork).map((r) => r.full_name);
  const details = await repoDetails(names);
  const out = [];
  for (const full of names) {
    const r = details.get(full);
    const license = spdx(r?.licenseInfo?.spdxId);
    if (!r || !license) continue;
    const md = r.readme?.text || r.readmeLower?.text || '';
    const image = (md.match(/\((https:\/\/assets\.startbootstrap\.com\/img\/screenshots\/[^)\s]+)\)/) || [])[1] || readmeImage(md, full);
    const demo = (md.match(/\[View Live Preview\]\(([^)]+)\)/i) || [])[1] || r.homepageUrl || '';
    const title = (md.match(/^# \[Start Bootstrap - ([^\]]+)\]/m) || [])[1] || human(r.name.replace(/^startbootstrap-/, ''));
    if (!image) continue;
    const desc = (md.match(/^\[[^\]]+\]\([^)]+\) is ([^\n]+)/m) || [])[1] || r.description || '';
    out.push(
      entry({
        name: title,
        by: 'Start Bootstrap',
        desc: desc ? `${title} is ${desc}`.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') : '',
        image,
        demo,
        url: `https://github.com/${full}`,
        license,
        stars: r.stargazerCount,
        framework: /jekyll/i.test(r.name) ? 'jekyll' : 'html',
        uses: usesOf(`${r.name} ${desc}`),
        source: 'startbootstrap',
        updated: r.pushedAt,
      }),
    );
  }
  return out;
}

// ---------- 3. HTML5 UP ----------
async function html5up() {
  const html = await (await fetch('https://html5up.net/', { headers: { 'user-agent': 'Mozilla/5.0 (fillprompt template index)' } })).text();
  return html
    .split('<article')
    .slice(1)
    .map((a) => {
      const key = (a.match(/data-name="([a-z0-9-]+)"/) || [])[1];
      const name = (a.match(/<h2>([^<]+)<\/h2>/) || [])[1];
      if (!key || !name) return null;
      return entry({
        name,
        by: 'HTML5 UP',
        desc: `${name} is a free, responsive HTML5 and CSS3 site template by HTML5 UP.`,
        image: `https://html5up.net/uploads/images/${key}.jpg`,
        demo: `https://html5up.net/${key}`,
        url: `https://html5up.net/${key}`,
        license: 'CC-BY-3.0',
        stars: 0,
        framework: 'html',
        uses: usesOf(name),
        source: 'html5up',
      });
    })
    .filter(Boolean);
}

// ---------- 4. GitHub topics ----------
const TOPICS = [
  'website-template', 'html-template', 'landing-page-template', 'tailwind-template', 'bootstrap-template',
  'portfolio-template', 'nextjs-template', 'astro-theme', 'astro-template', 'jekyll-theme', 'gatsby-starter',
  'nuxt-template', 'sveltekit-template', 'eleventy-starter', 'admin-dashboard-template', 'saas-template', 'blog-template',
];
// Someone's own site published from the template: not a template to reuse.
const PERSONAL = /^\s*(my|our)\b|\bmy (personal|own|blog|website|portfolio|site)\b|个人|博客/i;

async function githubTopics(skip) {
  const names = new Set();
  for (const topic of TOPICS) {
    for (let page = 1; page <= 10; page++) {
      const res = await rest(`search/repositories?q=${encodeURIComponent(`topic:${topic} stars:>=20 fork:false archived:false`)}&sort=stars&per_page=100&page=${page}`);
      res.items.forEach((r) => names.add(r.full_name));
      if (res.items.length < 100) break;
      await sleep(2500); // search allows 30 requests a minute
    }
    console.log(`topic ${topic}: ${names.size} repositories so far`);
    await sleep(2500);
  }
  const list = [...names].filter((n) => !skip.has(n.toLowerCase()));
  const details = await repoDetails(list);
  const out = [];
  for (const full of list) {
    const r = details.get(full);
    if (!r || r.isArchived || r.isFork) continue;
    const license = spdx(r.licenseInfo?.spdxId);
    const desc = clean(r.description || '');
    if (!license || !desc || !english(desc) || PERSONAL.test(desc)) continue;
    const md = r.readme?.text || r.readmeLower?.text || '';
    const image = r.usesCustomOpenGraphImage ? r.openGraphImageUrl : readmeImage(md, full);
    if (!image) continue;
    const topics = (r.repositoryTopics?.nodes || []).map((n) => n.topic.name).join(' ');
    const text = `${r.name} ${topics} ${desc}`;
    out.push(
      entry({
        name: human(r.name.replace(/\.github\.io$/i, '')) || r.name,
        by: full.split('/')[0],
        desc,
        image,
        demo: r.homepageUrl && !/github\.com\//.test(r.homepageUrl) ? r.homepageUrl : '',
        url: `https://github.com/${full}`,
        license,
        stars: r.stargazerCount,
        framework: frameworkOf(text),
        uses: usesOf(text),
        source: 'github',
        updated: r.pushedAt,
      }),
    );
  }
  return out;
}

// ---------- run ----------
const hugo = await hugoThemes();
console.log(`hugo: ${hugo.length} kept`);
const sb = await startBootstrap();
console.log(`startbootstrap: ${sb.length} kept`);
const h5 = await html5up();
console.log(`html5up: ${h5.length} kept`);
const known = new Set([...hugo, ...sb].map((t) => t.url.replace('https://github.com/', '').split('/tree/')[0].toLowerCase()));
const gh = await githubTopics(known);
console.log(`github topics: ${gh.length} kept`);

// Most starred first within each source; curated directories before the open search.
const all = [...hugo, ...sb, ...h5, ...gh.sort((a, b) => b.stars - a.stars)];
const seen = new Set();
let templates = all
  .filter((t) => {
    const k = t.url.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  })
  .map((t) => {
    let slug = slugify(`${t.name}-${t.framework}`) || 'template';
    if (seen.has(`slug:${slug}`)) slug = slugify(`${t.name}-${t.by}-${t.framework}`);
    let n = 2;
    const base = slug;
    while (seen.has(`slug:${slug}`)) slug = `${base}-${n++}`;
    seen.add(`slug:${slug}`);
    return { slug, ...t };
  })
  .sort((a, b) => b.stars - a.stars);

// Keep only templates whose screenshot loads: a card without its picture is not worth showing.
const loads = async (u) => {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(u, { method, redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0' } });
      res.body?.cancel();
      if (res.ok && /^image\//.test(res.headers.get('content-type') || '')) return true;
    } catch {}
  }
  return false;
};
const ok = new Array(templates.length);
for (let i = 0; i < templates.length; i += 24) {
  await Promise.all(templates.slice(i, i + 24).map(async (t, j) => (ok[i + j] = await loads(t.image))));
  process.stdout.write(`\r  screenshots ${Math.min(i + 24, templates.length)}/${templates.length}`);
}
process.stdout.write('\n');
const dropped = templates.filter((_, i) => !ok[i]);
console.log(`screenshots that do not load: ${dropped.length}`);
templates = templates.filter((_, i) => ok[i]);

await writeFile(OUT, JSON.stringify(templates, null, 1));
const count = (k) => templates.reduce((o, t) => ((o[t[k]] = (o[t[k]] || 0) + 1), o), {});
console.log(`templates: ${templates.length}`, count('source'), count('framework'));
