// 프로필에서 수족관 주민을 정한다. 조건이 0 이면 그 생물만 나오지 않는다.
import type { Profile } from '../github.ts';
import { computeStats, rng } from '../stats.ts';
import { LEGENDS, pickResident, type Resident } from './residents.ts';

const ALIAS: Record<string, string> = { HTML: 'HTML/CSS', CSS: 'HTML/CSS', SCSS: 'HTML/CSS', Less: 'HTML/CSS', 'Jupyter Notebook': 'Python' };
/** 같은 어종이라도 사람마다 다른 색감, 몸집, 헤엄 */
export type Look = { morph: Morph; size: number; pace: number; depth: number };
export const MORPHS = ['normal', 'deep', 'pale', 'warm'] as const;
export type Morph = (typeof MORPHS)[number];
export type LanguageResident = { language: string; color: string; count: number; species: Resident; rare: boolean; look: Look };
export type Cast = {
  languages: LanguageResident[]; // 1위 3마리, 2위 2마리, 나머지 1마리
  starfish: number;
  sardines: number;
  wrasses: number;
  shrimps: number;
  anemones: number;
  chest: 0 | 1 | 2; // 없음, 닫힌 상자, 열린 상자
  octopus: boolean;
  dolphin: boolean;
  legend: Resident | null;
};
/** 넘어선 기준의 개수 */
const steps = (n: number, at: number[]) => at.filter((a) => n >= a).length;

function lookOf(id: number, language: string): Look {
  const r = rng(`look:${id}:${language}`);
  return { morph: MORPHS[Math.floor(r() * 4)], size: 0.9 + r() * 0.2, pace: 0.85 + r() * 0.3, depth: r() * 2 - 1 };
}

/** 비율이 큰 순서의 언어. HTML 과 CSS 처럼 같은 물고기를 쓰는 언어는 하나로 묶는다. */
export function languageShare(p: Profile) {
  const share = new Map<string, { size: number; color: string }>();
  for (const l of p.languages) {
    const name = ALIAS[l.name] ?? l.name, x = share.get(name);
    share.set(name, { size: (x?.size ?? 0) + l.size, color: x?.color ?? l.color });
  }
  return [...share].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.size - a.size);
}

/** top: 물고기가 사는 언어의 수 */
export function castOf(p: Profile, top = 3): Cast {
  const years = (Date.parse(p.days.at(-1)?.date ?? p.createdAt) - Date.parse(p.createdAt)) / (365.25 * 864e5);
  return {
    languages: languageShare(p).slice(0, top).map(({ name: language, color }, i) => ({ language, color, count: Math.max(1, 3 - i), ...pickResident(language, p.id), look: lookOf(p.id, language) })),
    starfish: steps(p.stars, [1, 10, 50, 200, 1000]),
    sardines: [0, 5, 10, 18, 28][steps(p.followers, [1, 10, 100, 1000])],
    wrasses: steps(p.reviewed, [1, 20, 100]),
    shrimps: steps(p.closedIssues, [10, 100]),
    anemones: steps(p.forks, [1, 10, 100]),
    chest: p.mergedPrs >= 100 ? 2 : p.mergedPrs > 0 ? 1 : 0,
    octopus: p.mergedPrs >= 10,
    dolphin: p.outsidePrs >= 10,
    legend: computeStats(p).streak >= 100 ? LEGENDS.oarfish : years >= 10 ? LEGENDS.coelacanth : p.days.some((d) => d.count >= 50) ? LEGENDS.greatwhite : null,
  };
}
