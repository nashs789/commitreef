// 픽셀 캔버스 → SVG. 같은 색의 가로로 이어진 픽셀을 path 하나로 합쳐 용량을 줄인다.
export const W = 200;
export const H = 72;
export const SCALE = 4;

const G: Record<string, string> = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111',
  4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111',
  9: '111101111001111', '-': '000000111000000', '.': '000000000000010', _: '000000000000111', '!': '010010010000010',
  '/': '001001010100100', '+': '000010111010000', ':': '000010000010000', '%': '101001010100101', '?': '111001010000010', '=': '000111000111000', ',': '000000000010100',
};

export const textWidth = (s: string) => s.length * 4 - 1;

export class Canvas {
  private px = new Map<number, string>();

  set(x: number, y: number, color: string) {
    this.px.set((Math.round(y) + 512) * 4096 + Math.round(x) + 512, color);
    return this;
  }
  rect(x: number, y: number, w: number, h: number, color: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, color);
    return this;
  }
  disc(cx: number, cy: number, r: number, color: (dx: number, dy: number) => string | null) {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++)
        if (x * x + y * y <= r * r + r * 0.6) {
          const c = color(x, y);
          if (c) this.set(cx + x, cy + y, c);
        }
    return this;
  }
  /** rows 의 글자를 palette 색으로 찍는다. palette 에 없는 글자는 투명. mirror 면 왼쪽 절반만 받아 대칭으로 찍는다. */
  sprite(rows: string[], palette: Record<string, string>, x: number, y: number, mirror = false) {
    rows.forEach((row, j) => {
      const full = mirror ? row + [...row].reverse().join('') : row;
      [...full].forEach((ch, i) => palette[ch] && this.set(x + i, y + j, palette[ch]));
    });
    return this;
  }
  text(s: string, x: number, y: number, color: string) {
    [...s.toUpperCase()].forEach((ch, i) => {
      const g = G[ch];
      if (g) for (let k = 0; k < 15; k++) if (g[k] === '1') this.set(x + i * 4 + (k % 3), y + Math.floor(k / 3), color);
    });
    return this;
  }
  toString() {
    const byColor = new Map<string, string>();
    const keys = [...this.px.keys()].sort((a, b) => a - b);
    for (let i = 0; i < keys.length; ) {
      const color = this.px.get(keys[i])!;
      let n = 1;
      while (keys[i + n] === keys[i] + n && this.px.get(keys[i + n]) === color) n++;
      const x = (keys[i] % 4096) - 512;
      const y = Math.floor(keys[i] / 4096) - 512;
      byColor.set(color, (byColor.get(color) ?? '') + `M${x} ${y}h${n}v1h-${n}z`);
      i += n;
    }
    return [...byColor].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('');
  }
}

export const canvas = () => new Canvas();

/** 절반 크기 글자. 긴 이름이나 보조 정보에 쓴다. */
export const small = (s: string, x: number, y: number, color: string) =>
  `<g transform="translate(${x} ${y}) scale(.5)">${canvas().text(s, 0, 0, color)}</g>`;

export const smallWidth = (s: string) => textWidth(s) / 2;

/** [진행률 0~1, CSS 선언] 목록을 @keyframes 로 만든다. */
export const keyframes = (name: string, stops: [number, string][]) =>
  `@keyframes ${name}{${stops.map(([t, css]) => `${+(t * 100).toFixed(2)}%{${css}}`).join('')}}`;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function svg(title: string, css: string, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * SCALE}" height="${H * SCALE}" role="img" aria-label="${esc(title)}" shape-rendering="crispEdges"><title>${esc(title)}</title><style>${css}@media(prefers-reduced-motion:reduce){*{animation-play-state:paused!important}}</style><clipPath id="f"><rect width="${W}" height="${H}" rx="3"/></clipPath><g clip-path="url(#f)">${body}</g></svg>`;
}
