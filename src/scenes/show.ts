// 최근 상태와 운을 쓰는 시안: E 날씨, F 콘서트, G 캡슐 뽑기, H 낚시, I 슬롯, K 인베이더
import type { Profile } from '../github.ts';
import { computeStats, rng } from '../stats.ts';
import { W, canvas, keyframes, small, smallWidth, svg, textWidth } from '../pixel.ts';
import { ITEMS, PAL, RARITY, pick } from '../items.ts';
import { EMPTY, type Save } from '../store.ts';
import { KIT_CSS, bar, center, g, move, skyFor, sum, walker } from './kit.ts';

type Sky = 'STORM' | 'SUNNY' | 'CLOUDY' | 'RAINY' | 'FOGGY';
const skyOf = (ratio: number): Sky => (ratio >= 1.8 ? 'STORM' : ratio >= 1 ? 'SUNNY' : ratio >= 0.5 ? 'CLOUDY' : ratio > 0 ? 'RAINY' : 'FOGGY');
function icon(k: Sky, x: number, y: number) {
  const c = canvas(), cloud = (col: string) => c.rect(x + 1, y + 3, 9, 3, col).rect(x + 3, y + 1, 5, 2, col);
  if (k === 'SUNNY') c.disc(x + 5, y + 4, 3, () => '#ffd23f').set(x + 5, y - 1, '#ffd23f').set(x, y + 4, '#ffd23f').set(x + 10, y + 4, '#ffd23f').set(x + 5, y + 9, '#ffd23f');
  else if (k === 'CLOUDY') cloud('#e8eef8');
  else if (k === 'RAINY') { cloud('#aab4c4'); for (const i of [2, 5, 8]) c.rect(x + i, y + 7, 1, 2, '#6fb8ff'); }
  else if (k === 'STORM') { cloud('#7f88a0'); c.rect(x + 5, y + 6, 2, 2, '#ffd23f').rect(x + 4, y + 8, 2, 1, '#ffd23f'); }
  else for (const i of [1, 4, 7]) c.rect(x + (i % 2), y + i, 9, 1, '#aab4c4');
  return `${c}`;
}
export function weather(p: Profile, _now: Date, _tz: string) {
  const s = computeStats(p), r = rng(p.login), avg = s.weeklyAvg / 7 || 1;
  const k = skyOf(s.sum7 / Math.max(1, s.weeklyAvg));
  const back = { STORM: '#2a2f4a', SUNNY: '#6fc0f5', CLOUDY: '#9ab4cc', RAINY: '#5f7088', FOGGY: '#a9b0b8' }[k], dark = k === 'STORM' || k === 'RAINY';
  const bg = canvas().rect(0, 0, W, 64, back).rect(0, 48, 108, 16, dark ? '#35603f' : '#5fae62');
  for (let x = 0; x < 108; x++) { const h = Math.round(6 + 4 * Math.sin(x / 13)); bg.rect(x, 48 - h, 1, h, dark ? '#2f5040' : '#4b9a5a'); }
  bg.rect(40, 38, 22, 16, '#f3ead6').rect(48, 45, 6, 9, '#8a5c36').rect(56, 42, 4, 4, dark ? '#ffd86b' : '#8fd3ff');
  for (let i = 0; i < 8; i++) bg.rect(38 + i, 37 - i, 26 - i * 2, 1, '#c4562f');
  if (k === 'SUNNY') bg.disc(88, 14, 7, () => '#ffe27a');
  let css = KIT_CSS, fx = '';
  const cloudCol = k === 'STORM' ? '#4a5070' : dark ? '#8a94a8' : '#ffffff';
  for (let i = 0; i < { STORM: 6, SUNNY: 1, CLOUDY: 5, RAINY: 5, FOGGY: 0 }[k]; i++) fx += g('cl', canvas().rect(0, 3, 22, 5, cloudCol).rect(4, 0, 11, 3, cloudCol), `animation-delay:${-i * 7}s`).replace('<g class="cl"', `<g transform="translate(0 ${3 + ((i * 5) % 14)})"><g class="cl"`) + '</g>';
  css += '@keyframes cl{from{transform:translateX(-24px)}to{transform:translateX(110px)}}.cl{animation:cl 36s linear infinite}';
  if (dark) { const c = canvas(); for (let i = 0; i < 45; i++) { const x = r() * 108, y = r() * 64; c.rect(x, y, 1, 3, '#8fc8ff').rect(x, y + 64, 1, 3, '#8fc8ff'); } fx += move(0, -64, g('rn', c)); css += '@keyframes rn{to{transform:translateY(64px)}}.rn{animation:rn .9s linear infinite}'; }
  if (k === 'STORM') { fx += g('bt', canvas().rect(80, 14, 3, 8, '#ffe27a').rect(77, 22, 4, 6, '#ffe27a').rect(74, 28, 3, 10, '#ffe27a')); css += '@keyframes bt{0%{opacity:0}90%{opacity:1}93%{opacity:0}96%{opacity:1}99%{opacity:0}}.bt{animation:bt 4s steps(1) infinite}'; }
  if (k === 'FOGGY') { const c = canvas(); for (let i = 0; i < 16; i++) c.rect(r() * 90 - 10, 8 + i * 3.4, 30 + r() * 40, 2, '#c8ced4'); fx += g('fg', c); css += '@keyframes fg{0%,100%{transform:translateX(-6px)}50%{transform:translateX(10px)}}.fg{animation:fg 14s linear infinite}'; }
  // 내일 예보: 최근 12주 같은 요일에 활동한 비율
  const same = p.days.slice(0, -6).filter((_, i, a) => (a.length - 1 - i) % 7 === 0).slice(-12), prob = Math.round((same.filter((d) => d.count > 0).length / Math.max(1, same.length)) * 100);
  const panel = canvas().rect(108, 0, 92, 64, '#1c2344').rect(108, 0, 92, 9, '#c8324a');
  let days = '';
  p.days.slice(-7).forEach((d, i) => {
    const x = 111 + i * 12.5;
    days += center(['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][new Date(d.date).getUTCDay()], x + 5.5, 13, '#8e98c9') + icon(skyOf(d.count / avg), Math.round(x), 18) + center(`${d.count}`, x + 5.5, 30, '#ffffff');
  });
  const info = `${s.sum7} THIS WEEK / USUAL ${Math.round(s.weeklyAvg)}`;
  return svg(`${p.login} commit weather: ${k}. ${info}`, css, `${bg}<clipPath id="wx"><path d="M0 0h108v64h-108z"/></clipPath><g clip-path="url(#wx)">${fx}</g>${panel}${small('COMMIT WEATHER LIVE', 112, 3, '#ffffff')}${days}${canvas().text(k, 112, 38, '#ffd23f')}${small('TOMORROW', 112, 48, '#8e98c9')}${small(`${prob}% CHANCE OF COMMITS`, 112, 53, '#ffffff')}${bar(`${p.login} REGION`, info)}`);
}

export function concert(p: Profile, _now: Date, _tz: string) {
  const s = computeStats(p), r = rng(p.login), on = s.idleDays <= 6, ratio = s.sum7 / Math.max(1, s.weeklyAvg);
  const genre = !on ? 'INTERMISSION' : ratio >= 1.8 ? 'DEATH METAL' : ratio >= 1 ? 'ROCK' : ratio >= 0.5 ? 'JAZZ' : 'LO-FI', beat = ratio >= 1.8 ? 0.35 : ratio >= 1 ? 0.5 : ratio >= 0.5 ? 0.8 : 1.3;
  const bg = canvas().rect(0, 0, W, 64, '#140f24').rect(0, 44, W, 6, '#4a3340').rect(0, 44, W, 1, '#8a5c6a');
  let css = `@keyframes hop{0%{transform:translateY(0)}50%{transform:translateY(-1px)}}.hop{animation:hop ${beat}s steps(1) infinite}`, body = '';
  if (on) {
    const wk = Array.from({ length: 36 }, (_, i) => sum(p.days.slice(-7 * (36 - i)).slice(0, 7).map((d) => d.count))), max = Math.max(1, ...wk);
    wk.forEach((v, i) => {
      const h = Math.max(1, Math.round(Math.sqrt(v / max) * 32)), c = canvas();
      for (let j = 0; j < h; j++) if (j % 3 < 2) c.rect(11 + i * 5, 43 - j, 4, 1, j > 24 ? '#ff4d8d' : j > 13 ? '#b06cf0' : '#3f7fe0');
      body += g('eq', c, `transform-origin:0 44px;animation-duration:${(beat * (1 + r() * 0.8)).toFixed(2)}s;animation-delay:-${r().toFixed(2)}s`);
    });
    css += '@keyframes eq{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.55)}}.eq{animation:eq 1s steps(4) infinite}@keyframes sp{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}.sp{animation:sp 5s ease-in-out infinite}';
    ['#ff4d8d', '#ffd23f', '#6fe8f0'].forEach((c, i) => (body += `<path class="sp" style="transform-origin:${40 + i * 60}px 0;animation-delay:${-i * 1.7}s" d="M${40 + i * 60} 0l14 46h-28z" fill="${c}" opacity=".18"/>`));
    const langs = p.languages.slice(0, 3);
    (langs.length ? langs : [{ name: 'SOLO', color: '#aab4c4' }]).forEach((l, i, a) => {
      const x = Math.round(100 + (i - (a.length - 1) / 2) * 44);
      const inst = i === 0 ? canvas().rect(5, -10, 1, 10, '#aab4c4').rect(4, -11, 3, 2, '#e8eef8') : i === 1 ? canvas().rect(-5, -4, 5, 3, '#c8324a').rect(0, -5, 8, 1, '#c9a26b') : canvas().rect(-7, -5, 15, 5, '#f3ead6').rect(-7, -4, 15, 1, '#c8324a').rect(-8, -9, 5, 1, '#ffd23f').rect(5, -9, 5, 1, '#ffd23f');
      body += move(x, 45, g('hop', walker(l.color, false, l.color) + inst, `animation-delay:-${i * 0.15}s`)) + center(l.name, x, 47, '#ffffff');
    });
  } else {
    for (let x = 0; x < W; x += 6) bg.rect(x, 0, 6, 44, x % 12 ? '#8c1f3a' : '#a82a48');
    bg.rect(0, 42, W, 2, '#ffd23f').rect(70, 16, 60, 13, '#140f24').text('BE RIGHT BACK', 75, 20, '#ffd23f');
  }
  // 관객 수 = 팔로워 (로그 눈금)
  const n = Math.min(90, Math.round(Math.log2(p.followers + 1) * 8)), rows = [canvas(), canvas()];
  for (let i = 0; i < n; i++) { const x = r() * 194, y = 53 + r() * 6, c = rows[i % 2]; c.rect(x, y, 5, 14, ['#2c2545', '#241d3c', '#352c52'][i % 3]); if (on && r() > 0.65) c.rect(x - 1, y - 4, 1, 6, '#2c2545').set(x - 1, y - 5, '#ffd23f'); }
  body += g('hop', rows[0]) + g('hop', rows[1], `animation-delay:-${beat / 2}s`);
  const info = `${genre} / ${p.followers} FANS`;
  return svg(`${p.login} live: ${info}`, css, `${bg}${body}${bar(`${p.login} LIVE`, info)}`);
}

export const DRAW_COST = 100;
export const ticketsOf = (p: Profile, save: Save) => Math.max(0, Math.floor(sum(p.history.map((d) => d.count)) / DRAW_COST) - save.draws.length);

export function capsule(p: Profile, _now: Date, _tz: string, save: Save = EMPTY) {
  const own = ITEMS.map((_, i) => save.draws.filter((d) => d === i).length), last = save.draws.at(-1), r = rng(p.login);
  const bg = canvas().rect(0, 0, W, 64, '#ffb8c8').rect(0, 52, W, 12, '#d97f95');
  for (let i = 0; i < 40; i++) bg.rect((i % 10) * 20 + (i % 20 > 9 ? 10 : 0), Math.floor(i / 10) * 14 + 3, 2, 2, '#ffccd8');
  bg.rect(12, 30, 36, 28, '#e8455a').rect(12, 30, 36, 2, '#ff8a98').rect(14, 6, 32, 24, '#cfeaff').rect(13, 4, 34, 3, '#c8324a').rect(16, 8, 2, 12, '#ffffff').rect(18, 48, 12, 8, '#5a1f30').rect(34, 36, 8, 8, '#f3ead6');
  for (let i = 0; i < 20; i++) { const x = 18 + (i % 5) * 6 + (Math.floor(i / 5) % 2), y = 27 - Math.floor(i / 5) * 4, col = Object.values(RARITY)[Math.floor(r() * 4)].color; bg.disc(x, y, 2, (_, dy) => (dy < 0 ? col : '#ffffff')); }
  const knob = canvas().rect(37, 37, 2, 6, '#8b949e').rect(35, 39, 6, 2, '#565e6e');
  let css = KIT_CSS + '@keyframes kn{0%,60%{transform:rotate(0)}80%,100%{transform:rotate(360deg)}}.kn{transform-origin:38px 40px;animation:kn 5s infinite}', pop = '';
  if (last !== undefined) {
    const it = ITEMS[last], c = RARITY[it.rarity].color;
    css += keyframes('ca', [[0, 'transform:translateY(-6px);opacity:0'], [0.05, 'transform:translateY(-6px);opacity:1'], [0.15, 'transform:translateY(0);opacity:1'], [0.3, 'transform:translateY(0);opacity:1'], [0.31, 'transform:translateY(0);opacity:0'], [1, 'opacity:0']]) + keyframes('it', [[0, 'opacity:0'], [0.31, 'opacity:0;transform:translateY(4px)'], [0.4, 'opacity:1;transform:translateY(0)'], [1, 'opacity:1;transform:translateY(0)']]) + '.ca{animation:ca 5s linear infinite}.it{animation:it 5s linear infinite}';
    pop = g('ca', canvas().disc(24, 53, 3, (_, y) => (y < 0 ? c : '#ffffff'))) + g('it', `${canvas().disc(66, 44, 8, (x, y) => ((x + y) & 1 ? null : c)).sprite(it.rows, PAL, 62, 40)}${center(it.name, 66, 55, '#5a1f30')}${center(it.rarity, 66, 32, '#5a1f30')}`);
  } else pop = center('READY', 66, 42, '#5a1f30');
  const shelf = canvas().rect(88, 4, 108, 57, '#8a5c36').rect(90, 6, 104, 53, '#4a2f28');
  let counts = '';
  ITEMS.forEach((it, i) => {
    const x = 92 + (i % 4) * 26, y = 7 + Math.floor(i / 4) * 18, c = RARITY[it.rarity].color;
    shelf.rect(x - 2, y + 15, 26, 2, '#8a5c36').rect(x, y + 14, 22, 1, c);
    const shadow = Object.fromEntries(Object.keys(PAL).map((k) => [k, '#2f1d1a']));
    shelf.sprite(it.rows, own[i] ? PAL : shadow, x + 3, y + 5);
    counts += small(own[i] ? `X${own[i]}` : '?', x + 14, y + 9, own[i] ? '#ffffff' : '#8a6a5a');
  });
  const info = `${own.filter(Boolean).length}/${ITEMS.length} FOUND / ${ticketsOf(p, save)} TICKETS LEFT`;
  return svg(`${p.login} capsule collection. ${info}`, css, `${bg}${g('kn', knob)}${pop}${shelf}${counts}${bar(`${p.login} CAPSULE SHOP`, info)}`);
}

const FISH: [string, string, string][] = [['OLD BOOT', '#6b4630', '#4a2f20'], ['SARDINE', '#aab4c4', '#7f8aa0'], ['SALMON', '#ff8f70', '#d96a50'], ['TUNA', '#3f7fe0', '#2a5aa8'], ['GOLDEN KOI', '#ffd23f', '#f08a3c'], ['GHOST SHARK', '#d8f8ff', '#8fd8e8']];
const fish = (k: number) => canvas().sprite(k === 0 ? ['.aaa.....', '.aaa.....', '.aaa.....', '.aaaaaa..', '.bbbbbbb.'] : ['..aaaa..b', '.aaaaaabb', 'akaaaaab.', '.aaaaaabb', '..bbbb..b'], { a: FISH[k][1], b: FISH[k][2], k: '#1a1326' }, 0, 0);
export function fishing(p: Profile, now: Date, tz: string) {
  const s = computeStats(p), sky = skyFor(now, tz), avg = s.weeklyAvg / 7 || 1;
  // 많이 활동한 날일수록 희귀한 물고기가 나올 확률이 높다. 날짜가 시드라 결과는 바뀌지 않는다.
  const haul = p.days.slice(-7).map((d) => {
    if (!d.count) return null;
    const r = rng(p.login + d.date), luck = r() + Math.min(0.35, (d.count / avg) * 0.12), kind = luck > 1.22 ? 5 : luck > 1.05 ? 4 : luck > 0.8 ? 3 : luck > 0.5 ? 2 : luck > 0.18 ? 1 : 0;
    return { kind, cm: Math.round((10 + kind * 22) * (0.8 + r() * 0.6)) };
  });
  const best = haul.filter((h) => h !== null).sort((a, b) => b.kind - a.kind || b.cm - a.cm)[0], r = rng(p.login);
  const bg = canvas().rect(0, 0, W, 32, sky.top).rect(0, 20, W, 12, sky.low);
  if (sky.night) for (let i = 0; i < 40; i++) bg.set(r() * W, r() * 22, '#cfd8ff');
  bg.disc(150, 11, 5, () => (sky.night ? '#fff3c4' : '#ffe27a'));
  for (let x = 0; x < W; x++) { const h = Math.round(5 + 4 * Math.sin(x / 15) + 2 * Math.sin(x / 6)); bg.rect(x, 32 - Math.max(1, h), 1, Math.max(1, h), sky.far); }
  bg.rect(0, 32, W, 32, sky.night ? '#16305c' : '#2f86b8').rect(0, 32, W, 1, '#a8e0ff').rect(0, 33, 52, 3, '#8a5c36');
  for (const x of [8, 26, 44]) bg.rect(x, 36, 3, 12, '#5a3f30');
  const waves = canvas();
  for (let i = 0; i < 26; i++) waves.rect(56 + r() * 140, 35 + r() * 12, 3 + r() * 5, 1, sky.night ? '#2a4a80' : '#5fb0dc');
  let css = KIT_CSS + '@keyframes wv{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}.wv{animation:wv 4s steps(4) infinite}', body = g('wv', waves);
  for (let i = 0; i < 3; i++) { body += move(0, 38 + i * 3, g('sw', canvas().rect(0, 1, 7, 2, '#123a66').rect(7, 0, 2, 4, '#123a66'), `animation-delay:${-i * 6}s`)); }
  css += '@keyframes sw{from{transform:translateX(200px)}to{transform:translateX(56px)}}.sw{animation:sw 17s linear infinite}';
  body += move(42, 33, walker(p.languages[0]?.color ?? '#3f7fe0', false)) + canvas().rect(46, 27, 1, 2, '#c9a26b');
  for (let i = 0; i < 22; i++) body += i % 11 ? '' : canvas().rect(46 + i, 27 - i / 2, 1, 1, '#c9a26b');
  const rod = canvas(); for (let i = 0; i < 24; i++) rod.set(46 + i, 28 - Math.floor(i * 0.7), '#c9a26b');
  for (let y = 12; y < 34; y++) rod.set(70, y, '#e8eef8');
  body += `${rod}${g('hop', canvas().rect(69, 33, 3, 2, '#ff4d5e').rect(69, 35, 3, 1, '#ffffff'))}`;
  if (best) {
    css += keyframes('jp', [[0, 'transform:translate(70px,36px);opacity:0'], [0.5, 'transform:translate(70px,36px);opacity:1'], [0.58, 'transform:translate(82px,14px);opacity:1'], [0.92, 'transform:translate(82px,14px);opacity:1'], [0.97, 'transform:translate(82px,14px);opacity:0'], [1, 'opacity:0']]) + '.jp{animation:jp 8s linear infinite}';
    body += g('jp', fish(best.kind) + small(FISH[best.kind][0], 12, 0, '#ffffff') + small(`${best.cm} CM`, 12, 3.5, '#ffe08a'), 'transform:translate(82px,14px)');
  }
  const box = canvas().rect(0, 50, W, 14, '#6b4630').rect(0, 50, W, 1, '#a0703f');
  let slots = '';
  haul.forEach((h, i) => { box.rect(4 + i * 28, 52, 24, 10, '#3b2620'); slots += h ? move(6 + i * 28, 54, fish(h.kind)) + small(`${h.cm}`, 18 + i * 28, 56, '#ffffff') : center('REST', 16 + i * 28, 56, '#8a6a5a'); });
  const info = best ? `BEST OF 7 DAYS: ${FISH[best.kind][0]} ${best.cm} CM` : 'NO BITES THIS WEEK';
  return svg(`${p.login} fishing. ${info}`, css, `${bg}${body}${box}${slots}${bar(`${p.login} FISHING LOG`, info)}`);
}

const FORTUNES = { 3: ['SHIP EVERYTHING TODAY', 'ALL TESTS PASS FIRST TRY', 'YOUR PR MERGES IN 5 MIN'], 2: ['GOOD DAY TO REFACTOR', 'A BUG WILL FIX ITSELF', 'NAMING THINGS IS EASY'], 1: ['READ THE DOCS FIRST', 'DO NOT DEPLOY TODAY', 'CHECK THE SEMICOLON', 'TAKE A LONG WALK'] };
export function slot(p: Profile, now: Date, tz: string) {
  const s = computeStats(p), date = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now), r = rng(`${p.login}${date}`);
  const luck = Math.min(0.3, 0.04 + s.streak * 0.01 + (s.sum7 >= s.weeklyAvg && s.sum7 ? 0.05 : 0)), roll = r();
  const a = Math.floor(r() * ITEMS.length), other = () => (a + 1 + Math.floor(r() * (ITEMS.length - 1))) % ITEMS.length;
  let res = [a, a, a];
  if (roll >= luck) { const b = other(); if (roll < luck + 0.35) { res = [a, a, a]; res[Math.floor(r() * 3)] = b; } else { let c = other(); while (c === b) c = other(); res = [a, b, c]; } }
  const same = (4 - new Set(res).size) as 1 | 2 | 3, fortune = FORTUNES[same][Math.floor(r() * FORTUNES[same].length)];
  const bg = canvas().rect(0, 0, W, 64, '#3a1050');
  for (let x = 0; x < W; x += 8) for (let y = 0; y < 64; y += 8) bg.rect(x + (y % 16 ? 4 : 0), y, 4, 4, '#421560');
  bg.rect(28, 4, 84, 58, '#c8324a').rect(28, 4, 84, 2, '#ff8a98').rect(34, 18, 72, 28, '#ffd23f').rect(36, 20, 68, 24, '#1a1326').rect(44, 50, 52, 8, '#5a1f30').text('LUCKY DEV', 53, 9, '#ffd23f').rect(112, 26, 5, 5, '#8b949e');
  let css = KIT_CSS, body = '';
  res.forEach((item, i) => {
    const x = 38 + i * 22, n = 14 + i * 4, c = canvas().rect(0, -n * 16, 20, (n + 1) * 16 + 8, '#fff6e0');
    for (let k = 0; k <= n; k++) c.sprite(ITEMS[k === 0 ? item : Math.floor(r() * ITEMS.length)].rows, PAL, 6, -k * 16 + 8);
    // 위에서 아래로 흐르다가 결과 칸에서 멈춘다.
    const from = `transform:translateY(${0}px)`;
    css += keyframes(`q${i}`, [[0, `transform:translateY(${n * 16}px);animation-timing-function:cubic-bezier(.15,.6,.3,1)`], [0.25 + i * 0.1, from], [1, from]]) + `.q${i}{animation:q${i} 10s infinite}`;
    body += `<clipPath id="k${i}"><path d="M${x} 20h20v24h-20z"/></clipPath><g clip-path="url(#k${i})">${move(x, 20, g(`q${i}`, c))}</g>`;
  });
  css += keyframes('lv', [[0, 'transform:translateY(0)'], [0.03, 'transform:translateY(16px)'], [0.1, 'transform:translateY(0)'], [1, 'transform:translateY(0)']]) + '.lv{animation:lv 10s infinite}@keyframes sh{0%{opacity:0}48%{opacity:1}100%{opacity:1}}.sh{animation:sh 10s steps(1) infinite}';
  const word = same === 3 ? 'JACKPOT!' : same === 2 ? 'LUCKY' : 'TOMORROW MAYBE', col = same === 3 ? '#ffd23f' : same === 2 ? '#6fe8f0' : '#c8a0d8';
  if (same === 3) { const c = canvas(); for (let i = 0; i < 30; i++) c.rect(r() * W, r() * 60, 2, 2, ['#ffd23f', '#6fe8f0', '#ff8fb3'][i % 3]); body += g('sh', g('f0', c)); }
  const info = `LUCK ${Math.round(luck * 100)}% / STREAKS RAISE LUCK`;
  return svg(`${p.login} daily fortune: ${word} ${fortune}`, css, `${bg}${body}${g('lv', canvas().rect(115, 14, 2, 12, '#aab4c4').rect(114, 10, 4, 4, '#ff4d5e'))}${small('TODAY', 126, 16, '#c8a0d8')}${g('sh', `${canvas().text(word, 126, 22, col)}${small(fortune, 126, 32, '#ffffff')}`)}${small(date, 126, 40, '#c8a0d8')}${center('ONE FREE SPIN A DAY', 70, 53, '#ffd23f')}${bar(`${p.login} DAILY FORTUNE`, info)}`);
}

export function invaders(p: Profile, _now: Date, _tz: string) {
  const s = computeStats(p), r = rng(p.login), wk = 22, days = p.days.slice(-(wk * 7)), T = 22;
  const bg = canvas().rect(0, 0, W, 64, '#07070f');
  for (let i = 0; i < 50; i++) bg.set(r() * W, r() * 60, '#3a3f66');
  let css = KIT_CSS, body = '';
  const X = (c: number) => 12 + c * 8, ship: [number, string][] = [];
  for (let c = 0; c < wk; c++) {
    const a = canvas(), b = canvas(), t = 0.04 + (c / wk) * 0.86;
    let any = false;
    for (let d = 0; d < 7; d++) {
      const n = days[c * 7 + d]?.count ?? 0;
      if (!n) continue;
      any = true;
      const col = n >= s.bigDay ? '#ff4d8d' : n > s.bigDay / 3 ? '#39d353' : '#6fe8f0', y = 6 + d * 6;
      a.sprite(['.xxx.', 'x.x.x', 'xxxxx', 'x...x'], { x: col }, X(c), y);
      b.sprite(['.xxx.', 'x.x.x', 'xxxxx', '.x.x.'], { x: col }, X(c), y);
    }
    ship.push([t, `transform:translateX(${X(c)}px)`], [t + 0.02, `transform:translateX(${X(c)}px)`]);
    if (!any) continue;
    css += keyframes(`v${c}`, [[0, 'opacity:1'], [t + 0.015, 'opacity:0'], [0.96, 'opacity:1'], [1, 'opacity:1']]) + `.v${c}{animation:v${c} ${T}s steps(1) infinite}` + keyframes(`b${c}`, [[0, 'opacity:0'], [t, 'opacity:1'], [t + 0.018, 'opacity:0'], [1, 'opacity:0']]) + `.b${c}{animation:b${c} ${T}s steps(1) infinite}`;
    body += g(`v${c}`, g('f0', a) + g('f1', b)) + g(`b${c}`, canvas().rect(X(c) + 2, 6, 1, 48, '#ffffff').rect(X(c) + 1, 10, 3, 38, '#ffd23f'), 'opacity:0');
  }
  css += keyframes('sp', [[0, `transform:translateX(${X(0)}px)`], ...ship, [1, `transform:translateX(${X(0)}px)`]]) + `.sp{animation:sp ${T}s linear infinite}`;
  const info = `${wk} WEEKS / SCORE ${sum(days.map((d) => d.count)) * 10}`;
  return svg(`${p.login} invaders. ${info}`, css, `${bg}${body}${g('sp', canvas().sprite(['..w..', '.www.', 'wwwww', 'wrwrw'], PAL, 0, 56))}${bar(`${p.login} INVADERS`, info)}`);
}
