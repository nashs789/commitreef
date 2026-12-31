import { randomInt } from 'node:crypto';
import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { fetchProfile, NotFoundError, type Profile } from './github.ts';
import { demoProfile } from './demo.ts';
import { canvas, svg, textWidth, W, H } from './pixel.ts';
import { SCENES } from './scenes/index.ts';
import { ticketsOf } from './scenes/show.ts';
import { ITEMS, pick } from './items.ts';
import { Store } from './store.ts';
import { gallery } from './gallery.ts';

const TTL = 30 * 60_000;
const MAX_ENTRIES = 1000;
const LOGIN = /^[a-z\d](?:[a-z\d-]{0,38})$/i;

const saveKey = (demo: string | undefined, name: string) => `${demo ?? ''}${name.toLowerCase()}`;

export function createApp(load: (login: string) => Promise<Profile>, store: Store) {
  const cache = new Map<string, { at: number; value: Promise<Profile> }>();
  // Promise 를 캐시해 동시 요청이 와도 GitHub 호출은 한 번만 나간다.
  const cached = (login: string) => {
    const key = login.toLowerCase();
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < TTL) return hit.value;
    const value = load(login);
    cache.delete(key);
    cache.set(key, { at: Date.now(), value });
    if (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value!);
    value.catch(() => cache.get(key)?.value === value && cache.delete(key));
    return value;
  };

  return createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const send = (status: number, type: string, body: string, maxAge = 0) => {
      const gzip = /\bgzip\b/.test(String(req.headers['accept-encoding']));
      res.writeHead(status, {
        'content-type': `${type}; charset=utf-8`,
        'cache-control': maxAge ? `public, max-age=${maxAge}` : 'no-cache',
        'x-content-type-options': 'nosniff',
        vary: 'accept-encoding',
        ...(gzip && { 'content-encoding': 'gzip' }),
      });
      res.end(gzip ? gzipSync(body) : body);
    };
    // 오류도 200 이미지로 돌려줘야 README 에서 깨진 아이콘 대신 이유가 보인다.
    const fail = (msg: string) =>
      send(200, 'image/svg+xml', svg(msg, '', `${canvas().rect(0, 0, W, H, '#1b1730').text(msg, Math.round((W - textWidth(msg)) / 2), 33, '#ff9d9d')}`));

    if (url.pathname === '/') return send(200, 'text/html', gallery(url.searchParams.get('user') ?? process.env.COMMITREEF_USER ?? '', url.searchParams.get('view') ?? ''));

    // 시안용: 로그인이 없어 누구나 아무 아이디로 뽑을 수 있다. 배포 전에 GitHub 로그인이 필요하다.
    const d = url.pathname.match(/^\/api\/draw\/(demo\/)?([^/]+)$/);
    if (d) {
      const json = (status: number, body: object) => send(status, 'application/json', JSON.stringify(body));
      if (req.method !== 'POST') return json(405, { error: 'POST 만 지원합니다.' });
      if (!LOGIN.test(d[2])) return json(400, { error: '잘못된 아이디입니다.' });
      try {
        const profile = d[1] ? demoProfile(d[2]) : await cached(d[2]);
        if (!profile) return json(404, { error: '없는 데모입니다.' });
        const key = saveKey(d[1], d[2]);
        if (ticketsOf(profile, store.get(key)) < 1) return json(409, { error: '뽑기권이 없습니다.' });
        const item = pick(randomInt(1e6) / 1e6, randomInt(1e6) / 1e6);
        store.addDraw(key, item);
        return json(200, { name: ITEMS[item].name, rarity: ITEMS[item].rarity, tickets: ticketsOf(profile, store.get(key)) });
      } catch (e) {
        if (e instanceof NotFoundError) return json(404, { error: '없는 사용자입니다.' });
        console.error(e);
        return json(502, { error: '뽑기를 처리하지 못했습니다.' });
      }
    }
    const m = url.pathname.match(/^\/([a-z]+)\/(demo\/)?([^/]+)\.svg$/);
    if (!m || !Object.hasOwn(SCENES, m[1])) return send(404, 'text/plain', 'not found');
    const [, scene, demo, name] = m;
    if (!LOGIN.test(name)) return fail('INVALID USERNAME');
    let tz = url.searchParams.get('tz') ?? 'Asia/Seoul';
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: tz });
    } catch {
      tz = 'Asia/Seoul';
    }
    try {
      const profile = demo ? demoProfile(name) : await cached(name);
      if (!profile) return fail('UNKNOWN DEMO');
      send(200, 'image/svg+xml', SCENES[scene].draw(profile, new Date(), tz, store.get(saveKey(demo, name))), scene === 'capsule' ? 0 : 1800);
    } catch (e) {
      if (e instanceof NotFoundError) return fail('USER NOT FOUND');
      console.error(e);
      fail('GITHUB IS UNAVAILABLE');
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.error('GITHUB_TOKEN 이 필요합니다. 예: GITHUB_TOKEN=$(gh auth token) npm start');
    process.exit(1);
  }
  const port = Number(process.env.PORT ?? 4310);
  createApp((login) => fetchProfile(login, token), new Store('data/store.json')).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
}
