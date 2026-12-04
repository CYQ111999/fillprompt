// robots.txt keeps SEO-tool crawlers out without shutting out search engines or AI assistants.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/** The rules that apply to a crawler: the group naming it, else the * group (as robots.txt parsers read it). */
function rulesFor(robots, agent) {
  const groups = [];
  let current = null;
  for (const raw of robots.split('\n')) {
    const line = raw.replace(/#.*/, '').trim();
    const m = line.match(/^([A-Za-z-]+):\s*(.*)$/);
    if (!m) continue;
    const [, key, value] = m;
    if (key.toLowerCase() === 'user-agent') {
      if (!current || current.rules.length) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(value.toLowerCase());
    } else if (/^(allow|disallow)$/i.test(key) && current) {
      current.rules.push(`${key.toLowerCase()} ${value}`);
    }
  }
  const named = groups.find((g) => g.agents.includes(agent.toLowerCase()));
  return (named || groups.find((g) => g.agents.includes('*'))).rules;
}

const robots = readFileSync('public/robots.txt', 'utf8');

test('Semrush crawlers are kept out of the whole site', () => {
  for (const bot of ['SemrushBot', 'SemrushBot-BA', 'SemrushBot-SI', 'SemrushBot-SWA', 'SemrushBot-CT', 'SemrushBot-BM', 'SplitSignalBot']) {
    assert.deepEqual(rulesFor(robots, bot), ['disallow /'], bot);
  }
});

test('search engines and AI assistants may still crawl everything', () => {
  for (const bot of ['Googlebot', 'Bingbot', 'Amazonbot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
    assert.deepEqual(rulesFor(robots, bot), ['allow /'], bot);
  }
  assert.match(robots, /^Sitemap: https:\/\/fillprompt\.com\/sitemap\.xml$/m);
});
