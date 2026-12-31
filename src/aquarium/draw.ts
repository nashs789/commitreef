// 벡터 일러스트 도구: 점 몇 개로 매끄러운 윤곽, 결이 있는 지느러미, 부피감 있는 몸통을 만든다.
export type P = [number, number];
export const f1 = (v: number) => String(+v.toFixed(1));
const pt = (p: P) => `${f1(p[0])} ${f1(p[1])}`;

/** Catmull-Rom 스플라인을 베지어로. 첫 M 은 붙이지 않는다. */
function segs(pts: P[], closed = false) {
  const n = pts.length, at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.min(n - 1, Math.max(0, i))]);
  let d = '';
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${pt([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${pt([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${pt(c)}`;
  }
  return d;
}
export const curve = (pts: P[]) => `M${pt(pts[0])}${segs(pts)}`;
export const blob = (pts: P[]) => `M${pt(pts[0])}${segs(pts, true)}z`;
export const outline = (top: P[], bottom: P[]) => { const b = [...bottom].reverse(); return `${curve(top)}L${pt(b[0])}${segs(b)}z`; };

export function along(pts: P[], t: number): P {
  const f = Math.min(0.9999, Math.max(0, t)) * (pts.length - 1), i = Math.floor(f), u = f - i;
  const g = (k: number) => pts[Math.min(pts.length - 1, Math.max(0, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  const h = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
  return [h(0), h(1)];
}
export const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export type Stop = [offset: number, color: string, opacity?: number];
export class Art {
  defs = '';
  /** true 면 빛과 그늘을 빼고 고유색만 그린다. 3D 렌더링의 텍스처로 쓴다. */
  albedo = false;
  shape?: { top: P[]; bottom: P[] };
  /** 몸에서 따로 움직이는 지느러미. 3D 에서는 양옆에 하나씩 단다. */
  limb = { svg: '', root: [0, 0] as P };
  asLimb(svg: string, root: P) {
    if (!this.albedo) return svg;
    this.limb = { svg: this.limb.svg + svg, root };
    return '';
  }
  private n = 0;
  readonly id: string;
  constructor(id: string) { this.id = id; }
  private next() { return `${this.id}${this.n++}`; }
  private stops(s: Stop[]) { return s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join(''); }
  linear(a: P, b: P, s: Stop[]) {
    const id = this.next();
    this.defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}">${this.stops(s)}</linearGradient>`;
    return `url(#${id})`;
  }
  radial(c: P, r: number, s: Stop[]) {
    const id = this.next();
    this.defs += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}">${this.stops(s)}</radialGradient>`;
    return `url(#${id})`;
  }
  clip(d: string) {
    const id = this.next();
    this.defs += `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
    return `url(#${id})`;
  }
  pattern(w: number, h: number, inner: string) {
    const id = this.next();
    this.defs += `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${inner}</pattern>`;
    return `url(#${id})`;
  }
}

export type Fin = { root: [P, P]; edge: P[]; rays?: number; c: string; tip: string; a?: [number, number]; ray?: string; margin?: [string, number]; cls?: string };
export function fin(art: Art, f: Fin) {
  const pts: P[] = [f.root[0], ...f.edge, f.root[1]], d = `M${pt(pts[0])}${segs(pts)}z`, base = lerp(f.root[0], f.root[1], 0.5);
  const far = f.edge.reduce((m, p) => (Math.hypot(p[0] - base[0], p[1] - base[1]) > Math.hypot(m[0] - base[0], m[1] - base[1]) ? p : m));
  const [a0, a1] = f.a ?? [0.95, 0.55];
  let out = `<path d="${d}" fill="${art.linear(base, far, [[0, f.c, f.cls === 'fn' && f.rays ? 0 : a0], [0.22, f.c, a0], [0.5, f.c, (a0 + a1) / 2], [1, f.tip, a1]])}"/>`;
  if (f.rays) {
    let r = '';
    for (let i = 1; i <= f.rays; i++) {
      const t = i / (f.rays + 1), s = lerp(f.root[0], f.root[1], t), e = lerp(s, along(pts, 0.06 + t * 0.88), 0.96), m = lerp(s, e, 0.5), b = lerp(m, lerp(base, far, 0.5), 0.18);
      r += `M${pt(s)}Q${pt(b)} ${pt(e)}`;
    }
    out += `<path d="${r}" stroke="${f.ray ?? '#fff'}" stroke-width=".9" stroke-opacity=".38" fill="none"/>`;
  }
  if (f.margin) out += `<path d="${curve(pts)}" stroke="${f.margin[0]}" stroke-width="${art.albedo ? f1(f.margin[1] * 0.6) : f.margin[1]}" stroke-opacity=".8" fill="none" stroke-linecap="round"/>`;
  if (!f.cls) return out;
  const g = `<g class="${f.cls}" style="transform-origin:${f1(base[0])}px ${f1(base[1])}px">${out}</g>`;
  return f.cls === 'fn' ? art.asLimb(g, base) : g;
}

/** 홍채, 동공, 반사광이 있는 작은 눈 */
export const eye = (x: number, y: number, r: number, iris: string) =>
  `<circle cx="${x}" cy="${y}" r="${f1(r * 1.18)}" fill="#0a0f18" opacity=".45"/><circle cx="${x}" cy="${y}" r="${r}" fill="${iris}"/><circle cx="${x}" cy="${y}" r="${f1(r * 0.62)}" fill="#070a10"/><circle cx="${f1(x + r * 0.28)}" cy="${f1(y - r * 0.36)}" r="${f1(r * 0.22)}" fill="#fff" opacity=".95"/>`;

export type Torso = { top: P[]; bottom: P[]; stops: Stop[]; marks?: string; scales?: number; gill?: P[]; gloss?: number };
/** 등은 어둡고 배는 밝은 색 위에 무늬, 비늘, 아래쪽 그늘, 등의 빛을 차례로 쌓는다. */
export function torso(art: Art, t: Torso) {
  const d = outline(t.top, t.bottom), ys = [...t.top, ...t.bottom].map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), h = y1 - y0;
  const xs = t.top.map((p) => p[0]), x1 = Math.max(...xs), x0 = Math.min(...xs), cl = art.clip(d);
  let out = `<path d="${d}" fill="${art.linear([0, y0], [0, y1], t.stops)}"/><g clip-path="${cl}">${t.marks ?? ''}`;
  art.shape = { top: t.top, bottom: t.bottom };
  if (art.albedo) return `${out}</g>`;
  if (t.scales) { const s = t.scales; out += `<path d="${d}" fill="${art.pattern(s, s, `<path d="M0 0Q${f1(s * 0.75)} ${s / 2} 0 ${s}M${s / 2} ${-s / 2}Q${f1(s * 1.25)} 0 ${s / 2} ${s / 2}Q${f1(s * 1.25)} ${s} ${s / 2} ${s * 1.5}" stroke="#fff" stroke-opacity=".2" stroke-width=".7" fill="none"/>`)}"/>`; }
  for (const [w, o] of [[0.34, 0.07], [0.2, 0.08], [0.09, 0.1]]) out += `<path d="${curve(t.bottom)}" stroke="#06122a" stroke-width="${f1(h * w)}" stroke-opacity="${o}" fill="none"/>`;
  for (const [w, o] of [[0.42, 0.18], [0.28, 0.22], [0.16, 0.3], [0.06, 0.5]]) out += `<path d="${curve(t.top)}" stroke="#d8f4ff" stroke-width="${f1(h * w)}" stroke-opacity="${+((t.gloss ?? 0.22) * o).toFixed(3)}" fill="none"/>`;
  out += `<path d="${d}" fill="${art.linear([x0, 0], [x1, 0], [[0, '#06122a', 0.28], [0.35, '#06122a', 0], [1, '#06122a', 0]])}"/>`;
  if (t.gill) out += `<path d="${curve(t.gill)}" stroke="#06122a" stroke-width="1.8" stroke-opacity=".2" fill="none" stroke-linecap="round"/><path d="${curve(t.gill.map((p) => [p[0] + 2, p[1]] as P))}" stroke="#fff" stroke-width="1" stroke-opacity=".18" fill="none" stroke-linecap="round"/>`;
  return `${out}</g>`;
}
