import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { computeStats } from '../src/stats.ts';
import { demoProfile } from '../src/demo.ts';
import { NotFoundError } from '../src/github.ts';
import { createApp } from '../src/server.ts';
import { raid } from '../src/scenes/raid.ts';
import { SCENES } from '../src/scenes/index.ts';
import { catchOf } from '../src/scenes/aquarium.ts';
import { generate } from '../src/cli.ts';
import { Store } from '../src/store.ts';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const now = new Date('2026-12-31T03:00:00Z');
const withCounts = (counts: number[]) => ({ ...demoProfile('idle', now)!, days: counts.map((count, i) => ({ date: new Date(now.getTime() - (counts.length - 1 - i) * 864e5).toISOString().slice(0, 10), count })) });

test('오늘 활동이 없어도 어제까지의 스트릭은 유지된다', () => {
  assert.equal(computeStats(withCounts([0, 1, 2, 3, 0])).streak, 3);
  assert.equal(computeStats(withCounts([1, 2, 3, 0, 0])).streak, 0);
  assert.equal(computeStats(withCounts([1, 2, 3, 0, 0])).idleDays, 2);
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

test('CLI: 낮과 밤 파일을 만들고, 잘못된 아이디는 조회 전에 거절한다', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'gitscene-'));
  try {
    const load = async () => demoProfile('busy', now)!;
    const [light, dark] = (await generate('someone', dir, load)).map((f) => readFileSync(f, 'utf8'));
    assert.match(light, /^<svg/);
    assert.notEqual(light, dark);
    await assert.rejects(generate('a/../b', dir, load), /아이디/);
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
  const dir = mkdtempSync(join(tmpdir(), 'gitscene-'));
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
