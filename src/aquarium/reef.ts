// 산호초. 산호 종류마다 100 단위 높이의 원형을 한 번만 정의하고 <use> 로 색과 크기를 바꿔 심는다.
import { Art, along, blob, curve, f1, lerp, type P } from './draw.ts';
import { rng } from '../stats.ts';

const C = 'var(--c)', D = 'var(--d)', T = 'var(--t)'; // 본색, 그늘, 끝의 밝은 색

function branching(seed: string, spread: number, depth: number, lean: number) {
  const r = rng(seed), lv: string[] = Array(depth + 1).fill(''); let tips = '';
  const grow = (x: number, y: number, a: number, len: number, d: number) => {
    const b = a + (r() - 0.5) * 0.35, mx = x + Math.cos(a) * len * 0.5, my = y + Math.sin(a) * len * 0.5, x2 = mx + Math.cos(b) * len * 0.5, y2 = my + Math.sin(b) * len * 0.5;
    lv[d] += `M${f1(x)} ${f1(y)}Q${f1(mx)} ${f1(my)} ${f1(x2)} ${f1(y2)}`;
    if (d === depth) { tips += `M${f1(lerp([x, y], [x2, y2], 0.7)[0])} ${f1(lerp([x, y], [x2, y2], 0.7)[1])}L${f1(x2)} ${f1(y2)}`; return; }
    const n = d === 0 ? 3 : r() > 0.72 ? 3 : 2;
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * spread * (0.8 + r() * 0.5); grow(x2, y2, (b + o) * 0.9 + -Math.PI / 2 * 0.1, len * (0.68 + r() * 0.2), d + 1); }
  };
  for (const k of [-1, 0, 1]) grow(k * 7, 4, -Math.PI / 2 + k * lean, 27, 0);
  const w = [9, 6.6, 5, 3.8, 3];
  const all = (c: string, k: number, dx: number, op = 1) => `<g stroke="${c}" opacity="${op}" transform="translate(${dx} 0)">${lv.map((_, i) => `<use href="#${seed}${i}" stroke-width="${f1(w[i] * k)}"/>`).join('')}</g>`;
  return `<defs>${lv.map((d, i) => `<path id="${seed}${i}" d="${d}"/>`).join('')}</defs><g fill="none" stroke-linecap="round" stroke-linejoin="round">${all(D, 1.25, 0.8)}${all(C, 0.9, 0)}${all(T, 0.22, -0.9, 0.4)}<path d="${tips}" stroke="${T}" stroke-width="2.6"/></g>`;
}

function seaFan(seed: string) {
  const r = rng(seed); let thick = '', thin = '', net = '';
  const grow = (x: number, y: number, a: number, len: number, d: number) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len, s = `M${f1(x)} ${f1(y)}L${f1(x2)} ${f1(y2)}`;
    if (d < 2) thick += s; else if (d < 4) thin += s; else net += s;
    if (d < 6) for (const k of [-1, 1]) if (d < 5 || r() > 0.35) grow(x2, y2, a + k * (0.16 + r() * 0.2), len * (0.8 + r() * 0.12), d + 1);
  };
  for (const a of [-2.15, -1.8, -1.35, -1]) grow(0, 0, a, 23, 0);
  const web = blob([[0, 2], [-32, -18], [-62, -52], [-58, -88], [-26, -106], [8, -108], [42, -98], [62, -66], [40, -24]]);
  return `<path d="${web}" fill="${C}" opacity=".2"/><g fill="none" stroke-linecap="round"><path d="${net}" stroke="${C}" stroke-width="1.1"/><path d="${thin}" stroke="${C}" stroke-width="1.9"/><path d="${thick}" stroke="${D}" stroke-width="3.6"/></g>`;
}

function tubes(a: Art, seed: string) {
  const r = rng(seed), shade = a.linear([-1, 0], [1, 0], [[0, '#fff', 0.28], [0.35, '#fff', 0], [1, '#080818', 0.5]]); let out = '';
  for (const [x, h, w, b] of [[-26, 62, 8, -7], [22, 70, 9, 7], [-10, 92, 10, -3], [34, 40, 7, 9], [8, 76, 9.5, 2], [-36, 34, 6.5, -8], [-2, 48, 8.5, -1]] as number[][]) {
    const t = x + b, d = `M${f1(x * 0.6 - w * 0.6)} 4C${f1(x - w * 1.1)} ${f1(-h * 0.4)} ${f1(t - w * 0.7)} ${f1(-h * 0.7)} ${f1(t - w)} ${-h}L${f1(t + w)} ${-h}C${f1(t + w * 0.8)} ${f1(-h * 0.65)} ${f1(x + w * 1.1)} ${f1(-h * 0.35)} ${f1(x * 0.6 + w * 0.6)} 4z`;
    let rib = ''; for (let i = 1; i < 6; i++) { const y = -h * (i / 6.3), c = x + b * (i / 6); rib += `M${f1(c - w * 0.75)} ${f1(y)}q${f1(w * 0.75)} ${f1(1.5 + r() * 2)} ${f1(w * 1.5)} 0`; }
    out += `<path d="${d}" fill="${C}"/><path d="${rib}" stroke="${D}" stroke-width="1.1" stroke-opacity=".5" fill="none"/><g transform="translate(${f1(t)} 0) scale(${w} 1)"><path d="M-1 ${-h}H1L.7 4H-.7z" fill="${shade}"/></g><ellipse cx="${f1(t)}" cy="${-h}" rx="${f1(w)}" ry="${f1(w * 0.36)}" fill="${T}"/><ellipse cx="${f1(t)}" cy="${f1(-h + 0.4)}" rx="${f1(w * 0.72)}" ry="${f1(w * 0.23)}" fill="#160d22"/>`;
  }
  return out;
}

function brain(a: Art) {
  const d = 'M-62 6C-70-34-40-66 0-66C40-66 70-34 62 6C40 12-40 12-62 6z'; let m = '';
  for (let k = 0; k < 9; k++) {
    const pts: P[] = [], f = 0.14 + k * 0.105;
    for (let i = 0; i <= 22; i++) { const th = Math.PI * (1 + i / 22), wob = 1 + 0.045 * Math.sin(i * 2.1 + k * 1.7) + 0.03 * Math.sin(i * 3.7 + k); pts.push([Math.cos(th) * 66 * f ** 0.8 * wob, 4 + Math.sin(th) * 69 * f * wob]); }
    m += curve(pts);
  }
  const c = a.clip(d);
  return `<path d="${d}" fill="${C}"/><g clip-path="${c}"><path d="${m}" stroke="${D}" stroke-width="3.4" fill="none"/><path d="${m}" stroke="${T}" stroke-width="1" stroke-opacity=".55" fill="none" transform="translate(0 -2.4)"/><path d="${d}" fill="${a.radial([-18, -52], 92, [[0, '#fff', 0.38], [0.4, '#fff', 0], [0.6, '#080a20', 0.08], [1, '#080a20', 0.62]])}"/></g>`;
}

function plates(a: Art) {
  let out = `<path d="M-24 6C-12-14-17-50-10-82H11C16-50 13-14 28 6z" fill="${D}"/>`;
  for (const [x, y, w, h] of [[13, -26, 46, 9], [-15, -42, 47, 9], [11, -59, 43, 8.5], [-5, -76, 37, 8]]) {
    let rad = ''; for (let i = 0; i < 20; i++) { const th = (i / 20) * Math.PI * 2; rad += `M${f1(x + Math.cos(th) * w * 0.35)} ${f1(y + Math.sin(th) * h * 0.35)}L${f1(x + Math.cos(th) * w * 0.9)} ${f1(y + Math.sin(th) * h * 0.9)}`; }
    out += `<path d="M${x - w} ${y}C${x - w * 0.5} ${y + 22} ${x + w * 0.5} ${y + 22} ${x + w} ${y}z" fill="${D}"/><path d="M${x - w} ${y}C${x - w * 0.5} ${y + 22} ${x + w * 0.5} ${y + 22} ${x + w} ${y}z" fill="#080a20" opacity=".3"/><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${C}"/><path d="${rad}" stroke="${D}" stroke-width="1" stroke-opacity=".55"/><path d="M${x - w} ${y}A${w} ${h} 0 0 0 ${x + w} ${y}" stroke="${T}" stroke-width="2" stroke-opacity=".85" fill="none"/><ellipse cx="${x - w * 0.2}" cy="${y - h * 0.3}" rx="${w * 0.6}" ry="${h * 0.45}" fill="#fff" opacity=".14"/>`;
  }
  return out;
}

function anemone(seed: string) {
  const r = rng(seed); let back = '', front = '', tb = '', tf = '';
  for (let i = 0; i < 34; i++) {
    const k = (i % 17) / 16 - 0.5, h = (52 + r() * 26) * (1 - Math.abs(k) * 0.55) * (i < 17 ? 1 : 0.74), x = k * 62, tx = x * 1.55 + (r() - 0.5) * 12;
    const s = `M${f1(x * 0.7)} -12Q${f1(x * 0.8 + (r() - 0.5) * 16)} ${f1(-h * 0.6)} ${f1(tx)} ${f1(-h)}`, t = `M${f1(tx)} ${f1(-h)}h.1`;
    if (i < 17) { back += s; tb += t; } else { front += s; tf += t; }
  }
  return `<path d="M-30 5C-34-8-30-16-26-18H26C30-16 34-8 30 5z" fill="${D}"/><g fill="none" stroke-linecap="round"><g class="wd"><path d="${back}" stroke="${D}" stroke-width="5.4"/><path d="${tb}" stroke="${C}" stroke-width="7"/></g><g class="wd" style="animation-delay:-2s"><path d="${front}" stroke="${C}" stroke-width="5.4"/><path d="${tf}" stroke="${T}" stroke-width="7.4"/></g></g>`;
}

const PALETTES: [string, string, string][] = [
  ['#e4837a', '#8d3b4c', '#ffe3d3'], ['#c8678f', '#6d2c5a', '#ffd3e2'], ['#dca45c', '#8a5230', '#fff0c9'], ['#8f7cc0', '#463a7c', '#e4dcff'], ['#6fa79a', '#2b5a5c', '#dcf5e4'],
];
const KINDS = ['stag', 'fan', 'plate', 'brain', 'bush', 'tube', 'bush'] as const;

const HEROES = ['stag', 'brain', 'fan', 'bush', 'tube'] as const; // 언덕 꼭대기에 서는 종류

export type YearBar = { year: string; count: number };
/** 연도마다 언덕 하나. 활동이 많은 해일수록 높고 산호가 울창하다. */
export function reef(a: Art, ys: YearBar[], login: string, W: number, H: number, floor: number, rock: [string, string], anemones = 0) {
  const max = Math.max(1, ...ys.map((y) => y.count)), r = rng(`reef:${login}`), slot = (W - 60) / Math.max(1, ys.length), used = new Set<string>();
  const v = ys.map((y) => Math.sqrt(y.count / max)), cx = ys.map((_, i) => 30 + slot * (i + 0.5));
  const pts: P[] = [[-20, floor + 6]];
  ys.forEach((_, i) => { pts.push([cx[i] - slot * 0.27, floor - v[i] * 40 - r() * 5], [cx[i] + slot * 0.12, floor - 3 - v[i] * 46], [cx[i] + slot * 0.5, floor + 4 - Math.min(v[i], v[i + 1] ?? 0) * 22]); });
  pts.push([W + 20, floor + 2]);
  const ground = (x: number) => { for (let i = 0; i < pts.length - 1; i++) if (x <= pts[i + 1][0]) return along(pts, (i + (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0])) / (pts.length - 1))[1]; return floor; };
  const use = (k: string, x: number, y: number, s: number, pal: number, flip: boolean) => { used.add(k); const [c, d, t] = PALETTES[pal % 5]; return `<use href="#c-${k}" transform="translate(${f1(x)} ${f1(y)}) scale(${+(flip ? -s : s).toFixed(3)} ${+s.toFixed(3)})" style="--c:${c};--d:${d};--t:${t}"/>`; };
  let back = '', front = '', labels = '';
  ys.forEach((y, i) => {
    if (y.count) {
      const n = 2 + Math.round(v[i] * 6), off = Math.floor(r() * 5);
      for (let k = 0; k < n; k++) {
        // 가운데에 주인공을 두고 양옆으로 갈수록 작아진다.
        const u = k === 0 ? 0 : (k % 2 ? -1 : 1) * Math.ceil(k / 2) / Math.ceil(n / 2), x = cx[i] + u * slot * 0.45 + (r() - 0.5) * 6;
        const tall = (k === 0 ? 0.3 + v[i] * 0.62 : (0.16 + v[i] * 0.4) * (1.05 - Math.abs(u) * 0.35)) * (0.9 + r() * 0.2), kind = k === 0 ? HEROES[(i + off) % HEROES.length] : KINDS[(i * 3 + k * 2 + off) % KINDS.length], g = use(kind, x, ground(x) + 5, tall, i + (k % 3 === 2 ? 2 : k % 3), r() > 0.5);
        if (k === 0 || k % 3 === 0) back += g; else front += g;
      }
    }
    labels += `<text x="${f1(cx[i])}" y="${H - 38}" text-anchor="middle" font-size="9.5" font-weight="600" letter-spacing="1.2" fill="#fff" opacity=".6">${y.year}</text>`;
  });
  // 말미잘은 포크된 횟수를 뜻하므로 무작위로 심지 않는다.
  for (let i = 0; i < anemones; i++) { const x = [430, 246, 610][i]; front += use('anem', x, ground(x) + 8, 0.5 - i * 0.06, [1, 3, 0][i], i === 1); }
  const make: Record<string, () => string> = { stag: () => branching('stag', 0.62, 4, 0.5), bush: () => branching('bush', 0.85, 3, 0.75), fan: () => seaFan('fan'), plate: () => plates(a), brain: () => brain(a), tube: () => tubes(a, 'tube'), anem: () => anemone('anem') };
  const defs = [...used].map((k) => `<g id="c-${k}">${make[k]()}</g>`).join('');
  const edge = curve(pts), body = `${edge}V${H}H-20z`;
  let nub = '';
  for (let i = 0; i < 90; i++) { const x = r() * W, pal = PALETTES[Math.floor(r() * 5)]; nub += `<circle cx="${f1(x)}" cy="${f1(ground(x) + 0.5 + r() * r() * 9)}" r="${f1(0.7 + r() * 1.5)}" fill="${pal[r() > 0.3 ? 0 : 1]}" opacity=".6"/>`; }
  const ground2 = `<path d="${body}" fill="${a.linear([0, floor - 48], [0, H], [[0, rock[0]], [1, rock[1]]])}"/><path d="${curve(pts.map(([x, y]) => [x, y + (H - y) * 0.34] as P))}V${H}H-20z" fill="#04101f" opacity=".2"/><path d="${edge}" stroke="#d8f4ff" stroke-width="2.4" stroke-opacity=".22" fill="none"/>${nub}`;
  return { defs, svg: `${back}${ground2}${front}`, labels };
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
