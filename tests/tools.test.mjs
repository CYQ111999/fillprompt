// The MCP server and plugin catalogs: every entry links out and has what its row shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = async (f) => JSON.parse(await readFile(new URL(`../src/data/${f}`, import.meta.url), 'utf8'));
const mcp = await read('mcp-servers.json');
const { plugins, marketplace } = await read('plugins.json');

test('MCP servers have a repository, license, stars and a known category', () => {
  assert.ok(mcp.servers.length > 500, `only ${mcp.servers.length} servers`);
  const cats = new Set(mcp.categories.map((c) => c.slug));
  for (const s of mcp.servers) {
    assert.match(s.slug, /^[a-z0-9-]+$/, s.slug);
    assert.match(s.url, /^https:\/\/github\.com\//, `${s.slug}: url`);
    assert.ok(s.license && s.desc && s.stars >= 30, `${s.slug}: license, desc, stars`);
    assert.ok(s.categories.length && s.categories.every((c) => cats.has(c)), `${s.slug}: categories`);
  }
  assert.equal(new Set(mcp.servers.map((s) => s.slug)).size, mcp.servers.length);
});

test('plugins have an install command for the marketplace', () => {
  assert.ok(plugins.length > 100, `only ${plugins.length} plugins`);
  for (const p of plugins) {
    assert.equal(p.install, `/plugin install ${p.name}@${marketplace}`);
    assert.match(p.url, /^https:\/\//, `${p.name}: url`);
    assert.ok(p.desc && p.category, `${p.name}: desc and category`);
  }
  assert.equal(new Set(plugins.map((p) => p.slug)).size, plugins.length);
});
