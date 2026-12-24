// The profile card: a grainy gradient, your name, a week of bamboo, and a plush toy.
import { fontFace, measure } from './font.mjs';
import { TOYS, leaf, toy } from './toy.mjs';

const W = 840;
const H = 290;
const GROUND = 240;
const TOY = { x: 692, scale: 0.8 };
const GROVE = { x: 446, step: 18 };
const ENTER = 1.7; // seconds the roll-in takes

const THEMES = {
  dark: {
    base: ['#10151a', '#121420'],
    washes: ['#1f8f74', '#3563c9', '#6b4bc4', '#c9566b'],
    strength: [0.62, 0.6, 0.55, 0.42],
    text: '#f3f5ef', soft: '#c3cbd0', dim: '#8b959f',
    bubble: '#d5f7e8', bubbleText: '#12281f', firefly: '#b9ffe2', shadow: 0.5, grain: [0.3, 0.2],
  },
  light: {
    base: ['#f7f4ec', '#f1f0f4'],
    washes: ['#7fdcb8', '#8fbdf8', '#bda6f5', '#ffb09a'],
    strength: [0.75, 0.8, 0.7, 0.65],
    text: '#1c2430', soft: '#47525f', dim: '#66717d',
    bubble: '#1d2a33', bubbleText: '#effff8', firefly: '#ffffff', shadow: 0.24, grain: [0.22, 0.3],
  },
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

const stops = (list) => list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a === 1 ? '' : ` stop-opacity="${a}"`}/>`).join('');
const linear = (id, dir, list) => `<linearGradient id="${id}" x1="${dir[0]}" y1="${dir[1]}" x2="${dir[2]}" y2="${dir[3]}">${stops(list)}</linearGradient>`;
const radial = (id, attrs, list) => `<radialGradient id="${id}" ${attrs}>${stops(list)}</radialGradient>`;

function defs(theme, { fur, limb, accent }) {
  const [dark, light] = theme.grain;
  const speck = (rgb, channel, gain, bias, name) => {
    const row = [0, 0, 0, 0];
    row[channel] = gain;
    return `<feColorMatrix in="n" values="0 0 0 0 ${rgb} 0 0 0 0 ${rgb} 0 0 0 0 ${rgb} ${row.join(' ')} ${bias}" result="${name}"/>`;
  };
  return [
    `<clipPath id="card"><rect width="${W}" height="${H}" rx="22"/></clipPath>`,
    `<clipPath id="wipe"><rect class="enter" x="-200" width="${TOY.x + 200}" height="${H}"/></clipPath>`,
    linear('base', [0, 0, 1, 1], [[0, theme.base[0]], [1, theme.base[1]]]),
    ...theme.washes.map((c, i) => radial(`wash${i}`, '', [[0, c, theme.strength[i]], [0.45, c, theme.strength[i] * 0.45], [1, c, 0]])),
    `<filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".83" numOctaves="2" seed="7" result="n"/>${speck(0, 0, dark, -0.5 * dark, 'd')}${speck(1, 1, -light, 0.5 * light, 'l')}<feMerge><feMergeNode in="d"/><feMergeNode in="l"/></feMerge></filter>`,
    // The toy: its own fur, then the parts every toy shares.
    radial('fur', 'cx=".42" cy=".25" r=".9"', [[0, fur[0]], [0.5, fur[1]], [0.82, fur[2]], [1, fur[3]]]),
    radial('limb', 'cx=".35" cy=".25" r=".95"', [[0, limb[0]], [0.5, limb[1]], [1, limb[2]]]),
    linear('accent', [0, 0, 0, 1], [[0, accent[0]], [1, accent[1]]]),
    radial('bead', 'cx=".4" cy=".3" r=".8"', [[0, '#3b3450'], [0.6, '#15111f'], [1, '#0a0811']]),
    radial('gold', 'cx=".35" cy=".3" r=".85"', [[0, '#fff0b8'], [0.5, '#ffcb57'], [1, '#d98c26']]),
    linear('ribbon', [0, 0, 1, 0], [[0, '#4fc79a'], [0.5, '#8cecc6'], [1, '#4fc79a']]),
    radial('blush', '', [[0, '#ff7f95', 0.8], [1, '#ff7f95', 0]]),
    linear('leaf', [0, 0, 1, 1], [[0, '#a4f0b5'], [1, '#3fa878']]),
    linear('cane', [0, 0, 1, 0], [[0, '#4fb380'], [0.4, '#a5ebae'], [1, '#3c966c']]),
    linear('caneflat', [0, 0, 0, 1], [[0, '#4fb380'], [0.35, '#a5ebae'], [1, '#3c966c']]),
    linear('lid', [0, 0, 1, 1], [[0, '#dcd9ff'], [0.5, '#b3b0f2'], [1, '#8f93dc']]),
    radial('shade', '', [[0, '#04060c', theme.shadow], [1, '#04060c', 0]]),
  ].join('');
}

// One stalk per day, as tall as the day was busy. A quiet day is a sprout, not a gap.
function grove(week, theme, t) {
  const top = Math.max(...week.map((d) => d.count), 1);
  return week.map(({ date, count }, i) => {
    const x = GROVE.x + i * GROVE.step;
    const today = i === week.length - 1;
    const joints = count ? 1 + Math.round(Math.sqrt(count / top) * 4) : 0;
    const height = joints * 21;
    const canes = Array.from({ length: joints }, (_, j) => `<rect x="-4.5" y="${-(j + 1) * 21 + 1}" width="9" height="19.5" rx="3.4" fill="url(#cane)"/>`).join('');
    const tips = joints
      ? leaf(0, -height + 1, 19, -38) + leaf(0, -height + 1, 17, -146) + (joints > 2 ? leaf(3, -height + 34, 14, i % 2 ? -24 : -160) : '')
      : leaf(0, 0, 12, -45) + leaf(0, 0, 11, -138);
    const letter = 'SMTWTFS'[new Date(`${date}T00:00:00Z`).getUTCDay()];
    return `<g transform="translate(${x} ${GROUND})"${today ? '' : ' opacity=".82"'}><g class="grow" style="animation-delay:${(0.5 + i * 0.09).toFixed(2)}s"><g class="sway" style="animation-delay:${-i * 0.7}s">${canes}${tips}</g></g></g>`
      + t(today ? 'bold' : 'regular', letter, x, GROUND + 22, 11.5, today ? theme.text : theme.dim, 'middle');
  }).join('');
}

function bubble(text, theme, t) {
  // Long lines shrink so the bubble stays clear of the name.
  const size = Math.min(16, (16 * 178) / measure('semi', text, 16));
  const w = Math.ceil(measure('semi', text, size)) + 34;
  const right = TOY.x - 58;
  const x = right - w;
  const y = 76;
  return `<g class="say" style="transform-origin:${right}px ${y + 38}px"><path d="M${right - 26} ${y + 33}L${right + 7} ${y + 45}L${right - 8} ${y + 22}Z" fill="${theme.bubble}" stroke="${theme.bubble}" stroke-width="3" stroke-linejoin="round"/><rect x="${x}" y="${y}" width="${w}" height="36" rx="18" fill="${theme.bubble}"/>${t('semi', text, x + w / 2, y + 23.4, size, theme.bubbleText, 'middle')}</g>`;
}

const Z = (theme, t) => [[60, 148, 13], [73, 130, 17], [90, 108, 22]]
  .map(([dx, y, size], i) => `<g class="z" style="animation-delay:${i * 0.9}s">${t('bold', 'z', TOY.x + dx, y, size, theme.soft)}</g>`).join('');

const confetti = () => [[-84, 158, 20], [-46, 92, -60], [-14, 74, 130], [34, 82, 40], [70, 104, -20], [86, 150, 80], [98, 196, 160]]
  .map(([dx, y, angle], i) => `<g class="fall" style="animation-delay:${(-i * 0.53).toFixed(2)}s">${i % 2 ? leaf(TOY.x + dx, y, 14, angle) : `<circle cx="${TOY.x + dx}" cy="${y}" r="3.6" fill="${['#ffb09a', '#bda6f5', '#8fbdf8', '#ffd98a'][i / 2]}"/>`}</g>`).join('');

const fireflies = (theme) => [[410, 78], [438, 128], [596, 214], [776, 72], [800, 176], [356, 214]]
  .map(([x, y], i) => `<circle class="fly" style="animation-delay:${-i * 1.3}s" cx="${x}" cy="${y}" r="${i % 2 ? 1.6 : 2.2}" fill="${theme.firefly}"/>`).join('');

const MOTION = {
  recharging: '.head{animation:nod 4.6s ease-in-out infinite;transform:translateY(3px) rotate(5deg)}@keyframes nod{0%,100%{transform:translateY(2px) rotate(4deg)}50%{transform:translateY(5px) rotate(7deg)}}',
  snacking: '.head{animation:nibble 1.1s ease-in-out infinite}@keyframes nibble{0%,100%{transform:translateY(0)}50%{transform:translateY(2.5px) rotate(-1deg)}}',
  waving: '.head{transform:rotate(-5deg);animation:tilt 5s ease-in-out infinite}@keyframes tilt{0%,100%{transform:rotate(-5deg)}45%,60%{transform:rotate(4deg)}}',
  peckish: '.head{transform:rotate(-6deg);animation:plead 4.4s ease-in-out infinite}@keyframes plead{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(5deg)}}',
  starving: '.head{transform:translateY(2px);animation:weak 3.4s ease-in-out infinite}@keyframes weak{0%,100%{transform:translateY(1px) rotate(-2deg)}50%{transform:translateY(4px) rotate(2deg)}}',
  lonely: '.head{transform:translateY(3px) rotate(-4deg);animation:sigh 5s ease-in-out infinite}@keyframes sigh{0%,100%{transform:translateY(2px) rotate(-4deg)}50%{transform:translateY(5px) rotate(-2deg)}}',
  coding: '.head{animation:bob 1.6s ease-in-out infinite}@keyframes bob{0%,100%{transform:translateY(1px)}50%{transform:translateY(4px)}}',
  hyped: '.head{animation:jig 1.2s ease-in-out infinite}@keyframes jig{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}.hop{animation:hop 1.2s ENTERs infinite}@keyframes hop{0%,100%{transform:scale(1.04,.95);animation-timing-function:ease-out}42%{transform:translateY(-17px) scale(.98,1.03);animation-timing-function:ease-in}84%{transform:scale(1)}}'.replace('ENTER', ENTER),
};

function css(mood, droop) {
  const from = TOY.x + 120;
  const roll = 'cubic-bezier(.3,.25,.35,1)';
  const enter = mood === 'recharging'
    ? '.name{animation:fade 1.2s both ease-out}'
    : `.enter{animation:enter ${ENTER}s both ${roll}}@keyframes enter{from{transform:translateX(${-from}px)}}`
      + `.roll{transform-origin:0 -78px;animation:roll ${ENTER}s both ${roll}}@keyframes roll{from{transform:rotate(-1080deg)}}`
      + `.land{animation:land .55s ${ENTER - 0.08}s both ease-out}@keyframes land{0%{transform:scale(1)}30%{transform:scale(1.09,.88)}62%{transform:scale(.97,1.05)}100%{transform:scale(1)}}`;
  const later = mood === 'recharging' ? 0.8 : ENTER + 0.3;
  // Sad ears hang; half as far when it's only peckish.
  const sink = { peckish: 0.35, starving: 0.8, lonely: 1 }[mood];
  const ears = sink
    ? ['l', 'r'].map((side, i) => {
      const a = droop[i] * sink;
      return `.ear${side}{transform:rotate(${a}deg);animation:sag${side} 4.4s ease-in-out infinite}@keyframes sag${side}{0%,100%{transform:rotate(${a}deg)}50%{transform:rotate(${a * 1.08}deg)}}`;
    }).join('')
    : '.earl,.earr{animation:ear 6s ease-in-out infinite}.earr{animation-delay:-2.6s}';
  return `${enter}
@keyframes fade{from{opacity:0}}
.say{animation:say .5s ${later}s both cubic-bezier(.3,1.6,.5,1)}@keyframes say{from{transform:scale(0);opacity:0}}
.grow{animation:grow .9s both cubic-bezier(.3,1.35,.5,1)}@keyframes grow{from{transform:scaleY(0)}}
.sway{animation:sway 5.4s ease-in-out infinite}@keyframes sway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.8deg)}}
.body{animation:breathe 3.6s ease-in-out infinite}@keyframes breathe{50%{transform:scale(1.018,.978)}}
.head{transform-origin:0 -50px}
.earl,.earr{transform-origin:0 -110px}${ears}@keyframes ear{0%,86%,100%{transform:rotate(0)}89%,95%{transform:rotate(3deg)}92%{transform:rotate(-3deg)}}
.tail{transform-origin:20px -12px;animation:tail 2.2s ease-in-out infinite}@keyframes tail{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(8deg)}}
.blink{animation:blink 5.6s infinite}@keyframes blink{0%,44%,48%,90%,94%,100%{transform:scaleY(1)}46%,92%{transform:scaleY(.08)}}
.look{animation:look 7s ease-in-out infinite}@keyframes look{0%,30%,72%,100%{transform:translate(0,0)}36%,56%{transform:translate(-5px,2px)}78%,92%{transform:translate(4px,-3px)}}
.scan{animation:scan 2.4s ease-in-out infinite}@keyframes scan{0%{transform:translate(-4px,4px)}80%{transform:translate(4px,4px)}100%{transform:translate(-4px,4px)}}
.twinkle{animation:twinkle 1.2s ease-in-out infinite}@keyframes twinkle{50%{transform:scale(1.16) rotate(14deg)}}
.bell{transform-origin:0 -41px;animation:bell 2.8s ease-in-out infinite}@keyframes bell{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
.wave{animation:wave 2.6s ${later}s ease-in-out infinite}@keyframes wave{0%,56%,100%{transform:rotate(0)}10%,30%,48%{transform:rotate(17deg)}20%,40%{transform:rotate(-13deg)}}
.munch{transform-origin:35px -38px;animation:munch 1.1s ease-in-out infinite}@keyframes munch{50%{transform:translate(-2px,-1.5px) rotate(3deg)}}
.cheerl{animation:cheer 1.2s ease-in-out infinite}.cheerr{animation:cheer 1.2s ease-in-out infinite reverse}@keyframes cheer{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(11deg)}}
.typel,.typer{animation:type .34s ease-in-out infinite}.typer{animation-delay:-.17s}@keyframes type{50%{transform:translateY(-4.5px)}}
.chew{transform-origin:0 -66.5px;animation:chew .55s ease-in-out infinite}@keyframes chew{50%{transform:scale(.8,.35)}}
.beg{animation:beg 5s ease-in-out infinite}@keyframes beg{0%,40%,100%{transform:translate(0,0)}50%,88%{transform:translate(-3px,-2.5px)}}
.bowl{transform-origin:0 -12px;animation:bowl 2.2s ease-in-out infinite}@keyframes bowl{0%,60%,100%{transform:rotate(0)}70%,90%{transform:rotate(-5deg)}80%{transform:rotate(5deg)}}
.growl{animation:growl 1.8s ease-in-out infinite}.late{animation-delay:.25s}@keyframes growl{0%,100%{opacity:0}30%,60%{opacity:1}}
.tear{animation:tear 3.6s ease-in infinite}@keyframes tear{0%{transform:scale(.2);opacity:0}25%{transform:scale(1);opacity:1}50%{transform:translateY(0)}85%{transform:translateY(20px);opacity:1}100%{transform:translateY(26px);opacity:0}}
.snore{transform-origin:0 -66.5px;animation:chew 4.6s ease-in-out infinite}
.flow{animation:flow 1.5s linear infinite}@keyframes flow{to{stroke-dashoffset:-22}}
.z{animation:z 3.6s ease-in-out infinite}@keyframes z{0%{transform:translate(-10px,14px);opacity:0}35%{opacity:1}100%{transform:translate(8px,-16px);opacity:0}}
.fall{animation:fall 3.7s linear infinite}@keyframes fall{0%{transform:translateY(-34px);opacity:0}18%,75%{opacity:1}100%{transform:translate(-9px,64px);opacity:0}}
.fly{animation:fly 7.8s ease-in-out infinite}@keyframes fly{0%,100%{opacity:.1;transform:translate(0,0)}30%{opacity:.9}55%{opacity:.25;transform:translate(9px,-12px)}80%{opacity:.8}}
.w0{animation:drift 19s ease-in-out infinite}.w1{animation:drift 23s ease-in-out infinite reverse}.w2{animation:drift 27s ease-in-out infinite}.w3{animation:drift 21s ease-in-out infinite reverse}
@keyframes drift{0%,100%{transform:translate(0,0)}33%{transform:translate(-34px,14px)}66%{transform:translate(26px,-16px)}}
${MOTION[mood]}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
}

export async function cardSvg(config, state, mode) {
  const theme = THEMES[mode];
  const used = {};
  const t = (font, text, x, y, size, fill, anchor, spacing) => {
    used[font] = (used[font] ?? '') + text;
    return `<text class="${font}" x="${x}" y="${y}" font-size="${size}" fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ''}${spacing ? ` letter-spacing="${spacing}"` : ''}>${esc(text)}</text>`;
  };
  // Long names shrink to stay clear of the bamboo.
  const room = GROVE.x - 48 - 26;
  const fit = (font, text, size, spacing = 0) => Math.floor(Math.min(size, (size * room) / measure(font, text, size, spacing)) * 10) / 10;
  const { mood } = state;

  const washes = [[470, 330, 300, 190], [700, 170, 300, 230], [860, 330, 260, 200], [830, -20, 240, 170]]
    .map(([cx, cy, rx, ry], i) => `<ellipse class="w${i}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#wash${i})"/>`).join('');
  const total = `${state.weekTotal.toLocaleString('en-US')} this week  ·  ${state.yearTotal.toLocaleString('en-US')} this year`;

  const body = `<g clip-path="url(#card)"><rect width="${W}" height="${H}" fill="url(#base)"/>${washes}${fireflies(theme)}
<g class="name" clip-path="url(#wipe)">${t('bold', config.name, 46, 118, fit('bold', config.name, 58, -1.6), theme.text, '', -1.6)}
${t('regular', config.role, 48, 155, fit('regular', config.role, 19.5), theme.soft)}
${t('regular', config.now, 48, 182, fit('regular', config.now, 16.5), theme.dim)}</g>
${t('regular', total, 48, GROUND + 4, 14, theme.dim)}
${grove(state.week, theme, t)}
${mood === 'hyped' ? confetti() : ''}
<g class="enter"><g transform="translate(${TOY.x} ${GROUND + 6}) scale(${TOY.scale})"><ellipse cy="-1" rx="62" ry="9" fill="url(#shade)"/><g class="hop"><g class="land"><g class="roll">${toy(config.toy, mood)}</g></g></g></g></g>
${mood === 'recharging' ? Z(theme, t) : ''}
${bubble(state.says, theme, t)}
<rect width="${W}" height="${H}" filter="url(#grain)"/></g>`;

  const fonts = (await Promise.all(Object.entries(used).map(([key, text]) => fontFace(key, text)))).join('');
  const label = `${config.name}, ${config.role}. ${TOYS[config.toy].name} the ${config.toy} toy is ${mood} and says: ${state.says}. ${total}.`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
<style>${fonts}text{font-family:Card,system-ui,sans-serif;white-space:pre}.regular{font-weight:400}.semi{font-weight:600}.bold{font-weight:700}
${css(mood, TOYS[config.toy].droop)}</style>
<defs>${defs(theme, TOYS[config.toy])}</defs>
${body}
</svg>
`;
}
