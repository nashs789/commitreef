// 낮·밤 수족관 SVG 와, 원하면 숫자를 담은 stats.json 을 파일로 만든다. GitHub Action 과 로컬에서 함께 쓴다.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fetchProfile, NotFoundError, type Profile } from './github.ts';
import { parsePanels, type Panel } from './aquarium/panel.ts';
import { publish } from './publish.ts';
import { summarize } from './stats.ts';
import { tank } from './scenes/aquarium.ts';

const LOGIN = /^[a-z\d](?:[a-z\d-]{0,38})$/i;

export async function generate(login: string, dir: string, load: (login: string) => Promise<Profile>, panels: Panel[] = [], credit = true, stats = false) {
  if (!LOGIN.test(login)) throw new Error(`잘못된 아이디입니다: ${login}`);
  const profile = await load(login);
  mkdirSync(dir, { recursive: true });
  const files = (['light', 'dark'] as const).map((theme) => {
    const file = join(dir, `aquarium-${theme}.svg`);
    writeFileSync(file, tank(profile, theme === 'light' ? 'day' : 'night', panels, credit));
    return file;
  });
  if (stats) {
    const file = join(dir, 'stats.json');
    writeFileSync(file, JSON.stringify(summarize(profile, new Date())));
    files.push(file);
  }
  return files;
}

function flag(name: string, fallback: boolean) {
  const value = (process.env[`INPUT_${name.toUpperCase()}`] || String(fallback)).toLowerCase();
  if (value !== 'true' && value !== 'false') throw new Error(`"${name}" must be true or false, not "${value}"`);
  return value === 'true';
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  // Action 입력은 INPUT_ 환경 변수로, 로컬에서는 인자로 받는다.
  const login = process.env.INPUT_USER || process.argv[2];
  const token = process.env.INPUT_TOKEN || process.env.GITHUB_TOKEN;
  try {
    if (!login || !token) throw new Error('사용법: GITHUB_TOKEN=$(gh auth token) npm run generate -- 아이디 [폴더]');
    const panels = parsePanels(process.env.INPUT_PANELS);
    const files = await generate(login, process.env.INPUT_OUTPUT || process.argv[3] || 'dist', (l) => fetchProfile(l, token), panels, flag('credit', true), flag('stats', false));
    for (const f of files) console.log(f);
    const branch = process.env.INPUT_BRANCH;
    if (branch) {
      publish(files, branch, `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}.git`, token);
      console.log(`Published to branch "${branch}"`);
    }
  } catch (e) {
    console.error(e instanceof NotFoundError ? `없는 사용자입니다: ${login}` : (e as Error).message);
    process.exitCode = 1;
  }
}
