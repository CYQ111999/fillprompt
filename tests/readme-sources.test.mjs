// Every collection the site imports is credited in the README's sources table.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const readme = readFileSync('README.md', 'utf8');
const { sources } = JSON.parse(readFileSync('src/data/meta.json', 'utf8'));

test('README credits every imported collection with its repository', () => {
  const repos = new Set(
    Object.values(sources)
      .map((s) => (s.url.match(/^https:\/\/github\.com\/([^/]+\/[^/#?]+)/) || [])[1])
      .filter(Boolean),
  );
  const missing = [...repos].filter((repo) => !readme.toLowerCase().includes(`](https://github.com/${repo.toLowerCase()})`));
  assert.deepEqual(missing, []);
});
