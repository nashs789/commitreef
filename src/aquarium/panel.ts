// 수족관 위에 거는 안내판. 고른 항목만 왼쪽부터 놓고, 남는 자리는 나눠 갖는다.
import type { Profile } from '../github.ts';
import { computeStats } from '../stats.ts';
import { Art, f1 } from './draw.ts';
import { languageShare } from './cast.ts';

export const PANELS = ['languages', 'history', 'streak', 'numbers'] as const;
export type Panel = (typeof PANELS)[number];
/** 안내판에 거는 물고기. svg 는 원점이 가운데이고 지름 50 안팎의 그림 */
export type Portrait = { language: string; name: string; svg: string };

export function parsePanels(text = ''): Panel[] {
  const names = [...new Set(text.split(/[\s,]+/).filter(Boolean).map((x) => x.toLowerCase()))];
  const wrong = names.find((x) => !(PANELS as readonly string[]).includes(x));
  if (wrong) throw new Error(`Unknown panel "${wrong}". Choose from: ${PANELS.join(', ')}`);
  return names as Panel[];
}

const W = 800, PAD = 32, GAP = 32, INK = '#f3efe2', SUB = '#a9c4c6', BRASS = '#d8b066';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const num = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e5 ? `${Math.round(n / 1e3)}k` : n >= 1e4 ? `${+(n / 1e3).toFixed(1)}k` : n.toLocaleString('en-US'));
const percent = (x: number) => (x < 0.001 ? '&lt;0.1%' : x < 0.0095 ? `${(x * 100).toFixed(1)}%` : `${Math.round(x * 100)}%`);
/** 어두운 안내판에서 묻히는 언어 색은 밝힌다. */
function visible(hex: string) {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), light = (v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11) / 255;
  return light > 0.48 ? hex : `#${v.map((x) => Math.round(x + (255 - x) * (0.48 - light) * 1.3).toString(16).padStart(2, '0')).join('')}`;
}
/** 글자 폭은 잴 수 없어 어림한다. 넘치면 글자를 줄이고, 그래도 넘치면 말줄임한다. */
export const em = (s: string) => [...s].reduce((w, c) => w + (/[ilj.,' ]/.test(c) ? 0.32 : /[A-Zmw#+@]/.test(c) ? 0.7 : 0.54), 0);
function fit(s: string, size: number, room: number, min = size * 0.85) {
  const z = Math.max(min, Math.min(size, room / em(s)));
  let t = s;
  while (t.length > 1 && em(t) * z > room + 0.5) t = t.slice(0, -1);
  return { size: f1(z), text: esc(t === s ? s : `${t.slice(0, -1).trimEnd()}…`) };
}
type Block = { base: number; flex: number; draw: (x: number, w: number) => string };

export function signBoard(p: Profile, panels: Panel[], fish: Portrait[], a: Art, night: boolean) {
  const stats = computeStats(p), has = (x: Panel) => panels.includes(x), tall = has('languages') || has('history');
  const title = (x: number, s: string) => `<text x="${f1(x)}" y="30" font-size="10" font-weight="700" letter-spacing="1.6" fill="${BRASS}">${s}</text>`;
  const numbers: [number, string][] = [[p.followers, 'followers'], [p.mergedPrs, 'merged PRs'], [p.reviewed, 'reviews'], [p.stars, 'stars']];
  const shares = has('languages') ? languageShare(p) : [], total = shares.reduce((n, l) => n + l.size, 0) || 1;
  const barred = shares.length > 0, H = (tall ? 168 : 100) + (barred ? 46 : 0);

  const languages: Block = {
    base: 434, flex: 1,
    draw(x, w) {
      let g = title(x, 'SPECIES IN THIS TANK');
      if (!fish.length) return `${g}<text x="${x}" y="92" font-size="12" fill="${SUB}">No public languages yet</text>`;
      // 세 종까지는 한 줄로 가운데에, 그보다 많으면 두 줄로
      const pitch = (w + 6) / 3;
      fish.forEach((l, i) => {
        const cx = f1(x + 26 + (i % 3) * pitch), cy = fish.length > 3 ? 70 + Math.floor(i / 3) * 62 : 98, tx = f1(+cx + 32), room = pitch - 62;
        const lang = fit(l.language, 12, room / 1.12), name = fit(l.name, 8.6, room, 7.8), share = shares.find((s) => s.name === l.language)!.size / total;
        g += `<circle cx="${cx}" cy="${cy}" r="26" fill="url(#pw)" stroke="url(#pb)" stroke-width="2.4"/><g transform="translate(${cx} ${cy})">${l.svg}</g><path d="M${f1(+cx - 18.5)} ${cy - 10.5}a21.5 21.5 0 0 1 13.5-10.3" stroke="#fff" stroke-opacity=".6" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;
        g += `<text x="${tx}" y="${cy - 7}" font-size="${lang.size}" font-weight="700" fill="${INK}">${lang.text}</text><text x="${tx}" y="${cy + 9}" font-size="13" font-weight="700" fill="${BRASS}">${percent(share)}</text><text x="${tx}" y="${cy + 22}" font-size="${name.size}" font-style="italic" fill="${SUB}">${name.text}</text>`;
      });
      return g;
    },
  };

  const history: Block = {
    base: 146, flex: 3,
    draw(x, w) {
      const days = p.days.slice(-364), weeks: { sum: number; date: string }[] = [];
      for (let i = days.length; i > 0; i -= 7) { const d = days.slice(Math.max(0, i - 7), i); weeks.unshift({ sum: d.reduce((n, v) => n + v.count, 0), date: d[0].date }); }
      const max = Math.max(0, ...weeks.map((v) => v.sum)), best = weeks.findIndex((v) => v.sum === max), base = 118;
      const at = (i: number) => x + (i / Math.max(1, weeks.length - 1)) * w, pts = weeks.map((v, i) => [at(i), base - (max ? v.sum / max : 0) * 66]);
      const line = pts.slice(1).map((q, i) => { const m = f1((pts[i][0] + q[0]) / 2); return `C${m} ${f1(pts[i][1])} ${m} ${f1(q[1])} ${f1(q[0])} ${f1(q[1])}`; }).join('');
      let g = title(x, 'TIDE CHART');
      if (max) {
        const top = `M${f1(x)} ${f1(pts[0][1])}${line}`, px = pts[best][0], side = px - x < 36 ? 'start' : x + w - px < 36 ? 'end' : 'middle';
        g += `<path d="${top}V${base}H${f1(x)}z" fill="url(#pt)"/><path d="${top}" fill="none" stroke="#8fe3e0" stroke-width="1.6"/><circle cx="${f1(pts[best][0])}" cy="${f1(pts[best][1])}" r="2.8" fill="${INK}"/><text x="${f1(px)}" y="45" text-anchor="${side}" font-size="9.5" fill="${INK}">High tide ${num(max)}</text>`;
      }
      g += `<path d="M${f1(x)} ${base}h${f1(w)}" stroke="${SUB}" stroke-opacity=".5"/>`;
      const month = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
      let next = x;
      weeks.forEach((v, i) => { if (i && month(v.date) !== month(weeks[i - 1].date) && at(i) >= next && at(i) < x + w - 16) { g += `<text x="${f1(at(i))}" y="${base + 12}" font-size="9" fill="${SUB}">${month(v.date)}</text>`; next = at(i) + 36; } });
      return `${g}<text x="${f1(x)}" y="151" font-size="13" font-weight="700" fill="${INK}">${num(p.total)}<tspan font-size="10" font-weight="400" fill="${SUB}" dx="4">contributions</tspan></text>`;
    },
  };

  const card = (x: number, y: number) => `<rect x="${f1(x)}" y="${y}" width="108" height="60" rx="6" fill="#f6f1e1"/><path d="M${f1(x)} ${y + 17}v-11a6 6 0 0 1 6-6h96a6 6 0 0 1 6 6v11z" fill="#2b9a6b"/><text x="${f1(x + 54)}" y="${y + 12}" text-anchor="middle" font-size="8.5" font-weight="700" letter-spacing=".8" fill="#fff">CURRENT STREAK</text><text x="${f1(x + 54)}" y="${y + 48}" text-anchor="middle" font-size="27" font-weight="800" fill="#173c46">${num(stats.streak)}<tspan font-size="11" font-weight="600" dx="4">${stats.streak === 1 ? 'day' : 'days'}</tspan></text>`;
  const rows = (x: number, y: number, step: number) => numbers.map(([v, l], i) => `<text x="${f1(x + 38)}" y="${f1(y + i * step)}" text-anchor="end" font-size="12" font-weight="700" fill="${INK}">${num(v)}</text><text x="${f1(x + 44)}" y="${f1(y + i * step)}" font-size="10.5" fill="${SUB}">${l}</text>`).join('');
  const streak: Block = { base: 108, flex: 0, draw: (x, w) => card(x + (w - 108) / 2, tall ? 54 : 20) };
  const wide: Block = { base: 320, flex: 1, draw: (x, w) => numbers.map(([v, l], i) => { const cx = f1(x + ((i + 0.5) * w) / 4); return `<text x="${cx}" y="50" text-anchor="middle" font-size="24" font-weight="750" fill="${INK}">${num(v)}</text><text x="${cx}" y="68" text-anchor="middle" font-size="11" fill="${SUB}">${l}</text>`; }).join('') };
  const column: Block = { base: 108, flex: 0, draw: (x) => rows(x, 54, 24) };
  const both: Block = { base: 108, flex: 0, draw: (x) => card(x, 22) + rows(x, 100, 15.5) };

  // 높은 안내판에서는 연속 활동일과 수치를 한 칸에 쌓는다.
  const stack = tall && has('streak') && has('numbers'), first = panels.find((x) => x === 'streak' || x === 'numbers');
  const blocks = panels.flatMap((x) => (x === 'languages' ? [languages] : x === 'history' ? [history] : stack ? (x === first ? [both] : []) : x === 'streak' ? [streak] : [tall ? column : wide]));
  const spare = W - PAD * 2 - GAP * (blocks.length - 1) - blocks.reduce((n, b) => n + b.base, 0), flex = blocks.reduce((n, b) => n + b.flex, 0);
  let x = PAD, body = '';
  blocks.forEach((b, i) => {
    const w = b.base + (flex ? (spare * b.flex) / flex : spare / blocks.length);
    if (i) body += `<path d="M${f1(x - GAP / 2)} 24v${(tall ? 168 : 100) - 48}" stroke="${BRASS}" stroke-opacity=".35"/>`;
    body += b.draw(x, w);
    x += w + GAP;
  });

  if (barred) {
    // 자리가 모자라면 작은 언어부터 Other 로 묶는다.
    const room = W - PAD * 2, wide = (l: { name: string }) => em(l.name) * 10.5 + 46;
    const show = shares.map((l) => ({ name: l.name, color: visible(l.color), part: l.size / total }));
    let rest = 0;
    while (show.length > 1 && show.reduce((n, l) => n + wide(l), 0) + (rest ? 72 : 0) > room) rest += show.pop()!.part;
    if (rest) show.push({ name: 'Other', color: '#6f8f94', part: rest });
    const gap = Math.max(0, Math.min(24, (room - show.reduce((n, l) => n + wide(l), 0)) / Math.max(1, show.length - 1)));
    let bx = PAD, tx = PAD, bar = '', key = '';
    for (const l of show) {
      bar += `<rect x="${f1(bx)}" y="170" width="${f1(Math.max(0.6, l.part * room - 1.2))}" height="10" fill="${l.color}"/>`;
      const t = fit(l.name, 10.5, 200);
      key += `<circle cx="${f1(tx + 4)}" cy="193" r="4" fill="${l.color}"/><text x="${f1(tx + 12)}" y="197" font-size="10.5" fill="${INK}">${t.text} <tspan font-weight="700" fill="${BRASS}">${percent(l.part)}</tspan></text>`;
      bx += l.part * room; tx += wide(l) + gap;
    }
    body += `<g clip-path="url(#pc)">${bar}</g>${key}`;
  }

  const screws = [[16, 16], [W - 16, 16], [16, H - 16], [W - 16, H - 16]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3.2" fill="url(#pb)"/><path d="M${f1(cx - 1.8)} ${f1(cy - 1.2)}l3.6 2.4" stroke="#6b4e1c" stroke-width=".8"/>`).join('');
  const back = a.linear([0, 0], [0, H], night ? [[0, '#12303a'], [1, '#0a1d27']] : [[0, '#1f5560'], [1, '#143c48']]);
  const defs = `<linearGradient id="pb" x2=".6" y2="1"><stop stop-color="#f6dfa6"/><stop offset=".5" stop-color="#c0934a"/><stop offset="1" stop-color="#8a6428"/></linearGradient><radialGradient id="pw" cy=".3"><stop stop-color="#9fe0e4"/><stop offset="1" stop-color="#1f7f9c"/></radialGradient><linearGradient id="pt" x2="0" y2="1"><stop stop-color="#5fd0cf" stop-opacity=".75"/><stop offset="1" stop-color="#2b8fa0" stop-opacity=".15"/></linearGradient><clipPath id="pc"><rect x="${PAD}" y="170" width="${W - PAD * 2}" height="10" rx="5"/></clipPath>`;
  return { height: H, defs, svg: `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="${back}"/><rect x="7" y="7" width="${W - 14}" height="${H - 14}" rx="9" fill="none" stroke="${BRASS}" stroke-opacity=".7"/>${screws}${body}` };
}
