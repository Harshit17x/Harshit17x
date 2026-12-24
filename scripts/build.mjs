// npm run build                  draw today's card into generated/ and README.md
// npm run build -- --all         also draw every toy in every mood into preview/ (not committed)
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { cardSvg } from './lib/card.mjs';
import { loadDays } from './lib/github.mjs';
import { MOODS, readMood } from './lib/mood.mjs';
import { updateReadme } from './lib/readme.mjs';
import { TOYS } from './lib/toy.mjs';

const root = new URL('../', import.meta.url);
const config = JSON.parse(await readFile(new URL('profile.config.json', root), 'utf8'));
for (const key of ['username', 'name', 'role', 'now', 'toy']) {
  if (typeof config[key] !== 'string' || !config[key]) throw new Error(`profile.config.json needs "${key}"`);
}
if (!TOYS[config.toy]) throw new Error(`profile.config.json: "toy" must be one of ${Object.keys(TOYS).join(', ')}`);
const days = await loadDays(config.username, new URL('data/cache.json', root));

async function draw(state, dir, name, toy = config.toy) {
  await mkdir(new URL(dir, root), { recursive: true });
  const svgs = {};
  for (const mode of ['dark', 'light']) {
    svgs[mode] = await cardSvg({ ...config, toy }, state, mode);
    await writeFile(new URL(`${dir}${name}-${mode}.svg`, root), svgs[mode]);
  }
  return svgs;
}

const state = readMood(days);
const svgs = await draw(state, 'generated/', 'toy');
const readmeUrl = new URL('README.md', root);
const { name } = TOYS[config.toy];
await writeFile(readmeUrl, updateReadme(await readFile(readmeUrl, 'utf8'), svgs, { name, kind: config.toy }));
console.log(`${name} is ${state.mood}: "${state.says}" (${(Buffer.byteLength(svgs.dark) / 1024).toFixed(0)} KB)`);

if (process.argv.includes('--all')) {
  for (const toy of Object.keys(TOYS)) for (const mood of MOODS) await draw(readMood(days, mood), 'preview/', `${toy}-${mood}`, toy);
  console.log(`preview/ has ${Object.keys(TOYS).length} toys in ${MOODS.length} moods`);
}
