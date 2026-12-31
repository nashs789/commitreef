// README 도감용 이미지: 구운 스프라이트에서 헤엄 장면만 잘라 움직이는 WebP 로 만든다.
// 사용: node tools/species-images.mjs   (cwebp 와 webpmux 필요)
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { TIERS } from '../src/aquarium/fish.ts';
import { RESIDENTS } from '../src/aquarium/residents.ts';

const run = promisify(execFile), OUT = 'docs/species', BEATS = [0.62, 0.95, 1.25, 2.9, 3.6]; // 손님의 크기별 헤엄 주기(초)
const jobs = [...TIERS.flatMap((t, i) => t.species.map((s) => [s.key, BEATS[i]])), ...RESIDENTS.map((s) => [s.key, s.beat]), ['coral-anem-0', 4], ['chest-2', 1]];
mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'commitreef-species-'));
let total = 0;
async function make([key, beat]) {
  const src = `assets/fish/${key}.webp`, m = JSON.parse(readFileSync(`assets/fish/${key}.json`, 'utf8')), files = [];
  for (let i = 0; i < m.swim; i++) {
    const f = join(tmp, `${key}-${i}.webp`);
    await run('cwebp', ['-quiet', '-q', '60', '-m', '6', '-alpha_q', '60', '-crop', i * m.w, 0, m.w, m.h, src, '-o', f].map(String));
    files.push(f);
  }
  const out = join(OUT, `${key}.webp`), ms = Math.round((beat * 1000) / m.swim);
  if (m.swim === 1) await run('cp', [files[0], out]);
  else await run('webpmux', [...files.flatMap((f) => ['-frame', f, `+${ms}+0+0+1-b`]), '-loop', '0', '-bgcolor', '0,0,0,0', '-o', out]);
  total += statSync(out).size;
}
try {
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await make(jobs.shift()); }));
  console.log(`${(total / 1024).toFixed(0)}KB`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
