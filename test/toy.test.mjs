import { test } from 'node:test';
import assert from 'node:assert/strict';
import { measure } from '../scripts/lib/font.mjs';
import { cardSvg } from '../scripts/lib/card.mjs';
import { MOODS, readMood } from '../scripts/lib/mood.mjs';
import { updateReadme } from '../scripts/lib/readme.mjs';
import { TOYS } from '../scripts/lib/toy.mjs';

const config = { username: 'u', name: 'A <b> & "c"', role: 'r', now: 'n', toy: 'dino' };
// A year where a usual active day is 5 and a big one is 20, ending with `tail`.
const year = (...tail) => {
  const counts = [...Array.from({ length: 360 }, (_, i) => (i % 8 === 0 ? 20 : i % 3 === 0 ? 0 : 5)), ...tail];
  const start = Date.UTC(2026, 0, 1);
  return counts.map((count, i) => ({ date: new Date(start + i * 864e5).toISOString().slice(0, 10), count }));
};
const mood = (...tail) => readMood(year(...tail)).mood;

test('no commits: peckish, then starving, then lonely, then asleep', () => {
  assert.equal(mood(5, 0), 'peckish');
  assert.equal(mood(5, 0, 0), 'starving');
  assert.equal(mood(5, 0, 0, 0), 'starving');
  assert.equal(mood(5, ...Array(4).fill(0)), 'lonely');
  assert.equal(mood(5, ...Array(7).fill(0)), 'lonely');
  assert.equal(mood(5, ...Array(8).fill(0)), 'recharging');
  assert.equal(readMood(year().map((d) => ({ ...d, count: 0 }))).mood, 'recharging');
});

test('commits today are food, measured against the same year', () => {
  assert.equal(mood(5, 1), 'snacking');
  assert.equal(mood(0, 5), 'coding');
  assert.equal(mood(5, 25), 'hyped');
  assert.equal(mood(5, 0, 0, 0, 1), 'waving'); // welcome back
  assert.equal(readMood([{ date: '2026-01-01', count: 1 }]).mood, 'snacking'); // a brand new calendar
});

test('every line fills in its numbers', () => {
  for (const m of MOODS) for (let d = 1; d <= 6; d++) {
    assert.doesNotMatch(readMood([...year(5, 25).slice(0, -1), { date: `2026-12-0${d}`, count: 25 }], m).says, /[{}]|undefined/);
  }
  assert.match(readMood(year(5, 25)).says, /25 today/);
});

test('totals and week come from the calendar; bad input is refused', () => {
  const s = readMood(year(1, 2, 3, 4, 5, 6, 7));
  assert.equal(s.weekTotal, 28);
  assert.equal(s.week.length, 7);
  assert.throws(() => readMood([]), /empty/);
  assert.throws(() => readMood(year(1), 'grumpy'), /unknown mood/);
});

test('every toy and mood draws in both themes, escapes text, and is the same twice', async () => {
  const all = Object.keys(TOYS).flatMap((k) => MOODS.flatMap((m) => [[k, m, 'dark'], [k, m, 'light']]));
  for (const [toy, m, mode] of all) {
    const s = readMood(year(5, 1), m);
    const svg = await cardSvg({ ...config, toy }, s, mode);
    assert.match(svg, /A &lt;b&gt; &amp; &quot;c&quot;/);
    assert.doesNotMatch(svg, /undefined|NaN/);
    assert.equal(svg, await cardSvg({ ...config, toy }, s, mode));
  }
});

test('long names shrink to fit beside the bamboo', async () => {
  const name = 'Someone With A Really Long Name';
  const svg = await cardSvg({ ...config, name }, readMood(year(5)), 'dark');
  const size = Number(svg.match(/class="bold" x="46" y="118" font-size="([\d.]+)"/)[1]);
  assert.ok(measure('bold', name, size, -1.6) <= 380, `size ${size}`);
});

test('the README keeps everything outside the markers', () => {
  const readme = 'hello\n<!-- toy:start -->\nold\n<!-- toy:end -->\nbye\n';
  const toy = { name: 'Malai', kind: 'bunny' };
  const next = updateReadme(readme, { dark: 'd', light: 'l' }, toy);
  assert.ok(next.startsWith('hello\n') && next.endsWith('\nbye\n') && !next.includes('old'));
  assert.equal(updateReadme(next, { dark: 'd', light: 'l' }, toy), next);
  assert.throws(() => updateReadme('no markers', { dark: '', light: '' }, toy), /toy:start/);
});
