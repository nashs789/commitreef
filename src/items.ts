export const PAL: Record<string, string> = {
  k: '#1a1326', w: '#ffffff', y: '#ffd23f', o: '#f08a3c', r: '#e8455a', g: '#3fae5a', b: '#3f7fe0', n: '#8a5c36', s: '#aab4c4', d: '#565e6e', p: '#9a5fe0', c: '#6fe8f0',
};
export type Rarity = 'N' | 'R' | 'SR' | 'SSR';
export const RARITY: Record<Rarity, { color: string; weight: number }> = {
  N: { color: '#8b949e', weight: 60 }, R: { color: '#3f9be0', weight: 28 }, SR: { color: '#b06cf0', weight: 10 }, SSR: { color: '#ffd23f', weight: 2 },
};
export const ITEMS: { name: string; rarity: Rarity; rows: string[] }[] = [
  { name: 'COLD COFFEE', rarity: 'N', rows: ['..s..s..', '...s..s.', 'wwwwww..', 'wnnnnwww', 'wwwwww.w', 'wwwwwwww', 'wwwwww..', '.wwww...'] },
  { name: 'DESK CACTUS', rarity: 'N', rows: ['...gg...', 'g..gg...', 'g..gg..g', 'gggggg.g', '...ggggg', '...gg...', '.oooooo.', '..oooo..'] },
  { name: 'LOST KEYCAP', rarity: 'N', rows: ['........', '.ssssss.', 'swwwwwws', 'swkwwkws', 'swkkkkws', 'swkwwkws', 'dssssssd', 'dddddddd'] },
  { name: 'STICKY NOTE', rarity: 'N', rows: ['yyyyyyyy', 'yyyyyyyy', 'ykkkkkyy', 'yyyyyyyy', 'ykkkyyyy', 'yyyyyyoo', 'yyyyyyo.', 'yyyyyy..'] },
  { name: 'RUBBER DUCK', rarity: 'R', rows: ['...yy...', '..ykyy..', '.ooyyy..', '...yyy.y', '.yyyyyyy', '.yyooyyy', '.yyyyyy.', '..yyyy..'] },
  { name: 'FLOPPY DISK', rarity: 'R', rows: ['bbsssbb.', 'bbsksbbb', 'bbsssbbb', 'bbbbbbbb', 'bwwwwwwb', 'bwddddwb', 'bwwwwwwb', 'bbbbbbbb'] },
  { name: 'PET BUG', rarity: 'R', rows: ['k......k', '.k.kk.k.', '..kkkk..', 'krrkrrrk', '.rrkrkr.', 'krkkrrrk', '.rrkrrr.', 'k.rkrr.k'] },
  { name: 'POWER SHROOM', rarity: 'R', rows: ['..rrrr..', '.rwwrrr.', 'rrwwrrwr', 'rrrrrrww', 'rwrrrrrr', '..wwww..', '..kwkw..', '..wwww..'] },
  { name: 'HELPER BOT', rarity: 'SR', rows: ['...r....', '...s....', '.ssssss.', '.scsscs.', '.ssssss.', '..dddd..', '.ssssss.', '.s.ss.s.'] },
  { name: 'TINY ROCKET', rarity: 'SR', rows: ['...rr...', '..rwwr..', '..wbbw..', '..wbbw..', '..wwww..', '.rwwwwr.', 'rr.oo.rr', '...yy...'] },
  { name: 'ROOT CROWN', rarity: 'SSR', rows: ['........', 'y..yy..y', 'yy.yy.yy', 'yyyyyyyy', 'yryycyry', 'yyyyyyyy', 'oooooooo', '........'] },
  { name: 'PERFECT GEM', rarity: 'SSR', rows: ['.cccccc.', 'cwwcccbc', 'cwcccbbc', '.cccbbc.', '..ccbc..', '..cbbc..', '...cc...', '........'] },
];
/** 0 이상 1 미만의 난수 두 개로 아이템 번호를 고른다. */
export function pick(a: number, b: number) {
  let roll = a * 100;
  for (const [key, { weight }] of Object.entries(RARITY)) {
    if ((roll -= weight) >= 0) continue;
    const pool = ITEMS.map((it, i) => ({ it, i })).filter(({ it }) => it.rarity === key);
    return pool[Math.floor(b * pool.length)].i;
  }
  return 0;
}
