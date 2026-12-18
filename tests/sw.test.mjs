import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

test('service worker caches every js file and they all exist', () => {
  const sw = readFileSync('sw.js', 'utf8');
  const listed = [...sw.matchAll(/'([^']+\.(?:js|css|html|svg|png|webmanifest))'/g)].map((m) => m[1]);
  for (const f of listed) assert.ok(existsSync(f), `missing ${f}`);
  const js = [...readdirSync('js').filter((f) => f.endsWith('.js')).map((f) => `js/${f}`),
    ...readdirSync('js/views').map((f) => `js/views/${f}`)];
  for (const f of js) assert.ok(listed.includes(f), `sw.js does not cache ${f}`);
});
