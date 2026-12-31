// 시안 C. 최근 활동과 현재 시각에 따라 달라지는 개발자의 방.
import type { Profile } from '../github.ts';
import { computeStats, rng } from '../stats.ts';
import { W, H, canvas, keyframes, small, smallWidth, svg } from '../pixel.ts';

export function hourIn(tz: string, now: Date) {
  return Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: tz }).format(now));
}

export function room(p: Profile, now = new Date(), tz = 'Asia/Seoul') {
  const s = computeStats(p);
  const hour = hourIn(tz, now);
  const night = hour < 6 || hour >= 19;
  const dusk = !night && (hour < 8 || hour >= 17);
  const mode = s.idleDays <= 1 ? 'coding' : s.idleDays <= 6 ? 'sleeping' : 'away';
  const lampOn = night && mode === 'coding';
  const r = rng(p.login);
  let css = '@keyframes bl{0%{opacity:1}50%{opacity:0}}.bl{animation:bl 1s steps(1) infinite}';

  // 벽과 바닥
  const wall = night ? (lampOn ? '#3d3557' : '#28243f') : dusk ? '#8a6f86' : '#7f93b8';
  const wall2 = night ? (lampOn ? '#443b61' : '#2c2846') : dusk ? '#927689' : '#879bc0';
  const bg = canvas().rect(0, 0, W, 54, wall);
  for (let x = 0; x < W; x += 10) bg.rect(x, 0, 5, 54, wall2);
  bg.rect(0, 52, W, 2, night ? '#221c33' : '#5d5470').rect(0, 54, W, 18, night ? '#4a3340' : '#a1734f');
  for (let y = 57; y < H; y += 5) bg.rect(0, y, W, 1, night ? '#3d2936' : '#8c6142');

  // 창문: 현재 시각의 하늘
  const sky = night ? '#0f1533' : dusk ? '#f09a6a' : '#8fd3ff';
  bg.rect(18, 8, 38, 28, '#d9c3a0').rect(20, 10, 34, 24, sky);
  if (night) {
    for (let i = 0; i < 14; i++) bg.set(21 + r() * 32, 11 + r() * 15, '#cfd8ff');
    bg.disc(46, 15, 3, (x) => (x > -2 ? '#fff3c4' : null));
  } else bg.disc(46, dusk ? 27 : 16, 3, () => (dusk ? '#ffe08a' : '#fff3a0'));
  for (let x = 20; x < 54; x += 5) {
    const h = 3 + Math.floor(r() * 8);
    bg.rect(x, 34 - h, 4, h, night ? '#1d2447' : dusk ? '#9a5a5e' : '#5f8fc0');
    if (night) bg.set(x + 1, 35 - h + 1, '#ffd86b');
  }
  bg.rect(36, 10, 2, 24, '#d9c3a0').rect(20, 21, 34, 1, '#d9c3a0').rect(16, 36, 42, 2, '#c2a77f');

  // 벽에 붙은 최근 5주 잔디
  bg.rect(66, 8, 23, 18, '#f3ead6').rect(66, 8, 23, 1, '#c9b48e').set(77, 7, '#ff5d5d');
  p.days.slice(-35).forEach((d, i) => {
    const color = d.count === 0 ? '#dcd3bd' : d.count >= s.bigDay ? '#1f7a3a' : d.count > s.bigDay / 3 ? '#3fae5a' : '#8fd49a';
    bg.rect(67 + (i % 7) * 3, 11 + Math.floor(i / 7) * 3, 2, 2, color);
  });

  // 책장: 책 한 권 = 공개 레포, 색 = 언어
  bg.rect(154, 10, 40, 44, '#6b4630').rect(156, 12, 36, 40, '#3b2620');
  for (const y of [24, 37]) bg.rect(156, y, 36, 2, '#6b4630');
  p.repos.slice(0, 33).forEach((repo, i) => {
    const x = 157 + (i % 11) * 3, base = [24, 37, 52][Math.floor(i / 11)], h = 7 + Math.floor(r() * 4);
    bg.rect(x, base - h, 2, h, repo.color).rect(x, base - h + 2, 2, 1, '#f3ead6');
  });
  if (p.total >= 1000) bg.rect(170, 3, 7, 4, '#ffd23f').rect(172, 7, 3, 1, '#ffd23f').rect(171, 8, 5, 2, '#c99a1e'); // 연 1000회 트로피

  // 책상
  const desk = canvas().rect(74, 43, 66, 3, '#b07a4a').rect(74, 45, 66, 1, '#8a5c36').rect(77, 46, 3, 15, '#8a5c36').rect(134, 46, 3, 15, '#8a5c36');
  desk.rect(96, 24, 28, 17, '#20222e').rect(97, 25, 26, 14, mode === 'coding' ? '#0d1b2a' : '#14151c').rect(108, 41, 4, 2, '#20222e');
  // 커피잔 = 최근 7일 활동량
  const mugs = s.sum7 === 0 ? 0 : Math.min(5, 1 + Math.floor(s.sum7 / 10));
  for (let i = 0; i < mugs; i++) {
    const x = 126 + (i % 3) * 5 - (i > 2 ? -2 : 0), y = i > 2 ? 36 : 40;
    desk.rect(x, y, 3, 3, '#f3ead6').set(x + 3, y + 1, '#f3ead6').rect(x, y, 3, 1, '#6b3f22');
  }
  // 램프
  desk.rect(80, 42, 6, 1, '#d2574f').rect(82, 33, 1, 9, '#d2574f').rect(79, 30, 8, 3, '#d2574f');
  const light = lampOn ? `<path d="M79 33h8l9 10h-26z" fill="#ffe08a" opacity=".28"/>` : '';

  // 화분 = 최근 14일 중 활동한 날
  const alive = p.days.slice(-14).filter((d) => d.count > 0).length;
  const plant = canvas().rect(5, 53, 10, 8, '#c4694a').rect(4, 52, 12, 2, '#d97f5d');
  const leaf = alive >= 4 ? '#3fae5a' : '#9a8a4a';
  if (alive >= 4) {
    plant.rect(9, 40, 2, 12, leaf).rect(5, 43, 4, 2, leaf).rect(11, 41, 4, 2, leaf).rect(4, 47, 5, 2, '#2f8a48').rect(11, 46, 5, 2, '#2f8a48').rect(8, 37, 4, 3, leaf);
    if (alive >= 10) plant.rect(8, 35, 4, 4, '#ff8fb3').rect(9, 36, 2, 2, '#ffd23f');
  } else plant.rect(9, 46, 2, 6, leaf).rect(11, 45, 4, 1, leaf).rect(14, 46, 1, 5, leaf).rect(5, 47, 4, 1, leaf).rect(4, 48, 1, 4, leaf);

  // 모니터에 흐르는 코드
  let screen = '';
  if (mode === 'coding') {
    const code = canvas();
    const cols = [...p.languages.slice(0, 3).map((l) => l.color), '#8fe3ff', '#ffd23f'];
    for (let i = 0; i < 14; i++) {
      const line = (y: number) => code.rect(98 + indent, y, len, 1, color);
      const indent = Math.floor(r() * 4) * 2, len = 4 + Math.floor(r() * 13), color = cols[Math.floor(r() * cols.length)];
      line(26 + i * 2);
      line(26 + (i + 14) * 2);
    }
    css += '@keyframes sc{to{transform:translateY(-28px)}}.sc{animation:sc 9s steps(14) infinite}';
    screen = `<clipPath id="m"><path d="M97 25h26v14h-26z"/></clipPath><g clip-path="url(#m)"><g class="sc">${code}</g></g>`;
  }

  // 사람
  const skin = '#f2c79c', hair = '#3a2a2a', shirt = p.languages[0]?.color ?? '#4f7fd6';
  let person = '';
  if (mode === 'coding') {
    const c = canvas()
      .rect(103, 50, 15, 3, '#2f3350').rect(109, 53, 3, 7, '#22253c').rect(104, 60, 13, 2, '#22253c')
      .rect(104, 41, 13, 11, shirt).rect(105, 32, 11, 9, hair).rect(104, 34, 13, 5, hair).rect(108, 40, 5, 2, skin)
      .rect(103, 32, 2, 5, '#ff5d5d').rect(116, 32, 2, 5, '#ff5d5d').rect(105, 31, 11, 1, '#ff5d5d'); // 헤드폰
    const arms = (dy: number) => canvas().rect(101, 43, 3, 5, shirt).rect(117, 43, 3, 5, shirt).rect(100, 42 + dy, 3, 2, skin).rect(118, 43 - dy, 3, 2, skin);
    person = `${c}<g class="bl" style="animation-duration:.4s">${arms(0)}</g><g class="bl" style="animation-duration:.4s;animation-delay:-.2s">${arms(1)}</g>`;
  } else {
    const c = canvas().rect(103, 48, 15, 3, '#2f3350').rect(104, 36, 13, 12, '#3b4066').rect(109, 51, 3, 9, '#22253c').rect(104, 60, 13, 2, '#22253c');
    // 이불 덮은 침대
    c.rect(26, 53, 46, 8, '#e8e0f0').rect(24, 46, 2, 18, '#8a5c36').rect(72, 50, 2, 14, '#8a5c36').rect(26, 61, 46, 2, '#8a5c36').rect(27, 50, 11, 4, '#ffffff');
    if (mode === 'sleeping') c.rect(38, 49, 34, 10, shirt).rect(38, 49, 3, 10, '#f3ead6').rect(29, 47, 9, 6, skin).rect(28, 45, 9, 3, hair).rect(28, 46, 2, 6, hair).rect(34, 50, 2, 1, hair);
    else c.rect(42, 52, 30, 7, shirt);
    person = `${c}`;
    if (mode === 'sleeping') {
      for (const i of [0, 1, 2]) {
        const n = `z${i}`;
        css += keyframes(n, [[0, 'transform:translate(0,0);opacity:0'], [0.15, 'transform:translate(0,0);opacity:1'], [0.8, 'transform:translate(9px,-14px);opacity:1'], [1, 'transform:translate(11px,-16px);opacity:0']]) + `.${n}{animation:${n} 4.5s ${i * -1.5}s linear infinite}`;
        person += `<g class="${n}">${small('Z', 38, 43, '#ffffff')}</g>`;
      }
    }
  }

  // 오래 쉬면 거미줄
  const web = canvas();
  if (mode !== 'coding') {
    const n = mode === 'away' ? 16 : 9;
    for (let i = 0; i < n; i++) web.set(W - 1 - i, 0, '#c8c8d8').set(W - 1, i, '#c8c8d8').set(W - 1 - i, i, '#c8c8d8');
    for (const k of [4, 8, 12]) if (k < n) for (let i = 0; i <= k; i++) web.set(W - 1 - i, k - i, '#a5a5bb');
  }

  const steam = mugs && mode === 'coding' ? `<g class="bl">${canvas().set(127, 38, '#fff').set(128, 36, '#fff')}</g>` : '';
  const status = mode === 'coding' ? (s.today ? `${s.today} TODAY` : 'WARMING UP') : mode === 'sleeping' ? `RESTING ${s.idleDays}D` : `AWAY ${s.idleDays}D`;
  const info = `${status} / ${s.sum7} IN 7D / ${s.streak}D STREAK`;
  const hud = canvas().rect(0, 64, W, 8, '#15121f');
  return svg(`${p.login}'s room: ${info}`, css,
    `${bg}${plant}${desk}${screen}${light}${steam}${person}${web}${hud}${small(`ROOM OF ${p.login}`, 4, 67, '#ffffff')}${small(info, W - 4 - smallWidth(info), 67, '#ffe08a')}`);
}
