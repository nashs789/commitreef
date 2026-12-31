// 시안 A. 최근 7일이 7턴이 되는 보스 레이드.
import type { Profile } from '../github.ts';
import { computeStats, rng } from '../stats.ts';
import { W, H, canvas, keyframes, small, smallWidth, svg, textWidth } from '../pixel.ts';

const HERO = [
  '......hhhh......',
  '.....hhhhhh.....',
  '....hhhhhhhh....',
  '....hsssssss....',
  '....hsskssks....',
  '.....sssssss....',
  '......sssss.....',
  '....aaaaaaaa....',
  '...aaaabbaaaa...',
  '...aaaabbaaass..',
  '...ssaabbaa.....',
  '....aabbbbaa....',
  '....aaaaaaaa....',
  '....ddd..ddd....',
  '....ddd..ddd....',
  '....kkk..kkkk...',
];
const WEAPON = {
  sword: ['......w', '.....ww', '....ww.', '...ww..', 'g.ww...', '.gw....', 'g.g....'],
  staff: ['..oo...', '.oooo..', '.oooo..', '..oo...', '..g....', '..g....', '..g....', '..g....', '..g....'],
  hammer: ['.wwwww.', '.wwwww.', '.wwwww.', '...g...', '...g...', '...g...', '...g...'],
};
type Job = { name: string; weapon: keyof typeof WEAPON; h: string; a: string; b: string; shot: string };
const KNIGHT: Job = { name: 'KNIGHT', weapon: 'sword', h: '#9fb3c8', a: '#3e6fb0', b: '#f2c14e', shot: '#d7ecff' };
const MAGE: Job = { name: 'MAGE', weapon: 'staff', h: '#6d3fc0', a: '#7f4fd6', b: '#f2c14e', shot: '#6ff0e0' };
const SMITH: Job = { name: 'SMITH', weapon: 'hammer', h: '#c4562f', a: '#8a4b2a', b: '#d9d9d9', shot: '#ffb347' };
export function jobFor(language?: string): Job {
  if (['C', 'C++', 'Rust', 'Go', 'Zig', 'Assembly'].includes(language ?? '')) return SMITH;
  if (['Python', 'JavaScript', 'TypeScript', 'Ruby', 'Elixir', 'Haskell', 'Vue', 'Svelte'].includes(language ?? '')) return MAGE;
  return KNIGHT;
}

// 왼쪽 절반만 정의하고 대칭으로 찍는다.
const BOSSES = [
  {
    name: 'BUG KING',
    pal: { k: '#2a1020', r: '#c8324a', d: '#8c1f3a', y: '#ffd23f', e: '#ffffff', p: '#1a0a14' },
    rows: [
      '.......y..y.', '.......yy.yy', '..k....yyyyy', '...k...yyyyy', '....k.kkkkkk', '.....kkkkkkk', '.....kkeekkk',
      'k....kkepkkk', '.k...kkkkkkk', '..kk..kkkeke', '....krrrrrrk', '...krrrrrrrk', 'kk.rrrddrrrk', '..krrrddrrrk',
      '...rrrrrrrrk', '..krrrrrrrrk', 'kk.rrrrrddrk', '...rrdrrddrk', '..k.rrrrrrrk', '.k...rrrrrrk', 'k......rrrrk',
    ],
  },
  {
    name: 'LEGACY GOLEM',
    pal: { k: '#2b2f3a', r: '#7b8494', d: '#565e6e', y: '#5fae57', e: '#ff7b3d', p: '#ffd9a0' },
    rows: [
      '......yyyyrr', '......rrrryy', '......rrrrrr', '......reerrr', '......reprrr', '......rrrrrr', '.......rdddd',
      '..yyrrrrrrrr', '.yrrrrrrrrrr', '.rrrrrrrdrrr', '.rrrdrrrrree', '.rrddrrrrree', '.rrr.rrrrrrr', '.rrr.drrrrrr',
      '.rrr.rrrdrrr', '.rrr.rrrrrrr', '.rdr.rrrrrdd', 'rrrr..rrrr..', 'rrrr..rrrr..', '.r.r..rrrr..', '.....rrrrr..',
    ],
  },
  {
    name: 'MERGE SLIME',
    pal: { k: '#12352d', r: '#39c08a', d: '#258a66', y: '#a7f5cf', e: '#ffffff', p: '#10231e' },
    rows: [
      '............', '............', '............', '............', '........yrrr', '......yyrrrr', '.....yyrrrrr',
      '....yyrrrrrr', '....yrrrrrrr', '...yrrrrrrrr', '...rrrreerrr', '..rrrreeperr', '..rrrreeperr', '..rrrrreerrr',
      '.rrrrrrrrrrr', '.rrrrrrrrkkk', '.rrdrrrrrkpp', 'rrrrrrrrrrkk', 'rrddrrrrrrrr', 'rddddrrddrrr', '.ddddddddddd',
    ],
  },
];

const T = 16; // 전체 루프(초)
const START = 0.06;
const TURN = 0.105; // 7턴 ≈ 73%
const END = START + TURN * 7;

export function raid(p: Profile, now = new Date()) {
  const s = computeStats(p);
  const job = jobFor(p.languages.find((l) => !['HTML', 'CSS', 'SCSS', 'Jupyter Notebook'].includes(l.name))?.name);
  const week = Math.floor((now.getTime() / 864e5 + 3) / 7); // 월요일(UTC)마다 +1
  const boss = BOSSES[week % BOSSES.length];
  // 남이 아니라 평소의 나를 기준으로 싸운다.
  const maxHp = Math.max(5, Math.round(s.weeklyAvg));
  const bonus = s.sum7 > 0 ? s.last7.map((_, i) => (i === 6 ? p.week.prs * 3 + p.week.reviews * 2 : 0)) : Array(7).fill(0);
  const hits = s.last7.map((n, i) => n + bonus[i]);
  const total = hits.reduce((a, b) => a + b, 0);
  const win = total >= maxHp;
  const idle = total === 0;

  const HX = 34, HY = 38, BX = 140, BY = 33;
  let css = `g{transform-box:view-box}.l{animation-duration:${T}s;animation-iteration-count:infinite;animation-timing-function:linear}`;
  const anim = (name: string, stops: [number, string][], timing = '') => {
    css += keyframes(name, stops) + `.${name}{animation-name:${name}${timing ? `;animation-timing-function:${timing}` : ''}}`;
  };

  // 배경
  const bg = canvas().rect(0, 0, W, H, '#1b1730').rect(0, 30, W, 24, '#241d40');
  const r = rng(p.login + boss.name);
  for (let i = 0; i < 40; i++) bg.set(r() * W, 12 + r() * 26, r() > 0.7 ? '#6a5a9a' : '#3a3060');
  for (let x = 0; x < W; x += 1) {
    const h = Math.round(4 + 3 * Math.sin(x / 9) + 2 * Math.sin(x / 4));
    bg.rect(x, 54 - h, 1, h, '#2e2550');
  }
  bg.rect(0, 54, W, 18, '#3b2f52').rect(0, 54, W, 1, '#6b5689');
  for (let i = 0; i < 50; i++) bg.rect(r() * W, 56 + r() * 5, 2 + r() * 4, 1, '#4b3c68');
  for (const x of [14, 96, 186]) bg.rect(x, 30, 1, 8, '#7a5230').rect(x - 1, 29, 3, 1, '#a0703f');
  const flame = [14, 96, 186].map((x) => canvas().rect(x - 1, 26, 3, 3, '#ff8c3a').rect(x, 25, 1, 3, '#ffe27a')).join('');
  css += '@keyframes fl{0%{opacity:1}50%{opacity:.6}}.fl{animation:fl .5s steps(1) infinite}@keyframes bob{0%{transform:translateY(0)}50%{transform:translateY(1px)}}.bob{animation:bob .8s steps(1) infinite}';

  // 턴별 타임라인
  const at = (i: number, f: number) => START + TURN * (i + f);
  const hero: [number, string][] = [[0, 'transform:translateX(0)']];
  const bossMove: [number, string][] = [[0, 'transform:translateX(0);opacity:1']];
  const hp: [number, string][] = [[0, 'transform:scaleX(1)']];
  let left = maxHp;
  let shots = '';
  let pops = '';
  hits.forEach((n, i) => {
    if (n > 0 && left > 0) {
      const crit = s.last7[i] >= s.bigDay;
      const ult = bonus[i] > 0;
      hero.push([at(i, 0.1), 'transform:translateX(0)'], [at(i, 0.25), `transform:translateX(${crit ? 14 : 7}px)`], [at(i, 0.5), 'transform:translateX(0)']);
      const shot = canvas().rect(0, 2, 5, 1, job.shot).rect(1, 1, 4, 3, job.shot).rect(4, 0, 2, 5, job.shot).rect(5, 1, 2, 3, '#fff');
      anim(`s${i}`, [
        [0, 'transform:translateX(0);opacity:0'], [at(i, 0.24), 'transform:translateX(0);opacity:0'], [at(i, 0.25), 'transform:translateX(0);opacity:1'],
        [at(i, 0.45), `transform:translateX(${BX - HX - 22}px);opacity:1`], [at(i, 0.46), `transform:translateX(${BX - HX - 22}px);opacity:0`], [1, 'transform:translateX(0);opacity:0'],
      ]);
      shots += `<g class="l s${i}" opacity="0"><g transform="translate(${HX + 20} ${HY + 5})">${shot}</g></g>`;
      left = Math.max(0, left - n);
      hp.push([at(i, 0.45), hp.at(-1)![1]], [at(i, 0.55), `transform:scaleX(${+(left / maxHp).toFixed(3)})`]);
      bossMove.push([at(i, 0.45), 'transform:translateX(0);opacity:1'], [at(i, 0.48), 'transform:translateX(4px);opacity:.4'], [at(i, 0.54), 'transform:translateX(-2px);opacity:1'], [at(i, 0.6), 'transform:translateX(0);opacity:1']);
      const label = `${n}${crit ? '!' : ''}`;
      const c = canvas().text(label, BX + 12 - textWidth(label) / 2, 26, ult ? '#6ff0e0' : crit ? '#ffd23f' : '#ffffff');
      const tag = ult ? 'PR/REVIEW BONUS' : crit ? 'CRITICAL' : '';
      pops += `<g class="l p${i}" opacity="0">${c}${tag && small(tag, BX + 12 - smallWidth(tag) / 2, 22, '#ffd23f')}</g>`;
    } else if (left > 0) {
      const label = idle ? 'ZZZ' : 'REST';
      pops += `<g class="l p${i}" opacity="0">${canvas().text(label, (idle ? BX + 12 : HX + 8) - textWidth(label) / 2, idle ? 26 : 30, '#8f86b8')}</g>`;
    } else return;
    anim(`p${i}`, [
      [0, 'opacity:0;transform:translateY(3px)'], [at(i, 0.44), 'opacity:0;transform:translateY(3px)'], [at(i, 0.46), 'opacity:1;transform:translateY(2px)'],
      [at(i, 0.9), 'opacity:1;transform:translateY(-2px)'], [at(i, 0.95), 'opacity:0;transform:translateY(-2px)'], [1, 'opacity:0'],
    ]);
  });
  hero.push([1, 'transform:translateX(0)']);
  const lastHp = hp.at(-1)![1];
  hp.push([0.985, lastHp], [1, 'transform:scaleX(1)']);
  const settled = 'transform:translateX(0);opacity:1';
  if (win) bossMove.push([END, settled], [END + 0.04, 'transform:translateY(24px);opacity:0'], [0.98, 'transform:translateY(24px);opacity:0'], [1, settled]);
  else bossMove.push([1, settled]);
  anim('hero', hero);
  anim('boss', bossMove);
  anim('hp', hp);

  // 스프라이트
  const heroC = canvas().sprite(HERO, { h: job.h, s: '#f2c79c', k: '#1a1326', a: job.a, b: job.b, d: '#3a2f4d' }, HX, HY);
  const wp = WEAPON[job.weapon];
  heroC.sprite(wp, { w: '#e4edf5', g: '#a0703f', o: job.shot }, HX + 13, HY + 10 - wp.length);
  const bossC = canvas().sprite(boss.rows, boss.pal, BX, BY, true);

  // HUD
  const hud = canvas().rect(0, 0, W, 11, '#120f22').rect(0, 61, W, 11, '#120f22');
  hud.text(p.login.slice(0, 20), 4, 3, '#ffffff').text(boss.name, W - 4 - textWidth(boss.name), 3, '#ff9d9d');
  hud.rect(BX - 9, 14, 42, 5, '#0c0918').rect(BX - 8, 15, 40, 3, '#46203a');
  const cells = canvas();
  s.last7.forEach((n, i) => {
    const x = 4 + i * 9;
    const lit = n >= s.bigDay ? '#ffd23f' : n > 0 ? '#39d353' : '#2c2545';
    cells.rect(x, 63, 7, 7, lit);
  });
  const cursor = canvas().rect(3, 62, 9, 1, '#fff').rect(3, 70, 9, 1, '#fff').rect(3, 62, 1, 9, '#fff').rect(11, 62, 1, 9, '#fff');
  anim('cur', [[0, 'transform:translateX(0)'], ...s.last7.map((_, i): [number, string] => [at(i, 0), `transform:translateX(${i * 9}px)`]), [0.99, 'transform:translateX(54px)'], [1, 'transform:translateX(0)']], 'steps(1)');
  const score = `7D DAMAGE ${total} / BOSS HP ${maxHp}`;
  const result = idle ? 'BOSS IS NAPPING' : win ? 'VICTORY!' : 'BOSS SURVIVED';
  const rw = textWidth(result);
  const banner = canvas().rect(100 - rw / 2 - 5, 37, rw + 10, 11, '#0c0918').text(result, Math.round(100 - rw / 2), 40, win ? '#ffd23f' : idle ? '#9fb3c8' : '#ff9d9d');
  anim('res', [[0, 'opacity:0'], [END + 0.03, 'opacity:0'], [END + 0.04, 'opacity:1'], [0.98, 'opacity:1'], [0.99, 'opacity:0'], [1, 'opacity:0']]);

  const body =
    `${bg}<g class="fl">${flame}</g>` +
    `<g class="l boss"><g class="bob">${bossC}</g></g>` +
    `<g class="l hero"><g class="bob" style="animation-delay:-.4s">${heroC}</g></g>` +
    `${shots}${hud}${small(job.name, textWidth(p.login.slice(0, 20)) + 8, 5, job.shot)}` +
    `<g class="l hp" style="transform-origin:${BX - 8}px 15px">${canvas().rect(BX - 8, 15, 40, 3, '#ff4d5e').rect(BX - 8, 15, 40, 1, '#ff9d9d')}</g>` +
    `${pops}${cells}<g class="l cur">${cursor}</g>${small(score, W - 4 - smallWidth(score), 65, '#b9b0dd')}` +
    `<g class="l res" opacity="0">${banner}</g>`;
  return svg(`${p.login}: ${boss.name}, ${total} damage of ${maxHp} HP. ${result}`, css, body);
}
