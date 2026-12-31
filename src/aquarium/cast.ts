// 프로필에서 수족관 주민을 정한다. 조건이 0 이면 그 생물만 나오지 않는다.
import type { Profile } from '../github.ts';
import { computeStats } from '../stats.ts';
import { LEGENDS, residentOf, type Resident } from './residents.ts';

const ALIAS: Record<string, string> = { HTML: 'HTML/CSS', CSS: 'HTML/CSS', SCSS: 'HTML/CSS', Less: 'HTML/CSS', 'Jupyter Notebook': 'Python' };
export type LanguageResident = { language: string; color: string; count: number; species: Resident };
export type Cast = {
  languages: LanguageResident[]; // 1위 3마리, 2위 2마리, 3위 1마리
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

export function castOf(p: Profile): Cast {
  const share = new Map<string, { size: number; color: string }>();
  for (const l of p.languages) {
    const name = ALIAS[l.name] ?? l.name, x = share.get(name);
    share.set(name, { size: (x?.size ?? 0) + l.size, color: x?.color ?? l.color });
  }
  const years = (Date.parse(p.days.at(-1)?.date ?? p.createdAt) - Date.parse(p.createdAt)) / (365.25 * 864e5);
  return {
    languages: [...share].sort((a, b) => b[1].size - a[1].size).slice(0, 3).map(([language, { color }], i) => ({ language, color, count: 3 - i, species: residentOf(language) })),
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
