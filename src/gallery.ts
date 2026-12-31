import { SCENES } from './scenes/index.ts';
import { TIERS } from './scenes/aquarium.ts';

// 지금이 몇 시든 원하는 시각의 조명을 볼 수 있도록 그 시각인 시간대를 고른다.
function zoneAt(hour: number) {
  let o = hour - new Date().getUTCHours();
  if (o < -12) o += 24;
  if (o > 14) o -= 24;
  return `Etc/GMT${o > 0 ? '-' : '+'}${Math.abs(o)}`;
}
const tierList = TIERS.map((t) => `<li>${t.label}: ${t.species.map((s) => s.ko).join(', ')}</li>`).join('');

const DEMOS: [string, string][] = [['demo/busy', '가상: 아주 바쁨'], ['demo/steady', '가상: 이틀 쉼'], ['demo/idle', '가상: 10일 쉼']];
export function gallery(user: string, view: string) {
  const u = /^[a-z\d-]{1,39}$/i.test(user) ? user : '';
  const tabs: [string, string][] = [...(u ? [[u, u] as [string, string]] : []), ...DEMOS];
  const cur = tabs.find(([k]) => k === view)?.[0] ?? tabs[0][0];
  return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>commitreef 시안 ${Object.keys(SCENES).length}종</title>
<style>:root{color-scheme:light dark}body{font:16px/1.6 system-ui;max-width:840px;margin:0 auto;padding:32px 20px}header{position:sticky;top:0;background:Canvas;padding:10px 0;z-index:1}nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}nav a{padding:4px 12px;border:1px solid GrayText;border-radius:6px;color:inherit;text-decoration:none}nav a[aria-current]{background:CanvasText;color:Canvas}h2{margin:44px 0 0;font-size:20px}h2 small{font-weight:400;font-size:14px;opacity:.7;margin-left:8px}p{margin:0 0 10px}img[src^="/aquarium"]{aspect-ratio:2/1!important;margin-bottom:16px}img{width:100%;aspect-ratio:200/72;display:block}input,button{font:inherit;padding:6px 12px}</style>
<h1>commitreef 시안 ${Object.keys(SCENES).length}종</h1><header><form><input name="user" aria-label="GitHub 아이디" placeholder="GitHub 아이디" value="${u}"> <button>보기</button></form>
<nav>${tabs.map(([k, l]) => `<a href="?user=${u}&amp;view=${encodeURIComponent(k)}"${k === cur ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav></header>
${Object.entries(SCENES).map(([k, s]) => `<section id="${k}"><h2>${s.title}<small>${s.tags}</small></h2><p>${s.desc}</p><img loading="lazy" src="/${k}/${cur}.svg" alt="${s.title}">${k === 'aquarium' ? `<ul>${tierList}</ul>${([['낮', 12], ['노을', 18], ['밤', 23]] as [string, number][]).map(([l, h]) => `<p>${l}</p><img loading="lazy" src="/aquarium/${cur}.svg?tz=${encodeURIComponent(zoneAt(h))}" alt="${l} 수족관">`).join('')}` : ''}${k === 'capsule' ? '<p style="margin-top:10px"><button id="draw">1회 뽑기</button> <span id="msg" role="status"></span></p>' : ''}</section>`).join('')}
<script>document.getElementById('draw').onclick=async e=>{const b=e.target,m=document.getElementById('msg');b.disabled=true;try{const r=await fetch('/api/draw/${cur}',{method:'POST'}),j=await r.json();m.textContent=r.ok?j.rarity+' '+j.name+' 획득! 남은 뽑기권 '+j.tickets+'장':j.error;if(r.ok)document.querySelector('#capsule img').src='/capsule/${cur}.svg?t='+Date.now()}catch{m.textContent='뽑기에 실패했습니다. 다시 시도해주세요.'}b.disabled=false}</script></html>`;
}
