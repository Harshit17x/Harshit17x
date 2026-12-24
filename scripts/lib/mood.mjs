// Turns a contribution calendar into a mood. Commits are the toy's food: it eats on the days you work,
// gets hungry when you don't, then misses you, then dozes off until you're back.

// {n} is today's count, {q} is how many days it has been since the last contribution.
const LINES = {
  hyped: ['{n} today?! feast!', 'so full! {n} today!'],
  coding: ['yum, {n} today. working!', '{n} today, busy busy'],
  snacking: ['nom nom, {n} today', 'mmm, {n} today'],
  waving: ["you're back!!", 'yay, you came back!'],
  peckish: ['feed me a commit?', 'no food today yet...', 'you there? i\'m hungry'],
  starving: ['{q} days... so hungry', 'tummy is growling...', 'hello? need food...'],
  lonely: ['{q} days... miss you', 'where did you go?'],
  recharging: ['zzz... wake me up', 'zzz... dreaming of food'],
};
export const MOODS = Object.keys(LINES);
// Days without a contribution to pretend, when a quiet mood is tried on.
const PRETEND = { peckish: 1, starving: 2, lonely: 5, recharging: 9 };

const at = (sorted, share) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))] ?? 0;

// days: [{ date, count }] oldest first. `force` tries a mood on without changing the numbers.
export function readMood(days, force) {
  if (!days.length) throw new Error('the contribution calendar is empty');
  if (force && !LINES[force]) throw new Error(`unknown mood "${force}"; pick one of ${MOODS.join(', ')}`);
  const counts = days.map((d) => d.count);
  const back = [...counts].reverse();
  const found = back.findIndex((c) => c > 0);
  const quiet = PRETEND[force] ?? (found < 0 ? days.length : found);
  const today = back[0];
  const active = counts.filter(Boolean).sort((a, b) => a - b);

  let mood;
  if (quiet >= 8) mood = 'recharging';
  else if (quiet >= 4) mood = 'lonely';
  else if (quiet >= 2) mood = 'starving';
  else if (quiet === 1) mood = 'peckish';
  else if (back.length > 3 && back.slice(1, 4).every((c) => c === 0)) mood = 'waving'; // first day back after a gap
  // Big and usual days are measured against your own last year.
  else if (today >= Math.max(at(active, 0.9), 3)) mood = 'hyped';
  else if (today >= Math.max(at(active, 0.5), 2)) mood = 'coding';
  else mood = 'snacking';
  mood = force ?? mood;

  // The line changes from day to day but not between two builds on the same day.
  const lines = LINES[mood];
  const line = lines[Number(days.at(-1).date.slice(-2)) % lines.length];
  return {
    mood,
    says: line.replace('{n}', today).replace('{q}', quiet),
    week: days.slice(-7),
    weekTotal: counts.slice(-7).reduce((a, b) => a + b, 0),
    yearTotal: counts.reduce((a, b) => a + b, 0),
  };
}
