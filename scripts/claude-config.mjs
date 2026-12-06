// Collect Claude Code hooks and settings into src/data/claude-config.json.
// Source: davila7/claude-code-templates (MIT), cli-tool/components/hooks and cli-tool/components/settings.
// Each entry keeps its description, the JSON it adds to settings.json, the files it ships beside it,
// the command that installs it, and a link back to the source file.
// Needs a GitHub token for the tree listing: GITHUB_TOKEN, else the one `gh auth token` prints.
// Usage: node scripts/claude-config.mjs
import { writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src', 'data', 'claude-config.json');
const TOKEN = process.env.GITHUB_TOKEN || execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
const REPO = 'davila7/claude-code-templates';
const BASE = 'cli-tool/components/';
const RAW = `https://raw.githubusercontent.com/${REPO}/main/`;
const BLOB = `https://github.com/${REPO}/blob/main/`;
const TREE = `https://github.com/${REPO}/tree/main/`;

// Hook categories that are about one company's service, not Claude Code itself.
const DROP_HOOK_CATS = new Set(['doordash']);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, json = true) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: url.includes('api.github.com') ? { authorization: `bearer ${TOKEN}` } : {} });
    if (res.ok) return json ? res.json() : res.text();
    if (attempt >= 3) throw new Error(`${res.status} ${url}`);
    await sleep(2000 * (attempt + 1));
  }
}

const titleCase = (s) =>
  s
    .split('-')
    .map((w) => (/^(api|mcp|aws|ci|pr|tdd|ui|cli|json|ssh|llm|ai|glm|rpg|fps)$/i.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(' ')
    .replace(/^Agents Md\b/, 'AGENTS.md')
    .replace(/\bNpm\b/g, 'npm')
    .replace(/^Env File\b/, '.env File');
const catLabel = (s) =>
  ({ 'pre-tool': 'Before a tool runs', 'post-tool': 'After a tool runs', 'quality-gates': 'Quality gates', 'git-workflow': 'Git workflow', 'development-tools': 'Developer tools', mcp: 'MCP', api: 'API providers' })[s] ??
  titleCase(s);

// Secrets in examples are placeholders already; this keeps it that way if one ever slips in.
const SECRET = /(sk-[a-z0-9-]{16,}|ghp_[A-Za-z0-9]{20,}|xox[bap]-[A-Za-z0-9-]{10,}|AKIA[A-Z0-9]{16})/;

async function main() {
  const { tree } = await get(`https://api.github.com/repos/${REPO}/git/trees/main?recursive=1`);
  const files = tree.filter((f) => f.type === 'blob' && f.path.startsWith(BASE)).map((f) => f.path);

  const out = { source: REPO, license: 'MIT', hooks: [], settings: [] };
  for (const kind of ['hooks', 'settings']) {
    const re = new RegExp(`^${BASE}${kind}/([^/]+)/([^/]+)\\.json$`);
    const entries = files.map((f) => [f, f.match(re)]).filter(([, m]) => m);
    for (const [file, [, cat, name]] of entries) {
      if (kind === 'hooks' && DROP_HOOK_CATS.has(cat)) continue;
      const raw = await get(RAW + file, false);
      if (SECRET.test(raw)) {
        console.warn(`skip ${file}: looks like it holds a secret`);
        continue;
      }
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        console.warn(`skip ${file}: not JSON`);
        continue;
      }
      const { description = '', ...config } = data;
      if (!description.trim()) continue;
      // Scripts shipped beside the JSON: <name>.py / <name>.sh, or a folder named after it.
      const dir = `${BASE}${kind}/${cat}/`;
      const extras = files
        .filter((f) => f.startsWith(dir) && f !== file && (f.slice(dir.length).startsWith(`${name}.`) || f.slice(dir.length).startsWith(`${name}/`)))
        .map((f) => f.slice(dir.length));
      const entry = {
        slug: `${cat}--${name}`,
        name: titleCase(name),
        id: `${cat}/${name}`,
        category: cat,
        desc: description.trim().replace(/\s+/g, ' '),
        install: `npx claude-code-templates@latest --${kind === 'hooks' ? 'hook' : 'setting'} ${cat}/${name}`,
        url: BLOB + file,
        files: extras,
        config: JSON.stringify(config, null, 2),
      };
      if (kind === 'hooks') {
        const hooks = config.hooks || {};
        entry.events = Object.keys(hooks);
        entry.matchers = [...new Set(Object.values(hooks).flat().map((h) => h?.matcher).filter(Boolean))];
      } else {
        entry.keys = Object.keys(config);
      }
      out[kind].push(entry);
    }
    out[kind].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  }
  const cats = (list) =>
    [...new Set(list.map((e) => e.category))].sort().map((slug) => ({ slug, label: catLabel(slug), count: list.filter((e) => e.category === slug).length }));
  out.hookCategories = cats(out.hooks);
  out.settingCategories = cats(out.settings);
  out.tree = TREE + BASE;
  await writeFile(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log(`${out.hooks.length} hooks in ${out.hookCategories.length} categories, ${out.settings.length} settings in ${out.settingCategories.length} categories -> ${path.relative(ROOT, OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
