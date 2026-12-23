// Tests for the pure logic in plugin.js. Run: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('./plugin.js', import.meta.url), 'utf8');
const names =
	'EMOJI, GROUPS, fold, parseTrigger, buildIndex, search, findExact, gridSections, moveInGrid, loadUsage, recordUse, placePopup, popupRoom, currentText, bestPosition, Plugin';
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

test('trigger', () => {
	const p = t.parseTrigger;
	assert.deepEqual(p(':ra'), { mode: 'list', query: 'ra', length: 3 });
	assert.deepEqual(p('🚀 ciao (:raz'), { mode: 'list', query: 'raz', length: 4 });
	assert.deepEqual(p(':+1'), { mode: 'list', query: '+1', length: 3 });
	assert.deepEqual(p('a :*'), { mode: 'grid', query: '', length: 2 });
	assert.deepEqual(p(':*cuo'), { mode: 'grid', query: 'cuo', length: 5 });
	assert.deepEqual(p('ok :rocket:'), { mode: 'exact', query: 'rocket', length: 8 });
	for (const s of ['', ':', ':r', '10:30', ' :30', ' :30:', 'https://', 'nota: testo', 'a:razzo', ':razzo ', ':-)'])
		assert.equal(p(s), null, s);
});

test('search', () => {
	const ix = t.buildIndex(t.EMOJI);
	const chars = (q, counts = {}, n = 8) => t.search(ix, q, counts, n).map((e) => e.char);
	assert.equal(chars('razzo')[0], '🚀');
	assert.equal(chars('rocket')[0], '🚀');
	assert.ok(chars('caffè').length > 0);
	assert.deepEqual(chars('CAFFE'), chars('caffè'));
	assert.ok(chars('cuore_ro').includes('❤️'));
	assert.equal(chars('cuore').length, 8);
	assert.equal(chars('cuore', { '💙': 5 })[0], '💙');
	assert.ok(chars('spazio', {}, Infinity).includes('🚀'));
	assert.deepEqual(chars('zzqx'), []);
	assert.equal(t.findExact(ix, 'thumbsup').char, '👍');
	assert.equal(t.findExact(ix, 'cuore_rosso').char, '❤️');
	assert.equal(t.findExact(ix, 'raz'), null);
});

test('grid movement', () => {
	const m = (s, i, key) => t.moveInGrid([10, 3], { s, i }, key, 8);
	assert.deepEqual(m(0, 0, 'ArrowLeft'), { s: 0, i: 0 });
	assert.deepEqual(m(0, 9, 'ArrowRight'), { s: 1, i: 0 });
	assert.deepEqual(m(0, 5, 'ArrowDown'), { s: 0, i: 9 });
	assert.deepEqual(m(0, 9, 'ArrowDown'), { s: 1, i: 1 });
	assert.deepEqual(m(1, 2, 'ArrowUp'), { s: 0, i: 9 });
	assert.deepEqual(m(0, 4, 'PageDown'), { s: 1, i: 0 });
	assert.deepEqual(m(1, 2, 'PageUp'), { s: 0, i: 0 });
	assert.deepEqual(m(1, 2, 'ArrowRight'), { s: 1, i: 2 });
});

test('sections and usage', () => {
	const ix = t.buildIndex(t.EMOJI);
	const none = { counts: {}, recent: [] };
	assert.equal(t.gridSections(ix, '', none).length, 9);
	const used = t.recordUse(t.recordUse(none, '🚀'), '💙');
	assert.deepEqual(used, { counts: { '🚀': 1, '💙': 1 }, recent: ['💙', '🚀'] });
	assert.deepEqual(none.recent, []);
	const first = t.gridSections(ix, '', used)[0];
	assert.equal(first.title, 'Usate di recente');
	assert.deepEqual(first.items.map((e) => e.char), ['💙', '🚀']);
	assert.ok(t.gridSections(ix, 'cuore', used).every((s) => s.items.length && s.title !== 'Usate di recente'));
	for (const bad of ['{', 'null', '[]', '{"recent":3}'])
		assert.deepEqual(t.loadUsage({ getItem: () => bad }), none);
	assert.deepEqual(t.loadUsage({ getItem() { throw new Error('no'); } }), none);
});

test('popup placement', () => {
	const f = (left, top) => t.placePopup({ left, top, bottom: top + 20 }, { w: 300, h: 200 }, { w: 1000, h: 800 });
	assert.deepEqual(f(100, 100), { left: 100, top: 124 });
	assert.deepEqual(f(900, 100), { left: 692, top: 124 });
	assert.deepEqual(f(100, 700), { left: 100, top: 496 });
});

test('text typed but not drawn yet is taken from the input', () => {
	const c = t.currentText;
	assert.equal(c('x :raz', ':raz'), 'x :raz');
	assert.equal(c('x :ra', ':raz'), 'x :raz'); // one letter behind
	assert.equal(c('x ', ':raz'), 'x :raz'); // nothing drawn yet
	assert.equal(c('x :razz', ':raz'), 'x :raz'); // a deletion not drawn yet
	assert.equal(c('x :raz', ''), 'x :raz'); // caret just placed there
	assert.equal(c('ciao\u00a0:raz', 'ciao :raz'), 'ciao :raz');
	assert.equal(c('link :raz', 'a\uFFFC :raz'), 'link :raz');
});

test('popup height fits the larger side of the caret', () => {
	assert.equal(t.popupRoom({ top: 100, bottom: 120 }, { h: 800 }), 668);
	const caret = { left: 50, top: 240, bottom: 264 };
	const room = t.popupRoom(caret, { h: 473 });
	const at = t.placePopup(caret, { w: 300, h: room }, { w: 900, h: 473 });
	assert.ok(at.top + room <= caret.top || at.top >= caret.bottom);
});

test('the filtered grid starts on the best match', () => {
	const ix = t.buildIndex(t.EMOJI);
	const none = { counts: {}, recent: [] };
	for (const [q, char] of [['sole', '☀️'], ['ok', '🆗'], ['it', '🇮🇹']]) {
		const sections = t.gridSections(ix, q, none);
		const { s, i } = t.bestPosition(sections, t.search(ix, q, {}, 1)[0]);
		assert.equal(sections[s].items[i].char, char);
	}
	assert.deepEqual(t.bestPosition(t.gridSections(ix, '', none), undefined), { s: 0, i: 0 });
});

test('unloading a plugin that never loaded does nothing', () => {
	// Thymer does this while installing from a URL.
	assert.doesNotThrow(() => new t.Plugin().onUnload());
});
