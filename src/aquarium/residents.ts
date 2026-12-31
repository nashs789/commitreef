// 주민 도감: 언어·활동 기록에 따라 계속 사는 생물. fish.ts 와 같은 좌표(오른쪽을 보고 몸길이 약 200)를 쓴다.
import { Art, blob, curve, eye, f1, fin, torso, type P } from './draw.ts';
import { rng } from '../stats.ts';
import type { Species } from './fish.ts';
import { ammonite, banggai, boxfish, lemonShark, mudskipper, seaSnake, shrimpGoby, stonefish, trigger } from './relatives.ts';

type A2 = [number, number];
const mouth = (d: string, w = 1.6) => `<path d="${d}" stroke="#1a1014" stroke-opacity=".55" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const line = (d: string, c: string, w: number, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" fill="none" stroke-linecap="round"/>`;
const spots = (seed: string, n: number, box: [number, number, number, number], r0: number, r1: number, c: string, o = 0.8) => {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) s += `<circle cx="${f1(box[0] + ((i * 0.618) % 1) * (box[2] - box[0]))}" cy="${f1(box[1] + r() * (box[3] - box[1]))}" r="${f1(r0 + r() * (r1 - r0))}"/>`;
  return `<g fill="${c}" opacity="${o}">${s}</g>`;
};

// ── 언어 ──────────────────────────────────────────────
const rabbit = (a: Art) => {
  const top: P[] = [[98, 4], [88, -8], [66, -27], [32, -41], [-10, -41], [-48, -24], [-76, -7]], bottom: P[] = [[98, 4], [88, 12], [66, 26], [30, 40], [-10, 39], [-48, 21], [-76, 6]];
  const v = { c: '#a8762e', tip: '#e0b866', a: [0.96, 0.7] as A2, ray: '#5a3a10' };
  let waves = '';
  for (let k = 0; k < 6; k++) { const y = -4 + k * 7; waves += `M60 ${y + 2}`; for (let x = 60; x > -74; x -= 14) waves += `q-3.5 ${k % 2 ? 3 : -3}-7 0t-7 0`; }
  return fin(a, { root: [[-73, -7], [-73, 6]], edge: [[-90, -26], [-112, -38], [-98, 0], [-112, 38], [-90, 25]], rays: 13, c: '#3b3326', tip: '#8a7a50', a: [1, 0.8], ray: '#d8c48a' }) +
    fin(a, { root: [[46, -35], [-60, -17]], edge: [[40, -54], [18, -62], [-10, -60], [-36, -56], [-58, -42], [-68, -24]], rays: 20, ...v }) + fin(a, { root: [[4, 38], [-60, 15]], edge: [[-8, 54], [-34, 52], [-56, 40], [-68, 22]], rays: 13, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#5b4a2c'], [0.25, '#98753a'], [0.5, '#c9b483'], [0.75, '#eee6cc'], [1, '#d9d3bf']],
      marks: line(waves, '#fbf6e2', 2.2, 0.85) + spots('rab', 46, [-60, -40, 56, -8], 1.2, 2.1, '#fdf7dd', 0.9) + `<path d="${blob([[102, 4], [84, -14], [62, -30], [54, -6], [60, 24], [84, 18]])}" fill="#d59a2c" opacity=".6"/>${line('M56-24Q48 0 56 24', '#33260f', 3.4, 0.5)}` }) +
    fin(a, { root: [[42, 4], [42, 18]], edge: [[24, -2], [8, 8], [10, 24], [26, 26]], rays: 8, ...v, a: [0.85, 0.45], cls: 'fn' }) + mouth('M97 6Q92 10 88 9') + eye(76, -6, 7, '#e8c25a');
};
const yellowTang = (a: Art) => {
  const top: P[] = [[100, 10], [88, 0], [70, -26], [36, -48], [-8, -50], [-48, -30], [-76, -8]], bottom: P[] = [[100, 10], [88, 17], [68, 34], [34, 48], [-8, 47], [-48, 27], [-76, 7]];
  const v = { c: '#f2c40c', tip: '#ffe95c', a: [1, 0.88] as A2, ray: '#b98a00' };
  return fin(a, { root: [[-73, -8], [-73, 7]], edge: [[-90, -26], [-110, -34], [-102, 0], [-110, 34], [-90, 25]], rays: 12, ...v }) + fin(a, { root: [[50, -42], [-64, -17]], edge: [[42, -66], [12, -82], [-28, -76], [-58, -54], [-74, -26]], rays: 22, ...v }) + fin(a, { root: [[20, 47], [-64, 15]], edge: [[4, 68], [-30, 70], [-58, 50], [-74, 24]], rays: 16, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#e8b400'], [0.4, '#ffd91c'], [0.7, '#ffe648'], [1, '#f0c21a']], marks: `<path d="M-52-2Q-62-5-72-1Q-62 3-52-2z" fill="#fff"/>` + line('M58-20Q50 4 56 28', '#a87c00', 2, 0.5) + line('M60-24Q10-34-60-4', '#d9a800', 1.4, 0.6) }) +
    fin(a, { root: [[42, 6], [42, 19]], edge: [[26, 0], [8, 10], [11, 27], [28, 30]], rays: 8, ...v, cls: 'fn' }) + mouth('M99 11Q94 15 90 13') + eye(70, -8, 7.2, '#f8f0c0');
};
const chromis = (a: Art) => {
  const top: P[] = [[96, 2], [86, -14], [62, -30], [26, -37], [-16, -32], [-52, -17], [-76, -9]], bottom: P[] = [[96, 2], [86, 16], [62, 30], [26, 37], [-16, 32], [-52, 16], [-76, 9]];
  const v = { c: '#1f78e0', tip: '#7fd0ff', a: [0.97, 0.65] as A2, ray: '#0b3f96' };
  return fin(a, { root: [[-73, -9], [-73, 9]], edge: [[-92, -28], [-118, -34], [-100, 0], [-118, 34], [-92, 28]], rays: 13, ...v }) + fin(a, { root: [[42, -34], [-54, -16]], edge: [[34, -52], [4, -56], [-28, -50], [-60, -50], [-68, -28]], rays: 17, ...v }) + fin(a, { root: [[0, 35], [-54, 15]], edge: [[-14, 50], [-42, 52], [-66, 44], [-66, 24]], rays: 11, ...v }) + fin(a, { root: [[32, 36], [16, 36]], edge: [[20, 54], [2, 62], [6, 46]], rays: 5, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#0d49b4'], [0.35, '#1c7bee'], [0.65, '#46aaff'], [1, '#8ed4ff']], marks: line('M98 0L70-6L50-14', '#071e52', 5, 0.75) + spots('chr', 34, [-60, -26, 50, 18], 1, 1.9, '#b6ecff', 0.75) }) +
    fin(a, { root: [[42, 4], [42, 17]], edge: [[24, -4], [8, 6], [10, 23], [27, 27]], rays: 8, ...v, a: [0.75, 0.35], cls: 'fn' }) + mouth('M95 3Q90 8 85 7') + eye(74, -5, 7.6, '#9fd8ff');
};
/** 푸른 몸에 노란 등지느러미: 파이썬 로고와 같은 두 색을 가진 곰치 */
const ribbonEel = (a: Art) => {
  const top: P[] = [[104, 0], [96, -9], [80, -13], [40, -12], [-10, -11], [-60, -9], [-100, -5], [-122, -1]], bottom: P[] = [[104, 0], [96, 6], [80, 11], [40, 12], [-10, 11], [-60, 9], [-100, 5], [-122, 1]];
  const rays = Array.from({ length: 14 }, (_, i): P => [66 - i * 14.5, -22 - (i % 2) * 2 + Math.max(0, i - 9) * 2.2]);
  return fin(a, { root: [[74, -11], [-120, -1]], edge: rays, rays: 46, c: '#f2c21a', tip: '#ffe978', a: [1, 0.85], ray: '#a87400' }) + fin(a, { root: [[-10, 10], [-120, 1]], edge: [[-30, 17], [-70, 15], [-104, 10]], rays: 20, c: '#10204e', tip: '#2b4fae', a: [1, 0.8] }) +
    torso(a, { top, bottom, stops: [[0, '#1337a8'], [0.4, '#1f5be0'], [0.75, '#2f74f2'], [1, '#16379a']], marks: `<path d="${blob([[108, -3], [96, -13], [80, -14], [88, -5]])}" fill="#ffd22e"/><path d="M106 1Q94 6 78 4L80 14H106z" fill="#f4c21c"/>` + line('M78-6Q20-3-110-1', '#79b4ff', 1.4, 0.5) }) +
    `<path d="M102-3Q110-10 113-7Q109-3 104-1z" fill="#ffd83a"/>` + mouth('M104 1Q93 5 80 2', 1.6) + eye(90, -5, 3.8, '#f6e58a');
};
const nautilus = (a: Art) => {
  const cx = -22, cy = -8, R = 62, top: P[] = [], bottom: P[] = [];
  for (let i = 0; i <= 12; i++) { const t = (i / 12) * Math.PI; top.push([cx + Math.cos(t) * R, cy - Math.sin(t) * R * 0.94]); bottom.push([cx + Math.cos(t) * R, cy + Math.sin(t) * R * 0.9]); }
  let stripes = '', arms = '';
  for (let i = 0; i < 13; i++) { const t = 0.35 + i * 0.27, o: P = [cx + Math.cos(t) * R * 1.05, cy - Math.sin(t) * R], m: P = [cx + 4 + Math.cos(t + 0.3) * R * 0.62, cy - 2 - Math.sin(t + 0.3) * R * 0.6], e: P = [cx + 8 + Math.cos(t + 0.75) * R * 0.2, cy + 2 - Math.sin(t + 0.75) * R * 0.2]; stripes += `<path d="${curve([o, m, e])}" stroke-width="${f1(10.5 - i * 0.45)}"/>`; }
  for (let i = 0; i < 15; i++) { const k = i / 14 - 0.5, y = 20 + k * 36, l = 34 + Math.cos(k * 3) * 22 + (i % 3) * 5; arms += line(`M36 ${f1(y)}Q${f1(44 + l * 0.5)} ${f1(y + k * 22 - 5)} ${f1(42 + l)} ${f1(y + k * 34 + ((i % 2) - 0.5) * 9)}`, i % 2 ? '#d9a58c' : '#f0cdb6', 4.2 - Math.abs(k) * 2); }
  return arms + `<path d="${blob([[18, -20], [38, -14], [54, 2], [58, 20], [46, 36], [26, 42], [8, 30]])}" fill="${a.linear([20, -20], [50, 40], [[0, '#8f3f24'], [0.6, '#c97a52'], [1, '#e8bd9c']])}"/>` + spots('naut', 14, [20, -12, 50, 14], 1.4, 2.6, '#f6dcc4', 0.8) +
    torso(a, { top, bottom, stops: [[0, '#f3e3cd'], [0.5, '#fff8ea'], [1, '#efdcc4']], marks: `<g fill="none" stroke="#a8431c" stroke-linecap="round" opacity=".92">${stripes}</g><circle cx="${cx + 10}" cy="${cy + 6}" r="9" fill="#2a1712" opacity=".8"/><path d="${blob([[10, -70], [44, -44], [48, 10], [34, 56], [14, 40], [20, -8]])}" fill="#fff8ec" opacity=".35"/>` }) +
    `<path d="${blob([[30, 4], [44, 2], [54, 14], [48, 30], [32, 30]])}" fill="#d9946e"/>` + eye(43, 16, 7.6, '#f4e6cf');
};
const lionfish = (a: Art) => {
  const top: P[] = [[98, 4], [90, -8], [68, -24], [34, -31], [-8, -27], [-46, -15], [-76, -8]], bottom: P[] = [[98, 4], [90, 15], [68, 26], [34, 29], [-8, 24], [-46, 13], [-76, 8]];
  let sp = '', bars = '', pec = '';
  for (let i = 0; i < 12; i++) { const x = 54 - i * 7.4, l = 60 - Math.abs(i - 4.5) * 5, t: P = [x - 13 - i * 1.6, -24 - l]; sp += `<path d="M${f1(x + 3)} -25L${f1(t[0])} ${f1(t[1])}L${f1(x - 5)} -24z" fill="#e8cdb8" opacity=".55"/>` + line(`M${f1(x)} -26L${f1(t[0])} ${f1(t[1])}`, '#fff3e4', 2.6) + `<path d="M${f1(x)} -26L${f1(t[0])} ${f1(t[1])}" stroke="#9c2f1c" stroke-width="2.8" stroke-dasharray="6 6" fill="none"/>`; }
  for (let i = 0; i < 17; i++) { const x = 88 - i * 10; bars += line(`M${x} -40Q${x - 6} 0 ${x + 1} 40`, i % 2 ? '#c4573a' : '#7d2015', i % 2 ? 1.8 : 5); }
  for (let i = 0; i < 9; i++) { const t = 0.25 + i * 0.2, l = 84 - Math.abs(i - 4) * 5, ex = 34 - Math.sin(t) * l * 1.02, ey = 8 + Math.cos(t) * l; pec += `<path d="M36 6L${f1(ex + 7)} ${f1(ey)}Q${f1(ex)} ${f1(ey + 5)} ${f1(ex - 6)} ${f1(ey - 5)}z" fill="#d98a6a" opacity=".6"/>` + line(`M36 7L${f1(ex)} ${f1(ey)}`, '#ffeede', 2.2) + `<path d="M36 7L${f1(ex)} ${f1(ey)}" stroke="#8e2a1a" stroke-width="2.6" stroke-dasharray="7 6" fill="none"/>`; }
  const v = { c: '#e0b9a2', tip: '#fff0e2', a: [0.85, 0.5] as A2, ray: '#8e2a1a' };
  return sp + fin(a, { root: [[-73, -8], [-73, 8]], edge: [[-92, -22], [-116, -20], [-122, 0], [-116, 20], [-92, 22]], rays: 12, ...v }) + fin(a, { root: [[-38, -17], [-64, -10]], edge: [[-52, -44], [-76, -44], [-78, -22]], rays: 9, ...v }) + fin(a, { root: [[-28, 18], [-62, 10]], edge: [[-44, 44], [-70, 42], [-74, 20]], rays: 9, ...v }) + fin(a, { root: [[34, 28], [14, 27]], edge: [[16, 62], [-8, 72], [2, 44]], rays: 6, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#e2b8a0'], [0.4, '#f7e3d2'], [1, '#fff6ec']], marks: bars }) + line('M88-10L96-30M94 14L104 28M84 18L88 32', '#a33a24', 2.6) + a.asLimb(`<g class="fn">${pec}</g>`, [36, 7]) + mouth('M97 6Q90 12 82 11', 2) + eye(75, -8, 6.4, '#e0a080');
};
const sharpnose = (a: Art) => {
  const top: P[] = [[104, 6], [90, -2], [70, -22], [36, -35], [-6, -33], [-46, -18], [-76, -8]], bottom: P[] = [[104, 6], [92, 13], [72, 30], [34, 42], [-8, 38], [-46, 18], [-76, 8]];
  const v = { c: '#e8c24a', tip: '#fbe9a4', a: [0.95, 0.6] as A2, ray: '#9a7414' };
  const saddle = (x: number, w: number, d: number) => `<path d="${blob([[x + w, -44], [x + w * 0.7, -14], [x, d], [x - w * 0.7, -14], [x - w, -44]])}" fill="#2c2030"/>`;
  return fin(a, { root: [[-73, -8], [-73, 8]], edge: [[-92, -20], [-114, -20], [-110, 0], [-114, 20], [-92, 20]], rays: 11, ...v }) + fin(a, { root: [[-34, -23], [-50, -16]], edge: [[-46, -44], [-62, -38], [-60, -22]], rays: 6, ...v }) + fin(a, { root: [[-32, 24], [-48, 17]], edge: [[-46, 42], [-60, 36], [-58, 22]], rays: 6, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#d9c7a0'], [0.35, '#f3ead6'], [0.7, '#ffffff'], [1, '#f2f0ea']], marks: saddle(58, 12, -2) + saddle(20, 15, 18) + saddle(-20, 14, 16) + saddle(-60, 11, 2) + spots('snp', 60, [-66, -16, 88, 24], 1, 1.9, '#b0752e', 0.75) + line('M100 4L84 2', '#d9902c', 3, 0.7) }) +
    fin(a, { root: [[34, 2], [34, 20]], edge: [[18, -6], [2, 4], [4, 22], [18, 28]], rays: 9, ...v, a: [0.75, 0.4], cls: 'fn' }) + `<path d="${blob([[106, 4], [109, 8], [104, 11], [100, 7]])}" fill="#d89a5a"/>` + eye(72, -8, 8, '#58c8b8');
};
const goby = (a: Art) => {
  const top: P[] = [[98, 2], [92, -11], [76, -18], [40, -18], [-10, -15], [-54, -11], [-80, -8]], bottom: P[] = [[98, 2], [92, 12], [74, 17], [40, 17], [-10, 14], [-54, 10], [-80, 8]];
  const v = { c: '#bfe9ee', tip: '#effcff', a: [0.8, 0.4] as A2, ray: '#3a93a8' };
  return fin(a, { root: [[-77, -8], [-77, 8]], edge: [[-94, -19], [-112, -14], [-117, 0], [-112, 14], [-94, 19]], rays: 11, ...v }) + fin(a, { root: [[44, -17], [18, -16]], edge: [[34, -42], [14, -40], [8, -24]], rays: 6, ...v }) + fin(a, { root: [[8, -15], [-58, -10]], edge: [[-4, -34], [-34, -33], [-62, -30], [-70, -16]], rays: 14, ...v }) + fin(a, { root: [[0, 14], [-56, 10]], edge: [[-14, 28], [-44, 28], [-66, 22]], rays: 12, ...v }) + fin(a, { root: [[60, 16], [46, 17]], edge: [[52, 32], [36, 34], [40, 22]], rays: 5, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#123044'], [0.38, '#0f2434'], [0.62, '#7e9aa0'], [1, '#f2f6f2']], marks: line('M100-7Q60-10-100-5', '#0bd0f0', 6.4) + line('M100-7Q60-10-100-5', '#bdf8ff', 2.2, 0.9) + line('M98 3Q50 4-100 3', '#0a1722', 6, 0.85) }) +
    fin(a, { root: [[50, 0], [50, 13]], edge: [[34, -9], [18, 0], [18, 14], [34, 20]], rays: 9, ...v, a: [0.7, 0.3], cls: 'fn' }) + mouth('M97 4Q89 9 82 7', 1.8) + eye(82, -8, 6, '#ffd98a');
};
const mandarin = (a: Art) => {
  const top: P[] = [[96, 4], [90, -10], [70, -23], [36, -27], [-6, -24], [-46, -15], [-78, -10]], bottom: P[] = [[96, 4], [90, 15], [70, 24], [36, 27], [-6, 24], [-46, 15], [-78, 10]];
  const v = { c: '#1f62d8', tip: '#ff8a2a', a: [1, 0.92] as A2, ray: '#ffb347', margin: ['#1ec8e8', 3] as [string, number] };
  let sq = '';
  for (let k = 0; k < 7; k++) { const x = 60 - k * 21; sq += `M${x} -34q-14 10-4 20t-6 18t8 20t-4 16M${x - 10} -30q10 12 0 22t4 18t-8 22`; }
  return fin(a, { root: [[-75, -10], [-75, 10]], edge: [[-92, -27], [-114, -25], [-122, 0], [-114, 25], [-92, 27]], rays: 12, ...v }) + fin(a, { root: [[48, -26], [18, -26]], edge: [[42, -62], [22, -72], [8, -46]], rays: 6, ...v }) + fin(a, { root: [[10, -24], [-52, -14]], edge: [[0, -48], [-28, -52], [-58, -44], [-66, -22]], rays: 13, ...v }) + fin(a, { root: [[0, 24], [-52, 14]], edge: [[-12, 44], [-40, 45], [-64, 34], [-62, 20]], rays: 11, ...v }) + fin(a, { root: [[58, 24], [36, 27]], edge: [[52, 48], [28, 56], [22, 36]], rays: 7, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#0f49c8'], [0.5, '#1f74ec'], [1, '#18a0d8']], marks: line(sq, '#0a2470', 9, 0.7) + line(sq, '#ff7a1c', 5.6) + line(sq, '#ffc24a', 1.6, 0.8) + `<path d="${blob([[100, 4], [86, 6], [64, 14], [72, 28], [98, 20]])}" fill="#3fc88a" opacity=".85"/>` + spots('man', 12, [62, -10, 92, 18], 1.6, 2.8, '#ffd23a', 0.9) }) +
    fin(a, { root: [[42, 2], [42, 17]], edge: [[24, -10], [2, -2], [2, 22], [24, 30]], rays: 10, ...v, a: [0.9, 0.75], cls: 'fn' }) + mouth('M95 6Q90 11 85 9', 2) + eye(74, -13, 7.6, '#ff6a2a');
};
const sailfish = (a: Art) => {
  const top: P[] = [[78, 2], [70, -6], [52, -13], [20, -17], [-20, -14], [-60, -7], [-88, -3]], bottom: P[] = [[78, 2], [70, 8], [50, 13], [18, 15], [-20, 11], [-60, 5], [-88, 3]];
  const s = { c: '#1d3f7c', tip: '#122a58', a: [1, 1] as A2 };
  return `<path d="M70-3L126 0L70 5z" fill="${a.linear([70, 0], [126, 0], [[0, '#2b4a74'], [1, '#141f33']])}"/>` + fin(a, { root: [[-85, -3], [-85, 3]], edge: [[-96, -24], [-118, -50], [-104, -14], [-99, 0], [-104, 14], [-118, 48], [-96, 22]], ...s }) +
    fin(a, { root: [[54, -13], [-48, -9]], edge: [[52, -42], [34, -58], [8, -72], [-22, -74], [-44, -52], [-52, -26]], rays: 30, c: '#1f4fb4', tip: '#3d86ee', a: [1, 0.9], ray: '#0b1f52' }) + spots('sail', 46, [-38, -56, 42, -20], 1.4, 2.5, '#0c1d4a', 0.6) + fin(a, { root: [[-62, -7], [-72, -5]], edge: [[-72, -16], [-76, -10]], ...s }) + fin(a, { root: [[-32, 9], [-50, 6]], edge: [[-46, 26], [-52, 20]], ...s }) + line('M44 12Q24 30-6 44', '#22396a', 2.4) +
    torso(a, { top, bottom, stops: [[0, '#0f2a5e'], [0.35, '#1e54a8'], [0.55, '#7fa6cc'], [0.75, '#e6eff4'], [1, '#c8d6de']], marks: Array.from({ length: 11 }, (_, i) => line(`M${46 - i * 12} -18Q${43 - i * 12} -4 ${46 - i * 12} 8`, '#9fd6ff', 2, 0.5)).join('') }) +
    fin(a, { root: [[42, 5], [30, 8]], edge: [[28, 20], [6, 30], [16, 14]], ...s, cls: 'fn' }) + mouth('M80 3Q68 6 58 5', 1.4) + eye(61, -4, 3.8, '#8aa6c0');
};
const firefish = (a: Art) => {
  const top: P[] = [[98, 0], [92, -10], [74, -16], [36, -16], [-12, -15], [-54, -11], [-80, -7]], bottom: P[] = [[98, 0], [92, 9], [74, 15], [36, 16], [-12, 14], [-54, 10], [-80, 7]];
  const v = { c: '#e8452a', tip: '#5a1230', a: [0.98, 0.85] as A2, ray: '#ffb08a' };
  return line('M46-15Q34-62 0-84', '#f6e7c4', 4) + line('M46-15Q34-62 0-84', '#ffffff', 1.6) + fin(a, { root: [[46, -16], [28, -16]], edge: [[34, -56], [14, -48], [20, -26]], rays: 5, c: '#f3e2b4', tip: '#fff6da', a: [0.9, 0.6] }) + fin(a, { root: [[22, -16], [-58, -10]], edge: [[10, -34], [-22, -34], [-58, -36], [-74, -20]], rays: 18, ...v }) + fin(a, { root: [[10, 15], [-58, 10]], edge: [[-4, 30], [-36, 32], [-62, 33], [-74, 18]], rays: 15, ...v }) + fin(a, { root: [[-77, -7], [-77, 7]], edge: [[-94, -20], [-114, -18], [-110, 0], [-114, 18], [-94, 20]], rays: 11, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#efe6c8'], [0.5, '#fffdf0'], [1, '#f6eed8']], marks: `<path d="M22-30H-100V30H22z" fill="${a.linear([22, 0], [-80, 0], [[0, '#ff8a3a', 0], [0.35, '#ff6a2c', 0.9], [0.75, '#e0301e'], [1, '#6e1226']])}"/><path d="M100-20H72Q78-2 72 20H100z" fill="#f2d25a" opacity=".55"/>` }) +
    fin(a, { root: [[54, 0], [54, 11]], edge: [[38, -6], [22, 2], [24, 14], [38, 18]], rays: 7, c: '#fff4dc', tip: '#ffffff', a: [0.7, 0.3], cls: 'fn' }) + mouth('M97 1Q90 5 84 4', 1.6) + eye(80, -5, 6.6, '#c8d8f0');
};
const cardinal = (a: Art) => {
  const top: P[] = [[96, 4], [84, -14], [60, -31], [26, -36], [-14, -28], [-50, -13], [-78, -8]], bottom: P[] = [[96, 4], [86, 18], [62, 30], [26, 33], [-14, 26], [-50, 12], [-78, 8]];
  const v = { c: '#d4172e', tip: '#ff8a8a', a: [0.95, 0.5] as A2, ray: '#7a0616' };
  return fin(a, { root: [[-75, -8], [-75, 8]], edge: [[-92, -25], [-114, -31], [-101, 0], [-114, 31], [-92, 25]], rays: 12, ...v }) + fin(a, { root: [[38, -34], [10, -33]], edge: [[28, -58], [8, -58], [0, -40]], rays: 6, ...v }) + fin(a, { root: [[-8, -28], [-38, -17]], edge: [[-20, -58], [-42, -54], [-50, -28]], rays: 9, ...v }) + fin(a, { root: [[-6, 27], [-38, 16]], edge: [[-20, 52], [-42, 48], [-48, 26]], rays: 9, ...v }) + fin(a, { root: [[36, 32], [20, 33]], edge: [[26, 52], [8, 54], [12, 40]], rays: 5, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#9c0a20'], [0.35, '#dc1f36'], [0.7, '#ff5a60'], [1, '#ffb0a8']], marks: line('M98-2L72-6', '#4a0410', 5, 0.7) + line('M56-18Q0-24-70-3', '#ff9a9a', 1.5, 0.7) + line('M52-22Q45 2 52 24', '#7a0616', 2.4, 0.5) }) +
    fin(a, { root: [[40, 4], [40, 18]], edge: [[24, -2], [8, 8], [10, 24], [26, 28]], rays: 8, ...v, a: [0.7, 0.3], cls: 'fn' }) + mouth('M95 6Q86 14 76 12', 2) + eye(72, -7, 11, '#ffd9a0');
};
const elephantfish = (a: Art) => {
  const top: P[] = [[84, 6], [78, -8], [58, -20], [22, -23], [-22, -17], [-62, -9], [-92, -4]], bottom: P[] = [[84, 6], [78, 15], [56, 20], [22, 20], [-22, 15], [-62, 7], [-92, 2]];
  const s = { c: '#7d8c98', tip: '#3d4a56', a: [1, 0.92] as A2, ray: '#2a343e' };
  return `<path d="${blob([[76, -4], [92, 2], [104, 12], [108, 26], [100, 34], [94, 28], [94, 18], [82, 12]])}" fill="${a.linear([80, 0], [104, 34], [[0, '#c3ced2'], [1, '#8d8a94']])}"/>` + fin(a, { root: [[-88, -5], [-94, 2]], edge: [[-104, -24], [-126, -38], [-114, -12], [-122, 2], [-108, 16], [-98, 10]], rays: 8, ...s }) + fin(a, { root: [[34, -22], [8, -21]], edge: [[20, -52], [6, -58], [2, -36]], rays: 7, ...s }) + fin(a, { root: [[-42, -13], [-74, -7]], edge: [[-58, -36], [-74, -28], [-80, -12]], rays: 8, ...s }) + fin(a, { root: [[-20, 14], [-44, 10]], edge: [[-36, 32], [-54, 34], [-54, 18]], rays: 7, ...s }) +
    torso(a, { top, bottom, stops: [[0, '#6b7c8a'], [0.35, '#b2c2ca'], [0.65, '#eef4f4'], [1, '#d6dfe2']], marks: `<path d="${blob([[40, -26], [10, -28], [-10, -14], [14, -8], [38, -12]])}M-30-24Q-54-12-84-6L-84-14z" fill="#39454f" opacity=".6"/>` + line('M60-4Q0-8-90-1', '#54636e', 1.4, 0.7) + line('M46-8Q40 2 46 13', '#2c3740', 2.4, 0.55) }) +
    fin(a, { root: [[42, 8], [18, 13]], edge: [[34, 32], [6, 58], [-12, 60], [0, 34]], rays: 12, ...s, cls: 'fn' }) + mouth('M84 14Q78 18 72 16', 1.8) + eye(64, -6, 6.4, '#5fc7a6');
};
const butterfly = (a: Art) => {
  const top: P[] = [[106, 8], [90, 1], [74, -16], [46, -44], [6, -55], [-36, -42], [-62, -16], [-76, -8]], bottom: P[] = [[106, 8], [90, 14], [72, 30], [44, 48], [6, 54], [-36, 42], [-62, 16], [-76, 8]];
  const v = { c: '#f6b81e', tip: '#ffe680', a: [1, 0.85] as A2, ray: '#b06a00' };
  let chev = ''; for (let i = 0; i < 9; i++) chev += `M${44 - i * 11} -58L${26 - i * 11} 0L${44 - i * 11} 58`;
  return fin(a, { root: [[-73, -8], [-73, 8]], edge: [[-90, -24], [-110, -25], [-108, 0], [-110, 25], [-90, 24]], rays: 12, ...v }) + fin(a, { root: [[34, -50], [-64, -15]], edge: [[22, -72], [-14, -78], [-52, -68], [-76, -38], [-74, -20]], rays: 21, ...v }) + fin(a, { root: [[14, 53], [-64, 15]], edge: [[-8, 72], [-44, 70], [-72, 42], [-74, 20]], rays: 16, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#f0c040'], [0.35, '#fff3cc'], [0.7, '#ffffff'], [1, '#fbe6a6']], marks: line(chev, '#d88a18', 2.4, 0.75) + `<path d="M-34-64Q-50 0-34 64H-90V-64z" fill="#f5ae14" opacity=".85"/>` + line('M66-50Q80-8 64 54', '#17121a', 13, 0.92) + `<circle cx="-40" cy="-24" r="12" fill="#fff" opacity=".8"/><circle cx="-40" cy="-24" r="9" fill="#17121a"/>` }) +
    fin(a, { root: [[40, 6], [40, 18]], edge: [[24, 0], [8, 10], [10, 26], [26, 29]], rays: 8, c: '#fff1c0', tip: '#fff', a: [0.7, 0.3], cls: 'fn' }) + mouth('M105 9L95 11', 1.8) + eye(72, -6, 6.4, '#f2d890');
};
const trevally = (a: Art) => {
  const top: P[] = [[96, 5], [88, -10], [66, -29], [30, -40], [-12, -32], [-52, -12], [-80, -4]], bottom: P[] = [[96, 5], [88, 16], [64, 27], [28, 33], [-12, 26], [-52, 10], [-80, 4]];
  const v = { c: '#8a9298', tip: '#dfe4e6', a: [1, 0.8] as A2, ray: '#4d555b' };
  return fin(a, { root: [[-77, -4], [-77, 4]], edge: [[-92, -26], [-116, -46], [-104, -10], [-98, 0], [-104, 10], [-116, 44], [-92, 24]], rays: 12, ...v }) + fin(a, { root: [[24, -39], [-62, -9]], edge: [[4, -66], [-8, -46], [-36, -30], [-66, -18]], rays: 14, ...v }) + fin(a, { root: [[8, 30], [-62, 8]], edge: [[-10, 56], [-16, 38], [-40, 24], [-66, 14]], rays: 12, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#4c565e'], [0.3, '#96a2a9'], [0.6, '#e2e8ea'], [1, '#f6f8f8']], marks: Array.from({ length: 6 }, (_, i) => line(`M${48 - i * 20} -46Q${40 - i * 20} -4 ${48 - i * 20} 36`, '#2f383f', 8, 0.6)).join('') + line('M50-10Q10-22-20 0L-84 0', '#5a656c', 1.8, 0.7) }) +
    fin(a, { root: [[42, 4], [42, 15]], edge: [[20, 6], [-8, 24], [8, 26], [30, 22]], rays: 8, ...v, a: [0.9, 0.6], cls: 'fn' }) + mouth('M95 7Q86 13 78 11', 1.8) + eye(73, -6, 6.8, '#d8dcc8');
};

// ── 활동 ──────────────────────────────────────────────
const wrasse = (a: Art) => {
  const top: P[] = [[100, 0], [90, -9], [64, -16], [20, -18], [-30, -15], [-66, -10], [-82, -9]], bottom: P[] = [[100, 0], [90, 7], [64, 14], [20, 17], [-30, 14], [-66, 10], [-82, 9]];
  const v = { c: '#2f8fe8', tip: '#c6efff', a: [0.95, 0.6] as A2, ray: '#0c3f8a' };
  return fin(a, { root: [[-79, -9], [-79, 9]], edge: [[-94, -18], [-112, -18], [-114, 0], [-112, 18], [-94, 18]], rays: 10, ...v }) + fin(a, { root: [[46, -17], [-66, -10]], edge: [[30, -28], [-10, -29], [-48, -27], [-70, -20]], rays: 20, ...v }) + fin(a, { root: [[0, 16], [-66, 10]], edge: [[-16, 27], [-46, 26], [-70, 19]], rays: 12, ...v }) +
    torso(a, { top, bottom, stops: [[0, '#2f7fe0'], [0.5, '#8fd6ff'], [1, '#e2f8ff']], marks: `<path d="M104-3L60-9L-20-12L-120-14V14L-20 7L60 1L104 2z" fill="#0b1024"/><path d="M104-20H54L30 0L54 20H104z" fill="#ffe07a" opacity=".35"/>` }) +
    fin(a, { root: [[52, 2], [52, 11]], edge: [[38, -2], [26, 6], [30, 16], [42, 18]], rays: 6, ...v, a: [0.5, 0.25], cls: 'fn' }) + mouth('M99 1L91 3', 1.4) + eye(79, -3, 4.8, '#d8e8ff');
};
const sardine = (a: Art) => {
  const top: P[] = [[98, 0], [84, -11], [48, -18], [2, -18], [-44, -11], [-82, -4]], bottom: P[] = [[98, 0], [84, 10], [46, 18], [0, 18], [-44, 10], [-82, 4]], c = { c: '#7e98a4', tip: '#cfdde2', a: [1, 0.7] as A2 };
  return fin(a, { root: [[-80, -4], [-80, 4]], edge: [[-94, -20], [-114, -30], [-98, 0], [-114, 30], [-94, 20]], rays: 8, ...c }) + fin(a, { root: [[8, -17], [-14, -15]], edge: [[-4, -34], [-18, -28]], rays: 5, ...c }) +
    torso(a, { top, bottom, stops: [[0, '#174a63'], [0.3, '#3f86a0'], [0.45, '#cfe4ea'], [0.7, '#ffffff'], [1, '#c6d6dc']], marks: Array.from({ length: 7 }, (_, i) => `<circle cx="${48 - i * 17}" cy="-4" r="3" fill="#123646" opacity=".8"/>`).join('') }) + eye(80, -2, 6, '#e6e4c0');
};
const dolphin = (a: Art) => {
  const top: P[] = [[108, 3], [92, -1], [84, -10], [66, -18], [26, -23], [-20, -18], [-60, -8], [-90, -4]], bottom: P[] = [[108, 3], [94, 9], [80, 13], [54, 19], [16, 20], [-26, 13], [-62, 5], [-90, 3]];
  const s = { c: '#4e6474', tip: '#30424f', a: [1, 1] as A2 };
  return `<path d="${blob([[-86, -3], [-98, -9], [-114, -24], [-126, -26], [-122, -12], [-110, -2], [-104, 1], [-112, 7], [-124, 18], [-114, 21], [-97, 10], [-86, 3]])}" fill="#41586a"/>` + fin(a, { root: [[10, -22], [-18, -18]], edge: [[-10, -40], [-28, -48], [-26, -30]], ...s }) +
    torso(a, { top, bottom, stops: [[0, '#364c5c'], [0.4, '#5d7a8c'], [0.62, '#a3b8c2'], [0.8, '#e6edee'], [1, '#f6f6f2']], marks: `<path d="${curve([[90, -4], [60, -4], [20, -2], [-20, -10]])}L-20-30H90z" fill="#3b5262" opacity=".55"/>` }) +
    a.asLimb(`<g class="fn">${fin(a, { root: [[50, 13], [34, 16]], edge: [[34, 32], [12, 46], [20, 28]], ...s })}</g>`, [46, 14]) + mouth('M108 4Q94 6 82 5', 1.4) + eye(76, -2, 3, '#4a3a30');
};

// ── 전설 ──────────────────────────────────────────────
const oarfish = (a: Art) => {
  const top: P[] = [[110, 0], [104, -6], [92, -9], [50, -8.5], [0, -7.5], [-60, -5.5], [-110, -3], [-140, -1]], bottom: P[] = [[110, 0], [104, 5], [92, 8], [50, 8.5], [0, 7.5], [-60, 5.5], [-110, 3], [-140, 1]];
  let crest = ''; for (let i = 0; i < 7; i++) crest += line(`M${98 - i * 3} -7Q${92 - i * 6} ${-24 - i} ${80 - i * 9} ${-33 + i * 1.5}`, '#ff4a3a', 2) + `<circle cx="${80 - i * 9}" cy="${-33 + i * 1.5}" r="2.4" fill="#ff7a5a"/>`;
  return crest + fin(a, { root: [[96, -8], [-138, -1]], edge: Array.from({ length: 14 }, (_, i): P => [84 - i * 17, -17 + (i % 2) * 2 + i * 0.6]), rays: 60, c: '#e8323a', tip: '#ff8a70', a: [1, 0.8], ray: '#8a0f1c' }) + line('M84 7Q70 30 38 34', '#ff4a3a', 1.8) + `<path d="M40 31q-9 1-12 6q8 2 13-3z" fill="#ff5a48"/>` +
    torso(a, { top, bottom, stops: [[0, '#7f99ac'], [0.35, '#dbe8ef'], [0.7, '#ffffff'], [1, '#a9c0ce']], marks: Array.from({ length: 24 }, (_, i) => line(`M${80 - i * 9} -9q-4 5-1 9`, '#2f4a5e', 1.8, 0.6)).join('') + line('M94 1L-130 0', '#8aa6b8', 1, 0.6) + `<path d="M112-10H96Q92 0 98 10H112z" fill="#5f8296" opacity=".45"/>` }) + mouth('M109 1L101 4', 1.4) + eye(100, -1, 3.6, '#f0f4f6');
};
const coelacanth = (a: Art) => {
  const top: P[] = [[98, 6], [90, -8], [70, -21], [32, -29], [-14, -27], [-60, -19], [-96, -9]], bottom: P[] = [[98, 6], [90, 17], [66, 25], [30, 28], [-14, 25], [-60, 17], [-96, 9]];
  const v = { c: '#2a4468', tip: '#587ba6', a: [1, 0.85] as A2, ray: '#0e1c33' };
  const lobe = (x: number, y: number, dx: number, dy: number, s = 1) => fin(a, { root: [[x + dx * 0.4 + 7 * s, y + dy * 0.45], [x + dx * 0.4 - 8 * s, y + dy * 0.4]], edge: [[x + dx + 10 * s, y + dy], [x + dx - 4 * s, y + dy * 1.25], [x + dx - 16 * s, y + dy * 0.85]], rays: 9, ...v }) + `<path d="${blob([[x + 9 * s, y - 2], [x + dx * 0.6 + 7 * s, y + dy * 0.62], [x + dx * 0.6 - 6 * s, y + dy * 0.66], [x - 9 * s, y - 1]])}" fill="#2b4266"/>`;
  return fin(a, { root: [[-84, -14], [-104, -5]], edge: [[-92, -36], [-112, -32], [-118, -14]], rays: 10, ...v }) + fin(a, { root: [[-84, 14], [-104, 5]], edge: [[-92, 36], [-112, 32], [-118, 14]], rays: 10, ...v }) + fin(a, { root: [[-94, -7], [-94, 7]], edge: [[-114, -8], [-126, 0], [-114, 8]], rays: 5, ...v }) + fin(a, { root: [[32, -28], [6, -28]], edge: [[22, -56], [2, -58], [-6, -40]], rays: 8, ...v }) + lobe(-36, -22, -16, -28) + lobe(-40, 20, -16, 28) + lobe(4, 26, -12, 26, 0.9) +
    torso(a, { top, bottom, stops: [[0, '#1d3354'], [0.4, '#345888'], [0.75, '#4e78a6'], [1, '#3a5f8c']], marks: spots('coel', 44, [-88, -24, 60, 24], 1.8, 4.2, '#dfeaf2', 0.75) + line('M58-24Q48 0 58 26', '#0e1c33', 3, 0.6) + line('M94 10Q80 16 66 13', '#0e1c33', 2, 0.5) }) +
    a.asLimb(`<g class="fn">${lobe(44, 14, -18, 32, 1)}</g>`, [42, 14]) + mouth('M97 8Q84 15 70 12', 2) + eye(78, -7, 6.6, '#b8f0c8');
};
const greatWhite = (a: Art) => {
  const top: P[] = [[104, 0], [92, -8], [66, -17], [28, -23], [-14, -20], [-58, -9], [-90, -3.5]], bottom: P[] = [[104, 0], [92, 7], [64, 17], [26, 22], [-14, 17], [-58, 6], [-90, 3]];
  const s = { c: '#4d5c68', tip: '#2f3b45', a: [1, 1] as A2 };
  return fin(a, { root: [[-87, -4], [-88, 3]], edge: [[-97, -26], [-117, -48], [-108, -18], [-102, -2], [-108, 14], [-114, 32], [-97, 16]], ...s }) + fin(a, { root: [[26, -22], [-8, -20]], edge: [[8, -42], [-12, -56], [-14, -36]], ...s }) + fin(a, { root: [[-58, -9], [-68, -7]], edge: [[-68, -16], [-72, -11]], ...s }) + fin(a, { root: [[-36, 12], [-52, 8]], edge: [[-50, 24], [-56, 16]], ...s }) +
    torso(a, { top, bottom, stops: [[0, '#3a4853'], [0.3, '#566874'], [0.5, '#6f818c'], [0.56, '#e9eeee'], [1, '#ffffff']], marks: `<path d="M54-9q-4 8-1 16M48-9q-4 8-1 16M42-9q-4 8-1 16M36-8q-4 8-1 15M31-7q-3 7-1 13" stroke="#1b252c" stroke-width="1.6" stroke-opacity=".65" fill="none"/>` }) +
    fin(a, { root: [[34, 10], [12, 14]], edge: [[22, 32], [-6, 54], [-14, 54], [0, 32]], c: '#4a5965', tip: '#26313a', a: [1, 1], cls: 'fn' }) + `<path d="M92 7Q82 13 70 10Q82 8 92 7z" fill="#3a1518"/>` + line('M90 8.2l-2 2.2l-2.2-1.4l-2.2 2l-2.2-1.4l-2.2 1.6', '#fff', 1.1) + mouth('M94 6Q82 11 68 9', 1.4) + eye(80, -3, 3, '#0c1014');
};

/** 물고기 몸이 아니어서 tools/critters.mjs 의 3D 모델로 굽는 생물 */
const none = () => '';

export type Home = 'mid' | 'low' | 'open' | 'floor' | 'sand';
/** home: 사는 곳. mid 중층, low 산호 가까이, open 먼바다, floor 바닥을 걸음, sand 한자리에 머묾 */
export type Resident = Species & { home: Home; beat: number };
const R = (key: string, name: string, ko: string, size: number, home: Home, beat: number, draw: (a: Art) => string): Resident => ({ key, name, ko, size, home, beat, draw });
const TREVALLY = R('trevally', 'Trevally', '줄무늬전갱이', 82, 'mid', 1, trevally);

/** 후보가 뽑힐 비율: 흔함, 드묾, 희귀 */
const WEIGHTS = [6, 3, 1];
/** 언어마다 사는 생물의 후보. 표에 없는 언어는 GitHub 언어 색으로 물들인 전갱이가 된다. */
export const LANGUAGES: Record<string, Resident[]> = {
  Java: [R('rabbit', 'Java rabbitfish', '자바독가시치', 76, 'mid', 1.05, rabbit), R('banggai', 'Banggai cardinalfish', '방가이카디널', 66, 'mid', 1.1, banggai), R('seahorse', 'Coffee seahorse', '커피색 해마', 84, 'mid', 1.4, none)],
  Python: [R('eel', 'Blue ribbon eel', '리본곰치', 136, 'low', 1.5, ribbonEel), R('gardeneel', 'Garden eel', '정원장어', 118, 'sand', 3.4, none), R('seasnake', 'Banded sea snake', '줄무늬바다뱀', 150, 'low', 1.5, seaSnake)],
  JavaScript: [R('yellowtang', 'Yellow tang', '옐로탱', 68, 'mid', 1, yellowTang), R('boxfish', 'Yellow boxfish', '노랑거북복', 64, 'mid', 0.8, boxfish), R('lemonshark', 'Lemon shark', '레몬상어', 150, 'open', 1.7, lemonShark)],
  TypeScript: [R('chromis', 'Blue damselfish', '파랑돔', 58, 'mid', 0.85, chromis), R('trigger', 'Blue triggerfish', '파랑쥐치', 76, 'mid', 1.1, trigger), R('glaucus', 'Blue dragon', '푸른갯민숭달팽이', 88, 'mid', 3, none)],
  C: [R('nautilus', 'Nautilus', '앵무조개', 74, 'mid', 2.6, nautilus), R('horseshoe', 'Horseshoe crab', '투구게', 84, 'floor', 1.6, none), R('ammonite', 'Ammonite', '암모나이트', 82, 'mid', 2.6, ammonite)],
  'C++': [R('lionfish', 'Lionfish', '쏠배감펭', 92, 'low', 1.7, lionfish), R('stonefish', 'Stonefish', '쑥치', 74, 'sand', 4, stonefish), R('mantis', 'Peacock mantis shrimp', '공작갯가재', 88, 'floor', 1.3, none)],
  Go: [R('goby', 'Neon goby', '네온고비', 56, 'low', 0.9, goby), R('shrimpgoby', 'Shrimp goby', '새우고비', 64, 'low', 0.95, shrimpGoby), R('mudskipper', 'Mudskipper', '말뚝망둥어', 70, 'floor', 1, mudskipper)],
  Rust: [R('crab', 'Red crab', '붉은 게', 66, 'floor', 1.1, none), R('spidercrab', 'Spider crab', '거미게', 90, 'floor', 1.8, none), R('lobster', 'Blue lobster', '푸른 바닷가재', 96, 'floor', 1.5, none)],
  'C#': [R('sharpnose', 'Sharpnose puffer', '뾰족코복어', 62, 'mid', 1.1, sharpnose)],
  Kotlin: [R('mandarin', 'Mandarinfish', '만다린피시', 64, 'low', 1.2, mandarin)],
  Swift: [R('sailfish', 'Sailfish', '돛새치', 146, 'open', 0.9, sailfish)],
  Dart: [R('firefish', 'Fire dartfish', '불꽃고비', 58, 'low', 0.8, firefish)],
  Ruby: [R('cardinal', 'Ruby cardinalfish', '루비카디널피시', 60, 'mid', 1, cardinal)],
  PHP: [R('elephantfish', 'Elephantfish', '코끼리은상어', 120, 'mid', 1.6, elephantfish)],
  Shell: [R('hermit', 'Hermit crab', '소라게', 60, 'floor', 1.6, none)],
  'HTML/CSS': [R('butterfly', 'Butterflyfish', '나비고기', 68, 'mid', 1, butterfly)],
};
/**
 * 계정 번호로 후보 하나를 고른다. 후보마다 따로 점수를 매겨 비교하므로,
 * 나중에 후보가 늘어도 새 후보가 뽑힌 사람만 바뀌고 나머지는 그대로다.
 */
export function pickResident(language: string, seed: number | string): { species: Resident; rare: boolean } {
  const pool = LANGUAGES[language] ?? [TREVALLY];
  const score = (sp: Resident, i: number) => -Math.log(rng(`pick:${seed}:${language}:${sp.key}`)() || 1e-9) / WEIGHTS[i];
  const best = pool.map(score).reduce((m, v, i, all) => (v < all[m] ? i : m), 0);
  return { species: pool[best], rare: best === 2 };
}
export const isTinted = (sp: Resident) => sp === TREVALLY;
/** 옆으로 걷는 생물은 방향을 바꿀 때 뒤집지 않는다. */
export const walksSideways = (sp: Resident) => sp.key === 'crab' || sp.key === 'spidercrab';

export const FRIENDS = {
  sardine: R('sardine', 'Sardine', '정어리', 19, 'mid', 0.6, sardine),
  wrasse: R('wrasse', 'Cleaner wrasse', '청소놀래기', 36, 'mid', 0.7, wrasse),
  dolphin: R('dolphin', 'Dolphin', '돌고래', 150, 'open', 1.5, dolphin),
  octopus: R('octopus', 'Octopus', '문어', 86, 'floor', 4, none),
  shrimp: R('shrimp', 'Pistol shrimp', '딱총새우', 54, 'floor', 2, none),
  starfish: R('starfish', 'Starfish', '불가사리', 40, 'floor', 1, none),
};
export const LEGENDS = {
  oarfish: R('oarfish', 'Oarfish', '산갈치', 260, 'open', 3, oarfish),
  coelacanth: R('coelacanth', 'Coelacanth', '실러캔스', 160, 'open', 2.8, coelacanth),
  greatwhite: R('greatwhite', 'Great white shark', '백상아리', 200, 'open', 2.4, greatWhite),
};
export const RESIDENTS: Resident[] = [...Object.values(LANGUAGES).flat(), TREVALLY, ...Object.values(FRIENDS), ...Object.values(LEGENDS)];
