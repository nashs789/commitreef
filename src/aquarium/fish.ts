// 어종 도감. 모두 오른쪽을 보고, 몸길이 약 200 단위의 좌표를 쓴다.
import { Art, along, blob, curve, eye, f1, fin, lerp, outline, torso, type P } from './draw.ts';
import { rng } from '../stats.ts';

export type Species = { key: string; name: string; ko: string; size: number; draw: (a: Art) => string };
const mouth = (d: string, w = 1.6) => `<path d="${d}" stroke="#1a1014" stroke-opacity=".55" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;

const tetra = (a: Art) => {
  const top: P[] = [[96, 2], [84, -12], [60, -24], [25, -31], [-10, -27], [-45, -14], [-74, -8]], bottom: P[] = [[96, 2], [84, 13], [60, 25], [25, 31], [-10, 26], [-45, 13], [-74, 8]];
  const glass = { c: '#dfe9e4', tip: '#f4fbf8', a: [0.55, 0.22] as [number, number] };
  return fin(a, { root: [[-72, -8], [-72, 8]], edge: [[-88, -26], [-106, -32], [-94, 0], [-106, 32], [-88, 26]], rays: 11, c: '#e8b7ae', tip: '#f4fbf8', a: [0.75, 0.25], cls: 'tl' }) +
    fin(a, { root: [[22, -30], [-4, -27]], edge: [[10, -54], [-12, -54], [-18, -38]], rays: 6, ...glass }) + fin(a, { root: [[-8, 25], [-50, 12]], edge: [[-20, 46], [-40, 32], [-54, 24]], rays: 8, ...glass }) + fin(a, { root: [[24, 30], [10, 29]], edge: [[14, 48], [4, 44]], rays: 4, ...glass }) +
    torso(a, { top, bottom, scales: 8, gloss: 0.3, stops: [[0, '#3e5a50'], [0.28, '#6f8a80'], [0.5, '#c5d2cb'], [0.8, '#eef1ec'], [1, '#d9dfda']], gill: [[58, -16], [50, 2], [56, 17]],
      marks: `<path d="${blob([[30, 4], [-10, 0], [-50, -4], [-80, -9], [-80, 12], [-45, 16], [-5, 30], [22, 22]])}" fill="${a.linear([34, 0], [-20, 0], [[0, '#e8283c', 0], [0.5, '#e8283c', 0.92], [1, '#d3152f']])}"/><path d="${curve([[90, -5], [60, -11], [20, -10], [-20, -9], [-52, -9]])}" stroke="${a.linear([90, 0], [-56, 0], [[0, '#3ad0ff'], [0.5, '#1fa6ff'], [1, '#2c62ff', 0.4]])}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="${curve([[84, -9], [50, -14], [10, -13], [-30, -12]])}" stroke="#c9f8ff" stroke-width="2.6" stroke-opacity=".85" fill="none" stroke-linecap="round"/>` }) +
    fin(a, { root: [[48, 8], [46, 16]], edge: [[30, 14], [22, 24], [34, 26]], rays: 4, ...glass, cls: 'fn' }) + mouth('M95 3Q90 7 86 7') + eye(77, -3, 7.5, '#8fd6e8');
};
const anchovy = (a: Art) => {
  const top: P[] = [[98, -1], [82, -10], [46, -15], [0, -15], [-45, -10], [-82, -4]], bottom: P[] = [[98, -1], [84, 9], [46, 15], [0, 15], [-45, 9], [-82, 4]], c = { c: '#8fb0b8', tip: '#d8e8ea', a: [0.7, 0.3] as [number, number] };
  return fin(a, { root: [[-80, -4], [-80, 4]], edge: [[-94, -18], [-112, -26], [-98, 0], [-112, 26], [-94, 18]], rays: 10, ...c, cls: 'tl' }) + fin(a, { root: [[4, -15], [-18, -13]], edge: [[-6, -32], [-22, -26]], rays: 6, ...c }) + fin(a, { root: [[-22, 13], [-48, 9]], edge: [[-30, 24], [-50, 16]], rays: 6, ...c }) +
    torso(a, { top, bottom, scales: 6, gloss: 0.35, stops: [[0, '#1f4a5a'], [0.25, '#4d8494'], [0.4, '#a9c8cf'], [0.55, '#f7fcfc'], [0.8, '#d3e0e3'], [1, '#aabfc5']], gill: [[62, -9], [54, 2], [62, 11]], marks: `<path d="${curve([[56, -2], [0, -3], [-80, -1]])}" stroke="#fff" stroke-width="6" stroke-opacity=".75" fill="none"/><path d="M80-5h16v10H78z" fill="#f2d9b8" opacity=".35"/>` }) +
    fin(a, { root: [[48, 8], [44, 11]], edge: [[30, 16], [28, 12]], rays: 3, ...c, cls: 'fn' }) + mouth('M95 3Q82 8 70 6') + eye(83, -2, 5.6, '#e6dca8');
};
const clown = (a: Art) => {
  const top: P[] = [[96, 5], [88, -13], [66, -32], [26, -43], [-20, -39], [-54, -21], [-74, -14]], bottom: P[] = [[96, 5], [88, 20], [64, 34], [26, 42], [-20, 38], [-54, 21], [-74, 14]];
  const o = { c: '#f0650f', tip: '#ff9b3a', a: [1, 0.86] as [number, number], ray: '#7a2400', margin: ['#1c0f10', 2.8] as [string, number] };
  const band = (pts: P[]) => `<path d="${blob(pts)}" fill="#20100f" opacity=".88" stroke="#20100f" stroke-width="5"/><path d="${blob(pts)}" fill="${a.linear([0, -44], [0, 44], [[0, '#dfe9f2'], [0.35, '#ffffff'], [1, '#c4d3e2']])}"/>`;
  return fin(a, { root: [[-72, -14], [-72, 14]], edge: [[-88, -25], [-106, -20], [-113, 0], [-106, 20], [-88, 25]], rays: 13, ...o, cls: 'tl' }) + fin(a, { root: [[42, -41], [-50, -24]], edge: [[30, -56], [6, -58], [-10, -51], [-28, -61], [-50, -52], [-60, -34]], rays: 18, ...o }) + fin(a, { root: [[-8, 39], [-52, 22]], edge: [[-20, 58], [-42, 54], [-58, 36]], rays: 9, ...o }) + fin(a, { root: [[34, 41], [16, 41]], edge: [[28, 60], [10, 66], [6, 52]], rays: 6, ...o }) +
    torso(a, { top, bottom, scales: 9, gloss: 0.26, stops: [[0, '#d4470a'], [0.3, '#f56a14'], [0.6, '#ff8a2c'], [1, '#f7a04a']], gill: [[54, -20], [49, 4], [55, 24]],
      marks: band([[55, -48], [47, -22], [51, 0], [46, 24], [52, 48], [33, 48], [29, 22], [36, 0], [30, -22], [36, -48]]) + band([[4, -50], [0, -22], [11, 1], [0, 22], [2, 48], [-20, 48], [-19, 20], [-12, 0], [-19, -20], [-20, -50]]) + band([[-57, -28], [-54, 0], [-57, 28], [-68, 28], [-67, 0], [-68, -28]]) }) +
    fin(a, { root: [[32, 6], [32, 21]], edge: [[14, -3], [-3, 6], [-2, 24], [14, 32]], rays: 9, ...o, cls: 'fn' }) + mouth('M95 7Q89 12 83 11', 2) + eye(73, -8, 7.6, '#d2691e');
};
const tang = (a: Art) => {
  const top: P[] = [[98, 8], [90, -8], [68, -31], [30, -48], [-15, -47], [-54, -26], [-78, -8]], bottom: P[] = [[98, 8], [90, 19], [68, 36], [30, 48], [-15, 45], [-54, 24], [-78, 8]];
  const b = { c: '#1c46d8', tip: '#2f6bff', a: [1, 0.85] as [number, number], ray: '#0a1b66', margin: ['#070b24', 2.4] as [string, number] };
  return fin(a, { root: [[-75, -8], [-75, 8]], edge: [[-92, -30], [-116, -40], [-103, 0], [-116, 40], [-92, 30]], rays: 13, c: '#ffc81e', tip: '#ffe05a', a: [1, 0.9], ray: '#a86a00', cls: 'tl' }) + fin(a, { root: [[54, -40], [-60, -22]], edge: [[40, -56], [0, -64], [-42, -52], [-70, -30]], rays: 26, ...b }) + fin(a, { root: [[14, 47], [-60, 21]], edge: [[0, 60], [-38, 52], [-70, 29]], rays: 18, ...b }) +
    torso(a, { top, bottom, scales: 7, gloss: 0.24, stops: [[0, '#1231b0'], [0.35, '#1f56ee'], [0.65, '#3c7dff'], [1, '#2147c4']], gill: [[60, -14], [54, 6], [60, 24]],
      marks: `<path d="${blob([[74, -22], [44, -38], [0, -40], [-42, -25], [-80, -10], [-80, 9], [-54, 5], [-34, 15], [-4, 21], [22, 13], [34, -6], [52, -14]])}" fill="#070b26" opacity=".94"/><path d="${blob([[14, -12], [-8, -20], [-34, -14], [-42, -5], [-28, 4], [-4, 7], [12, 0]])}" fill="${a.linear([0, -20], [0, 8], [[0, '#1b4ee0'], [1, '#3f82ff']])}"/>` }) +
    fin(a, { root: [[42, 6], [42, 18]], edge: [[26, 0], [8, 10], [12, 27], [28, 29]], rays: 8, c: '#2458e8', tip: '#ffd43a', a: [1, 0.9], cls: 'fn' }) + mouth('M97 9Q92 13 88 12', 2) + eye(76, -8, 6.6, '#d9b84a');
};
const angel = (a: Art) => {
  const top: P[] = [[94, 9], [80, -8], [52, -34], [12, -53], [-28, -43], [-54, -18], [-68, -11]], bottom: P[] = [[94, 9], [82, 20], [52, 41], [12, 55], [-28, 45], [-54, 18], [-68, 11]];
  const v = { c: '#d6cfae', tip: '#f7f2dd', a: [0.95, 0.35] as [number, number], ray: '#4a4636' };
  const bar = (pts: P[], w: number) => [[1.5, 0.3], [1, 0.75], [0.6, 0.6]].map(([k, o]) => `<path d="${curve(pts)}" stroke="#15161c" stroke-width="${f1(w * k)}" stroke-opacity="${o}" fill="none"/>`).join('');
  return `<path d="M36 50C26 86 14 118-10 156M30 50C18 84 2 112-26 140" stroke="#efe9cf" stroke-width="2.2" stroke-opacity=".8" fill="none" stroke-linecap="round"/>` +
    fin(a, { root: [[-65, -11], [-65, 11]], edge: [[-86, -30], [-124, -50], [-108, 0], [-124, 50], [-86, 30]], rays: 13, ...v, cls: 'tl' }) + fin(a, { root: [[30, -50], [-50, -24]], edge: [[12, -86], [-18, -128], [-62, -164], [-60, -122], [-54, -78], [-58, -40]], rays: 18, ...v }) + fin(a, { root: [[24, 54], [-50, 24]], edge: [[6, 90], [-20, 130], [-66, 168], [-62, 124], [-54, 80], [-58, 40]], rays: 18, ...v }) +
    torso(a, { top, bottom, scales: 8, gloss: 0.3, stops: [[0, '#b59a4e'], [0.22, '#d9cfa4'], [0.5, '#f6f3e6'], [0.8, '#e4e5dd'], [1, '#c3c8c4']], gill: [[54, -14], [47, 8], [54, 28]],
      marks: bar([[72, -30], [68, 0], [66, 34]], 9) + bar([[22, -60], [28, 0], [22, 62]], 13) + bar([[-24, -56], [-20, 0], [-24, 58]], 16) + bar([[-62, -24], [-60, 0], [-62, 24]], 9) }) +
    fin(a, { root: [[38, 8], [38, 20]], edge: [[20, 6], [8, 18], [20, 32]], rays: 7, ...v, a: [0.6, 0.25], cls: 'fn' }) + mouth('M93 10Q88 15 83 14') + eye(70, 0, 7, '#c8452e');
};
const puffer = (a: Art) => {
  const top: P[] = [[95, 2], [90, -14], [72, -33], [36, -44], [-8, -40], [-48, -21], [-78, -9]], bottom: P[] = [[95, 2], [92, 14], [74, 34], [34, 52], [-12, 47], [-48, 22], [-78, 8]], r = rng('puffer');
  const y = { c: '#c9ad34', tip: '#f0dc82', a: [0.95, 0.55] as [number, number], ray: '#6b5410' };
  let spots = '';
  for (let row = 0; row < 5; row++) for (let i = 0; i < 12; i++) { const x = 84 - i * 14 - (row % 2) * 7 + r() * 5, yy = -38 + row * 11 + r() * 4, s = 5.6 - row * 0.75 + r() * 1.6; if (Math.hypot(x - 66, yy + 13) > 15) spots += `<ellipse cx="${f1(x)}" cy="${f1(yy)}" rx="${f1(s)}" ry="${f1(s * 0.86)}"/>`; }
  return fin(a, { root: [[-75, -9], [-75, 8]], edge: [[-90, -20], [-108, -17], [-112, 0], [-108, 17], [-90, 20]], rays: 10, ...y, cls: 'tl' }) + fin(a, { root: [[-28, -31], [-50, -20]], edge: [[-38, -52], [-58, -54], [-62, -34]], rays: 7, ...y }) + fin(a, { root: [[-32, 34], [-52, 20]], edge: [[-44, 50], [-60, 46], [-62, 30]], rays: 6, ...y }) +
    torso(a, { top, bottom, gloss: 0.3, stops: [[0, '#8f7d1c'], [0.22, '#c9b036'], [0.45, '#ead978'], [0.6, '#f8f2d6'], [1, '#ffffff']], marks: `<g fill="#2e2a12" opacity=".82">${spots}</g><path d="${curve([[88, 16], [50, 26], [0, 24], [-50, 12]])}" stroke="#b8a24a" stroke-width="1" stroke-opacity=".4" fill="none"/>` }) +
    fin(a, { root: [[24, 0], [24, 20]], edge: [[6, -9], [-10, 3], [-9, 22], [8, 31]], rays: 10, ...y, a: [0.95, 0.7], cls: 'fn' }) + `<path d="${blob([[96, -3], [100, 1], [97, 5], [99, 9], [94, 12], [89, 5]])}" fill="#d8b98a"/>` + mouth('M99 4Q94 6 91 5', 1.6) + eye(66, -13, 9.5, '#3fae9c');
};
const turtle = (a: Art) => {
  const skin = (d: string, dark = false) => { const c = a.clip(d); return `<path d="${d}" fill="${dark ? '#5d6a48' : '#8b9660'}"/><g clip-path="${c}"><path d="${d}" fill="${cells}"/><path d="${d}" stroke="#efe6b4" stroke-width="3.2" stroke-opacity=".75" fill="none"/>${dark ? `<path d="${d}" fill="#0a2030" opacity=".32"/>` : ''}</g>`; };
  const cells = a.pattern(15, 13, `<path d="M1 1.5L7 .8L9 5L5.5 9L.8 7.5zM9 .8L14.2 1.6L13.6 6L10.4 6zM7 9.8L10.6 7.4L14.2 8L13.4 12.4L8 12.2zM.9 9L5.4 10.4L6 12.4L1 12.4z" fill="#3b3a26" opacity=".78"/>`);
  const rim: P[] = [[52, -2], [30, 11], [-6, 18], [-44, 15], [-84, 6]], ridge: P[] = [[52, -4], [30, -35], [-6, -46], [-42, -36], [-84, 4]];
  const at = (u: number, v: number) => lerp(along(rim, u), along(ridge, u), v), poly = (ps: P[]) => `M${ps.map((p) => `${f1(p[0])} ${f1(p[1])}`).join('L')}z`;
  const shell = outline(rim, ridge);
  let sc = '';
  const plate = (ps: P[], focus: P) => {
    const c = ps.reduce((m, p) => [m[0] + p[0] / ps.length, m[1] + p[1] / ps.length] as P, [0, 0] as P), inn = ps.map((p) => lerp(p, c, 0.07));
    sc += `<path d="${poly(inn)}" fill="${a.radial(focus, 34, [[0, '#3d2413'], [0.4, '#8a5424'], [0.75, '#c98a3e'], [1, '#e8b765']])}" stroke-linejoin="round"/>`;
    let rays = ''; for (let i = 0; i < ps.length; i++) for (const t of [0.2, 0.5, 0.8]) { const e = lerp(inn[i], inn[(i + 1) % ps.length], t), s = lerp(focus, e, 0.35); rays += `M${f1(s[0])} ${f1(s[1])}L${f1(e[0])} ${f1(e[1])}`; }
    sc += `<path d="${rays}" stroke="#3a1f0e" stroke-width="1.5" stroke-opacity=".5" fill="none"/>`;
  };
  const cu = [0.06, 0.29, 0.52, 0.74, 0.95];
  for (let i = 0; i < 4; i++) plate([at(cu[i], 0.2), at(cu[i + 1], 0.2), at(cu[i + 1], 0.62), at((cu[i] + cu[i + 1]) / 2, 0.74), at(cu[i], 0.62)], at((cu[i] + cu[i + 1]) / 2, 0.6));
  const vu = [0.02, 0.175, 0.405, 0.63, 0.845, 0.98];
  for (let i = 0; i < 5; i++) { const m = (vu[i] + vu[i + 1]) / 2; plate([at(vu[i], 0.75), at(m, 0.64), at(vu[i + 1], 0.75), at(vu[i + 1], 1), at(m, 1), at(vu[i], 1)], at(m, 0.95)); }
  for (let i = 0; i < 11; i++) { const u = 0.02 + i * 0.087; sc += `<path d="${poly([at(u + 0.004, 0.0), at(u + 0.083, 0.0), at(u + 0.083, 0.17), at(u + 0.004, 0.17)])}" fill="${i % 2 ? '#b0752f' : '#8a5424'}"/>`; }
  const cl = a.clip(shell), far = outline([[36, -4], [46, -28], [38, -56], [14, -80]], [[16, 0], [14, -28], [8, -56], [14, -80]]), near = outline([[40, 6], [54, 28], [46, 62], [14, 98]], [[12, 14], [18, 40], [12, 70], [14, 98]]), back = outline([[-62, 11], [-76, 26], [-100, 36]], [[-80, 5], [-94, 14], [-100, 36]]);
  const head = outline([[44, -4], [60, -15], [80, -17], [94, -9], [100, 1]], [[44, 11], [62, 13], [82, 12], [94, 8], [100, 1]]);
  a.shape = { top: [[100, 1], [94, -9], [80, -17], [60, -15], [50, -8], [30, -35], [-6, -46], [-42, -36], [-70, -14], [-86, 4]], bottom: [[100, 1], [94, 8], [82, 12], [62, 13], [48, 12], [20, 21], [-20, 25], [-60, 16], [-86, 5]] };
  return (a.albedo ? '' : `<g class="fl" style="transform-origin:28px -2px">${skin(far, true)}</g>`) + skin(back) + `<path d="${blob([[48, 2], [20, 20], [-20, 25], [-66, 14], [-80, 6], [-20, 4]])}" fill="#d9c98a"/>` + skin(head) + `<path d="${outline([[84, 4], [94, 1], [100, 1]], [[84, 10], [93, 9], [100, 1]])}" fill="#d8c890" opacity=".85"/>` + mouth('M98 3Q88 7 78 6', 1.4) + eye(83, -5, 4.6, '#6b5a2a') +
    `<path d="${shell}" fill="#e9cf8e"/><g clip-path="${cl}">${sc}${a.albedo ? '' : `<path d="${shell}" fill="${a.linear([0, -46], [0, 20], [[0, '#fff', 0.3], [0.35, '#fff', 0], [0.6, '#0a1020', 0], [1, '#0a1020', 0.5]])}"/><path d="${curve([[34, -26], [0, -38], [-32, -30]])}" stroke="#fff" stroke-width="5" stroke-opacity=".22" fill="none" stroke-linecap="round"/>`}</g>` + a.asLimb(`<g class="fl" style="transform-origin:28px 10px">${skin(near)}</g>`, [28, 9]);
};
const manta = (a: Art) => {
  const dark = (y0: number, y1: number) => a.linear([0, y0], [0, y1], [[0, '#3f566b'], [0.5, '#22323f'], [1, '#141d27']]);
  const near = outline([[58, 8], [38, 34], [6, 74], [-38, 112]], [[-50, 8], [-30, 34], [-24, 66], [-38, 112]]), far = outline([[54, -10], [36, -30], [10, -58], [-20, -88]], [[-50, -4], [-28, -28], [-16, -54], [-20, -88]]);
  const nc = a.clip(near), fc = a.clip(far);
  a.shape = { top: [[72, 0], [60, -14], [30, -20], [-10, -16], [-50, -5], [-56, 1]], bottom: [[72, 0], [60, 13], [30, 20], [-10, 18], [-50, 8], [-56, 3]] };
  const lobe = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`;
  return `<path class="tl" style="transform-origin:-48px 2px" d="M-46-1Q-90-4-146 12Q-90 3-46 5z" fill="#1b2732"/>` + lobe('M56-13C70-20 84-19 92-9C82-11 72-7 62-3z', '#17212b') +
    (a.albedo ? '' : `<g class="wg"><path d="${far}" fill="${a.linear([0, -88], [0, 0], [[0, '#1b2834'], [1, '#35495a']])}"/><g clip-path="${fc}"><path d="${blob([[40, -20], [20, -38], [4, -44], [12, -26], [26, -14]])}" fill="#cfdbe2" opacity=".7"/><path d="${curve([[54, -10], [36, -30], [10, -58], [-20, -88]])}" stroke="#a8c4d6" stroke-width="4" stroke-opacity=".4" fill="none"/></g></g>`) +
    a.asLimb(`<g class="wg"><path d="${near}" fill="${a.linear([20, 0], [-20, 112], [[0, '#344858'], [0.6, '#1f2e3b'], [1, '#121b24']])}"/><g clip-path="${nc}"><path d="${blob([[44, 14], [28, 36], [8, 52], [8, 34], [22, 16]])}" fill="#dfe8ec" opacity=".85"/><path d="${curve([[-50, 8], [-30, 34], [-24, 66], [-38, 112]])}" stroke="#7f99aa" stroke-width="5" stroke-opacity=".28" fill="none"/><path d="M6 14Q-6 44-26 84M-14 12Q-20 36-28 58" stroke="#0a1118" stroke-width="2" stroke-opacity=".25" fill="none"/></g></g>`, [4, 9]) +
    `<path d="${blob([[72, 0], [60, -14], [30, -20], [-10, -16], [-50, -5], [-56, 2], [-48, 9], [-10, 18], [30, 20], [60, 13]])}" fill="${dark(-20, 22)}"/><path d="${curve([[62, -9], [30, -14], [-10, -11], [-44, -3]])}" stroke="#b4cedd" stroke-width="4" stroke-opacity=".32" fill="none" stroke-linecap="round"/><path d="M30 6q-3 6 0 11M23 6q-3 6 0 11M16 6q-3 6 0 11" stroke="#0a1118" stroke-width="1.8" stroke-opacity=".6" fill="none"/>` +
    lobe('M60 6C76 4 90 10 96 23C84 17 70 18 58 15z', '#2a3a48') + `<path d="M64 9C76 8 86 12 92 19" stroke="#9db8c8" stroke-width="1.8" stroke-opacity=".45" fill="none"/>` + eye(57, 10, 3.4, '#5d6b70');
};
const shark = (a: Art) => {
  const top: P[] = [[100, -1], [97, -9], [84, -14], [54, -19], [14, -21], [-30, -15], [-68, -6], [-88, -3.5]], bottom: P[] = [[100, -1], [97, 5], [80, 11], [44, 15], [4, 15], [-36, 10], [-70, 3.5], [-88, 2.5]];
  const s = { c: '#3a5668', tip: '#22384a', a: [1, 1] as [number, number] };
  let dots = '', bars = '';
  const r = rng('shark');
  for (let i = 0; i < 30; i++) { const x = 90 - i * 6; bars += `M${f1(x)} -22Q${f1(x - 2)} -8 ${f1(x)} 5`; for (let k = 0; k < 5; k++) dots += `<circle cx="${f1(x - 3 + r() * 2.4 - 1.2)}" cy="${f1(-20 + k * 5 + (i % 2) * 2.5 + r() * 1.4)}" r="${f1((i < 6 ? 0.55 : 0.95) + r() * 0.35)}"/>`; }
  return fin(a, { root: [[-85, -4], [-87, 3]], edge: [[-96, -26], [-114, -46], [-109, -22], [-101, -4], [-108, 14], [-112, 24], [-96, 12]], ...s, cls: 'tl' }) + fin(a, { root: [[34, 11], [20, 13]], edge: [[22, 24], [6, 34], [10, 22]], c: '#22384a', tip: '#182a38', a: [1, 1] }) + fin(a, { root: [[-10, -19], [-34, -14]], edge: [[-22, -36], [-36, -41], [-35, -27]], ...s }) + fin(a, { root: [[-54, -10], [-66, -7]], edge: [[-64, -18], [-67, -13]], ...s }) + fin(a, { root: [[-50, 7], [-62, 5]], edge: [[-62, 14], [-64, 10]], ...s }) +
    torso(a, { top, bottom, gloss: 0.2, stops: [[0, '#243c4d'], [0.35, '#3b5a6e'], [0.6, '#5b7d90'], [0.74, '#c3d1d6'], [1, '#f1f5f4']], marks: `<path d="${bars}" stroke="#cfe0e6" stroke-width=".7" stroke-opacity=".35" fill="none"/><g fill="#eaf5f7" opacity=".85">${dots}</g><path d="${curve([[78, -7], [30, -11], [-30, -7], [-84, -1]])}M70 0Q0-1-80 0" stroke="#12232f" stroke-width="1" stroke-opacity=".45" fill="none"/><path d="M56-4q-3 5-1 10M52-4q-3 5-1 10M48-4q-3 5-1 10M44-4q-3 5-1 10M40-3q-3 4-1 8" stroke="#0e1c27" stroke-width="1.2" stroke-opacity=".6" fill="none"/>` }) +
    fin(a, { root: [[42, 9], [22, 12]], edge: [[36, 26], [12, 48], [2, 50], [10, 32]], c: '#456477', tip: '#24394a', a: [1, 1], cls: 'fn' }) + mouth('M99.5 1.5Q95 4 88 3.5', 1.3) + eye(87, -2, 1.9, '#29363f');
};
const humpback = (a: Art) => {
  const top: P[] = [[100, 5], [95, -4], [78, -13], [48, -21], [10, -24], [-28, -18], [-62, -8], [-90, -3.5]], bottom: P[] = [[100, 5], [96, 17], [76, 27], [42, 29], [2, 22], [-34, 11], [-66, 4.5], [-90, 3]];
  const s = { c: '#2c3f55', tip: '#1a2736', a: [1, 1] as [number, number] }, belly: P[] = [[101, 6], [84, 8], [58, 9], [30, 14], [4, 19], [-22, 20]];
  let grooves = '';
  for (let i = 1; i < 10; i++) grooves += curve(belly.map((p, k) => [p[0] - i * (k === 0 ? 1.2 : 0.4), p[1] + i * [1.5, 2.1, 2.4, 1.9, 1, 0.4][k]] as P));
  const pec: P[] = [[24, 40], [2, 64], [-24, 80], [-22, 66], [-2, 42]];
  const knobs = [[92, -4], [86, -8.5], [79, -10], [72, -13], [88, -3], [80, -5], [70, -8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#4d647a"/><circle cx="${x + 0.4}" cy="${y - 0.5}" r=".6" fill="#a9c0cf"/>`).join('');
  return `<g class="tl" style="transform-origin:-88px 0"><path d="${blob([[-86, -3], [-98, -9], [-116, -25], [-128, -27], [-124, -13], [-112, -3], [-104, 1], [-114, 7], [-126, 18], [-116, 21], [-98, 10], [-86, 3]])}" fill="${a.linear([0, -28], [0, 20], [[0, '#40566d'], [0.5, '#223244'], [1, '#2f4459']])}"/><path d="${curve([[-88, -3], [-100, -9], [-118, -24]])}" stroke="#a9c3d3" stroke-width="1.8" stroke-opacity=".45" fill="none"/></g>` +
    fin(a, { root: [[34, 17], [22, 19]], edge: [[20, 36], [4, 48], [8, 34]], c: '#1c2a3a', tip: '#141f2b', a: [1, 1] }) + fin(a, { root: [[-26, -18], [-44, -13]], edge: [[-36, -25], [-43, -24]], ...s }) +
    torso(a, { top, bottom, gloss: 0.2, stops: [[0, '#1b2939'], [0.4, '#2e435a'], [0.75, '#46607a'], [1, '#46607a']], marks: `<path d="${curve(belly)}L-20 40L110 40z" fill="${a.linear([0, 6], [0, 30], [[0, '#dfe7ea'], [1, '#a9b9c2']])}"/><path d="${grooves}" stroke="#2c3f55" stroke-width="1" stroke-opacity=".55" fill="none"/>` }) + knobs + `<path d="${curve([[100, 5], [84, 7], [64, 8], [54, 13]])}" stroke="#0e1722" stroke-width="1.5" stroke-opacity=".7" fill="none" stroke-linecap="round"/>` +
    a.asLimb(`<g class="fn" style="transform-origin:32px 16px">${fin(a, { root: [[42, 13], [22, 16]], edge: pec, c: '#33485f', tip: '#1e2d3e', a: [1, 1] })}<path d="${curve([[40, 18], ...pec.slice(0, 3)])}" stroke="#d6e0e4" stroke-width="3" stroke-opacity=".75" stroke-dasharray="7 2" fill="none" stroke-linecap="round"/></g>`, [38, 15]) + eye(57, 7, 1.9, '#3a3f42');
};

export const TIERS: { min: number; label: string; species: Species[] }[] = [
  { min: 1, label: '1~2회', species: [{ key: 'tetra', name: 'Neon tetra', ko: '네온테트라', size: 40, draw: tetra }, { key: 'anchovy', name: 'Anchovy', ko: '멸치', size: 48, draw: anchovy }] },
  { min: 3, label: '3~5회', species: [{ key: 'clown', name: 'Clownfish', ko: '흰동가리', size: 66, draw: clown }, { key: 'tang', name: 'Blue tang', ko: '블루탱', size: 74, draw: tang }] },
  { min: 6, label: '6~9회', species: [{ key: 'angel', name: 'Angelfish', ko: '엔젤피시', size: 74, draw: angel }, { key: 'puffer', name: 'Spotted puffer', ko: '점박이복어', size: 84, draw: puffer }] },
  { min: 10, label: '10~19회', species: [{ key: 'turtle', name: 'Hawksbill turtle', ko: '바다거북', size: 132, draw: turtle }, { key: 'manta', name: 'Manta ray', ko: '가오리', size: 136, draw: manta }] },
  { min: 20, label: '20회 이상', species: [{ key: 'shark', name: 'Whale shark', ko: '고래상어', size: 290, draw: shark }, { key: 'humpback', name: 'Humpback whale', ko: '혹등고래', size: 300, draw: humpback }] },
];
