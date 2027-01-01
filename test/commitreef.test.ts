import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { computeStats, longestStreak, summarize } from '../src/stats.ts';
import { demoProfile } from '../src/demo.ts';
import { normalize, NotFoundError } from '../src/github.ts';
import { createApp } from '../src/server.ts';
import { raid } from '../src/scenes/raid.ts';
import { SCENES } from '../src/scenes/index.ts';
import { castOf } from '../src/aquarium/cast.ts';
import { pickResident, RESIDENTS } from '../src/aquarium/residents.ts';
import { spread, type Lane } from '../src/aquarium/spacing.ts';
import { spriteDefs } from '../src/aquarium/sprites.ts';
import { catchOf, tank } from '../src/scenes/aquarium.ts';
import { generate } from '../src/cli.ts';
import { publish } from '../src/publish.ts';
import { PANELS, parsePanels } from '../src/aquarium/panel.ts';
import { Store } from '../src/store.ts';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const now = new Date('2026-12-31T03:00:00Z');
const withCounts = (counts: number[]) => ({ ...demoProfile('idle', now)!, days: counts.map((count, i) => ({ date: new Date(now.getTime() - (counts.length - 1 - i) * 864e5).toISOString().slice(0, 10), count })) });

test('오늘 활동이 없어도 어제까지의 스트릭은 유지된다', () => {
  assert.equal(computeStats(withCounts([0, 1, 2, 3, 0])).streak, 3);
  assert.equal(computeStats(withCounts([1, 2, 3, 0, 0])).streak, 0);
  assert.equal(computeStats(withCounts([1, 2, 3, 0, 0])).idleDays, 2);
});

test('가장 긴 스트릭은 중간에 끊긴 것까지 모두 본다', () => {
  assert.equal(longestStreak(withCounts([0, 1, 2, 3, 0, 1, 1]).days), 3);
  assert.equal(longestStreak(withCounts([0, 1, 0, 1, 1]).days), 2);
  assert.equal(longestStreak(withCounts([0, 0]).days), 0);
  assert.equal(longestStreak([]), 0);
});

test('같은 입력은 같은 SVG 를 만들고, 빈 계정도 깨지지 않는다', () => {
  const empty = { ...withCounts(Array(365).fill(0)), total: 0, repos: [], languages: [], history: [], followers: 0 };
  for (const [name, { draw }] of Object.entries(SCENES)) {
    for (const p of [demoProfile('busy', now)!, demoProfile('steady', now)!, demoProfile('idle', now)!, empty]) {
      const out = draw(p, now, 'Asia/Seoul');
      assert.equal(out, draw(p, now, 'Asia/Seoul'));
      assert.doesNotMatch(out.replace(/base64,[^"]+/g, ''), /NaN|undefined|Infinity/); // 이미지 데이터에는 우연히 같은 글자가 있을 수 있다
      assert.ok(out.length < (name === 'aquarium' ? 1_800_000 : 150_000), `${name} ${out.length}`);
    }
  }
});

test('수족관: 활동 수가 크기를 정하고, 같은 날의 물고기는 바뀌지 않는다', () => {
  const tier = (count: number) => catchOf('someone', { date: '2026-12-31', count })?.tier;
  assert.deepEqual([0, 1, 2, 3, 5, 6, 9, 10, 19, 20, 99].map(tier), [undefined, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  assert.deepEqual(catchOf('Someone', { date: '2026-12-31', count: 7 }), catchOf('someone', { date: '2026-12-31', count: 7 }));
});

test('주민: 언어 비율과 활동 기록이 종류와 수를 정하고, 0 이면 나오지 않는다', () => {
  const none = { ...demoProfile('idle', now)!, languages: [], stars: 0, forks: 0, followers: 0, mergedPrs: 0, outsidePrs: 0, reviewed: 0, closedIssues: 0 };
  assert.deepEqual(castOf(none), { languages: [], starfish: 0, sardines: 0, wrasses: 0, shrimps: 0, anemones: 0, chest: 0, octopus: false, dolphin: false, legend: null });
  const lang = (name: string, size: number) => ({ name, size, color: '#123456' });
  const c = castOf({ ...none, languages: [lang('Java', 5), lang('HTML', 3), lang('CSS', 3), lang('Zig', 1), lang('C', 0.5)], stars: 50, mergedPrs: 100, followers: 9 });
  assert.deepEqual(c.languages.map((l) => [l.language, l.count]), [['HTML/CSS', 3], ['Java', 2], ['Zig', 1]]);
  assert.deepEqual([c.languages[0].species.key, c.languages[2].species.key], ['butterfly', 'trevally']);
  assert.deepEqual([c.starfish, c.chest, c.octopus, c.sardines], [3, 2, true, 5]);
  assert.equal(castOf({ ...none, createdAt: '2016-01-01T00:00:00Z' }).legend?.key, 'coelacanth');
});

test('언어 어종 뽑기: 비율은 약 60/30/10 이고, 사람마다 다르지만 같은 계정은 늘 같다', () => {
  const n = 6000, count = new Map<string, number>();
  for (let id = 1; id <= n; id++) { const { species, rare } = pickResident('Java', id); count.set(species.key, (count.get(species.key) ?? 0) + 1); assert.equal(rare, species.key === 'seahorse'); }
  for (const [key, want] of [['rabbit', 0.6], ['banggai', 0.3], ['seahorse', 0.1]] as const) assert.ok(Math.abs(count.get(key)! / n - want) < 0.03, `${key} ${count.get(key)! / n}`);
  const p = { ...demoProfile('busy', now)!, id: 123 };
  assert.deepEqual(castOf(p), castOf({ ...p, login: 'renamed' })); // 아이디를 바꿔도 유지된다
  const looks = new Set(Array.from({ length: 200 }, (_, id) => JSON.stringify(castOf({ ...p, id }).languages.map((l) => [l.species.key, l.look.morph]))));
  assert.ok(looks.size > 150, String(looks.size));
});

test('모든 주민은 구운 그림이 있고, 어떤 언어 조합도 그려진다', () => {
  for (const sp of RESIDENTS) assert.ok(spriteDefs(sp.key).defs.includes('data:image/webp'), sp.key);
  const base = demoProfile('busy', now)!, names = ['Java', 'JavaScript', 'TypeScript', 'Python', 'C', 'C++', 'C#', 'Go', 'Rust', 'Kotlin', 'Swift', 'Dart', 'Ruby', 'PHP', 'Shell', 'HTML', 'Zig', 'A<b>&"'];
  for (let i = 0; i < names.length * 8; i += 3) {
    const out = tank({ ...base, id: i, languages: [0, 1, 2].map((k) => names[(i + k) % names.length]).map((name) => ({ name, size: 1, color: '#dea584' })) }, 'day').replace(/base64,[^"]+/g, '');
    assert.doesNotMatch(out, /NaN|undefined|Infinity|A<b>/);
  }
});

test('GitHub 응답: 언어는 용량이 아니라 레포별 비율로 합친다', () => {
  const repo = (langs: [string, number][]) => ({ name: 'r', stargazerCount: 2, forkCount: 1, pushedAt: '', primaryLanguage: null, languages: { edges: langs.map(([name, size]) => ({ size, node: { name, color: null } })) } });
  const user = { databaseId: 7, login: 'a', createdAt: '2020-01-01T00:00:00Z', followers: { totalCount: 0 }, year: { restrictedContributionsCount: 0, contributionCalendar: { totalContributions: 0, weeks: [] } }, week: {}, repositories: { nodes: [repo([['C', 1e9]]), repo([['Go', 10]]), repo([['Go', 30], ['C', 10]]), repo([])] } };
  const p = normalize(user, {}, { mergedPrs: 0, outsidePrs: 0, reviewed: 0, closedIssues: 0 });
  assert.deepEqual(p.languages.map((l) => [l.name, l.size]), [['Go', 1.75], ['C', 1.25]]);
  assert.deepEqual([p.stars, p.forks], [8, 4]);
});

test('CLI: 낮과 밤 파일을 만들고, 잘못된 아이디는 조회 전에 거절한다', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'commitreef-'));
  try {
    const load = async () => demoProfile('busy', now)!;
    const [light, dark] = (await generate('someone', dir, load)).map((f) => readFileSync(f, 'utf8'));
    assert.match(light, /^<svg/);
    assert.notEqual(light, dark);
    await assert.rejects(generate('a/../b', dir, load), /아이디/);
    assert.deepEqual(readdirSync(dir).sort(), ['aquarium-dark.svg', 'aquarium-light.svg']); // stats.json 은 켠 사람에게만 만든다
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('stats.json: 켜면 그림과 함께 숫자를 쓰고, 칸 이름을 지킨다', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'commitreef-'));
  try {
    const profile = { ...withCounts([1, 2, 0]), login: 'someone', total: 3, mergedPrs: 4, followers: 5, history: withCounts([1, 1, 1, 0, 1, 2, 0]).days };
    const files = await generate('someone', dir, async () => profile, [], true, true);
    assert.equal(files.length, 3);
    const { generatedAt, ...rest } = JSON.parse(readFileSync(files[2], 'utf8'));
    assert.equal(new Date(generatedAt).toISOString(), generatedAt);
    assert.deepEqual(rest, { login: 'someone', days: profile.days, total: 3, mergedPrs: 4, longestStreak: 3, followers: 5 });
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('안내판: 옵션이 없으면 그대로이고, 어떤 조합과 계정에서도 깨지지 않는다', () => {
  const clean = (s: string) => s.replace(/base64,[^"]+/g, ''), busy = demoProfile('busy', now)!;
  assert.deepEqual(parsePanels(' Languages, history\nhistory '), ['languages', 'history']);
  assert.deepEqual(parsePanels(''), []);
  assert.throws(() => parsePanels('langs'), /Unknown panel "langs"/);
  assert.equal(tank(busy, 'day', []), tank(busy, 'day'));
  assert.equal(castOf({ ...busy, languages: ['Java', 'C', 'Go', 'PHP', 'Ruby', 'Zig', 'Lua'].map((name, i) => ({ name, size: 9 - i, color: '#336699' })) }, 6).languages.map((l) => l.count).join(), '3,2,1,1,1,1');
  const empty = { ...withCounts(Array(365).fill(0)), total: 0, languages: [], history: [], followers: 0 };
  const many = { ...busy, followers: 1_234_567, languages: ['Common Workflow Language', 'A<b>&"', 'HTML', 'CSS', 'C++', 'Python', 'Rust', 'Go', 'Shell'].map((name, i) => ({ name, size: 1 / 4 ** i, color: '#0000aa' })) };
  for (const p of [empty, { ...empty, days: empty.days.slice(-1) }, many, busy]) {
    for (let bits = 1; bits < 16; bits++) {
      const panels = PANELS.filter((_, i) => bits & (1 << i)), out = clean(tank(p, bits % 2 ? 'day' : 'night', panels));
      assert.doesNotMatch(out, /NaN|undefined|Infinity|A<b>|="-[\d.]+" height="10"/, `${p.login} ${panels}`);
      assert.match(out, /viewBox="0 -(110|178|224) 800 /);
    }
  }
});

test('수족관: 애니메이션이 없어도 생물이 제자리에 보이고 공통 색보정이 걸린다', () => {
  const out = tank(demoProfile('busy', now)!, 'day', ['languages']);
  // 기본값이 애니메이션 시작 상태와 같아야 정적 렌더러에서 왼쪽 끝에 쌓이지 않는다.
  assert.match(out, /class="sw" transform="translate\([\d.]+ 0\)"/);
  assert.match(out, /\.vs\{opacity:1;/);
  assert.match(out, /\.vt\{opacity:0;/);
  assert.match(out, /id="tone"/);
  assert.match(out, /filter="url\(#tone\)"/);
  assert.match(out, /id="reefTone"/);
});

test('수족관: 같은 길로 다니는 물고기는 높이나 출발 시점을 벌리고, 결과는 늘 같다', () => {
  const make = () => Array.from({ length: 4 }, (): Lane => ({ z: 0.5, y: 150, lo: 60, hi: 740, dur: 40, delay: 0, w: 90, h: 50, roam: 80 }));
  const a = make(), b = make();
  spread(a);
  spread(b);
  assert.deepEqual(a, b);
  for (const [i, o] of a.entries()) {
    assert.ok(o.y >= 64 && o.y <= 286);
    for (const q of a.slice(i + 1)) assert.ok(Math.abs(o.y - q.y) >= 40 || Math.abs(o.delay - q.delay) >= 2);
  }
});

test('만든 곳 표시: 기본으로 나오고, 끄거나 자리가 없으면 빠진다', () => {
  const p = demoProfile('idle', now)!, has = (svg: string) => svg.includes('Made with');
  assert.ok(has(tank(p, 'day')));
  assert.ok(!has(tank(p, 'day', [], false)));
  assert.ok(!has(tank({ ...p, login: 'W'.repeat(39) }, 'day')));
});

test('영어와 한국어 README 의 설정 코드, 그림, 입력값이 같다', () => {
  const parts = (file: string) => {
    const md = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    const all = (re: RegExp) => [...md.matchAll(re)].map((m) => m[1]);
    return { code: all(/```(?:yaml|html)\n([\s\S]*?)```/g), images: all(/(docs\/species\/[^"]+" width="\d+)"/g), inputs: all(/^\| `(\w+)` \|/gm) };
  };
  const en = parts('README.md');
  assert.deepEqual([en.code.length, en.inputs.length], [4, 7 + PANELS.length + Object.keys(summarize(demoProfile('busy', now)!, now)).length]);
  assert.ok(en.images.length > 50);
  assert.deepEqual(parts('README.ko.md'), en);
});

test('업로드: 전용 브랜치는 커밋 하나로 덮어쓰고, 기본 브랜치와 남의 파일은 지킨다', () => {
  const dir = mkdtempSync(join(tmpdir(), 'commitreef-'));
  const remote = join(dir, 'remote.git'), work = join(dir, 'work');
  const git = (cwd: string, ...a: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...a], { cwd, encoding: 'utf8', stdio: 'pipe' }).trim();
  try {
    git(dir, 'init', '-q', '--bare', '-b', 'main', remote);
    git(dir, 'init', '-q', '-b', 'main', work);
    writeFileSync(join(work, 'snake.svg'), 'snake');
    git(work, 'add', '.');
    git(work, 'commit', '-qm', 'x');
    git(work, 'push', '-q', remote, 'main', 'main:snake');
    const files = ['light', 'dark'].map((t) => join(dir, `aquarium-${t}.svg`));
    for (const v of ['1', '2']) {
      for (const f of files) writeFileSync(f, v);
      publish(files, 'aquarium', remote);
    }
    assert.equal(git(remote, 'rev-list', '--count', 'aquarium'), '1');
    assert.equal(git(remote, 'show', 'aquarium:aquarium-dark.svg'), '2');
    // stats.json 을 켰다가 끄면 브랜치에서도 사라진다.
    const stats = join(dir, 'stats.json');
    writeFileSync(stats, '{}');
    publish([...files, stats], 'aquarium', remote);
    assert.equal(git(remote, 'show', 'aquarium:stats.json'), '{}');
    publish(files, 'aquarium', remote);
    assert.doesNotMatch(git(remote, 'ls-tree', '--name-only', 'aquarium'), /stats\.json/);
    assert.throws(() => publish(files, 'main', remote), /default branch/);
    assert.throws(() => publish(files, 'snake', remote), /other files \(snake\.svg\)/);
    assert.equal(git(remote, 'show', 'snake:snake.svg'), 'snake');
    // 수족관 그림 없이 stats.json 만 있으면 남의 파일이다.
    git(work, 'switch', '-q', '--orphan', 'numbers');
    writeFileSync(join(work, 'stats.json'), 'mine');
    git(work, 'add', '.');
    git(work, 'commit', '-qm', 'x');
    git(work, 'push', '-q', remote, 'numbers');
    assert.throws(() => publish([...files, stats], 'numbers', remote), /other files \(stats\.json\)/);
    assert.equal(git(remote, 'show', 'numbers:stats.json'), 'mine');
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('레이드 승패는 평소 주간 평균을 기준으로 갈린다', () => {
  assert.match(raid(withCounts([...Array(84).fill(1), 2, 2, 2, 2, 2, 2, 2]), now), /VICTORY/);
  assert.match(raid(withCounts([...Array(84).fill(5), 1, 0, 0, 0, 0, 0, 0]), now), /BOSS SURVIVED/);
  assert.match(raid(withCounts(Array(91).fill(0)), now), /NAPPING/);
});

test('서버: 동시 요청은 한 번만 조회하고, 오류는 이미지로 응답한다', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'commitreef-'));
  const file = join(dir, 'store.json');
  let calls = 0;
  const app = createApp(async (login) => {
    calls++;
    if (login === 'ghost') throw new NotFoundError(login);
    return { ...demoProfile('busy', now)!, history: [{ date: '2026-12-31', count: 200 }] };
  }, new Store(file));
  await new Promise<void>((r) => app.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${(app.address() as AddressInfo).port}`;
  try {
    const rs = await Promise.all(['raid', 'galaxy', 'room'].map((s) => fetch(`${base}/${s}/someone.svg`)));
    for (const r of rs) assert.match(r.headers.get('content-type')!, /svg/);
    assert.equal(calls, 1);
    assert.match(await (await fetch(`${base}/raid/ghost.svg`)).text(), /USER NOT FOUND/);
    assert.match(await (await fetch(`${base}/raid/a%3Cb.svg`)).text(), /INVALID USERNAME/);
    assert.equal((await fetch(`${base}/nope`)).status, 404);
    // 200회 활동 = 뽑기권 2장. 세 번째는 거절되고 결과는 파일에 남는다.
    const draw = async () => (await fetch(`${base}/api/draw/someone`, { method: 'POST' })).status;
    assert.deepEqual([await draw(), await draw(), await draw()], [200, 200, 409]);
    assert.equal(new Store(file).get('someone').draws.length, 2);
  } finally {
    app.close();
    rmSync(dir, { recursive: true });
  }
});
