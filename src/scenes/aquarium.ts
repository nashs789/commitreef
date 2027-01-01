// 커밋 수족관. 활동한 날마다 손님 물고기가 한 마리 들어오고, 언어와 활동 기록에 맞는 주민이 산다.
import type { Day, Profile } from '../github.ts';
import { computeStats, rng } from '../stats.ts';
import { Art, f1 } from '../aquarium/draw.ts';
import { TIERS } from '../aquarium/fish.ts';
import { SPRITE_CSS, bodyOf, fitSprite, sprite, spriteDefs } from '../aquarium/sprites.ts';
import { spread, type Lane, type Obstacle } from '../aquarium/spacing.ts';
import { farReef, kelp, reef } from '../aquarium/reef.ts';
import { castOf, type Morph } from '../aquarium/cast.ts';
import { FRIENDS, isTinted, walksSideways, type Resident } from '../aquarium/residents.ts';
import { em, signBoard, type Panel } from '../aquarium/panel.ts';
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
const entrySize = (c: Catch) => (speciesOf(c).size / 200) * (c.tier === 4 ? 0.85 : 1.2) * SWIM_SIZE;

/** 개체 색감. 어종과 언어를 알아볼 수 있을 만큼만 바꾼다. 채도, 밝기, 붉은 기 */
const MORPH: Record<Exclude<Morph, 'normal'>, [number, number, number]> = { deep: [1.25, 0.8, 0], pale: [0.72, 1.2, 0], warm: [1.05, 1.02, 0.13] };
function morphFilter(m: Exclude<Morph, 'normal'>) {
  const [sat, light, warm] = MORPH[m];
  return `<filter id="m-${m}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="${sat}"/><feComponentTransfer><feFuncR type="linear" slope="${light + warm}"/><feFuncG type="linear" slope="${light}"/><feFuncB type="linear" slope="${+(light - warm * 1.6).toFixed(2)}"/></feComponentTransfer></filter>`;
}

/** 종별 크기 미세 조정. 데이터가 정한 크기 순서는 유지하면서, 주민으로 크게 보이는
 * 카디널·옐로탱은 줄이고 작은 크기에서 묻히는 흰동가리·스톤피시는 키운다. */
const SIZE_TWEAK: Record<string, number> = { banggai: 0.86, cardinal: 0.86, yellowtang: 0.88, butterfly: 0.92, clown: 1.18, stonefish: 1.22, nautilus: 1.1, tetra: 1.15, anchovy: 1.1 };
/** 전체 크기. 헤엄치는 생물과 바닥에 사는 생물의 배율 */
const SWIM_SIZE = 0.82, FLOOR_SIZE = 0.9;
const tweak = (key: string, base = SWIM_SIZE) => (SIZE_TWEAK[key] ?? 1) * base;

/** 모든 생물에 공통으로 입히는 색보정. 스프라이트마다 다른 채도와 광원을
 * 같은 물빛으로 눌러 한 수조에 있는 느낌을 만든다. 산호는 한 단계 더 낮춘다. */
const TONE = `<filter id="tone" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.86"/><feComponentTransfer><feFuncR type="linear" slope="0.96" intercept="0.01"/><feFuncG type="linear" slope="1" intercept="0.02"/><feFuncB type="linear" slope="1.04" intercept="0.03"/></feComponentTransfer></filter>`;
const REEF_TONE = `<filter id="reefTone" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.8"/><feComponentTransfer><feFuncR type="linear" slope="0.96"/><feFuncG type="linear" slope="0.97"/><feFuncB type="linear" slope="1"/></feComponentTransfer></filter>`;
/** 먼 층은 살짝 흐리고 채도를 낮춰 앞층과 분리한다. */
const FAR = `<filter id="far" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0.7" result="b"/><feColorMatrix in="b" type="saturate" values="0.85"/></filter>`;

const LIGHT = {
  day: { sky: ['#eaf7fb', '#b9e2ee'], water: ['#7fd3dc', '#2f94b4', '#125a86', '#0a3558'], far: ['#2f86a6', '#1d6a8e'], rock: ['#5a6f7c', '#1b2f42'], ray: 0.2, veil: '#2b86aa', dark: 0 },
  dusk: { sky: ['#ffe2bd', '#f7a58a'], water: ['#e9a08d', '#9a7396', '#4b4c80', '#1f2a55'], far: ['#7a6592', '#54507f'], rock: ['#6d6072', '#262a48'], ray: 0.17, veil: '#72638f', dark: 0.06 },
  night: { sky: ['#0d1633', '#23366a'], water: ['#24508a', '#143363', '#0b2147', '#06122b'], far: ['#173c69', '#102b52'], rock: ['#34486a', '#0c1a33'], ray: 0.07, veil: '#12305c', dark: 0.2 },
} as const;

/* 기본값은 애니메이션 시작 상태와 맞춘다. 애니메이션을 돌리지 않는 렌더러에서도
 * 생물이 왼쪽 끝에 쌓이지 않고 제자리에 보인다. 위치는 CSS 변수 대신 각 요소의
 * transform 속성에 적어 변수를 모르는 렌더러에서도 읽히게 한다. */
const CSS = `text{font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
@keyframes sw{0%{transform:translateX(var(--a))}48.6%,50%{transform:translateX(var(--b))}98.6%,100%{transform:translateX(var(--a))}}
.sw{animation:sw 30s ease-in-out infinite}
${SPRITE_CSS}
@keyframes bb{50%{transform:translateY(8px)}}.bb{animation:bb 6s ease-in-out infinite}
@keyframes gl{50%{opacity:.5}}.gl{animation:gl 3s ease-in-out infinite}
@keyframes ry{50%{transform:skewX(-6deg);opacity:.6}}.ry{animation:ry 12s ease-in-out infinite}
@keyframes up{0%{transform:translate(0,0);opacity:0}8%{opacity:.8}50%{transform:translate(5px,-145px)}90%{opacity:.5}100%{transform:translate(-3px,-285px);opacity:0}}.up{opacity:0;animation:up 10s linear infinite}
@keyframes wk{0%,8%,100%{transform:translateX(var(--a))}46%,58%{transform:translateX(var(--b))}}.wk{animation:wk 26s linear infinite}@keyframes wf{0%{transform:scaleX(1)}52%{transform:scaleX(-1)}}.wf{transform:scaleX(1);animation:wf 26s steps(1) infinite}
@keyframes dl{0%{transform:translate(-120px,150px) rotate(-8deg)}12%{transform:translate(180px,104px) rotate(-4deg)}24%{transform:translate(480px,120px) rotate(9deg)}38%,100%{transform:translate(930px,190px) rotate(6deg)}}.dl{transform:translate(-120px,150px) rotate(-8deg);animation:dl 46s linear -4s infinite}
@keyframes wv{to{transform:translateX(-200px)}}.wv{animation:wv 12s linear infinite}
@keyframes jf{50%{transform:translateY(-30px)}}.jf{animation:jf 11s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){*{animation-play-state:paused!important}}`;

export function aquarium(p: Profile, now: Date, tz: string) {
  const hour = hourIn(tz, now);
  return tank(p, hour < 6 || hour >= 19 ? 'night' : hour < 8 || hour >= 17 ? 'dusk' : 'day');
}

/** panels 를 고르면 수족관 위에 안내판이 붙고, languages 가 있으면 물고기가 사는 언어도 6개로 늘어난다. */
export function tank(p: Profile, time: keyof typeof LIGHT, panels: Panel[] = [], credit = true) {
  const s = computeStats(p), r = rng(`tank:${p.login}`), a = new Art('g'), c = LIGHT[time];
  const dim = c.dark + Math.min(0.24, Math.max(0, s.idleDays - 2) * 0.04); // 쉬는 동안 바다가 고요하고 어두워진다

  // 물고기: 어종마다 이미지를 한 번만 넣고 <use> 로 불러온다.
  const sheets = new Map<string, { css: string; defs: string }>();
  const place = (f: Catch, phase: number, time?: string) => {
    const sp = speciesOf(f);
    if (!sheets.has(sp.key)) sheets.set(sp.key, spriteDefs(sp.key));
    const img = sprite(sp.key, [0.62, 0.95, 1.25, 2.9, 3.6][f.tier] * 0.9, phase, time);
    return f.variant === 'normal' ? img : `<ellipse class="gl" rx="150" ry="95" fill="url(#h${f.variant})"/><g filter="url(#${f.variant})">${img}</g>`;
  };
  const all = p.days.slice(-GUEST_DAYS).map((d) => catchOf(p.login, d)).filter((x) => x !== null), newest = all.at(-1);
  type Swimmer = { z: number; svg: string };
  const swimmers: Swimmer[] = [];
  /** 좌우로 오가는 생물 하나. extra 는 같은 몸짓으로 따라다니는 작은 물고기 */
  type Cruise = Omit<Lane, 'w' | 'h'> & { key: string; scale: number; seed: string };
  const lanes: Lane[] = [], launch: (() => void)[] = [];
  const cruise = (spec: Cruise, img: (phase: number, t: string) => string, extra?: (t: string) => string) => {
    const body = bodyOf(spec.key), o = { ...spec, w: body.w * spec.scale, h: body.h * spec.scale };
    lanes.push(o);
    launch.push(() => swim(o, img, extra)); // 모두 모인 뒤 자리를 정하고 그린다
  };
  const swim = (o: Cruise, img: (phase: number, t: string) => string, extra?: (t: string) => string) => {
    const q = rng(o.seed), t = `animation-duration:${f1(o.dur)}s;animation-delay:-${f1(o.delay)}s`;
    // 깊이(z)가 뒤일수록 옅게. 몸 아래 부드러운 그림자로 배경과 분리한다.
    const opacity = (0.82 + 0.18 * Math.min(1, Math.max(0, o.z))).toFixed(2);
    // 애니메이션 없는 그림에서는 왕복 구간 안쪽에 흩어진 모습으로 보인다.
    const base = o.lo + (o.hi - o.lo) * (0.15 + q() * 0.7);
    swimmers.push({ z: o.z, svg: `<g class="sw" transform="translate(${f1(base)} 0)" style="--a:${f1(o.lo)}px;--b:${f1(o.hi)}px;${t}"><g transform="translate(0 ${f1(o.y)})" opacity="${opacity}" filter="url(#tone)"><g class="bb" style="animation-delay:-${f1(q() * 6)}s"><g transform="scale(${o.scale.toFixed(3)})"><ellipse cy="66" rx="84" ry="14" fill="url(#sh)"/>${img(q() * 3, t)}</g></g>${extra?.(t) ?? ''}</g></g>` });
  };
  const art = (sp: Resident, phase: number, t?: string) => {
    if (!sheets.has(sp.key)) sheets.set(sp.key, spriteDefs(sp.key));
    return sprite(sp.key, sp.beat * 0.92, phase, t);
  };
  // 청소놀래기는 가장 큰 물고기 곁을 따라다닌다.
  const cast = castOf(p, panels.includes('languages') ? 6 : 3), past = all.slice(0, -1).reverse(), host = past.reduce((m, f, i) => (f.tier > (past[m]?.tier ?? -1) ? i : m), -1);
  const cleaners = (size: number) => (t: string) => Array.from({ length: cast.wrasses }, (_, i) => `<g transform="translate(${f1([0.12, -0.2, 0.3][i] * size)} ${f1([0.24, -0.2, -0.17][i] * Math.min(size, 170))})"><g class="bb" style="animation-duration:${f1(2.6 + i * 0.7)}s"><g transform="scale(${FRIENDS.wrasse.size / 200})">${art(FRIENDS.wrasse, i * 0.2, t)}</g></g></g>`).join('');

  // 손님: 활동한 날마다 한 마리
  const seen = [0, 0, 0, 0, 0];
  past.forEach((f, i) => {
    const sp = speciesOf(f), q = rng(`swim:${p.login}:${f.date}`), n = seen[f.tier]++, school = f.tier === 0, giant = f.tier === 4;
    // 큰 물고기가 많아도 화면을 가리지 않게 두 번째부터는 멀리 보낸다.
    const z = giant ? [0.34, 0.16, 0.05][n] ?? 0.02 : school ? 0.3 + q() * 0.7 : 0.2 + ((n * 0.38 + q() * 0.3) % 0.8);
    const scale = (sp.size / 200) * tweak(sp.key) * (giant ? 0.62 + z * 0.9 : 0.68 + z * 0.5), half = scale * 100;
    // 층(y)은 전체 순번으로 흩어 둔 시작값이고, 마지막에 spread 가 겹치지 않는 자리로 옮긴다.
    const y = school ? 104 + ((n * 41) % 88) + q() * 10 : giant ? [116, 196, 88][n] ?? 90 + q() * 120 : 88 + ((i * 0.618 + q() * 0.08) % 1) * 164;
    const dur = school ? 34 : (30 + f.tier * 11 + q() * 10) / (0.7 + z * 0.4), delay = school ? 6 + (n % 5) * 0.55 + q() * 0.5 : dur * ((n * 0.37 + f.tier * 0.21 + q() * 0.1) % 1);
    const lo = school ? 50 + ((n * 29) % 96) : half * 0.5 + q() * 80, hi = school ? lo + 560 : W - half * 0.5 - q() * 80;
    cruise({ key: sp.key, z, y, lo, hi, dur, delay, scale, seed: `bob:${p.login}:${f.date}`, roam: school ? 40 : 90, group: school ? 'school' : undefined }, (phase, t) => place(f, phase, t), i === host ? cleaners(scale * 200) : undefined);
  });

  // 주민: 언어마다 한 종. 같은 종은 느슨하게 무리 짓는다.
  let floor = '', walkers = 0;
  const portraits: { language: string; name: string; svg: string }[] = [];
  cast.languages.forEach((l, i) => {
    const sp = l.species, look = l.look, q = rng(`home:${p.id}:${l.language}`), dur = (40 + i * 7 + q() * 8) / look.pace, start = dur * ((0.16 + i * 0.31 + q() * 0.1) % 1), tinted = isTinted(sp);
    const tone = tinted ? `lang${i}` : look.morph === 'normal' ? '' : `m-${look.morph}`;
    const draw = (phase: number, t?: string) => (tone ? `<g filter="url(#${tone})">${art(sp, phase, t)}</g>` : art(sp, phase, t));
    if (panels.length) portraits.push({ language: l.language, name: sp.name, svg: `<g transform="${fitSprite(sp.key, 60, 48)}" filter="url(#tone)">${draw(i * 0.4)}</g>` });
    for (let n = 0; n < l.count; n++) {
      if (sp.home === 'sand') {
        const x = [205, 440, 600, 322, 690, 118][i] + [0, 1, -1][n] * (sp.key === 'gardeneel' ? 26 : 78) + q() * 8, k = (sp.size / 200) * tweak(sp.key, FLOOR_SIZE) * look.size * [1.1, 0.88, 0.96][n];
        floor += `<g transform="translate(${f1(x)} ${f1(sp.key === 'gardeneel' ? 343 + n * 2 : 330 + n * 6)}) scale(${k.toFixed(3)})">${draw(q() * 3)}</g>`;
        continue;
      }
      if (sp.home === 'floor') {
        const delay = `animation-delay:-${f1(q() * 20)}s`, k = (sp.size / 200) * tweak(sp.key, FLOOR_SIZE) * 1.15 * look.size;
        const x = [250, 470, 590, 110, 360, 535, 420, 180, 300][walkers++] + q() * 20;
        floor += `<g class="wk" transform="translate(${f1(x)} 0)" style="--a:${f1(x)}px;--b:${f1(x + 34 + q() * 20)}px;${delay}"><g transform="translate(0 ${f1(339 + n * 3)}) scale(${k.toFixed(3)})">${floorShadow}<g${walksSideways(sp) ? '' : ` class="wf" style="${delay}"`}>${draw(q() * 2)}</g></g></g>`;
        continue;
      }
      const big = sp.home === 'open', z = big ? 0.3 - n * 0.1 : 0.62 + ((n * 0.17 + i * 0.1) % 0.3), scale = (sp.size / 200) * tweak(sp.key) * look.size * (0.92 + z * 0.22) * (1 - n * 0.09), half = scale * 100;
      const y = (sp.home === 'low' ? 244 + i * 8 + n * 23 : big ? 134 + n * 44 : [118, 196, 152, 228, 176, 240][i] + [0, 27, -25][n]) + look.depth * 8;
      cruise({ key: sp.key, z, y, roam: sp.home === 'low' ? 18 : 80, group: `home${i}`, lo: half * 0.6 + n * 34 + q() * 14, hi: W - half * 0.6 - n * 30 - q() * 14, dur, delay: start + n * 3.4, scale, seed: `rb:${p.login}:${i}:${n}` }, draw, host < 0 && i === 0 && n === 0 ? cleaners(scale * 200) : undefined);
    }
  });
  if (cast.legend) { const sp = cast.legend, k = (sp.size / 200) * SWIM_SIZE; cruise({ key: sp.key, roam: sp.key === 'coelacanth' ? 20 : 60, z: 0.19, y: sp.key === 'coelacanth' ? 232 : 158, lo: 105, hi: W - 105, dur: 74, delay: 74 * 0.3, scale: k, seed: `lg:${p.login}` }, (ph, t) => art(sp, ph, t)); }
  if (cast.dolphin) swimmers.push({ z: 0.1, svg: `<g class="dl" transform="translate(-120 150) rotate(-8)" opacity="0.84" filter="url(#tone)"><g transform="scale(${FRIENDS.dolphin.size / 200})">${art(FRIENDS.dolphin, 0)}</g></g>` });
  if (cast.sardines) {
    // 떼는 한 덩어리로 오가고, 각자는 조금씩 어긋난 박자로 헤엄친다.
    const q = rng(`school:${p.login}`), t = 'animation-duration:52s;animation-delay:-20s'; let fish = '';
    for (let i = 0; i < cast.sardines; i++) { const a = i * 2.4, d = Math.sqrt(i + 0.4) * 1.0; fish += `<g transform="translate(${f1(Math.cos(a) * d * 14 + q() * 5)} ${f1(Math.sin(a) * d * 4.6 + q() * 3)}) scale(${(FRIENDS.sardine.size / 200 * (0.85 + q() * 0.3)).toFixed(3)})">${art(FRIENDS.sardine, q())}</g>`; }
    swimmers.push({ z: 0.45, svg: `<g class="sw" transform="translate(400 0)" style="--a:90px;--b:710px;${t}"><g transform="translate(0 78)" opacity="0.9" filter="url(#tone)"><g class="bb"><g class="fp" style="${t}">${fish}</g></g></g></g>` });
  }
  // 정어리 떼와 새로 들어오는 물고기의 길은 정해져 있으니 나머지가 비켜 간다.
  const fixed: Obstacle[] = [];
  if (newest) {
    const sp = speciesOf(newest), k = entrySize(newest), b = bodyOf(sp.key), at = (t: number) => Math.min(1, Math.max(0, ((t % 24) / 24 - 0.34) / 0.54));
    fixed.push({ z: 9, w: b.w * k, h: b.h * k, x: (t) => ((t % 24) / 24 < 0.3 ? -999 : 446 + 564 * at(t)), y: (t) => 196 - 46 * at(t) });
  }
  if (cast.sardines) fixed.push({ z: 0.45, w: 110, h: 36, x: (t) => 400 - 310 * Math.cos(((t + 20) / 52) * 2 * Math.PI), y: () => 78 });
  spread(lanes, fixed);
  for (const go of launch) go();
  swimmers.sort((x, y) => x.z - y.z);

  // 바닥에 사는 친구들
  const sit = (sp: Resident, x: number, y: number, rot = 0, k = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${(sp.size / 200 * k).toFixed(3)} ${Math.abs(sp.size / 200 * k).toFixed(3)})">${art(sp, x % 3)}</g>`;
  for (let i = 0; i < cast.starfish; i++) floor += sit(FRIENDS.starfish, [92, 318, 520, 214, 640][i], [341, 344, 341, 345, 343][i], [-14, 22, 8, -30, 40][i], [1, 0.86, 1.05, 0.8, 0.92][i]);
  for (let i = 0; i < cast.shrimps; i++) floor += sit(FRIENDS.shrimp, [168, 574][i], [338, 337][i]);

  const layer = (from: number, to: number) => `<g clip-path="url(#sea)"${from === 0 ? ' filter="url(#far)"' : ''}>${swimmers.filter((f) => f.z >= from && f.z < to).map((f) => f.svg).join('')}</g>`;
  // 층 사이에 물빛 막을 깔면 멀리 있는 물고기일수록 푸르게 잠긴다.
  const veil = (o: number) => `<rect y="${SURFACE}" width="${W}" height="${H}" fill="${c.veil}" opacity="${o}"/>`;

  let entry = '', line = '', css = CSS;
  if (newest) {
    const sp = speciesOf(newest), big = entrySize(newest), small = Math.min(big, 0.27), hang = SURFACE + 2, m = hang - 97 * small;
    const at = (x: number, y: number, rot: number, k: number) => `transform:translate(${x}px,${f1(y)}px) rotate(${rot}deg) scale(${+k.toFixed(3)})`;
    css += `@keyframes en{0%{${at(400, -80, -90, small)}}11%,18%{${at(400, hang, -90, small)}}23%{${at(404, SURFACE + 58, -58, small)}}34%{${at(446, 196, 8, big)}}88%,100%{${at(1010, 150, -3, big)}}}.en{${at(400, -80, -90, small)};animation:en 24s ease-in-out infinite}
@keyframes ln{0%{transform:translateY(-122px)}11%,18%{transform:translateY(0)}25%,100%{transform:translateY(-122px)}}.ln{transform:translateY(-122px);animation:ln 24s ease-in-out infinite}
@keyframes sp{0%,19.5%{transform:scale(.1);opacity:0}20.5%{transform:scale(.5);opacity:.9}28%,100%{transform:scale(1.7);opacity:0}}.sp{transform:scale(.1);opacity:0;transform-origin:400px ${SURFACE}px;animation:sp 24s linear infinite}`;
    line = `<g class="ln" transform="translate(0 -122)"><path d="M400.5-140V${f1(m - 5)}" stroke="#fff" stroke-width=".8" stroke-opacity=".8"/><path d="M400.5 ${f1(m - 5)}v6a3.2 3.2 0 0 1-6.4 0l1.5 1.3" stroke="#dfe8ee" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>` + `<g class="sp" opacity="0" fill="none" stroke="#fff"><ellipse cx="400" cy="${SURFACE}" rx="34" ry="4.5" stroke-width="1.4"/><ellipse cx="400" cy="${SURFACE}" rx="20" ry="2.6" stroke-width="1"/></g><g class="sp" fill="#fff"><circle cx="384" cy="${SURFACE - 14}" r="1.8"/><circle cx="391" cy="${SURFACE - 22}" r="1.3"/><circle cx="409" cy="${SURFACE - 20}" r="1.6"/><circle cx="417" cy="${SURFACE - 12}" r="1.2"/><circle cx="401" cy="${SURFACE - 27}" r="1"/></g>`;
    entry = `<g class="en" transform="translate(400 -80) rotate(-90) scale(${+small.toFixed(3)})" filter="url(#tone)">${place(newest, 0)}</g>`;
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
  sheets.set('kelp', spriteDefs('kelp'));
  for (const key of rf.images) sheets.set(key, spriteDefs(key));

  let motes = '';
  for (let i = 0; i < 46; i++) motes += `<circle cx="${f1(r() * W)}" cy="${f1(60 + r() * 270)}" r="${f1(0.4 + r() * 0.9)}" fill="${time === 'night' ? '#9ffbe6' : '#fff'}" opacity="${f1(0.2 + r() * 0.4)}"${i % 3 ? '' : ` class="gl" style="animation-delay:-${f1(r() * 3)}s"`}/>`;
  let bubbles = '';
  for (let i = 0; i < 14; i++) { const x = [118, 392, 655][i % 3] + r() * 26, q = 1 + r() * 2.6; bubbles += `<g class="up" opacity="0" style="animation-delay:-${f1(r() * 10)}s;animation-duration:${f1(8 + r() * 6)}s"><circle cx="${f1(x)}" cy="330" r="${f1(q)}" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".7" stroke-width=".7"/><circle cx="${f1(x - q * 0.35)}" cy="${f1(330 - q * 0.35)}" r="${f1(q * 0.22)}" fill="#fff"/></g>`; }

  const jn = s.idleDays >= 3 ? Math.min(4, 1 + Math.floor(s.idleDays / 3)) : time === 'night' ? 1 : 0;
  let jelly = '';
  for (let i = 0; i < jn; i++) jelly += `<g transform="translate(${[212, 588, 402, 90][i]} ${[128, 170, 104, 190][i]}) rotate(${[-8, 10, 4, -12][i]}) scale(${[0.95, 0.7, 0.52, 0.6][i]})"><g class="jf" style="animation-delay:-${i * 2.9}s"><circle r="70" cy="-8" fill="url(#hj)"/>${sprite('jelly', 3.4, i * 0.9)}</g></g>`;
  if (jn) sheets.set('jelly', spriteDefs('jelly'));

  let wave = `M0 ${SURFACE}`;
  for (let i = 0; i < 10; i++) wave += 'q25-4 50 0t50 0';
  const surface = `<g class="wv"><path d="${wave}V${SURFACE + 7}H0z" fill="#fff" opacity=".16"/><path d="${wave}" stroke="#fff" stroke-width="1.2" stroke-opacity=".75" fill="none"/></g>`;

  // 병합된 PR: 상자 → 상자를 지키는 문어 → 금화가 든 열린 상자
  let chest = '';
  if (cast.chest) {
    const key = `chest-${cast.chest}`;
    sheets.set(key, spriteDefs(key));
    chest = `<g transform="translate(766 345)"><ellipse cy="17" rx="29" ry="4.5" fill="#020a16" opacity=".4"/><g transform="scale(.84)"><use href="#i-${key}"/></g>${cast.chest === 2 ? '<circle class="gl" cx="5" cy="-7" r="1.5" fill="#fff"/><circle class="gl" cx="-9" cy="-4" r="1.1" fill="#fff" style="animation-delay:-1.4s"/>' : ''}</g>`;
  }
  if (cast.octopus) floor += sit(FRIENDS.octopus, 712, 333);

  // 희귀종이 살면 이름을 보여준다. 아이디가 길어 자리가 없으면 언어부터 뺀다.
  const rare = cast.languages.find((l) => l.rare)?.species.name;
  const facts = [all.length ? `${all.length} fish in ${GUEST_DAYS} days` : `last ${GUEST_DAYS} days`, cast.languages.slice(0, 3).map((l) => l.language).join(', '), rare ? `★ ${rare}` : ''].filter(Boolean);
  while (facts.length > 1 && p.login.length * 9 + facts.join(' · ').length * 6.3 > 520) facts.splice(1, 1);
  const left = esc(facts.join(' · '));
  const date = newest ? new Date(newest.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : '';
  const tag = { normal: '', gold: 'Golden ', glow: 'Glowing ' }[newest?.variant ?? 'normal'];
  const name = newest ? (tag ? tag + speciesOf(newest).name.toLowerCase() : speciesOf(newest).name) : '';
  const right = newest ? `${name}, ${date}` : 'A quiet sea';
  // 만든 곳 표시. 양쪽 글자 사이에 두고, 자리가 없으면 넣지 않는다.
  const from = 20 + em(p.login) * 15.5 + 9 + em(facts.join(' · ')) * 12, to = W - 20 - em((newest ? 'Latest catch ' : '') + right) * 12.4, half = 56;
  const cx = from + half <= W / 2 && W / 2 <= to - half ? W / 2 : (from + to) / 2;
  const made = credit && to - from >= half * 2 ? `<text x="${f1(cx)}" y="${H - 14}" text-anchor="middle" font-size="9.5" fill="#c4dde6" fill-opacity=".72">Made with <tspan font-weight="650">commitreef</tspan></text>` : '';
  const label = `<rect y="${H - 78}" width="${W}" height="78" fill="${a.linear([0, H - 78], [0, H], [[0, '#020b18', 0], [1, '#020b18', 0.82]])}"/>${rf.labels}<text x="20" y="${H - 14}" font-size="14" font-weight="650" fill="#fff">${esc(p.login)}<tspan dx="9" font-size="11.5" font-weight="400" fill="#c4dde6">${left.replace(/★.*/, '<tspan font-weight="650" fill="#ffd97a">$&</tspan>')}</tspan></text><text x="${W - 20}" y="${H - 14}" text-anchor="end" font-size="11.5" fill="#c4dde6">${newest ? 'Latest catch ' : ''}<tspan font-weight="650" fill="#fff">${right}</tspan></text>${made}`;

  // 황금·야광 변종은 명암을 유지한 채 색만 바꾼다.
  const tint = (id: string, lo: number[], mid: number[], hi: number[]) => `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>${['R', 'G', 'B'].map((ch, i) => `<feFunc${ch} type="table" tableValues="${lo[i]} ${mid[i]} ${hi[i]}"/>`).join('')}</feComponentTransfer></filter>`;
  const halo = (id: string, col: string, o: number) => `<radialGradient id="${id}"><stop stop-color="${col}" stop-opacity="${o}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
  const variants = new Set(all.map((f) => f.variant));
  const extra = (variants.has('gold') ? tint('gold', [0.3, 0.14, 0], [0.93, 0.62, 0.12], [1, 0.96, 0.72]) + halo('hgold', '#ffd97a', 0.4) : '') + (variants.has('glow') ? tint('glow', [0, 0.2, 0.34], [0.1, 0.78, 0.76], [0.86, 1, 0.95]) + halo('hglow', '#6fffe4', 0.5) : '') + [...new Set(cast.languages.filter((l) => !isTinted(l.species)).map((l) => l.look.morph))].map((m) => (m === 'normal' ? '' : morphFilter(m))).join('') + cast.languages.map((l, i) => { if (!isTinted(l.species)) return ''; const v = [1, 3, 5].map((k) => parseInt(l.color.slice(k, k + 2), 16) / 255); return tint(`lang${i}`, v.map((x) => +(x * 0.12).toFixed(3)), v.map((x) => +(x * 0.8).toFixed(3)), v.map((x) => +(0.55 + x * 0.45).toFixed(3))); }).join('');
  const body = `${back}${layer(0, 0.2)}${veil(0.38)}${farReef(`f2${p.login}`, W, 334, c.far[1], 44)}${rays}${layer(0.2, 0.55)}${veil(0.16)}<g filter="url(#tone)">${kelp(24, 372, 186)}${kelp(782, 372, 160, true)}</g><g filter="url(#reefTone)">${rf.svg}</g><g filter="url(#tone)">${chest}${floor}</g>${dim ? `<rect width="${W}" height="${H}" fill="#04102a" opacity="${dim.toFixed(2)}"/>` : ''}${motes}<g clip-path="url(#sea)" filter="url(#tone)">${jelly}</g>${layer(0.55, 9)}${line}${entry}${bubbles}${surface}${label}<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="13.5" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.5"/>`;
  const ray = `<linearGradient id="ray" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="${c.ray}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const sign = panels.length ? signBoard(p, panels, portraits, a, time === 'night') : null, top = sign ? sign.height + 10 : 0;
  const title = `${esc(p.login)} aquarium: ${left}. ${right}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-top} ${W} ${H + top}" width="${W}" height="${H + top}" role="img" aria-label="${title}"><title>${title}</title><style>${css}${[...sheets.values()].map((x) => x.css).join('')}</style><defs>${a.defs}${sign?.defs ?? ''}${ray}${halo('sun', '#fff', time === 'night' ? 0.08 : 0.3)}${halo('hj', '#cbbcff', 0.35)}${halo('sh', '#02101f', 0.26)}${TONE}${REEF_TONE}${FAR}${extra}${[...sheets.values()].map((x) => x.defs).join('')}<clipPath id="tank"><rect width="${W}" height="${H}" rx="14"/></clipPath><clipPath id="sea"><rect y="${SURFACE}" width="${W}" height="${H}"/></clipPath></defs>${sign ? `<g transform="translate(0 ${-top})">${sign.svg}</g>` : ''}<g clip-path="url(#tank)">${body}</g></svg>`;
}
