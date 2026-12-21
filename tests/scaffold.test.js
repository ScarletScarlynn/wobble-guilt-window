import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

test('index.html has canvas and loads main.js', () => {
  assert.match(index, /<canvas\s+id="scene"/);
  assert.match(index, /src="src\/main\.js"/);
});

test('main.js draws on canvas and uses requestAnimationFrame', () => {
  assert.match(main, /getContext\('2d'\)/);
  assert.match(main, /requestAnimationFrame/);
});
