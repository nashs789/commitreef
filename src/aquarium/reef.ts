// 산호초의 지형과 배치. 산호는 tools/scenery.mjs 로 구운 3D 그림이고, 종류와 색마다 한 번만 넣어 <use> 로 심는다.
import { Art, along, blob, curve, f1, type P } from './draw.ts';
import { PALETTES, type CoralKind } from './corals.ts';
import { sprite } from './sprites.ts';
import { rng } from '../stats.ts';

const KINDS = ['stag', 'fan', 'plate', 'brain', 'bush', 'tube', 'bush'] as const;
const HEROES = ['stag', 'brain', 'fan', 'bush', 'tube'] as const; // 언덕 꼭대기에 서는 종류

export type YearBar = { year: string; count: number };
/** 연도마다 언덕 하나. 활동이 많은 해일수록 높고 산호가 울창하다. */
export function reef(a: Art, ys: YearBar[], login: string, W: number, H: number, floor: number, rock: [string, string], anemones = 0) {
  const max = Math.max(1, ...ys.map((y) => y.count)), r = rng(`reef:${login}`), slot = (W - 60) / Math.max(1, ys.length), images = new Set<string>();
  const v = ys.map((y) => Math.sqrt(y.count / max)), cx = ys.map((_, i) => 30 + slot * (i + 0.5));
  const pts: P[] = [[-20, floor + 6]];
  ys.forEach((_, i) => { pts.push([cx[i] - slot * 0.27, floor - v[i] * 40 - r() * 5], [cx[i] + slot * 0.12, floor - 3 - v[i] * 46], [cx[i] + slot * 0.5, floor + 4 - Math.min(v[i], v[i + 1] ?? 0) * 22]); });
  pts.push([W + 20, floor + 2]);
  const ground = (x: number) => { for (let i = 0; i < pts.length - 1; i++) if (x <= pts[i + 1][0]) return along(pts, (i + (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0])) / (pts.length - 1))[1]; return floor; };
  const plant = (k: CoralKind, x: number, y: number, s: number, color: number, flip: boolean, inner?: (key: string) => string) => { const key = `coral-${k}-${color % 3}`; images.add(key); return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${+(flip ? -s : s).toFixed(3)} ${+s.toFixed(3)})">${inner ? inner(key) : `<use href="#i-${key}"/>`}</g>`; };
  let back = '', front = '', labels = '';
  ys.forEach((y, i) => {
    if (y.count) {
      const n = 2 + Math.round(v[i] * 6), off = Math.floor(r() * 5);
      for (let k = 0; k < n; k++) {
        // 가운데에 주인공을 두고 양옆으로 갈수록 작아진다.
        const u = k === 0 ? 0 : (k % 2 ? -1 : 1) * Math.ceil(k / 2) / Math.ceil(n / 2), x = cx[i] + u * slot * 0.45 + (r() - 0.5) * 6;
        const tall = (k === 0 ? 0.3 + v[i] * 0.62 : (0.16 + v[i] * 0.4) * (1.05 - Math.abs(u) * 0.35)) * (0.9 + r() * 0.2), kind = k === 0 ? HEROES[(i + off) % HEROES.length] : KINDS[(i * 3 + k * 2 + off) % KINDS.length], g = plant(kind, x, ground(x) + 5, tall, i + (k % 3 === 2 ? 2 : k % 3), r() > 0.5);
        if (k === 0 || k % 3 === 0) back += g; else front += g;
      }
    }
    labels += `<text x="${f1(cx[i])}" y="${H - 38}" text-anchor="middle" font-size="9.5" font-weight="600" letter-spacing="1.2" fill="#fff" opacity=".6">${y.year}</text>`;
  });
  // 말미잘은 포크된 횟수를 뜻하므로 무작위로 심지 않는다.
  for (let i = 0; i < anemones; i++) { const x = [430, 246, 610][i]; front += plant('anem', x, ground(x) + 8, 0.56 - i * 0.06, i, i === 1, (key) => sprite(key, 4, i * 1.3)); }
  const edge = curve(pts), body = `${edge}V${H}H-20z`;
  let nub = '';
  for (let i = 0; i < 90; i++) { const x = r() * W, pal = PALETTES[Math.floor(r() * 5)]; nub += `<circle cx="${f1(x)}" cy="${f1(ground(x) + 0.5 + r() * r() * 9)}" r="${f1(0.7 + r() * 1.5)}" fill="${pal[r() > 0.3 ? 0 : 1]}" opacity=".6"/>`; }
  const ground2 = `<path d="${body}" fill="${a.linear([0, floor - 48], [0, H], [[0, rock[0]], [1, rock[1]]])}"/><path d="${curve(pts.map(([x, y]) => [x, y + (H - y) * 0.34] as P))}V${H}H-20z" fill="#04101f" opacity=".2"/><path d="${edge}" stroke="#d8f4ff" stroke-width="2.4" stroke-opacity=".22" fill="none"/>${nub}`;
  return { images, svg: `${back}${ground2}${front}`, labels };
}

/** 물빛에 잠긴 먼 산호초 실루엣 */
export function farReef(seed: string, W: number, base: number, color: string, amp: number) {
  const r = rng(seed), pts: P[] = [];
  for (let x = -20; x <= W + 40; x += 34) pts.push([x, base - amp * (0.45 + 0.4 * Math.sin(x / 105 + amp) + r() * 0.45)]);
  let sprigs = '';
  for (let i = 2; i < pts.length - 2; i++) { const [x, y] = pts[i], h = 9 + r() * amp * 0.45; for (const k of [-0.6, -0.2, 0.25, 0.65]) sprigs += `M${f1(x)} ${f1(y + 6)}Q${f1(x + k * h * 0.4)} ${f1(y - h * 0.4)} ${f1(x + k * h)} ${f1(y - h * (1 - Math.abs(k) * 0.4))}`; }
  return `<path d="${curve(pts)}V420H-20z" fill="${color}"/><path d="${sprigs}" stroke="${color}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
}

export function kelp(x: number, y: number, h: number, seed: string, c: [string, string], delay: number) {
  const r = rng(seed); let out = '';
  for (let s = 0; s < 3; s++) {
    const hh = h * (0.62 + r() * 0.4), x0 = x + (s - 1) * 10, stem: P[] = [0, 0.25, 0.5, 0.75, 1].map((t) => [x0 + Math.sin(t * 5 + s * 2) * 7 * t, y - hh * t]);
    let blades = '';
    for (let i = 1; i < 11; i++) { const [px, py] = along(stem, i / 11), k = i % 2 ? 1 : -1, l = 17 * (1.1 - i / 15); blades += `M${f1(px)} ${f1(py)}q${f1(k * l * 0.4)} ${f1(-l * 0.62)} ${f1(k * l)} ${f1(-l * 0.72)}q${f1(-k * l * 0.2)} ${f1(l * 0.62)} ${f1(-k * l)} ${f1(l * 0.72)}`; }
    out += `<g class="wd" style="animation-delay:-${f1(delay + s * 1.3)}s"><path d="${curve(stem)}" stroke="${c[1]}" stroke-width="2" fill="none"/><path d="${blades}" fill="${s === 1 ? c[0] : c[1]}"/></g>`;
  }
  return out;
}

export function jellyfish(a: Art) {
  const r = rng('jelly'); let fine = '', arms = '';
  for (let i = 0; i < 17; i++) { const x = -26 + i * 3.25, l = 44 + r() * 34; fine += `M${f1(x)} 3C${f1(x - 6)} ${f1(l * 0.35)} ${f1(x + 7)} ${f1(l * 0.65)} ${f1(x - 2 + r() * 5)} ${f1(l)}`; }
  for (const x of [-9, -3, 3, 9]) arms += blob([[x - 2.6, 0], [x - 6, 16], [x - 1, 30], [x - 4, 46], [x, 58], [x + 1.5, 44], [x + 5, 30], [x + 0.5, 16], [x + 3, 0]]);
  const bell = 'M-31 4C-34-22-18-36 0-36C18-36 34-22 31 4Q27 9 23 4.5Q18 10 13 5Q8 10.5 3 5.5Q0 9-3 5.5Q-8 10.5-13 5Q-18 10-23 4.5Q-27 9-31 4z';
  return `<path d="${fine}" stroke="#d6e6ff" stroke-width=".8" stroke-opacity=".5" fill="none"/><path d="${arms}" fill="#e8d9ff" opacity=".42"/><g class="jp"><path d="${bell}" fill="${a.radial([0, -14], 40, [[0, '#f3ecff', 0.35], [0.6, '#bfb2f0', 0.42], [0.92, '#d9d0ff', 0.75], [1, '#ffffff', 0.85]])}"/><g fill="none" stroke="#f4d3f2" stroke-width="2.6" stroke-opacity=".75"><ellipse cx="-9" cy="-17" rx="5.5" ry="4"/><ellipse cx="9" cy="-17" rx="5.5" ry="4"/><ellipse cx="0" cy="-23" rx="5" ry="3"/></g><path d="M-22-14C-19-25-10-31-2-32" stroke="#fff" stroke-width="2.4" stroke-opacity=".7" fill="none" stroke-linecap="round"/></g>`;
}
