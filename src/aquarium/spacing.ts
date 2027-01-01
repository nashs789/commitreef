// 헤엄치는 생물끼리 덜 겹치도록 높이와 출발 시점을 고른다. 난수를 쓰지 않아 같은 입력은 늘 같은 결과다.
import { TURN } from './sprites.ts';

export type Path = { z: number; y: number; lo: number; hi: number; dur: number; delay: number };
/** group: 함께 다니는 무리. 먼저 자리 잡은 구성원과 비슷한 시점에 출발한다. roam: 높이를 바꿀 수 있는 폭 */
export type Lane = Path & { w: number; h: number; group?: string; roam: number };
type Spot = { x: number; dir: number };
export type Obstacle = { z: number; y: (t: number) => number; x: (t: number) => number; w: number; h: number };

const SPAN = 180, STEP = 1.5, TOP = 64, BOTTOM = 286;
const ease = (u: number) => u * u * (3 - 2 * u); // ease-in-out 과 거의 같다
function spotAt(o: Path, delay: number, t: number): Spot {
  const u = ((t + delay) / o.dur) % 1, right = u < 0.5, e = ease(Math.min(1, (right ? u : u - 0.5) / TURN));
  return { x: right ? o.lo + (o.hi - o.lo) * e : o.hi - (o.hi - o.lo) * e, dir: right ? 1 : -1 };
}

/** 큰 생물부터 자리를 정하고, 작은 생물은 남은 틈을 고른다. lanes 의 y 와 delay 를 바꾼다. */
export function spread(lanes: Lane[], fixed: Obstacle[] = []) {
  const times = Array.from({ length: SPAN / STEP }, (_, i) => i * STEP);
  const placed: { z: number; w: number; h: number; xs: number[]; ys: number[]; dirs: number[] }[] = fixed.map((o) => ({ z: o.z, w: o.w, h: o.h, xs: times.map(o.x), ys: times.map(o.y), dirs: times.map(() => 1) }));
  const leaders = new Map<string, Lane>();
  for (const o of [...lanes].sort((a, b) => b.w * b.h - a.w * a.h)) {
    const lead = o.group ? leaders.get(o.group) : undefined, home = o.y;
    const delays = lead ? [-7, -5, -3.5, 3.5, 5, 7].map((d) => (lead.delay / lead.dur) * o.dur + d + o.dur) : Array.from({ length: 16 }, (_, i) => o.delay + (o.dur * i) / 16);
    const top = Math.min(home, TOP + o.h / 2), bottom = Math.max(home, BOTTOM - o.h / 2);
    let best = { cost: Infinity, y: home, delay: o.delay };
    for (const delay of delays) {
      const spots = times.map((t) => spotAt(o, delay, t));
      for (const k of [0, -0.33, 0.33, -0.66, 0.66, -1, 1]) {
        const y = Math.min(bottom, Math.max(top, home + k * o.roam));
        let cost = Math.abs(k) * 0.5; // 비슷하면 원래 높이를 지킨다
        for (const p of placed) {
          const small = Math.min(o.w * o.h, p.w * p.h), behind = o.z < p.z ? o : p, front = behind === o ? p : o;
          for (let i = 0; i < times.length; i++) {
            const dy = (o.h + p.h) / 2 - Math.abs(y - p.ys[i]), gap = Math.abs(spots[i].x - p.xs[i]), dx = (o.w + p.w) / 2 - gap;
            if (dx <= 0 || dy <= 0) continue;
            cost += (Math.min(dx, o.w, p.w) * Math.min(dy, o.h, p.h)) / small;
            // 뒤에 있는 생물의 머리를 가리면 더 나쁘게 본다.
            const head = behind === o ? spots[i].x + spots[i].dir * o.w * 0.35 : p.xs[i] + p.dirs[i] * p.w * 0.35, fx = behind === o ? p.xs[i] : spots[i].x;
            if (Math.abs(head - fx) < behind.w * 0.15 + front.w / 2) cost += 0.6;
          }
        }
        if (cost < best.cost) best = { cost, y, delay };
      }
    }
    o.y = best.y;
    o.delay = best.delay % o.dur;
    if (o.group && !lead) leaders.set(o.group, o);
    const spots = times.map((t) => spotAt(o, o.delay, t));
    placed.push({ z: o.z, w: o.w, h: o.h, xs: spots.map((s) => s.x), ys: times.map(() => o.y), dirs: spots.map((s) => s.dir) });
  }
}
