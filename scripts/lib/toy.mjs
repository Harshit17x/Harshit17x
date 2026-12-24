// The plush toys. Drawn around (0,0), the point on the ground between the feet; up is negative y.
// They share one stubby body, a bell collar and the moods; TOYS holds what makes each one itself.

export const leaf = (x, y, len, angle, fill = 'url(#leaf)') =>
  `<path transform="translate(${x} ${y}) rotate(${angle})" d="M0 0C${len * 0.3} ${-len * 0.34} ${len * 0.75} ${-len * 0.3} ${len} 0C${len * 0.7} ${len * 0.24} ${len * 0.28} ${len * 0.22} 0 0Z" fill="${fill}"/>`;

// Seeded, so the fur is the same in every build and the SVG only changes when the mood does.
function random(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
const r1 = (v) => Math.round(v * 10) / 10;

// A soft shape with a furry outline: many little tufts around a squashed circle.
// `up` and `down` are its heights above and below the middle, `square` < 1 makes it chubbier.
function fluff(cx, cy, rx, up, down, { tufts, length, square = 1, seed = 3 }) {
  const rand = random(seed);
  const at = (a, grow) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    const x = cx + Math.sign(c) * Math.abs(c) ** square * (rx + grow);
    const y = cy + Math.sign(s) * Math.abs(s) ** square * ((s < 0 ? up : down) + grow);
    return `${r1(x)} ${r1(y)}`;
  };
  const step = (2 * Math.PI) / tufts;
  let d = `M${at(0, 0)}`;
  for (let i = 0; i < tufts; i++) d += `Q${at((i + 0.35) * step, length * (0.9 + rand()))} ${at((i + 1) * step, 0)}`;
  return `${d}Z`;
}

const HEAD = fluff(0, -93, 69, 60, 47, { tufts: 84, length: 2.6, square: 0.88 });
const BODY = fluff(0, -27, 36, 32, 26, { tufts: 48, length: 2.2, square: 0.86, seed: 11 });
const LONG_EAR = fluff(0, -28, 14, 32, 32, { tufts: 44, length: 2.2, seed: 5 });
const FLOP = fluff(0, 18, 13.5, 24, 24, { tufts: 38, length: 2.2, seed: 9 });
const PAW = fluff(0, 0, 12, 12, 12, { tufts: 24, length: 1.8, seed: 7 });

// Short hairs on the head, so it reads as plush and not as plastic.
const HAIRS = (() => {
  const rand = random(29);
  let d = '';
  for (let i = 0; i < 70; i++) {
    const a = rand() * 2 * Math.PI;
    const k = 0.55 + rand() * 0.38;
    const x = Math.cos(a) * 66 * k;
    const y = -95 + Math.sin(a) * 52 * k;
    d += `M${r1(x)} ${r1(y)}l${r1(Math.cos(a) * 4)} ${r1(Math.sin(a) * 4 + 1.4)}`;
  }
  return d;
})();

const stitch = (d, width = 3.6) => `<path d="${d}" fill="none" stroke="#453a52" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const bead = '<circle r="11.5" fill="url(#bead)"/><path d="M-7.4 5Q0 12 7.4 5Q0 8.4-7.4 5Z" fill="#8fe9d0" opacity=".8"/><circle cx="-3.4" cy="-4.2" r="4.2" fill="#fff"/><circle cx="4" cy="2.4" r="1.9" fill="#fff" opacity=".9"/>';
const EYES = {
  recharging: stitch('M-9 0Q0 8 9 0'),
  snacking: stitch('M-9 4Q0-8.5 9 4'),
  waving: `<g class="look"><g class="blink">${bead}</g></g>`,
  peckish: `<g class="beg"><g class="blink">${bead}</g></g>`,
  starving: `<g class="beg"><g class="blink">${bead}</g></g>`,
  lonely: `<g class="beg"><g class="blink">${bead}</g></g>`,
  coding: `<g class="scan"><g class="blink">${bead}</g></g>`,
  hyped: '<path class="twinkle" d="M0-14Q2.6-4.6 13-2.4Q4.6 2.6 0 13Q-4.6 2.6-13-2.4Q-2.6-4.6 0-14Z" fill="#ffc94d" stroke="#8a5a1e" stroke-width="1.8" stroke-linejoin="round"/>',
};
const line = (d) => `<path d="${d}" fill="none" stroke="#4a3f55" stroke-width="2.4" stroke-linecap="round"/>`;
const MOUTH = {
  recharging: '<ellipse class="snore" cy="-66.5" rx="3" ry="2.4" fill="#7a4a5c"/>',
  snacking: '<ellipse class="chew" cy="-66.5" rx="4.6" ry="3" fill="#7a4a5c"/>',
  waving: line('M-6-70Q-3-65.4 0-69.4Q3-65.4 6-70'),
  peckish: line('M-4-66.4Q0-70 4-66.4'),
  starving: '<path class="chew" d="M-5.5-64Q-4.5-70 0-70T5.5-64Q0-66.6-5.5-64Z" fill="#7a4a5c" stroke="#4a3f55" stroke-width="1.6" stroke-linejoin="round"/>',
  lonely: line('M-6-65.4Q-3-69.4 0-66.6T6-65.4'),
  coding: line('M-3.4-68Q0-66 3.4-68'),
  hyped: '<path d="M-6-70Q0-67.6 6-70Q5.4-60.6 0-60.6Q-5.4-60.6-6-70Z" fill="#8c4256"/><path d="M-3.4-62.6Q0-65.6 3.4-62.6Q2-60.6 0-60.6Q-2-60.6-3.4-62.6Z" fill="#ff9fae"/>',
};

const paw = (x, y, scale = 1) => `<path transform="translate(${x} ${y}) scale(${scale})" d="${PAW}" fill="url(#limb)"/>`;
const foot = (x) =>
  `<g transform="translate(${x} -9)"><path d="${PAW}" transform="scale(1.12 1)" fill="url(#limb)"/><ellipse cy="2.4" rx="5.6" ry="4.4" fill="url(#accent)"/><circle cx="-5.8" cy="-3.6" r="1.9" fill="url(#accent)"/><circle cy="-5.8" r="1.9" fill="url(#accent)"/><circle cx="5.8" cy="-3.6" r="1.9" fill="url(#accent)"/></g>`;
// A stubby raised arm. It pivots at the shoulder, so CSS can wave it.
const raise = (side, cls) =>
  `<g transform="translate(${side * 34} -38)"><g class="${cls}"><g transform="rotate(${side * -132})"><path d="M-10 0V24A10 10 0 0 0 10 24V0Z" fill="url(#limb)"/>${paw(0, 26, 1.02)}<ellipse cy="27.5" rx="5" ry="4.3" fill="url(#accent)"/></g></g></g>`;
const collar = '<path d="M-27-46Q0-32 27-46" fill="none" stroke="url(#ribbon)" stroke-width="7" stroke-linecap="round"/><g class="bell"><circle cy="-34" r="7.6" fill="url(#gold)"/><path d="M-7-34.5H7" stroke="#a96a1d" stroke-width="1.5"/><circle cy="-31" r="1.6" fill="#7d4a12"/><circle cx="-2.6" cy="-37.4" r="1.7" fill="#fff" opacity=".85"/></g>';
const laptop = `<path d="M-29-32Q-29-36-25-36H25Q29-36 29-32L31-5H-31Z" fill="url(#lid)"/>${leaf(-4.5, -15, 13, -52, '#fff')}<rect x="-36" y="-6" width="72" height="6.4" rx="3.2" fill="#8f97c6"/>`;
const held = (food) => `<g class="munch"><g transform="translate(4 -61) rotate(27)">${food}</g>${paw(17, -45, 0.8)}${paw(35, -38, 0.8)}</g>`;
// An empty bowl, held up; the hungrier it gets, the louder the tummy.
const bowl = `<g class="bowl"><path d="M-25-27H25C25-12 15-5 0-5S-25-12-25-27Z" fill="url(#lid)"/><ellipse cy="-27" rx="25" ry="6.6" fill="#7478bd"/><ellipse cy="-25.8" rx="20" ry="4.2" fill="#5a5d9c"/>${leaf(-6, -12, 14, -30, '#fff')}</g>${paw(-26, -20, 0.8)}${paw(26, -20, 0.8)}`;
const growl = '<g fill="none" stroke="#ffb35c" stroke-width="3" stroke-linecap="round"><path class="growl" d="M-50-40q-5 4 0 8t0 8"/><path class="growl" d="M50-40q5 4 0 8t0 8"/><path class="growl late" d="M-60-36q-4 3 0 6t0 6"/><path class="growl late" d="M60-36q4 3 0 6t0 6"/></g>';
const brows = (x, y) => `<path d="M${-x - 9} ${y + 1}Q${-x} ${y - 6} ${-x + 8} ${y - 7}M${x + 9} ${y + 1}Q${x} ${y - 6} ${x - 8} ${y - 7}" fill="none" stroke="#5a4a5e" stroke-width="2.6" stroke-linecap="round"/>`;
const tear = (x, y) => `<g transform="translate(${x} ${y})"><path class="tear" d="M0-5C3.4-0.6 4.2 1.4 4.2 3.2A4.2 4.2 0 0 1-4.2 3.2C-4.2 1.4-3.4-0.6 0-5Z" fill="#8ed8ff" stroke="#fff" stroke-width="1"/></g>`;
const cable = '<path d="M30-14C54-2 60 8 84 4S128-6 200 2" fill="none" stroke="#5a5478" stroke-width="4.6" stroke-linecap="round"/><path class="flow" d="M30-14C54-2 60 8 84 4S128-6 200 2" fill="none" stroke="#9af0d2" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="6 14"/>';

const blush = (x, y) => `<ellipse cx="${-x}" cy="${y}" rx="13" ry="8.5" fill="url(#blush)"/><ellipse cx="${x}" cy="${y}" rx="13" ry="8.5" fill="url(#blush)"/>`;
const mirrored = (draw) => `<g class="earl">${draw(-1)}</g><g class="earr">${draw(1)}</g>`;
const spike = (x, y, angle, size, fill = 'url(#accent)') =>
  `<path transform="translate(${x} ${y}) rotate(${angle}) scale(${size})" d="M-11 6C-9-6-4-15 0-15S9-6 11 6Z" fill="${fill}"/>`;
// One feathery axolotl gill: a stem with little fronds along it.
const gill = (side, y, angle, len) => {
  const fronds = Array.from({ length: 5 }, (_, i) => {
    const x = len * (0.3 + i * 0.16);
    return `<ellipse cx="${r1(x)}" cy="-5.5" rx="3" ry="6.4" transform="rotate(24 ${r1(x)} -5.5)"/><ellipse cx="${r1(x)}" cy="5.5" rx="3" ry="6.4" transform="rotate(-24 ${r1(x)} 5.5)"/>`;
  }).join('');
  return `<g transform="translate(${side * 58} ${y}) scale(${side} 1) rotate(${angle})" fill="url(#accent)">${fronds}<rect x="-8" y="-4.4" width="${len + 8}" height="8.8" rx="4.4"/></g>`;
};

// colours: fur and limb run from lit to shaded. eyes: [x, y] of the right eye. droop: how far the ears sink when it's sad. face: over the fur, under the eyes.
export const TOYS = {
  bunny: {
    name: 'Malai',
    fur: ['#ffffff', '#fffaf1', '#f6e6d6', '#dcc3c4'],
    limb: ['#fffdf8', '#f9ead9', '#dfc4bd'],
    accent: ['#ffb9c6', '#f58ba5'],
    eyes: [31, -88],
    droop: [-46, 40],
    behind: `<g class="earl"><g transform="translate(-27 -143) rotate(-9)"><path d="${LONG_EAR}" fill="url(#fur)"/><ellipse cy="-27" rx="7" ry="22" fill="url(#accent)" opacity=".8"/></g></g>`
      + `<g class="earr"><g transform="translate(27 -143) rotate(12)"><path d="${LONG_EAR}" fill="url(#fur)"/></g><g transform="translate(37 -198) rotate(-38)"><path d="${FLOP}" fill="url(#limb)"/></g></g>`,
    face: `${blush(46, -68)}<ellipse cy="-70" rx="17" ry="11" fill="#fff" opacity=".75"/><path d="M-5-78Q0-81 5-78Q4 -73.4 0-72.6Q-4-73.4-5-78Z" fill="#f0819b"/>`
      // a strawberry clip
      + '<g transform="translate(-41 -137) rotate(-20)"><path d="M0 11C-9 5-11-3-7-6.5C-4-9 4-9 7-6.5C11-3 9 5 0 11Z" fill="#ff5f6f"/><path d="M-8-6.5Q-3-4 0-8Q3-4 8-6.5Q4-12 0-11Q-4-12-8-6.5Z" fill="#58b985"/><path d="M-3.4-1v1.6M3.4-1v1.6M0 3v1.6" stroke="#ffe3b0" stroke-width="1.5" stroke-linecap="round"/></g>',
    snack: `<path d="M0 0C4-8 36-11 48-6C52-3 52 3 48 6C36 11 4 8 0 0Z" fill="#ff9a4d"/><path d="M12-6v4M25 7v-4" stroke="#e0752c" stroke-width="1.8" stroke-linecap="round"/>${leaf(49, 0, 19, -34)}${leaf(49, 0, 20, 2)}${leaf(49, 0, 17, 36)}`,
  },
  dino: {
    name: 'Pista',
    fur: ['#f3fff0', '#c6f2cd', '#97dcb4', '#6bb6a4'],
    limb: ['#d8f9da', '#9fe0b8', '#64b09d'],
    accent: ['#ffd9a0', '#ff9c7d'],
    eyes: [33, -91],
    droop: [0, 0],
    behind: spike(-47, -135, -44, 0.95) + spike(-26, -149, -22, 1.15) + spike(0, -154, 0, 1.3) + spike(26, -149, 22, 1.15) + spike(47, -135, 44, 0.95),
    tail: `<g class="tail"><path d="M20-22C40-26 52-20 62-34C67-30 66-12 50-5C38 0 26-2 18-4Z" fill="url(#limb)"/>${spike(47, -23, 10, 0.42)}${spike(58, -27, 24, 0.36)}</g>`,
    belly: '<ellipse cy="-20" rx="20" ry="18" fill="#fff8e2" opacity=".9"/>',
    face: `<ellipse cy="-70" rx="32" ry="17" fill="#fff8e2" opacity=".92"/>${blush(49, -70)}<ellipse cx="-5" cy="-79" rx="1.9" ry="1.4" fill="#5d8f7c"/><ellipse cx="5" cy="-79" rx="1.9" ry="1.4" fill="#5d8f7c"/><circle cx="-14" cy="-134" r="3.2" fill="#7cc9a4" opacity=".7"/><circle cx="-4" cy="-140" r="2.2" fill="#7cc9a4" opacity=".7"/><circle cx="6" cy="-131" r="2.6" fill="#7cc9a4" opacity=".7"/>`,
    snack: `<rect y="-5" width="54" height="10" rx="4.5" fill="url(#caneflat)"/><path d="M12-5V5M40-5V5" stroke="#2f7d55" stroke-width="2"/>${leaf(51, -2, 20, -48)}${leaf(52, 1, 18, 8)}`,
  },
  axolotl: {
    name: 'Gulabo',
    fur: ['#fff7f8', '#ffd9e0', '#ffb3c6', '#d98bb4'],
    limb: ['#ffe6ea', '#ffb9c9', '#dd86ab'],
    accent: ['#ff9db1', '#e2557f'],
    eyes: [38, -88],
    droop: [-13, 13],
    behind: mirrored((side) => gill(side, -112, -44, 34) + gill(side, -99, -12, 38) + gill(side, -86, 18, 32)),
    belly: '<ellipse cy="-20" rx="20" ry="18" fill="#fff3ec" opacity=".85"/>',
    face: `${blush(47, -66)}`
      + [[-22, -128], [-12, -134], [18, -131], [26, -123]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="#ec7f9d" opacity=".6"/>`).join(''),
    // an ice pop
    snack: '<rect x="34" y="-2.6" width="26" height="5.2" rx="2.6" fill="#f3d3a2"/><path d="M38-10H11A10 10 0 0 0 1 0A10 10 0 0 0 11 10H38Q41 10 41 7V-7Q41-10 38-10Z" fill="#7fd6ee"/><path d="M17-10H11A10 10 0 0 0 1 0A10 10 0 0 0 11 10H17Z" fill="#ffe28a"/><path d="M10-5H34" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" stroke-linecap="round"/>',
  },
};

export function toy(kind, mood) {
  const { eyes: [ex, ey], behind, tail = '', belly = '', face, snack } = TOYS[kind];
  const resting = { recharging: [-1, 1], waving: [-1], lonely: [-1, 1] }[mood] ?? [];
  const front = mood === 'coding'
    ? `${laptop}<g class="typel">${paw(-24, -8, 0.8)}</g><g class="typer">${paw(24, -8, 0.8)}</g>`
    : foot(-19) + foot(19) + (mood === 'peckish' || mood === 'starving' ? bowl : '') + (mood === 'starving' ? growl : '');
  // Raised arms and the snack go over the head, so they aren't hidden behind it.
  const over = { waving: raise(1, 'wave'), hyped: raise(-1, 'cheerl') + raise(1, 'cheerr'), snacking: held(snack) }[mood] ?? '';
  const sad = ['peckish', 'starving', 'lonely'].includes(mood) ? brows(ex, ey - 17) : '';
  const tears = mood === 'lonely' ? tear(ex + 4, ey + 17) : '';
  const eye = (side) => `<g transform="translate(${side * ex} ${ey})">${EYES[mood]}</g>`;

  return `${mood === 'recharging' ? cable : ''}<g class="body">${tail}<path d="${BODY}" fill="url(#fur)"/>${belly}
${resting.map((side) => paw(side * 33, -30, 1.1)).join('')}${mood === 'coding' ? '' : collar}${front}</g>
<g class="head">${behind}
<path d="${HEAD}" fill="url(#fur)"/><path d="${HAIRS}" fill="none" stroke="url(#limb)" stroke-opacity=".75" stroke-width="1.3" stroke-linecap="round"/>
${face}${eye(-1)}${eye(1)}${sad}${MOUTH[mood]}${tears}</g>${over}`;
}
