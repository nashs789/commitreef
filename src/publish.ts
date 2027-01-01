// 만든 파일을 전용 브랜치에 커밋 하나로 올린다. 강제로 덮어쓰므로 수족관 파일만 있는 브랜치에만 쓴다.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

const SVG = /^aquarium-(light|dark)\.svg$/;

export function publish(files: string[], branch: string, remote: string, token = '') {
  const dir = mkdtempSync(join(tmpdir(), 'commitreef-publish-'));
  // 토큰은 명령줄이나 오류 메시지에 남지 않도록 환경 변수로만 넘긴다.
  const auth = token && { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'http.extraheader', GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${Buffer.from(`x-access-token:${token}`).toString('base64')}` };
  const git = (...args: string[]) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_TERMINAL_PROMPT: '0', ...auth } });
  const ref = `refs/heads/${branch}`;
  try {
    git('init', '-q');
    git('check-ref-format', ref);
    if (git('ls-remote', '--symref', remote, 'HEAD').includes(`ref: ${ref}\t`)) throw new Error(`Refusing to overwrite the default branch "${branch}". Set "branch" to another name.`);
    const old = git('ls-remote', remote, ref).split('\t')[0];
    if (old) {
      git('fetch', '-q', '--depth=1', remote, ref);
      const names = git('ls-tree', '-r', '--name-only', 'FETCH_HEAD').split('\n').filter(Boolean);
      // stats.json 은 흔한 이름이라, 수족관 그림과 함께 있을 때만 우리 파일로 본다.
      const ours = names.some((f) => SVG.test(f));
      const others = names.filter((f) => !SVG.test(f) && !(ours && f === 'stats.json'));
      if (others.length) throw new Error(`Branch "${branch}" has other files (${others.slice(0, 3).join(', ')}). Set "branch" to another name so they are not lost.`);
    }
    for (const f of files) copyFileSync(f, join(dir, basename(f)));
    git('add', '--', ...files.map((f) => basename(f)));
    git('-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'Update aquarium');
    // 확인한 뒤에 누군가 브랜치를 바꿨다면 덮어쓰지 않는다.
    git('push', '-q', `--force-with-lease=${ref}:${old}`, remote, `HEAD:${ref}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
