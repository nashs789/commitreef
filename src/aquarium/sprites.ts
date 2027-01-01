// tools/render-fish.mjs 가 미리 구운 3D 프레임. 앞쪽 swim 장은 헤엄 반복, 뒤쪽 turn 장은 오른쪽 → 왼쪽 회전이다. 한 장짜리는 움직이지 않는다.
import { existsSync, readFileSync } from 'node:fs';

const DIR = new URL('../../assets/fish/', import.meta.url);
type Meta = { box: [number, number, number, number]; w: number; h: number; swim: number; turn: number };
const cache = new Map<string, { meta: Meta; data: string }>();
function load(key: string) {
  let s = cache.get(key);
  if (!s) {
    const img = new URL(`${key}.webp`, DIR);
    if (!existsSync(img)) throw new Error(`${key} 스프라이트가 없습니다. node tools/render-fish.mjs assets/fish ${key}`);
    s = { meta: JSON.parse(readFileSync(new URL(`${key}.json`, DIR), 'utf8')), data: readFileSync(img).toString('base64') };
    cache.set(key, s);
  }
  return s;
}

/** 회전이 일어나는 구간(왕복 주기에 대한 비율). 여기서는 헤엄 장면 대신 회전 장면을 보여준다.
 * 구간을 짧게 잡아 정면을 향한 회전 장면에 오래 머물지 않게 하고, 대신 몸을 기울이는
 * bk 애니메이션으로 방향 전환을 부드럽게 잇는다. */
const T0 = 0.486, T1 = 0.5;
/** 한쪽 끝에 닿아 돌기 시작하는 시점(왕복 주기에 대한 비율) */
export const TURN = T0;
/* 애니메이션이 없는 환경(정적 렌더러, reduced-motion)에서도 첫 장면 그대로 보이도록
 * 각 클래스의 기본값을 애니메이션 시작 상태와 맞춘다. */
export const SPRITE_CSS = `@keyframes fp{0%{transform:scaleX(1)}50%{transform:scaleX(-1)}}.fp{transform:scaleX(1);animation:fp 30s steps(1) infinite}
@keyframes vs{0%{opacity:1}${T0 * 100}%{opacity:0}${T1 * 100}%{opacity:1}${(T0 + 0.5) * 100}%{opacity:0}}.vs{opacity:1;animation:vs 30s steps(1) infinite}
@keyframes vt{0%{opacity:0}${T0 * 100}%{opacity:1}${T1 * 100}%{opacity:0}${(T0 + 0.5) * 100}%{opacity:1}}.vt{opacity:0;animation:vt 30s steps(1) infinite}
@keyframes bk{0%,${(T0 - 0.02) * 100}%{transform:rotate(0deg)}${((T0 + T1) / 2) * 100}%{transform:rotate(-6deg) translateY(-5px)}${(T1 + 0.02) * 100}%,${(T0 + 0.48) * 100}%{transform:rotate(0deg)}${((T0 + T1) / 2 + 0.5) * 100}%{transform:rotate(-6deg) translateY(-5px)}100%{transform:rotate(0deg)}}.bk{animation:bk 30s ease-in-out infinite}`;

export function spriteDefs(key: string) {
  const { meta: m, data } = load(key), [x0, y0, x1, y1] = m.box, w = x1 - x0, n = m.swim + m.turn;
  const stops: string[] = [];
  for (const half of [0, 0.5]) for (let i = 0; i < m.turn; i++) stops.push(`${+((half + T0 + ((T1 - T0) * i) / m.turn) * 100).toFixed(3)}%{transform:translateX(${-(m.swim + i) * w}px)}`);
  return {
    css: n === 1 ? '' : `@keyframes s-${key}{to{transform:translateX(${-m.swim * w}px)}}.s-${key}{animation:s-${key} 1s steps(${m.swim}) infinite}@keyframes t-${key}{0%{transform:translateX(${-m.swim * w}px)}${stops.join('')}}.t-${key}{animation:t-${key} 30s steps(1) infinite}`,
    defs: `<image id="i-${key}" x="${x0}" y="${y0}" width="${w * n}" height="${y1 - y0}" preserveAspectRatio="none" href="data:image/webp;base64,${data}"/>`,
  };
}

/** 여백을 뺀 몸의 대략적인 크기. 배율 1 기준 */
export function bodyOf(key: string) {
  const [x0, y0, x1, y1] = load(key).meta.box;
  return { w: (x1 - x0) * 0.85, h: (y1 - y0) * 0.7 };
}

/** 그림의 가운데를 원점에 두고 w × h 안에 맞춘다. */
export function fitSprite(key: string, w: number, h: number) {
  const [x0, y0, x1, y1] = load(key).meta.box, k = Math.min(w / (x1 - x0), h / (y1 - y0));
  return `scale(${k.toFixed(3)}) translate(${-(x0 + x1) / 2} ${-(y0 + y1) / 2})`;
}

/** time 은 왕복 주기의 CSS. 없으면 돌지 않고 오른쪽으로만 헤엄친다. */
export function sprite(key: string, beat: number, phase: number, time?: string) {
  const [x0, y0, x1, y1] = load(key).meta.box, use = (cls: string, style: string) => `<g class="${cls}" style="${style}"><use href="#i-${key}"/></g>`;
  const view = (inner: string) => `<svg x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" overflow="hidden">${inner}</svg>`;
  const swim = use(`s-${key}`, `animation-duration:${beat.toFixed(2)}s;animation-delay:-${phase.toFixed(2)}s`);
  return time ? `<g class="fp" style="${time}"><g class="bk" style="${time}">${view(`<g class="vs" opacity="1" style="${time}">${swim}</g><g class="vt" opacity="0" style="${time}">${use(`t-${key}`, time)}</g>`)}</g></g>` : view(swim);
}
