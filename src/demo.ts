// 상태별 그림을 비교하기 위한 가상 프로필. 실제 사용자가 아니다.
import type { Profile } from './github.ts';
import { rng } from './stats.ts';

export function demoProfile(kind: string, now = new Date()): Profile | null {
  if (!['busy', 'steady', 'idle'].includes(kind)) return null;
  const r = rng(kind);
  const n = 365;
  const days = Array.from({ length: n }, (_, i) => {
    const ago = n - 1 - i;
    let count = r() < (kind === 'busy' ? 0.1 : 0.4) ? 0 : 1 + Math.floor(r() * (kind === 'busy' ? 14 : 5));
    if (kind === 'busy' && ago < 9) count = 6 + Math.floor(r() * 16);
    if (kind === 'idle' && ago < 10) count = 0;
    if (kind === 'steady' && (ago === 0 || ago === 1)) count = 0;
    if (kind === 'steady' && ago === 2) count = 2;
    return { date: new Date(now.getTime() - ago * 864e5).toISOString().slice(0, 10), count };
  });
  const langs = kind === 'busy' ? [['TypeScript', '#3178c6'], ['Rust', '#dea584'], ['Go', '#00add8']] : kind === 'steady' ? [['C++', '#f34b7d'], ['Python', '#3572a5']] : [['Java', '#b07219'], ['Kotlin', '#a97bff']];
  // 해마다 활동량이 다른 5년치 기록
  const older = Array.from({ length: 365 * 4 }, (_, i) => {
    const level = [0.2, 0.6, 2.2, 0.8][Math.floor(i / 365)] * (1 + Math.sin(i / 50) * 0.6);
    return { date: new Date(now.getTime() - (365 * 5 - 1 - i) * 864e5).toISOString().slice(0, 10), count: r() < 0.45 ? 0 : Math.floor(r() * 9 * level) };
  });
  return {
    history: [...older, ...days],
    followers: kind === 'busy' ? 2400 : kind === 'steady' ? 60 : 3,
    mergedPrs: kind === 'busy' ? 900 : 12,
    ...(kind === 'busy' ? { outsidePrs: 40, reviewed: 130, closedIssues: 120, stars: 1300, forks: 140, createdAt: '2014-03-01T00:00:00Z' } : { outsidePrs: 0, reviewed: 3, closedIssues: 2, stars: 0, forks: 0, createdAt: '2021-05-01T00:00:00Z' }),
    id: ['busy', 'steady', 'idle'].indexOf(kind) + 1,
    login: `demo-${kind}`,
    days,
    total: days.reduce((a, d) => a + d.count, 0),
    privateTotal: 0,
    week: kind === 'busy' ? { prs: 4, reviews: 6, issues: 1 } : { prs: 0, reviews: 0, issues: 0 },
    repos: Array.from({ length: kind === 'busy' ? 28 : 9 }, (_, i) => ({
      name: `project-${i + 1}`, stars: kind === 'busy' ? [1200, 85, 12, 3][i] ?? 0 : 0,
      pushedAt: new Date(now.getTime() - i * i * 5 * 864e5).toISOString(), language: langs[i % langs.length][0], color: langs[i % langs.length][1],
    })),
    languages: langs.map(([name, color], i) => ({ name, color, size: 1000 - i })),
  };
}
