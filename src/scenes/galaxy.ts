// 시안 B. 레포가 행성, 활동한 날이 별이 되는 은하계.
import type { Profile } from '../github.ts';
import { computeStats, rng } from '../stats.ts';
import { W, H, canvas, small, smallWidth, svg, textWidth } from '../pixel.ts';

const shade = (hex: string, f: number) =>
  '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');

export function galaxy(p: Profile, now = new Date()) {
  const s = computeStats(p);
  const CX = 100, CY = 38;
  let css = '@keyframes tw{0%{opacity:1}50%{opacity:.35}}.t0,.t1,.t2{animation:tw 2.4s steps(1) infinite}.t1{animation-delay:-.8s;animation-duration:3.1s}.t2{animation-delay:-1.5s;animation-duration:3.9s}';

  // 별 하나 = 활동한 하루. 왼쪽이 1년 전, 오른쪽이 오늘.
  const bg = canvas().rect(0, 0, W, H, '#0b0d1e');
  const stars = [canvas(), canvas(), canvas()];
  const r = rng(p.login);
  p.days.forEach((d, i) => {
    const x = Math.round((i / p.days.length) * (W - 4)) + 2;
    const y = Math.round(r() * (H - 12)) + 1;
    if (!d.count) return;
    const c = stars[i % 3];
    if (d.count >= s.bigDay) c.rect(x - 1, y, 3, 1, '#ffe9a8').rect(x, y - 1, 1, 3, '#ffe9a8').set(x, y, '#ffffff');
    else c.set(x, y, d.count > s.bigDay / 3 ? '#cfd8ff' : '#6672a8');
  });

  // 비공개 활동은 내용을 알 수 없으므로 성운으로만 드러낸다.
  const ratio = p.total ? p.privateTotal / p.total : 0;
  const neb = canvas();
  for (let i = 0; i < ratio * 900; i++) {
    const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7);
    neb.rect(CX + Math.cos(a) * d * 95, CY + Math.sin(a) * d * 26 + Math.cos(a) * 6, 2, 1, ['#1c1740', '#2a1d55', '#3a2468', '#1b2a55'][Math.floor(r() * 4)]);
  }

  // 태양 크기 = 1년 활동량
  const R = Math.round(Math.min(9, 4 + Math.log10(p.total + 1) * 1.4));
  const sun = canvas().disc(CX, CY, R, (x, y) => (x * x + y * y < R * R * 0.35 ? '#fff6cf' : x + y > R * 0.7 ? '#f08a3c' : '#ffc94d'));
  const glow = canvas().disc(CX, CY, R + 2, (x, y) => ((x + y) % 2 === 0 ? '#a8552e' : null));

  const repos = p.repos.slice(0, 6);
  const orbits = canvas();
  let back = '', front = '';
  const legend = canvas();
  let legendText = '';
  repos.forEach((repo, i) => {
    const rx = 24 + i * 13, ry = 9 + i * 2.6;
    for (let a = 0; a < 360; a += 5) orbits.set(CX + Math.cos((a * Math.PI) / 180) * rx, CY + Math.sin((a * Math.PI) / 180) * ry, '#2b3158');
    const ageDays = Math.max(0, (now.getTime() - Date.parse(repo.pushedAt)) / 864e5);
    const dur = Math.round(8 + i * 3 + Math.min(40, Math.sqrt(ageDays) * 1.6)); // 최근에 push 할수록 빠르다
    const size = Math.min(4, 2 + Math.floor(Math.log10(repo.stars + 1)));
    const planet = canvas();
    if (repo.stars >= 10) planet.rect(-size - 2, 0, size * 2 + 5, 1, '#d8c9a0');
    planet.disc(0, 0, size, (x, y) => (x + y < -size * 0.6 ? shade(repo.color, 1.5) : x + y > size * 0.6 ? shade(repo.color, 0.55) : repo.color));
    const path = `M${CX - rx} ${CY}A${rx} ${ry} 0 0 1 ${CX + rx} ${CY}A${rx} ${ry} 0 0 1 ${CX - rx} ${CY}`;
    const begin = `-${(dur * ((i * 0.37 + 0.6) % 1)).toFixed(1)}s`;
    // 궤도 위쪽 절반은 태양 뒤, 아래쪽 절반은 앞에 그려 깊이를 만든다.
    const half = (v: string) =>
      `<g>${planet}<animateMotion dur="${dur}s" begin="${begin}" repeatCount="indefinite" path="${path}"/><animate attributeName="opacity" values="${v}" keyTimes="0;.5" calcMode="discrete" dur="${dur}s" begin="${begin}" repeatCount="indefinite"/></g>`;
    back += half('1;0');
    front += half('0;1');
    const name = repo.name.length > 13 ? repo.name.slice(0, 12) + '.' : repo.name;
    legend.rect(4 + i * 33, 66, 2, 2, repo.color);
    legendText += small(name, 7 + i * 33, 66, '#8e98c9');
  });

  let comet = '';
  if (s.streak >= 3) {
    const len = Math.min(24, 4 + s.streak);
    const c = canvas();
    for (let i = 0; i < len; i++) c.set(-i, -Math.floor(i / 3), i < 3 ? '#ffffff' : i < len / 2 ? '#8fe3ff' : '#3f6f9e');
    c.rect(-1, 0, 3, 2, '#ffffff');
    css += '@keyframes cm{0%,55%{transform:translate(-30px,2px)}100%{transform:translate(240px,84px)}}.cm{animation:cm 9s linear infinite}';
    comet = `<g class="cm" style="transform:translate(-30px,2px)">${c}</g>`;
  }

  const hud = canvas().rect(0, 0, W, 12, '#070816').rect(0, 63, W, 9, '#070816').text(p.login.slice(0, 20), 4, 3, '#ffffff');
  const info = `${p.total} STARDUST / ${s.streak}D STREAK`;
  const dark = ratio > 0 ? `${Math.round(ratio * 100)}% DARK MATTER` : '';
  const body =
    `${bg}${neb}${stars.map((c, i) => `<g class="t${i}">${c}</g>`).join('')}${orbits}${back}<g class="t2">${glow}</g>${sun}${front}${comet}${hud}${legend}${legendText}` +
    small(info, W - 4 - smallWidth(info), 3, '#ffe9a8') + (dark && small(dark, W - 4 - smallWidth(dark), 7, '#9a7fe0'));
  return svg(`${p.login} galaxy: ${p.total} contributions, ${repos.length} planets`, css, body);
}
