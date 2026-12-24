import { createHash } from 'node:crypto';

const START = '<!-- toy:start -->';
const END = '<!-- toy:end -->';

// Swaps the card between the two markers and leaves everything else in the README alone.
export function updateReadme(readme, svgs, { name, kind }) {
  const a = readme.indexOf(START);
  const b = readme.indexOf(END);
  if (a < 0 || b < a) throw new Error(`README.md needs a ${START} line followed by a ${END} line`);
  // ?v= changes with the drawing, so GitHub's image cache can't hold on to an old mood.
  const v = createHash('sha1').update(svgs.dark).update(svgs.light).digest('hex').slice(0, 10);
  const card = `<sub>That's ${name}. My commits are the food, so no commits means a hungry ${kind}. Each stalk is one of my last seven days.</sub>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./generated/toy-dark.svg?v=${v}">
  <img src="./generated/toy-light.svg?v=${v}" width="100%" alt="${name}, a plush toy whose mood follows my commits">
</picture>`;
  return `${readme.slice(0, a + START.length)}\n${card}\n${readme.slice(b)}`;
}
