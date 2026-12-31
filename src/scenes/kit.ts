// 여러 장면이 함께 쓰는 부품
import type { Profile } from '../github.ts';
import { W, canvas, small, smallWidth } from '../pixel.ts';
import { hourIn } from './room.ts';

export const KIT_CSS =
  '@keyframes on{0%{opacity:1}50%{opacity:0}}.f0,.f1{animation:on .5s steps(1) infinite}.f1{animation-delay:-.25s}' +
  '@keyframes hop{0%{transform:translateY(0)}50%{transform:translateY(-1px)}}.hop{animation:hop .6s steps(1) infinite}';

export const bar = (left: string, right: string, color = '#ffe08a') =>
  `${canvas().rect(0, 64, W, 8, '#15121f')}${small(left, 4, 67, '#ffffff')}${small(right, W - 4 - smallWidth(right), 67, color)}`;

export const center = (s: string, x: number, y: number, color: string) => small(s, x - smallWidth(s) / 2, y, color);
export const g = (cls: string, body: unknown, style = '') => `<g class="${cls}"${style && ` style="${style}"`}>${body}</g>`;
export const move = (x: number, y: number, body: unknown) => `<g transform="translate(${x} ${y})">${body}</g>`;
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/** 발이 (0,0)에 닿는 8x11 사람. 두 프레임을 번갈아 보여준다. */
export function walker(shirt: string, walking = true, hat = '#c4562f') {
  const base = () => canvas().rect(-2, -11, 5, 2, hat).rect(-3, -9, 7, 1, hat).rect(-2, -8, 5, 3, '#f2c79c').set(1, -7, '#1a1326').rect(-2, -5, 5, 3, shirt).rect(-4, -5, 2, 3, '#7a5230');
  const a = base().rect(-2, -2, 2, 2, '#2f3350').rect(1, -2, 2, 2, '#2f3350');
  if (!walking) return `${a}`;
  const b = base().rect(-1, -2, 3, 2, '#22253c');
  return g('f0', a) + g('f1', b);
}

export function skyFor(now: Date, tz: string) {
  const h = hourIn(tz, now);
  if (h < 6 || h >= 19) return { night: true, top: '#0f1533', low: '#232a5c', far: '#1c2350' };
  if (h < 8 || h >= 17) return { night: false, top: '#d9718a', low: '#f7b27a', far: '#b0647f' };
  return { night: false, top: '#7cc4f5', low: '#b5e2ff', far: '#8fb8d8' };
}

export function months(p: Profile) {
  const m = new Map<string, number>();
  for (const d of p.history) m.set(d.date.slice(0, 7), (m.get(d.date.slice(0, 7)) ?? 0) + d.count);
  return [...m].map(([month, count]) => ({ month, count }));
}
export function years(p: Profile) {
  const m = new Map<string, number>();
  for (const d of p.history) m.set(d.date.slice(0, 4), (m.get(d.date.slice(0, 4)) ?? 0) + d.count);
  return [...m].map(([year, count]) => ({ year, count }));
}
