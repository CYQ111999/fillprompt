// The website templates catalog: every entry links out, names its license and has a screenshot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const templates = JSON.parse(await readFile(new URL('../src/data/templates.json', import.meta.url), 'utf8'));
const FRAMEWORKS = ['hugo', 'jekyll', 'astro', 'nextjs', 'gatsby', 'nuxt', 'svelte', 'vue', 'react', 'eleventy', 'html'];
const SOURCES = ['hugo', 'startbootstrap', 'html5up', 'github'];

test('templates have the fields the page needs', () => {
  assert.ok(templates.length > 500, `only ${templates.length} templates`);
  for (const t of templates) {
    assert.match(t.slug, /^[a-z0-9-]+$/, t.slug);
    assert.ok(t.name && t.by && t.license, `${t.slug}: name, author and license`);
    assert.match(t.image, /^https:\/\//, `${t.slug}: image`);
    assert.match(t.url, /^https:\/\//, `${t.slug}: url`);
    if (t.demo) assert.match(t.demo, /^https?:\/\//, `${t.slug}: demo`);
    assert.ok(FRAMEWORKS.includes(t.framework), `${t.slug}: framework ${t.framework}`);
    assert.ok(SOURCES.includes(t.source), `${t.slug}: source ${t.source}`);
    assert.ok(t.uses.length > 0, `${t.slug}: uses`);
  }
});

test('template slugs and links are unique', () => {
  assert.equal(new Set(templates.map((t) => t.slug)).size, templates.length);
  assert.equal(new Set(templates.map((t) => t.url.toLowerCase())).size, templates.length);
});
