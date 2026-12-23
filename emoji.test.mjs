// Tests for the pure logic in plugin.js. Run: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('./plugin.js', import.meta.url), 'utf8');
const names = 'EMOJI, GROUPS';
const t = new Function('AppPlugin', `${src}\nreturn { ${names} };`)(class {});

test('dataset', () => {
	const rocket = t.EMOJI.find((r) => r[0] === '🚀');
	assert.equal(rocket[2], 'razzo');
	assert.equal(rocket[3], 'rocket');
	assert.ok(rocket[4].includes('rocket'));
	assert.ok(t.EMOJI.length > 1900);
	assert.ok(t.EMOJI.every((r) => t.GROUPS[r[1]]));
	assert.equal(new Set(t.EMOJI.map((r) => r[0])).size, t.EMOJI.length);
});
