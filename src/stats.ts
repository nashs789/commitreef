import type { Day, Profile } from './github.ts';

export type Stats = {
  last7: number[]; // 과거 → 오늘
  sum7: number;
  weeklyAvg: number; // 직전 12주 평균 (최근 7일 제외)
  bigDay: number; // 활동한 날 중 상위 10% 기준값
  streak: number;
  idleDays: number; // 마지막 활동 이후 지난 날 수 (오늘 활동 = 0)
  today: number;
};

export function computeStats(p: Profile): Stats {
  const c = p.days.map((d) => d.count);
  const last7 = c.slice(-7);
  const prev = c.slice(-7 - 84, -7);
  const active = c.filter((n) => n > 0).sort((a, b) => a - b);
  const idx = c.findLastIndex((n) => n > 0);
  const idleDays = idx < 0 ? c.length : c.length - 1 - idx;
  let streak = 0;
  // 오늘 아직 활동이 없어도 어제까지 이어졌다면 스트릭은 살아 있다.
  if (idleDays <= 1) for (let i = idx; i >= 0 && c[i] > 0; i--) streak++;
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  return {
    last7,
    sum7: sum(last7),
    weeklyAvg: prev.length ? (sum(prev) / prev.length) * 7 : 0,
    bigDay: active.length ? active[Math.floor(active.length * 0.9)] : Infinity,
    streak,
    idleDays,
    today: c.at(-1) ?? 0,
  };
}

/** 활동이 이어진 가장 긴 날 수 */
export function longestStreak(days: Day[]) {
  let longest = 0, run = 0;
  for (const d of days) longest = Math.max(longest, (run = d.count > 0 ? run + 1 : 0));
  return longest;
}

/** 다른 사이트에서 읽어 갈 stats.json 의 내용. 칸 이름은 공개된 약속이라 바꾸거나 빼지 않고 더하기만 한다 */
export function summarize(p: Profile, now: Date) {
  return {
    login: p.login,
    generatedAt: now.toISOString(),
    days: p.days,
    total: p.total,
    mergedPrs: p.mergedPrs,
    longestStreak: longestStreak(p.history),
    followers: p.followers,
  };
}

/** 같은 입력이면 항상 같은 그림이 나오도록 하는 시드 난수 */
export function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
