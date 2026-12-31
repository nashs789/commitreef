// 긴 기록을 쓰는 시안: D 원정대, J 열차, L 로켓, M 고스트 레이스, N 지층
import type { Profile } from '../github.ts';
import { computeStats, rng } from '../stats.ts';
import { H, W, canvas, keyframes, small, smallWidth, svg } from '../pixel.ts';
import { ITEMS, PAL, RARITY, pick } from '../items.ts';
import { KIT_CSS, bar, center, g, months, move, skyFor, sum, walker, years } from './kit.ts';

export function expedition(p: Profile, now: Date, tz: string) {
  const s = computeStats(p), sky = skyFor(now, tz), r = rng(p.login);
  const all = months(p);
  const ms = all.slice(Math.max(0, all.findIndex((m) => m.count > 0))).slice(-120);
  const STEP = Math.max(8, Math.ceil(170 / Math.max(1, ms.length)));
  const max = Math.max(1, ...ms.map((m) => m.count));
  const end = Math.max(1, ms.length) * STEP, world = end + 60;
  const hAt = (x: number) => {
    const f = Math.min(ms.length - 1, Math.max(0, x / STEP - 0.5)), i = Math.floor(f), t = f - i;
    const v = (k: number) => Math.sqrt((ms[Math.min(ms.length - 1, k)]?.count ?? 0) / max) * 36;
    return Math.round(6 + v(i) + (v(i + 1) - v(i)) * (t * t * (3 - 2 * t)));
  };
  const y = (x: number) => 64 - hAt(x);
  const land = canvas();
  for (let x = 0; x < world; x++) {
    const top = y(x), h = 64 - top, fog = x > end + 4;
    land.rect(x, top, 1, h, fog ? '#2a2740' : '#5a4a5e');
    if (fog) continue;
    if (h > 30) land.rect(x, top, 1, 4 + (x % 3), '#f4f8ff');
    else land.rect(x, top, 1, 2, '#4fae5f').rect(x, top + 2, 1, 1, '#357a45');
    if (h > 10 && r() > 0.75) land.rect(x, top + 8 + r() * (h - 9), 2, 1, '#6d5a70');
  }
  for (let x = 12; x < end - 14; x += 5 + Math.floor(r() * 12)) {
    const h = hAt(x);
    if (h < 26) land.rect(x, y(x) - 2, 1, 2, '#6b4630').rect(x - 1, y(x) - 5, 3, 3, '#2f8a48').rect(x, y(x) - 7, 1, 2, '#2f8a48');
  }
  let marks = '';
  ms.forEach((m, i) => {
    if (i > 0 && !m.month.endsWith('-01')) return;
    const x = i * STEP + 3;
    land.rect(x, y(x) - 7, 1, 7, '#c9a26b').rect(x - 1, y(x) - 11, 11, 5, '#c9a26b');
    marks += small(m.month.slice(0, 4), x + 0.5, y(x) - 10, '#2a1a10');
  });
  const pk = ms.findIndex((m) => m.count === max), px = Math.max(0, pk) * STEP + STEP / 2;
  land.rect(px, y(px) - 18, 1, 18, '#fff').rect(px + 1, y(px) - 18, 6, 4, '#ff4d5e');
  const camp = s.idleDays >= 2, stop = end - 8, T = Math.min(40, 12 + ms.length * 0.22), walk = 0.8;
  const cam = (x: number) => Math.min(world - W, Math.max(0, x - 80));
  const wk: [number, string][] = [], cm: [number, string][] = [];
  for (let x = 4; x < stop; x += 4) wk.push([((x - 4) / (stop - 4)) * walk, `transform:translate(${x}px,${y(x)}px)`]);
  for (const x of [4, 80, world - W + 80, stop].filter((x) => x >= 4 && x <= stop).sort((a, b) => a - b))
    cm.push([((x - 4) / (stop - 4)) * walk, `transform:translateX(${-cam(x)}px)`]);
  const last = `transform:translate(${stop}px,${y(stop)}px)`;
  wk.push([walk, last], [1, last]);
  cm.push([walk, `transform:translateX(${-cam(stop)}px)`], [1, `transform:translateX(${-cam(stop)}px)`]);
  if (camp) {
    const tx = Math.max(6, stop - 16), ty = y(tx) + 1;
    for (let i = 0; i < 7; i++) land.rect(tx - i, ty - 7 + i, i * 2 + 1, 1, i % 2 ? '#e0a03f' : '#f2c14e');
    land.rect(tx, ty - 3, 1, 3, '#3a2a2a');
  }
  const bg = canvas().rect(0, 0, W, 40, sky.top).rect(0, 40, W, 24, sky.low);
  if (sky.night) for (let i = 0; i < 50; i++) bg.set(r() * W, r() * 40, '#cfd8ff');
  bg.disc(168, 14, 5, () => (sky.night ? '#fff3c4' : '#ffe27a'));
  for (let x = 0; x < W; x++) { const h = Math.round(14 + 7 * Math.sin(x / 17) + 4 * Math.sin(x / 7)); bg.rect(x, 64 - h, 1, h, sky.far); }
  const css = KIT_CSS + keyframes('wk', wk) + keyframes('cm', cm) + `.wk{animation:wk ${T}s linear infinite}.cm{animation:cm ${T}s linear infinite}`;
  const info = `PEAK ${ms[pk]?.month ?? '-'}: ${max} / ${camp ? `CAMPING ${s.idleDays}D` : `CLIMBING, ${s.streak}D STREAK`}`;
  return svg(`${p.login} expedition. ${info}`, css, `${bg}${g('cm', `${land}${marks}${g('wk', walker(p.languages[0]?.color ?? '#3f7fe0'), last)}`)}${bar(`${p.login} EXPEDITION`, info)}`);
}

export function train(p: Profile, now: Date, tz: string) {
  const s = computeStats(p), sky = skyFor(now, tz), r = rng(p.login);
  const ms = months(p).slice(-12).reverse(), max = Math.max(1, ...ms.map((m) => m.count));
  const bg = canvas().rect(0, 0, W, 64, sky.low).rect(0, 0, W, 26, sky.top);
  if (sky.night) for (let i = 0; i < 40; i++) bg.set(r() * W, r() * 30, '#cfd8ff');
  const hills = canvas(), near = canvas();
  for (let x = 0; x < W * 2; x++) { const a = (x / W) * Math.PI * 2, h = Math.round(16 + 6 * Math.sin(a * 2) + 3 * Math.sin(a * 5)); hills.rect(x, 54 - h, 1, h, sky.far); }
  for (let i = 0; i < 14; i++) { const x = Math.floor(r() * W); for (const o of [0, W]) near.rect(x + o, 47, 1, 7, '#5a3f30').rect(x + o - 2, 41, 5, 7, '#2f7a48'); }
  bg.rect(0, 54, W, 10, sky.night ? '#2b3a35' : '#6fae62').rect(0, 58, W, 1, '#c9c9d4').rect(0, 59, W, 2, '#6b4630');
  const wheels = (x: number, n: number) => { for (let i = 0; i < n; i++) { cars.rect(x + i * 6, 55, 3, 3, '#20222e').set(x + i * 6 + 1, 56, '#aab4c4'); } };
  const cars = canvas();
  cars.rect(0, 45, 24, 10, '#c8324a').rect(15, 36, 10, 10, '#c8324a').rect(17, 38, 5, 4, '#ffe08a').rect(14, 35, 12, 1, '#7a1f33').rect(3, 39, 4, 6, '#20222e').rect(2, 38, 6, 1, '#ffd23f').rect(-2, 52, 3, 3, '#ffd23f').rect(-1, 47, 1, 2, '#fff6cf');
  wheels(2, 4);
  let labels = '';
  ms.forEach((m, i) => {
    const x = 28 + i * 21, h = Math.ceil((m.count / max) * 18);
    cars.rect(x - 2, 53, 2, 1, '#20222e').rect(x, 47, 19, 8, '#4a5a86').rect(x, 47, 19, 1, '#6d80b8');
    for (let j = 0; j < h; j++) for (let k = 0; k < 17; k++) { const e = (h - j) * 1.1; if (k >= Math.min(6, 9 - e) && k <= Math.max(10, 7 + e)) cars.set(x + 1 + k, 46 - j, r() > 0.25 ? '#39d353' : '#26a641'); }
    if (!m.count) cars.rect(x + 7, 45, 4, 2, '#8a9ac8');
    wheels(x + 2, 1); wheels(x + 13, 1);
    labels += center(m.count > 999 ? `${(m.count / 1000).toFixed(1)}K` : `${m.count}`, x + 9.5, 49.5, '#ffffff');
  });
  const len = 28 + 12 * 21 + 10, smoke = Math.min(6, 1 + s.streak);
  let puffs = '';
  for (let i = 0; i < smoke; i++) puffs += g('pf', canvas().disc(5, 35, 2, () => '#e8e8f0'), `animation-delay:${(-i * 1.8) / smoke}s`);
  const css = KIT_CSS + `@keyframes tr{from{transform:translateX(${W}px)}to{transform:translateX(-${len}px)}}.tr{animation:tr 22s linear -6s infinite}@keyframes pf{0%{transform:translate(0,0);opacity:1}100%{transform:translate(18px,-20px);opacity:0}}.pf{animation:pf 1.8s linear infinite}@keyframes sl{to{transform:translateX(${W}px)}}.h1{animation:sl 60s linear infinite}.h2{animation:sl 25s linear infinite}`;
  const info = `12 MONTHS OF CARGO / ${sum(ms.map((m) => m.count))} TOTAL`;
  return svg(`${p.login} commit express. ${info}`, css, `${bg}${move(-W, 0, g('h1', hills))}${move(-W, 0, g('h2', near))}${g('tr', g('hop', `${puffs}${cars}${labels}`))}${bar(`${p.login} EXPRESS`, info)}`);
}

const MARKS: [number, string][] = [[1, 'LAUNCH PAD'], [10, 'JET CRUISE'], [100, 'EDGE OF SPACE'], [408, 'SPACE STATION'], [2000, 'LOW ORBIT TOP'], [20200, 'GPS SATELLITES'], [35786, 'GEOSTATIONARY'], [384400, 'THE MOON']];
export function rocket(p: Profile, _now: Date, _tz: string) {
  const s = computeStats(p), r = rng(p.login);
  const km = sum(p.history.map((d) => d.count));
  const next = MARKS.find(([k]) => k > km), prev = MARKS.findLast(([k]) => k <= km);
  const burn = s.idleDays <= 1, space = km >= 100;
  const bg = canvas().rect(0, 0, W, 64, space ? '#0b0d1e' : '#5fb0ea');
  if (space) for (let x = 0; x < W; x++) { const h = Math.round(Math.max(0, 11 - ((x - 100) / 34) ** 2) * Math.max(0.35, 1 - Math.log10(km) / 6)); bg.rect(x, 64 - h, 1, h, '#2f7fd0').rect(x, 64 - h, 1, 1, '#a8e0ff'); }
  const field = canvas();
  for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * 64; for (const o of [0, 64]) space ? field.rect(x, y + o, 1, burn ? 2 : 1, r() > 0.6 ? '#ffffff' : '#7080b8') : i < 9 && field.rect(x, y + o, 12, 3, '#ffffff').rect(x + 3, y + o - 2, 6, 2, '#ffffff'); }
  const rk = canvas().sprite(['....rr', '...rrr', '...www', '..wwww', '..wwbb', '..wwbb', '..wwww', '..wwww', '..rrrr', '..wwww', '.rwwww', 'rrwwww', 'rrwwww', 'r..ddd'], PAL, 94, 20, true);
  const f1 = canvas().rect(98, 34, 4, 5, '#ffd23f').rect(97, 34, 6, 3, '#f08a3c'), f2 = canvas().rect(98, 34, 4, 8, '#ffd23f').rect(97, 34, 6, 5, '#f08a3c');
  // 고도계는 로그 눈금: 1km → 달
  const top = 6, bot = 60, pos = (k: number) => bot - (Math.log10(Math.max(1, k)) / Math.log10(384400)) * (bot - top);
  const gauge = canvas().rect(8, top, 2, bot - top + 1, '#3a4270').rect(8, pos(km), 2, bot - pos(km) + 1, '#39d353').rect(6, pos(km) - 1, 6, 3, '#ffd23f');
  let labels = '';
  for (const [k, n] of MARKS.filter((_, i) => i !== 4 && i !== 5)) { gauge.rect(10, pos(k), 3, 1, '#8e98c9'); labels += small(n, 15, pos(k) - 1, k <= km ? '#ffffff' : '#8e98c9'); }
  const fuel = Math.min(1, s.sum7 / Math.max(1, s.weeklyAvg));
  const side = canvas().rect(150, 26, 42, 5, '#070816').rect(151, 27, 40, 3, '#3a2030').rect(151, 27, Math.round(40 * fuel), 3, fuel > 0.6 ? '#39d353' : fuel > 0.25 ? '#ffd23f' : '#ff4d5e');
  const css = KIT_CSS + `@keyframes st{to{transform:translateY(64px)}}.st{animation:st ${burn ? 3 : 40}s linear infinite}`;
  const info = next ? `NEXT: ${next[1]} IN ${next[0] - km} KM` : 'BEYOND THE MOON';
  return svg(`${p.login} rocket at ${km} km. ${info}`, css, `${bg}${move(0, -64, g('st', field))}${gauge}${labels}${burn ? g('f0', f1) + g('f1', f2) : ''}${g('hop', rk)}${small('1 CONTRIBUTION = 1 KM', 150, 8, '#8e98c9')}${canvas().text(`${km} KM`, 150, 13, '#ffffff')}${small(`7D FUEL ${Math.round(fuel * 100)}%`, 150, 22, '#8e98c9')}${side}${small(burn ? 'ENGINE ON' : `DRIFTING ${s.idleDays}D`, 150, 34, burn ? '#39d353' : '#ff9d9d')}${bar(`${p.login} / ${prev?.[1] ?? 'ON THE GROUND'}`, info)}`);
}

export function race(p: Profile, _now: Date, _tz: string) {
  const s = computeStats(p), c = p.history.map((d) => d.count);
  let best = 7;
  for (let i = 7, w = sum(c.slice(0, 7)), b = w; i < c.length; i++) { w += c[i] - c[i - 7]; if (w > b) { b = w; best = i + 1; } }
  const lanes = [
    { n: 'THIS WEEK', d: s.last7, c: '#39d353' }, { n: 'LAST WEEK', d: c.slice(-14, -7), c: '#6fa8ff' },
    { n: 'USUAL ME', d: Array(7).fill(s.weeklyAvg / 7), c: '#c9a26b' }, { n: 'BEST EVER', d: c.slice(best - 7, best), c: '#ffd23f' },
  ].map((l) => ({ ...l, total: Math.round(sum(l.d)) }));
  // 최고 기록이 압도적이어도 차이가 보이도록 제곱근 거리를 쓴다.
  const max = Math.max(1, ...lanes.map((l) => l.total)), dist = (v: number) => Math.sqrt(v / max) * 118;
  const bg = canvas().rect(0, 0, W, 64, '#3f8f52').rect(0, 0, W, 8, '#2a2740');
  for (let i = 0; i < 100; i++) bg.rect(i * 2, 3 + ((i * 7) % 3), 1, 3, ['#ff9d9d', '#ffe08a', '#8fd3ff', '#c8a0ff'][i % 4]);
  let css = KIT_CSS, body = '';
  lanes.forEach((l, i) => {
    const y = 9 + i * 14, rank = 1 + lanes.filter((o) => o.total > l.total).length;
    bg.rect(0, y, W, 12, i % 2 ? '#b8604a' : '#c46a50').rect(0, y + 12, W, 1, '#f3ead6').rect(38, y, 1, 12, '#f3ead6');
    for (let k = 0; k < 6; k++) bg.rect(172 + (k % 2) * 2, y + k * 2, 2, 2, '#ffffff').rect(174 - (k % 2) * 2, y + k * 2, 2, 2, '#20222e');
    let acc = 0;
    const st: [number, string][] = [[0, 'transform:translateX(0)'], [0.05, 'transform:translateX(0)']];
    l.d.forEach((v, k) => { acc += v; st.push([0.05 + (k + 1) * 0.1, `transform:translateX(${dist(acc).toFixed(1)}px)`]); });
    const fin = st.at(-1)![1];
    st.push([1, fin]);
    css += keyframes(`r${i}`, st) + `.r${i}{animation:r${i} 11s linear infinite}`;
    body += g(`r${i}`, move(44, y + 12, walker(l.c, true, l.c)), fin) + small(l.n, 3, y + 3, '#ffffff') + small(`${l.total}`, 3, y + 7, '#ffe9c4') + g('rk', canvas().text(`${rank}`, 184, y + 4, rank === 1 ? '#ffd23f' : '#ffffff'));
  });
  css += '@keyframes rk{0%{opacity:0}77%{opacity:1}100%{opacity:1}}.rk{animation:rk 11s steps(1) infinite}';
  const diff = lanes[0].total - lanes[2].total, info = diff >= 0 ? `+${diff} AHEAD OF USUAL ME` : `${-diff} BEHIND USUAL ME`;
  return svg(`${p.login} ghost race. ${info}`, css, `${bg}${body}${bar(`${p.login} GHOST RACE`, info)}`);
}

export function strata(p: Profile, now: Date, tz: string) {
  const sky = skyFor(now, tz), r = rng(`dig${p.login}`);
  const ys = years(p).reverse().slice(0, 9), root = ys.map((v) => Math.sqrt(v.count)), total = sum(root) || 1;
  const room = 48 - ys.length * 4, SX = 74;
  const soil = [['#7a5a3c', '#8c6a48'], ['#a0683f', '#b57a4d'], ['#8a5560', '#9c6672'], ['#5f5a7a', '#716c8e'], ['#6f7a5a', '#82906a'], ['#4a5a78', '#5b6d8e'], ['#6a4a5a', '#7d5a6c'], ['#4a4458', '#5b546c'], ['#3a3a4a', '#4a4a5c']];
  const bg = canvas().rect(0, 0, W, 16, sky.low);
  let y = 16, labels = '', relics = '';
  const stops: number[] = [];
  ys.forEach((v, i) => {
    const h = Math.max(4, Math.round(4 + (root[i] / total) * room)), hh = i === ys.length - 1 ? 64 - y : h;
    bg.rect(0, y, W, hh, soil[i % 9][0]);
    for (let k = 0; k < hh * 7; k++) bg.rect(r() * W, y + r() * hh, 1 + r() * 3, 1, soil[i % 9][1]);
    labels += small(v.year, 4, y + 1.5, '#ffffff') + small(`${v.count}`, 22, y + 1.5, '#ffe9c4');
    // 활동이 많은 해일수록 유물이 많이 묻혀 있다.
    if (h >= 9) for (let k = 0; k < Math.min(4, Math.ceil(v.count / 400)); k++) relics += move(96 + k * 26 + Math.floor(r() * 12), Math.max(19, y + Math.floor((h - 8) / 2)), canvas().sprite(ITEMS[pick(r(), r())].rows, PAL, 0, 0));
    stops.push(y + Math.min(h, 12));
    y += h;
  });
  bg.rect(0, 16, W, 2, '#4fae5f').rect(SX, 14, 14, 50, '#1f1826').rect(SX + 11, 12, 1, 52, '#a0703f').rect(SX + 13, 12, 1, 52, '#a0703f');
  for (let k = 14; k < 64; k += 3) bg.rect(SX + 11, k, 3, 1, '#a0703f');
  bg.rect(SX - 2, 4, 1, 12, '#a0703f').rect(SX + 15, 4, 1, 12, '#a0703f').rect(SX - 3, 3, 20, 1, '#c98a4f');
  const n = Math.max(1, stops.length), st: [number, string][] = [[0, 'transform:translateY(16px)']];
  stops.forEach((v, i) => { const d = Math.max(28, v); st.push([(i + 0.35) / n, `transform:translateY(${Math.min(63, d)}px)`], [(i + 0.98) / n, `transform:translateY(${Math.min(63, d)}px)`]); });
  const css = KIT_CSS + keyframes('dg', st) + `.dg{animation:dg ${n * 2.4}s linear infinite}`;
  const picks = g('f0', canvas().rect(4, -9, 1, 5, '#a0703f').rect(2, -10, 5, 1, '#aab4c4')) + g('f1', canvas().rect(3, -4, 5, 1, '#a0703f').rect(7, -6, 1, 5, '#aab4c4'));
  const info = `${ys.length} YEARS DEEP / ${sum(p.history.map((d) => d.count))} TOTAL`;
  return svg(`${p.login} dig site. ${info}`, css, `${bg}${labels}${relics}${g('dg', move(SX + 4, 0, walker('#f08a3c', false, '#ffd23f') + picks), 'transform:translateY(28px)')}${bar(`${p.login} DIG SITE`, info)}`);
}
