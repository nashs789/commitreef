// 커밋 수족관. 활동한 날마다 손님 물고기가 한 마리 들어오고, 언어와 활동 기록에 맞는 주민이 산다.
import type { Day, Profile } from '../github.ts';
import { computeStats, rng } from '../stats.ts';
import { Art, f1 } from '../aquarium/draw.ts';
import { TIERS } from '../aquarium/fish.ts';
import { SPRITE_CSS, sprite, spriteDefs } from '../aquarium/sprites.ts';
import { farReef, jellyfish, kelp, reef } from '../aquarium/reef.ts';
import { castOf, type Morph } from '../aquarium/cast.ts';
import { FRIENDS, isTinted, walksSideways, type Resident } from '../aquarium/residents.ts';
import { hourIn } from './room.ts';
import { years } from './kit.ts';

export { TIERS };
const W = 800, H = 400, SURFACE = 40, FLOOR = 330, GUEST_DAYS = 14;
const floorShadow = '<ellipse cy="26" rx="64" ry="9" fill="#020a16" opacity=".35"/>';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

type Variant = 'normal' | 'gold' | 'glow';
export type Catch = { date: string; count: number; tier: number; kind: number; variant: Variant };
/** 아이디와 날짜가 시드라서 같은 날의 물고기는 언제 봐도 같다. */
export function catchOf(login: string, d: Day): Catch | null {
  if (d.count < 1) return null;
  const r = rng(`${login.toLowerCase()}:${d.date}`), kind = r() < 0.5 ? 0 : 1, v = r();
  return { date: d.date, count: d.count, tier: TIERS.findLastIndex((t) => d.count >= t.min), kind, variant: v < 0.03 ? 'gold' : v < 0.06 ? 'glow' : 'normal' };
}
const speciesOf = (c: Catch) => TIERS[c.tier].species[c.kind];

/** 개체 색감. 어종과 언어를 알아볼 수 있을 만큼만 바꾼다. 채도, 밝기, 붉은 기 */
const MORPH: Record<Exclude<Morph, 'normal'>, [number, number, number]> = { deep: [1.25, 0.8, 0], pale: [0.72, 1.2, 0], warm: [1.05, 1.02, 0.13] };
function morphFilter(m: Exclude<Morph, 'normal'>) {
  const [sat, light, warm] = MORPH[m];
  return `<filter id="m-${m}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="${sat}"/><feComponentTransfer><feFuncR type="linear" slope="${light + warm}"/><feFuncG type="linear" slope="${light}"/><feFuncB type="linear" slope="${+(light - warm * 1.6).toFixed(2)}"/></feComponentTransfer></filter>`;
}

const LIGHT = {
  day: { sky: ['#eaf7fb', '#b9e2ee'], water: ['#7fd3dc', '#2f94b4', '#125a86', '#0a3558'], far: ['#2f86a6', '#1d6a8e'], rock: ['#5a6f7c', '#1b2f42'], ray: 0.2, kelp: ['#5d8f58', '#33633f'], veil: '#2b86aa', dark: 0 },
  dusk: { sky: ['#ffe2bd', '#f7a58a'], water: ['#e9a08d', '#9a7396', '#4b4c80', '#1f2a55'], far: ['#7a6592', '#54507f'], rock: ['#6d6072', '#262a48'], ray: 0.17, kelp: ['#6d7a56', '#3d4d4a'], veil: '#72638f', dark: 0.06 },
  night: { sky: ['#0d1633', '#23366a'], water: ['#24508a', '#143363', '#0b2147', '#06122b'], far: ['#173c69', '#102b52'], rock: ['#34486a', '#0c1a33'], ray: 0.07, kelp: ['#2f6257', '#1c4344'], veil: '#12305c', dark: 0.2 },
} as const;

const CSS = `text{font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
@keyframes sw{0%{transform:translateX(var(--a))}47.4%,50%{transform:translateX(var(--b))}97.4%,100%{transform:translateX(var(--a))}}
.sw{animation:sw 30s ease-in-out infinite}
${SPRITE_CSS}
@keyframes bb{50%{transform:translateY(8px)}}.bb{animation:bb 6s ease-in-out infinite}
@keyframes gl{50%{opacity:.5}}.gl{animation:gl 3s ease-in-out infinite}
@keyframes ry{50%{transform:skewX(-6deg);opacity:.6}}.ry{animation:ry 12s ease-in-out infinite}
@keyframes wd{0%,100%{transform:skewX(-4deg)}50%{transform:skewX(5deg)}}.wd{transform-box:fill-box;transform-origin:50% 100%;animation:wd 6s ease-in-out infinite}
@keyframes up{0%{transform:translate(0,0);opacity:0}8%{opacity:.8}50%{transform:translate(5px,-145px)}90%{opacity:.5}100%{transform:translate(-3px,-285px);opacity:0}}.up{animation:up 10s linear infinite}
@keyframes wk{0%,8%,100%{transform:translateX(var(--a))}46%,58%{transform:translateX(var(--b))}}.wk{animation:wk 26s linear infinite}@keyframes wf{0%{transform:scaleX(1)}52%{transform:scaleX(-1)}}.wf{animation:wf 26s steps(1) infinite}
@keyframes dl{0%{transform:translate(-120px,150px) rotate(-8deg)}12%{transform:translate(180px,104px) rotate(-4deg)}24%{transform:translate(480px,120px) rotate(9deg)}38%,100%{transform:translate(930px,190px) rotate(6deg)}}.dl{animation:dl 46s linear -4s infinite}
@keyframes wv{to{transform:translateX(-200px)}}.wv{animation:wv 12s linear infinite}
@keyframes jf{50%{transform:translateY(-30px)}}.jf{animation:jf 11s ease-in-out infinite}@keyframes jp{50%{transform:scale(.88,1.08)}}.jp{animation:jp 2.8s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){*{animation-play-state:paused!important}}`;

export function aquarium(p: Profile, now: Date, tz: string) {
  const hour = hourIn(tz, now);
  return tank(p, hour < 6 || hour >= 19 ? 'night' : hour < 8 || hour >= 17 ? 'dusk' : 'day');
}

export function tank(p: Profile, time: keyof typeof LIGHT) {
  const s = computeStats(p), r = rng(`tank:${p.login}`), a = new Art('g'), c = LIGHT[time];
  const dim = c.dark + Math.min(0.24, Math.max(0, s.idleDays - 2) * 0.04); // 쉬는 동안 바다가 고요하고 어두워진다

  // 물고기: 어종마다 이미지를 한 번만 넣고 <use> 로 불러온다.
  const sheets = new Map<string, { css: string; defs: string }>();
  const place = (f: Catch, phase: number, time?: string) => {
    const sp = speciesOf(f);
    if (!sheets.has(sp.key)) sheets.set(sp.key, spriteDefs(sp.key));
    const img = sprite(sp.key, [0.62, 0.95, 1.25, 2.9, 3.6][f.tier], phase, time);
    return f.variant === 'normal' ? img : `<ellipse class="gl" rx="150" ry="95" fill="url(#h${f.variant})"/><g filter="url(#${f.variant})">${img}</g>`;
  };
  const all = p.days.slice(-GUEST_DAYS).map((d) => catchOf(p.login, d)).filter((x) => x !== null), newest = all.at(-1);
  type Swimmer = { z: number; svg: string };
  const swimmers: Swimmer[] = [];
  /** 좌우로 오가는 생물 하나. extra 는 같은 몸짓으로 따라다니는 작은 물고기 */
  const cruise = (o: { z: number; y: number; lo: number; hi: number; dur: number; delay: number; scale: number; seed: string }, img: (phase: number, t: string) => string, extra?: (t: string) => string) => {
    const q = rng(o.seed), t = `animation-duration:${f1(o.dur)}s;animation-delay:-${f1(o.delay)}s`;
    swimmers.push({ z: o.z, svg: `<g class="sw" style="--a:${f1(o.lo)}px;--b:${f1(o.hi)}px;${t}"><g transform="translate(0 ${f1(o.y)})"><g class="bb" style="animation-delay:-${f1(q() * 6)}s"><g transform="scale(${o.scale.toFixed(3)})">${img(q() * 3, t)}</g></g>${extra?.(t) ?? ''}</g></g>` });
  };
  const art = (sp: Resident, phase: number, t?: string) => {
    if (!sheets.has(sp.key)) sheets.set(sp.key, spriteDefs(sp.key));
    return sprite(sp.key, sp.beat, phase, t);
  };
  // 청소놀래기는 가장 큰 물고기 곁을 따라다닌다.
  const cast = castOf(p), past = all.slice(0, -1).reverse(), host = past.reduce((m, f, i) => (f.tier > (past[m]?.tier ?? -1) ? i : m), -1);
  const cleaners = (size: number) => (t: string) => Array.from({ length: cast.wrasses }, (_, i) => `<g transform="translate(${f1([0.12, -0.2, 0.3][i] * size)} ${f1([0.24, -0.2, -0.17][i] * Math.min(size, 170))})"><g class="bb" style="animation-duration:${f1(2.6 + i * 0.7)}s"><g transform="scale(${FRIENDS.wrasse.size / 200})">${art(FRIENDS.wrasse, i * 0.2, t)}</g></g></g>`).join('');

  // 손님: 활동한 날마다 한 마리
  const seen = [0, 0, 0, 0, 0];
  past.forEach((f, i) => {
    const sp = speciesOf(f), q = rng(`swim:${p.login}:${f.date}`), n = seen[f.tier]++, school = f.tier === 0, giant = f.tier === 4;
    // 큰 물고기가 많아도 화면을 가리지 않게 두 번째부터는 멀리 보낸다.
    const z = giant ? [0.34, 0.16, 0.05][n] ?? 0.02 : school ? 0.3 + q() * 0.7 : 0.2 + ((n * 0.38 + q() * 0.3) % 0.8);
    const scale = (sp.size / 200) * (giant ? 0.62 + z * 0.9 : 0.68 + z * 0.5), half = scale * 100;
    const y = school ? 112 + ((n * 37) % 74) + q() * 10 : giant ? [116, 196, 88][n] ?? 90 + q() * 120 : 84 + ((n * 0.618 + f.tier * 0.27 + q() * 0.12) % 1) * 168;
    const dur = school ? 34 : (30 + f.tier * 11 + q() * 10) / (0.7 + z * 0.4), delay = school ? 6 + (n % 5) * 0.55 + q() * 0.5 : dur * ((n * 0.37 + f.tier * 0.21 + q() * 0.1) % 1);
    const lo = school ? 50 + ((n * 29) % 96) : half * 0.5 + q() * 80, hi = school ? lo + 560 : W - half * 0.5 - q() * 80;
    cruise({ z, y, lo, hi, dur, delay, scale, seed: `bob:${p.login}:${f.date}` }, (phase, t) => place(f, phase, t), i === host ? cleaners(scale * 200) : undefined);
  });

  // 주민: 언어마다 한 종. 같은 종은 느슨하게 무리 짓는다.
  let floor = '', walkers = 0;
  cast.languages.forEach((l, i) => {
    const sp = l.species, look = l.look, q = rng(`home:${p.id}:${l.language}`), dur = (40 + i * 7 + q() * 8) / look.pace, start = dur * ((0.16 + i * 0.31 + q() * 0.1) % 1), tinted = isTinted(sp);
    const tone = tinted ? `lang${i}` : look.morph === 'normal' ? '' : `m-${look.morph}`;
    const draw = (phase: number, t?: string) => (tone ? `<g filter="url(#${tone})">${art(sp, phase, t)}</g>` : art(sp, phase, t));
    for (let n = 0; n < l.count; n++) {
      if (sp.home === 'sand') {
        const x = [205, 440, 600][i] + [0, 1, -1][n] * (sp.key === 'gardeneel' ? 26 : 78) + q() * 8, k = (sp.size / 200) * look.size * [1.1, 0.88, 0.96][n];
        floor += `<g transform="translate(${f1(x)} ${f1(sp.key === 'gardeneel' ? 343 + n * 2 : 330 + n * 6)}) scale(${k.toFixed(3)})">${draw(q() * 3)}</g>`;
        continue;
      }
      if (sp.home === 'floor') {
        const delay = `animation-delay:-${f1(q() * 20)}s`, k = (sp.size / 200) * 1.15 * look.size;
        const x = [250, 470, 590, 110, 360, 535][walkers++] + q() * 20;
        floor += `<g class="wk" style="--a:${f1(x)}px;--b:${f1(x + 34 + q() * 20)}px;${delay}"><g transform="translate(0 ${f1(339 + n * 3)}) scale(${k.toFixed(3)})">${floorShadow}<g${walksSideways(sp) ? '' : ` class="wf" style="${delay}"`}>${draw(q() * 2)}</g></g></g>`;
        continue;
      }
      const big = sp.home === 'open', z = big ? 0.3 - n * 0.1 : 0.62 + ((n * 0.17 + i * 0.1) % 0.3), scale = (sp.size / 200) * look.size * (0.92 + z * 0.22) * (1 - n * 0.09), half = scale * 100;
      const y = (sp.home === 'low' ? 244 + i * 8 + n * 23 : big ? 134 + n * 44 : [122, 208, 168][i] + [0, 25, -23][n]) + look.depth * 8;
      cruise({ z, y, lo: half * 0.6 + n * 26 + q() * 14, hi: W - half * 0.6 - n * 22 - q() * 14, dur, delay: start + n * 2.7, scale, seed: `rb:${p.login}:${i}:${n}` }, draw, host < 0 && i === 0 && n === 0 ? cleaners(scale * 200) : undefined);
    }
  });
  if (cast.legend) { const sp = cast.legend, k = sp.size / 200; cruise({ z: 0.19, y: sp.key === 'coelacanth' ? 232 : 158, lo: 105, hi: W - 105, dur: 74, delay: 74 * 0.3, scale: k, seed: `lg:${p.login}` }, (ph, t) => art(sp, ph, t)); }
  if (cast.dolphin) swimmers.push({ z: 0.1, svg: `<g class="dl"><g transform="scale(${FRIENDS.dolphin.size / 200})">${art(FRIENDS.dolphin, 0)}</g></g>` });
  if (cast.sardines) {
    // 떼는 한 덩어리로 오가고, 각자는 조금씩 어긋난 박자로 헤엄친다.
    const q = rng(`school:${p.login}`), t = 'animation-duration:52s;animation-delay:-20s'; let fish = '';
    for (let i = 0; i < cast.sardines; i++) { const a = i * 2.4, d = Math.sqrt(i + 0.4) * 1.0; fish += `<g transform="translate(${f1(Math.cos(a) * d * 14 + q() * 5)} ${f1(Math.sin(a) * d * 4.6 + q() * 3)}) scale(${(FRIENDS.sardine.size / 200 * (0.85 + q() * 0.3)).toFixed(3)})">${art(FRIENDS.sardine, q())}</g>`; }
    swimmers.push({ z: 0.45, svg: `<g class="sw" style="--a:90px;--b:710px;${t}"><g transform="translate(0 78)"><g class="bb"><g class="fp" style="${t}">${fish}</g></g></g></g>` });
  }
  swimmers.sort((x, y) => x.z - y.z);

  // 바닥에 사는 친구들
  const sit = (sp: Resident, x: number, y: number, rot = 0, k = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${(sp.size / 200 * k).toFixed(3)} ${Math.abs(sp.size / 200 * k).toFixed(3)})">${art(sp, x % 3)}</g>`;
  for (let i = 0; i < cast.starfish; i++) floor += sit(FRIENDS.starfish, [92, 318, 520, 214, 640][i], [341, 344, 341, 345, 343][i], [-14, 22, 8, -30, 40][i], [1, 0.86, 1.05, 0.8, 0.92][i]);
  for (let i = 0; i < cast.shrimps; i++) floor += sit(FRIENDS.shrimp, [168, 574][i], [338, 337][i]);

  const layer = (from: number, to: number) => `<g clip-path="url(#sea)">${swimmers.filter((f) => f.z >= from && f.z < to).map((f) => f.svg).join('')}</g>`;
  // 층 사이에 물빛 막을 깔면 멀리 있는 물고기일수록 푸르게 잠긴다.
  const veil = (o: number) => `<rect y="${SURFACE}" width="${W}" height="${H}" fill="${c.veil}" opacity="${o}"/>`;

  let entry = '', line = '', css = CSS;
  if (newest) {
    const sp = speciesOf(newest), big = (sp.size / 200) * (newest.tier === 4 ? 0.85 : 1.2), small = Math.min(big, 0.27), hang = SURFACE + 2, m = hang - 97 * small;
    const at = (x: number, y: number, rot: number, k: number) => `transform:translate(${x}px,${f1(y)}px) rotate(${rot}deg) scale(${+k.toFixed(3)})`;
    css += `@keyframes en{0%{${at(400, -80, -90, small)}}11%,18%{${at(400, hang, -90, small)}}23%{${at(404, SURFACE + 58, -58, small)}}34%{${at(446, 196, 8, big)}}88%,100%{${at(1010, 150, -3, big)}}}.en{animation:en 24s ease-in-out infinite}
@keyframes ln{0%{transform:translateY(-122px)}11%,18%{transform:translateY(0)}25%,100%{transform:translateY(-122px)}}.ln{animation:ln 24s ease-in-out infinite}
@keyframes sp{0%,19.5%{transform:scale(.1);opacity:0}20.5%{transform:scale(.5);opacity:.9}28%,100%{transform:scale(1.7);opacity:0}}.sp{transform-origin:400px ${SURFACE}px;animation:sp 24s linear infinite}`;
    line = `<g class="ln"><path d="M400.5-140V${f1(m - 5)}" stroke="#fff" stroke-width=".8" stroke-opacity=".8"/><path d="M400.5 ${f1(m - 5)}v6a3.2 3.2 0 0 1-6.4 0l1.5 1.3" stroke="#dfe8ee" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>` + `<g class="sp" fill="none" stroke="#fff"><ellipse cx="400" cy="${SURFACE}" rx="34" ry="4.5" stroke-width="1.4"/><ellipse cx="400" cy="${SURFACE}" rx="20" ry="2.6" stroke-width="1"/></g><g class="sp" fill="#fff"><circle cx="384" cy="${SURFACE - 14}" r="1.8"/><circle cx="391" cy="${SURFACE - 22}" r="1.3"/><circle cx="409" cy="${SURFACE - 20}" r="1.6"/><circle cx="417" cy="${SURFACE - 12}" r="1.2"/><circle cx="401" cy="${SURFACE - 27}" r="1"/></g>`;
    entry = `<g class="en">${place(newest, 0)}</g>`;
  }

  // 물과 빛
  const w = c.water;
  let back = `<rect width="${W}" height="${SURFACE + 8}" fill="${a.linear([0, 0], [0, SURFACE], [[0, c.sky[0]], [1, c.sky[1]]])}"/>`;
  if (time === 'night') { back += '<circle cx="668" cy="19" r="8" fill="#fff6dc"/><circle cx="668" cy="19" r="15" fill="#fff6dc" opacity=".12"/>'; for (let i = 0; i < 22; i++) back += `<circle cx="${f1(r() * W)}" cy="${f1(r() * 30)}" r="${f1(0.4 + r() * 0.6)}" fill="#fff" opacity=".8"/>`; }
  back += `<rect y="${SURFACE}" width="${W}" height="${H}" fill="${a.linear([0, SURFACE], [0, H], [[0, w[0]], [0.24, w[1]], [0.62, w[2]], [1, w[3]]])}"/><ellipse cx="400" cy="${SURFACE}" rx="430" ry="190" fill="url(#sun)" clip-path="url(#sea)"/>`;
  back += farReef(`f1${p.login}`, W, 316, c.far[0], 62);
  let rays = '';
  for (let i = 0; i < 9; i++) { const x = 40 + i * 88 + r() * 40, ww = 8 + r() * 26; rays += `<path class="ry" style="transform-origin:${f1(x)}px ${SURFACE}px;animation-delay:-${f1(i * 1.7)}s" d="M${f1(x)} ${SURFACE}h${f1(ww)}L${f1(x + ww * 2.4 - 74)} 350H${f1(x - 100)}z" fill="url(#ray)"/>`; }
  const rf = reef(a, years(p).slice(-8), p.login, W, H, FLOOR, [c.rock[0], c.rock[1]], cast.anemones);
  for (const key of rf.images) sheets.set(key, spriteDefs(key));

  let motes = '';
  for (let i = 0; i < 46; i++) motes += `<circle cx="${f1(r() * W)}" cy="${f1(60 + r() * 270)}" r="${f1(0.4 + r() * 0.9)}" fill="${time === 'night' ? '#9ffbe6' : '#fff'}" opacity="${f1(0.2 + r() * 0.4)}"${i % 3 ? '' : ` class="gl" style="animation-delay:-${f1(r() * 3)}s"`}/>`;
  let bubbles = '';
  for (let i = 0; i < 14; i++) { const x = [118, 392, 655][i % 3] + r() * 26, q = 1 + r() * 2.6; bubbles += `<g class="up" style="animation-delay:-${f1(r() * 10)}s;animation-duration:${f1(8 + r() * 6)}s"><circle cx="${f1(x)}" cy="330" r="${f1(q)}" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".7" stroke-width=".7"/><circle cx="${f1(x - q * 0.35)}" cy="${f1(330 - q * 0.35)}" r="${f1(q * 0.22)}" fill="#fff"/></g>`; }

  const jn = s.idleDays >= 3 ? Math.min(4, 1 + Math.floor(s.idleDays / 3)) : time === 'night' ? 1 : 0;
  let jelly = '';
  for (let i = 0; i < jn; i++) jelly += `<g transform="translate(${[212, 588, 402, 90][i]} ${[128, 170, 104, 190][i]}) rotate(${[-8, 10, 4, -12][i]}) scale(${[0.95, 0.7, 0.52, 0.6][i]})"><g class="jf" style="animation-delay:-${i * 2.9}s"><circle r="70" cy="-8" fill="url(#hj)"/><use href="#jelly"/></g></g>`;
  const jellyDef = jn ? `<g id="jelly">${jellyfish(a)}</g>` : '';

  let wave = `M0 ${SURFACE}`;
  for (let i = 0; i < 10; i++) wave += 'q25-4 50 0t50 0';
  const surface = `<g class="wv"><path d="${wave}V${SURFACE + 7}H0z" fill="#fff" opacity=".16"/><path d="${wave}" stroke="#fff" stroke-width="1.2" stroke-opacity=".75" fill="none"/></g>`;

  // 병합된 PR: 상자 → 상자를 지키는 문어 → 금화가 든 열린 상자
  const wood = (x: string, y: string) => a.linear([0, -17], [0, 14], [[0, x], [1, y]]);
  const lid = cast.chest === 2 ? `<g transform="translate(-1 -4) rotate(-24 -21 0)"><path d="M-21-3C-21-20 21-20 21-3z" fill="${wood('#7a5436', '#3a2417')}"/><path d="M-16-14v11M16-14v11" stroke="#b99655" stroke-width="2.6"/></g><path d="M-20-3Q-14-11-7-8Q0-14 7-8Q14-11 20-3z" fill="#f2b92e"/><g fill="#ffe07a" stroke="#a8740e" stroke-width=".6"><circle cx="-12" cy="-6" r="3"/><circle cx="-4" cy="-8" r="3"/><circle cx="4" cy="-7.5" r="3"/><circle cx="12" cy="-6" r="3"/><circle cx="0" cy="-5" r="3"/><circle cx="-25" cy="13" r="2.6"/><circle cx="-31" cy="14.5" r="2.4"/></g><circle class="gl" cx="4" cy="-10" r="1.6" fill="#fff"/>` : `<path d="M-21-5C-21-20 21-20 21-5z" fill="${wood('#8a6242', '#4b301f')}"/><path d="M-16-15v11M16-15v11" stroke="#b99655" stroke-width="2.6"/>`;
  const chest = cast.chest ? `<g transform="translate(768 349) rotate(-6) scale(.9)"><ellipse cy="15" rx="30" ry="4" fill="#020a16" opacity=".4"/>${lid}<path d="M-22-3H22V14H-22z" fill="${a.linear([0, -3], [0, 14], [[0, '#6d482e'], [1, '#33211a']])}"/><path d="M-22 2.5H22M-22 8H22" stroke="#20130d" stroke-width=".8" stroke-opacity=".6"/><path d="M-22-3H22" stroke="#ffdf8a" stroke-width="1.6"/><path d="M-16-3v17M16-3v17" stroke="#b99655" stroke-width="2.6"/><path d="M-3.5-5h7v8h-7z" fill="#d8b365"/><circle cy="-1.2" r="1.2" fill="#2a1a10"/></g>` : '';
  if (cast.octopus) floor += sit(FRIENDS.octopus, 712, 333);

  // 희귀종이 살면 이름을 보여준다. 아이디가 길어 자리가 없으면 언어부터 뺀다.
  const rare = cast.languages.find((l) => l.rare)?.species.name;
  const facts = [all.length ? `${all.length} fish in ${GUEST_DAYS} days` : `last ${GUEST_DAYS} days`, cast.languages.map((l) => l.language).join(', '), rare ? `★ ${rare}` : ''].filter(Boolean);
  while (facts.length > 1 && p.login.length * 9 + facts.join(' · ').length * 6.3 > 520) facts.splice(1, 1);
  const left = esc(facts.join(' · '));
  const date = newest ? new Date(newest.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : '';
  const tag = { normal: '', gold: 'Golden ', glow: 'Glowing ' }[newest?.variant ?? 'normal'];
  const name = newest ? (tag ? tag + speciesOf(newest).name.toLowerCase() : speciesOf(newest).name) : '';
  const right = newest ? `${name}, ${date}` : 'A quiet sea';
  const label = `<rect y="${H - 78}" width="${W}" height="78" fill="${a.linear([0, H - 78], [0, H], [[0, '#020b18', 0], [1, '#020b18', 0.82]])}"/>${rf.labels}<text x="20" y="${H - 14}" font-size="14" font-weight="650" fill="#fff">${esc(p.login)}<tspan dx="9" font-size="11.5" font-weight="400" fill="#c4dde6">${left.replace(/★.*/, '<tspan font-weight="650" fill="#ffd97a">$&</tspan>')}</tspan></text><text x="${W - 20}" y="${H - 14}" text-anchor="end" font-size="11.5" fill="#c4dde6">${newest ? 'Latest catch ' : ''}<tspan font-weight="650" fill="#fff">${right}</tspan></text>`;

  // 황금·야광 변종은 명암을 유지한 채 색만 바꾼다.
  const tint = (id: string, lo: number[], mid: number[], hi: number[]) => `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>${['R', 'G', 'B'].map((ch, i) => `<feFunc${ch} type="table" tableValues="${lo[i]} ${mid[i]} ${hi[i]}"/>`).join('')}</feComponentTransfer></filter>`;
  const halo = (id: string, col: string, o: number) => `<radialGradient id="${id}"><stop stop-color="${col}" stop-opacity="${o}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
  const variants = new Set(all.map((f) => f.variant));
  const extra = (variants.has('gold') ? tint('gold', [0.3, 0.14, 0], [0.93, 0.62, 0.12], [1, 0.96, 0.72]) + halo('hgold', '#ffd97a', 0.4) : '') + (variants.has('glow') ? tint('glow', [0, 0.2, 0.34], [0.1, 0.78, 0.76], [0.86, 1, 0.95]) + halo('hglow', '#6fffe4', 0.5) : '') + [...new Set(cast.languages.filter((l) => !isTinted(l.species)).map((l) => l.look.morph))].map((m) => (m === 'normal' ? '' : morphFilter(m))).join('') + cast.languages.map((l, i) => { if (!isTinted(l.species)) return ''; const v = [1, 3, 5].map((k) => parseInt(l.color.slice(k, k + 2), 16) / 255); return tint(`lang${i}`, v.map((x) => +(x * 0.12).toFixed(3)), v.map((x) => +(x * 0.8).toFixed(3)), v.map((x) => +(0.55 + x * 0.45).toFixed(3))); }).join('');
  const body = `${back}${layer(0, 0.2)}${veil(0.34)}${farReef(`f2${p.login}`, W, 334, c.far[1], 44)}${rays}${layer(0.2, 0.55)}${veil(0.13)}${kelp(20, 372, 170, 'k1', [c.kelp[0], c.kelp[1]], 0)}${kelp(784, 372, 150, 'k2', [c.kelp[0], c.kelp[1]], 2)}${rf.svg}${chest}${floor}${dim ? `<rect width="${W}" height="${H}" fill="#04102a" opacity="${dim.toFixed(2)}"/>` : ''}${motes}<g clip-path="url(#sea)">${jelly}</g>${layer(0.55, 9)}${line}${entry}${bubbles}${surface}${label}<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="13.5" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.5"/>`;
  const ray = `<linearGradient id="ray" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="${c.ray}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const title = `${esc(p.login)} aquarium: ${left}. ${right}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}"><title>${title}</title><style>${css}${[...sheets.values()].map((x) => x.css).join('')}</style><defs>${a.defs}${ray}${halo('sun', '#fff', time === 'night' ? 0.08 : 0.3)}${halo('hj', '#cbbcff', 0.35)}${extra}${jellyDef}${[...sheets.values()].map((x) => x.defs).join('')}<clipPath id="tank"><rect width="${W}" height="${H}" rx="14"/></clipPath><clipPath id="sea"><rect y="${SURFACE}" width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#tank)">${body}</g></svg>`;
}
