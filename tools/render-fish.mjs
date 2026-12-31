// 어종 그림을 텍스처로 삼아 3D 몸통에 입히고, 헤엄과 회전을 스프라이트로 굽는다.
// 게, 문어처럼 물고기 몸이 아닌 생물은 critters.mjs 의 3D 모델을 쓴다.
// 사용: node tools/render-fish.mjs <출력 폴더> [어종 키...]   (macOS Chrome 과 cwebp 필요)
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { Art, along } from '../src/aquarium/draw.ts';
import { TIERS } from '../src/aquarium/fish.ts';
import { RESIDENTS } from '../src/aquarium/residents.ts';
import { CRITTERS, critterPage } from './critters.mjs';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [out, ...picked] = process.argv.slice(2);
// 화면 범위(어종 좌표), 두께 비율, 흔들림, 비늘 크기, 프레임 너비
// limb: 0 가슴지느러미, 1 가오리 날개, 2 거북 앞발 / pitch: 내려다보는 각도 / vert: 고래처럼 위아래로 헤엄 / fill: 배에 드는 반사광
const BIG = { swim: 20, turn: 12 }, STD = { swim: 12, turn: 9 };
const base = { box: [-128, -78, 112, 78], thick: 0.5, amp: 15, scale: 7, gloss: 0.55, limb: 0, pitch: 0.06, vert: 0, fill: 0, ...STD };
const CFG = {
  tetra: { ...base, box: [-124, -60, 116, 60], thick: 0.5, scale: 6, w: 84, gloss: 0.8, fill: 0.5 },
  anchovy: { ...base, box: [-124, -40, 116, 40], thick: 0.7, scale: 5, w: 96, gloss: 0.95, fill: 0.5 },
  clown: { ...base, thick: 0.56, amp: 17, scale: 7.5, w: 132 },
  tang: { ...base, thick: 0.4, scale: 5.5, w: 144, gloss: 0.7 },
  angel: { ...base, box: [-130, -170, 110, 174], thick: 0.26, amp: 13, scale: 6, w: 116, gloss: 0.7, fill: 0.4 },
  puffer: { ...base, box: [-126, -70, 114, 70], thick: 0.86, amp: 11, scale: 0, w: 152, gloss: 0.6, fill: 0.5 },
  turtle: { ...base, ...BIG, box: [-120, -84, 120, 116], thick: 1.12, amp: 2.5, scale: 0, w: 180, gloss: 0.45, limb: 2, pitch: 0.26, fill: 0.3 },
  manta: { ...base, ...BIG, box: [-152, -92, 112, 92], thick: 1.35, amp: 4, scale: 0, w: 200, gloss: 0.4, limb: 1, pitch: 0.56, fill: 0.3 },
  shark: { ...base, ...BIG, box: [-128, -62, 112, 62], thick: 0.95, amp: 15, scale: 0, w: 280, gloss: 0.35, fill: 0.85 },
  humpback: { ...base, ...BIG, box: [-136, -62, 112, 108], thick: 0.86, amp: 9, scale: 0, w: 280, gloss: 0.4, pitch: 0.14, vert: 1, fill: 0.85 },

  rabbit: { ...base, box: [-124, -76, 112, 70], thick: 0.42, scale: 5.5, w: 146, fill: 0.4 },
  yellowtang: { ...base, box: [-120, -96, 112, 84], thick: 0.32, scale: 5, w: 132, fill: 0.3 },
  chromis: { ...base, box: [-128, -68, 108, 72], thick: 0.5, scale: 6, w: 116, gloss: 0.8, fill: 0.3 },
  eel: { ...base, box: [-134, -48, 124, 44], thick: 0.85, amp: 21, scale: 0, w: 230, gloss: 0.7, fill: 0.4 },
  nautilus: { ...base, box: [-96, -78, 132, 82], thick: 0.72, amp: 1.5, scale: 0, w: 132, gloss: 0.7, fill: 0.5 },
  lionfish: { ...base, box: [-134, -96, 116, 104], thick: 0.66, amp: 8, scale: 0, w: 140, fill: 0.4 },
  sharpnose: { ...base, box: [-124, -58, 122, 56], thick: 0.66, amp: 10, scale: 0, w: 122, fill: 0.5 },
  goby: { ...base, box: [-128, -54, 112, 46], thick: 0.86, amp: 15, scale: 4.5, w: 116, gloss: 0.8, fill: 0.5 },
  mandarin: { ...base, box: [-132, -84, 110, 68], thick: 0.8, amp: 11, scale: 0, w: 128, gloss: 0.7, fill: 0.3 },
  sailfish: { ...base, box: [-132, -106, 146, 62], thick: 0.75, amp: 14, scale: 0, w: 260, swim: 14, turn: 10, gloss: 0.7, fill: 0.6 },
  firefish: { ...base, box: [-124, -116, 112, 46], thick: 0.7, amp: 14, scale: 4.5, w: 116, fill: 0.5 },
  cardinal: { ...base, box: [-124, -70, 110, 64], thick: 0.5, scale: 6, w: 120, fill: 0.4 },
  elephantfish: { ...base, box: [-134, -68, 120, 72], thick: 0.8, amp: 12, scale: 0, w: 180, gloss: 0.8, fill: 0.6 },
  butterfly: { ...base, box: [-120, -92, 116, 86], thick: 0.28, amp: 12, scale: 5.5, w: 132, fill: 0.4 },
  trevally: { ...base, box: [-126, -76, 110, 66], thick: 0.44, scale: 5, w: 150, gloss: 0.9, fill: 0.5 },
  sardine: { ...base, box: [-122, -42, 110, 40], thick: 0.7, scale: 0, w: 44, swim: 8, turn: 6, gloss: 1, fill: 0.6 },
  wrasse: { ...base, box: [-124, -40, 112, 38], thick: 0.74, amp: 12, scale: 0, w: 60, swim: 10, turn: 8, gloss: 0.8, fill: 0.4 },
  dolphin: { ...base, box: [-134, -62, 118, 60], thick: 0.9, amp: 13, scale: 0, w: 176, swim: 16, turn: 0, gloss: 0.8, vert: 1, fill: 0.7 },
  banggai: { ...base, box: [-152, -98, 106, 92], thick: 0.42, scale: 5.5, w: 126, fill: 0.5 },
  seasnake: { ...base, box: [-172, -48, 122, 46], thick: 0.95, amp: 24, scale: 4.5, w: 240, gloss: 0.6, fill: 0.5 },
  boxfish: { ...base, box: [-132, -72, 112, 70], thick: 0.82, amp: 6, scale: 0, w: 126, gloss: 0.6, fill: 0.4 },
  lemonshark: { ...base, box: [-136, -58, 114, 56], thick: 0.92, amp: 14, scale: 0, w: 220, swim: 16, turn: 11, gloss: 0.4, fill: 0.85 },
  trigger: { ...base, box: [-140, -84, 116, 84], thick: 0.42, amp: 9, scale: 7, w: 146, fill: 0.3 },
  stonefish: { ...base, box: [-126, -64, 102, 58], thick: 0.95, amp: 3, scale: 0, w: 132, turn: 0, gloss: 0.15, fill: 0.4 },
  shrimpgoby: { ...base, box: [-132, -66, 110, 50], thick: 0.84, amp: 14, scale: 4.5, w: 124, fill: 0.5 },
  mudskipper: { ...base, box: [-128, -88, 108, 48], thick: 0.86, amp: 9, scale: 0, w: 130, turn: 0, gloss: 0.7, fill: 0.4 },
  ammonite: { ...base, box: [-98, -82, 134, 84], thick: 0.5, amp: 1.5, scale: 0, w: 138, gloss: 0.8, fill: 0.5 },
  oarfish: { ...base, box: [-172, -58, 130, 54], thick: 0.5, amp: 20, scale: 0, w: 320, swim: 16, turn: 10, gloss: 1, fill: 0.6 },
  coelacanth: { ...base, box: [-136, -76, 112, 76], thick: 0.74, amp: 9, scale: 8, w: 190, swim: 16, turn: 10, gloss: 0.4, fill: 0.4 },
  greatwhite: { ...base, box: [-130, -68, 116, 68], thick: 0.92, amp: 14, scale: 0, w: 250, swim: 18, turn: 12, gloss: 0.45, fill: 0.9 },
};
for (const [k, c] of Object.entries(CRITTERS)) CFG[k] = { turn: 0, ...c };

function page(key) {
  const c = CFG[key], sp = [...TIERS.flatMap((t) => t.species), ...RESIDENTS].find((s) => s.key === key), art = new Art(key);
  art.albedo = true;
  const body = sp.draw(art), pecs = art.limb.svg;
  const [x0, y0, x1, y1] = c.box, TW = 1440, TH = Math.round((TW * (y1 - y0)) / (x1 - x0));
  const tex = (inner) => 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" width="${TW}" height="${TH}"><defs>${art.defs}</defs>${inner}</svg>`).toString('base64');
  // x 마다 등과 배의 높이를 표로 만든다.
  const dense = (pts) => Array.from({ length: 600 }, (_, i) => along(pts, i / 599));
  const T = dense(art.shape.top), B = dense(art.shape.bottom), prof = [];
  const yAt = (d, x) => d.reduce((m, p) => (Math.abs(p[0] - x) < Math.abs(m[0] - x) ? p : m))[1];
  const xs = art.shape.top.map((p) => p[0]), bx0 = Math.min(...xs), bx1 = Math.max(...xs);
  for (let i = 0; i < 256; i++) { const x = bx0 + ((bx1 - bx0) * i) / 255; prof.push(yAt(T, x), yAt(B, x)); }
  const eye = body.match(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)"[^>]*opacity=".45"/).slice(1).map(Number);
  return `<body><script>
const D=${JSON.stringify({ box: c.box, bx: [bx0, bx1], prof, eye, pec: art.limb.root, ...c, h: Math.round((c.w * (y1 - y0)) / (x1 - x0))})};
const SRC=[${JSON.stringify(tex(body))},${JSON.stringify(tex(pecs))}];
const VS=\`#version 300 es
precision highp float; in vec2 a; uniform vec4 box; uniform vec2 bx; uniform sampler2D prof; uniform float side,phase,yaw,amp,thick,pecMode,flap,limb,pitch,vert,ph2; uniform vec2 pec; uniform mat4 P;
out vec2 vp; out vec3 vw; out mat3 vr;
vec2 pr(float x){return texture(prof,vec2(clamp((x-bx.x)/(bx.y-bx.x),.002,.998),.5)).xy;}
float width(float x){vec2 q=pr(x);float u=(x-bx.x)/(bx.y-bx.x);return max(0.,(q.y-q.x)*.5*thick*mix(.55,1.,smoothstep(0.,.45,u)));}
float bendZ(float x){float u=clamp((bx.y-x)/(bx.y-box.x),0.,1.);return amp*(.12+1.5*u*u)*sin(phase-u*4.4);}
void main(){ vec2 p=mix(box.xy,box.zw,a); vp=p; float z=0.; vec3 q;
 if(pecMode>.5&&limb>.5){ vec2 pf=pr(p.x); float e=max(0.,p.y-pec.y); float hw=(limb<1.5?14.:width(pec.x)*.72); if(limb<1.5){ float k=e/104.; z=hw*min(1.,e/14.)+e*(1.-.12*k); p.y=pec.y-3.-46.*pow(k,1.6)*sin(ph2-k*1.1)+6.*k; } else { float an=.62+.5*sin(ph2); z=hw+e*cos(an); p.y=pec.y+e*sin(an); p.x-=e*.18*cos(ph2); }
 } else if(pecMode>.5){ vec2 d=p-pec; float back=max(0.,-d.x); vec2 pf=pr(pec.x); float t=(pec.y-(pf.x+pf.y)*.5)/((pf.y-pf.x)*.5); z=width(pec.x)*sqrt(max(0.,1.-t*t))*.96+back*sin(flap); p.x=pec.x-back*cos(flap)+max(0.,d.x);
 } else { if(vert>.5&&p.x<bx.x+3.){ float s=p.y; z=0.; p.y=s*.34; q.z=s*1.15; } else q.z=0.; vec2 pf=pr(p.x); float m=(pf.x+pf.y)*.5,h=(pf.y-pf.x)*.5; if(p.x>bx.x&&p.x<bx.y&&h>.01){float t=(p.y-m)/h; z=width(p.x)*sqrt(max(0.,1.-t*t));} }
 float fz=pecMode>.5?0.:q.z; float e=1.,b=bendZ(p.x),sl=(bendZ(p.x+e)-bendZ(p.x-e))/(2.*e),an=atan(sl); 
 if(vert>.5) q=vec3(p.x,-p.y+b,side*z+fz); else q=vec3(p.x-side*z*sin(an),-p.y,b+side*z*cos(an));
 mat3 R=mat3(cos(yaw),0.,-sin(yaw),0.,1.,0.,sin(yaw),0.,cos(yaw)),S=mat3(cos(an),0.,sin(an),0.,1.,0.,-sin(an),0.,cos(an)),X=mat3(1.,0.,0.,0.,cos(pitch),sin(pitch),0.,-sin(pitch),cos(pitch)); if(vert>.5)S=mat3(1.); R=X*R;
 vr=R*S; q=R*q; vw=q; gl_Position=P*vec4(q,1.);}\`;
const FS=\`#version 300 es
precision highp float; in vec2 vp; in vec3 vw; in mat3 vr; out vec4 o; uniform vec4 box; uniform vec2 bx; uniform sampler2D prof,tex; uniform float side,phase,thick,scale,gloss,pecMode,limb,fill; uniform vec3 eye;
vec2 pr(float x){return texture(prof,vec2(clamp((x-bx.x)/(bx.y-bx.x),.002,.998),.5)).xy;}
float width(float x){vec2 q=pr(x);float u=(x-bx.x)/(bx.y-bx.x);return max(.01,(q.y-q.x)*.5*thick*mix(.55,1.,smoothstep(0.,.45,u)));}
float caus(vec2 p,float t){float c=0.;for(int i=0;i<3;i++){float f=float(i);p+=vec2(sin(p.y*.9+t+f*2.1),cos(p.x*1.1-t+f));c+=1./(.35+abs(sin(p.x+f)+cos(p.y)));}return pow(c/5.2,2.6);}
void main(){ vec2 uv=(vp-box.xy)/(box.zw-box.xy); vec2 p0=pr(vp.x); float t0=(vp.y-(p0.x+p0.y)*.5)/((p0.y-p0.x)*.5); bool inb=pecMode<.5&&vp.x>bx.x+1.&&vp.x<bx.y-1.&&abs(t0)<1.; if(inb)uv.y=((p0.x+p0.y)*.5+clamp(t0,-.92,.92)*(p0.y-p0.x)*.5-box.y)/(box.w-box.y); vec4 T=texture(tex,uv); if(T.a<.02)discard; if(inb&&T.a>.5)T/=T.a; vec3 al=pow(T.rgb/T.a,vec3(2.2));
 vec2 pf=pr(vp.x); float m=(pf.x+pf.y)*.5,h=(pf.y-pf.x)*.5,t=(vp.y-m)/h; bool body=pecMode<.5&&vp.x>bx.x&&vp.x<bx.y&&abs(t)<1.;
 vec3 n; float sheen=0.; 
 if(body){ float w=width(vp.x),dw=(width(vp.x+2.)-width(vp.x-2.))/4.,c=sqrt(max(.0,1.-t*t)); n=normalize(vec3(-dw*c*1.1,-t*w/h,c+.02)); 
  if(scale>0.){ vec2 g=vec2(-vp.x/(scale*.62),asin(clamp(t,-1.,1.))*h/scale); float fade=smoothstep(1.,.8,abs(t))*smoothstep(bx.y-34.,bx.y-66.,vp.x); vec2 d=vec2(0.); vec2 id=vec2(0.);
   for(int i=-2;i<=1;i++){ float c=floor(g.x)+float(i),o=mod(c,2.)*.5,rr=floor(g.y-o+.5)+o; vec2 q=vec2((g.x-c)*.62,g.y-rr)/.68; if(length(q)<1.&&q.x>-.2){d=q;id=vec2(c,rr);break;} }
   n=normalize(n+vec3(-d.x*.3,-d.y*.26,0.)*fade); al*=1.-.34*fade*smoothstep(.72,1.,length(d)); al*=1.+.1*fade*sin(dot(id,vec2(12.9,78.2))); sheen=fade*(.5+.5*sin(dot(id,vec2(39.3,11.1)))); }
  float ed=length(vp-eye.xy)/eye.z; if(ed<1.){vec2 d=(vp-eye.xy)/eye.z; n=normalize(vec3(d.x,-d.y,sqrt(max(.05,1.-ed*ed))*1.1)); sheen=2.5;}
 } else n=pecMode>.5&&limb>.5?normalize(vec3(.08*sin(vp.y*.2),1.,.5)):normalize(vec3(.12*sin(vp.y*.55+vp.x*.1),.18,1.));
 n.z*=side; n=normalize(vr*n); vec3 V=vec3(0.,0.,1.); if(!body&&n.z<0.)n=-n;
 vec3 L=normalize(vec3(.18,1.,.62)); float nl=dot(n,L),dif=max(0.,(nl+.28)/1.28); dif*=dif*.7+.3; float occ=mix(mix(.5,.95,fill),1.,smoothstep(-.9,.35,n.y));
 vec3 amb=mix(vec3(.035,.09,.17),vec3(.24,.4,.48),n.y*.5+.5); vec3 H=normalize(L+V);
 float sp=pow(max(0.,dot(n,H)),mix(18.,60.,gloss))*gloss*(1.+sheen*.9),fr=pow(1.-max(0.,dot(n,V)),3.);
 vec3 col=al*(amb*.95+vec3(1.,.95,.86)*dif*1.12+vec3(.55,.72,.78)*fill*.5*max(0.,-n.y+.15))*occ;
 if(body){ col+=al*caus(vw.xz*.085+vec2(0.,vw.y*.03),phase)*smoothstep(.0,.8,n.y)*1.25; col+=vec3(.8,.95,1.)*sp*.5; col+=vec3(.16,.42,.58)*fr*.34*(n.y*.5+.6); col+=al*vec3(1.,.5,.3)*fr*.12; }
 else { float dp=smoothstep(box.y,box.w,vp.y); col=al*(amb*.7+vec3(1.,.95,.86)*mix(.82,.42,dp)); col+=al*caus(vp*.06,phase)*.28*(1.-dp); col+=vec3(.7,.9,1.)*sp*.25; }
 float lum=dot(col,vec3(.2126,.7152,.0722)); col*=1./(1.+max(0.,lum-.5)*.55); col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,1.06); col=pow(clamp(col,0.,1.),vec3(1./2.2)); o=vec4(col*T.a,T.a);}\`;
const load=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s});
(async()=>{ const SS=3,c=document.createElement('canvas');c.width=D.w*SS;c.height=D.h*SS;const g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true});
 g.getExtension('OES_texture_float_linear');
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw g.getShaderInfoLog(x);return x};
 const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);const U=n=>g.getUniformLocation(p,n);
 const NX=260,NY=170,v=[],ix=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)v.push(i/NX,j/NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*(NX+1)+i;ix.push(k,k+1,k+NX+1,k+1,k+NX+2,k+NX+1)}
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);const l=g.getAttribLocation(p,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),g.STATIC_DRAW);
 const tx=[];for(const s of SRC){const im=await load(s),t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);tx.push(t)}
 g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);const pt=g.createTexture();g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,pt);g.texImage2D(g.TEXTURE_2D,0,g.RG32F,256,1,0,g.RG,g.FLOAT,new Float32Array(D.prof));for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.uniform1i(U('prof'),1);g.activeTexture(g.TEXTURE0);
 const [x0,y0,x1,y1]=D.box,cx=(x0+x1)/2,W=(x1-x0)/2,H=(y1-y0)/2,cam=620;
 g.uniform4f(U('box'),...D.box);g.uniform2f(U('bx'),...D.bx);g.uniform1f(U('amp'),D.amp);g.uniform1f(U('thick'),D.thick);g.uniform1f(U('scale'),D.scale);for(const k of ['gloss','limb','pitch','vert','fill'])g.uniform1f(U(k),D[k]);g.uniform2f(U('pec'),...D.pec);g.uniform3f(U('eye'),D.eye[0],D.eye[1],D.eye[2]);
 // 원근 투영. 회전 중심은 몸의 가운데(cx)
 g.uniformMatrix4fv(U('P'),false,[cam/W,0,0,0, 0,cam/H,0,0, 0,0,-1.2,-1, 0,0,cam*.9,cam]);
 g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.viewport(0,0,c.width,c.height);
 const draw=(yaw,ph)=>{g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform1f(U('yaw'),yaw);g.uniform1f(U('phase'),ph);const near=Math.cos(yaw)>=0?1:-1;
  for(const s of [-near,near]){g.uniform1f(U('side'),s);const pc=()=>{g.uniform1f(U('pecMode'),1);g.uniform1f(U('flap'),.62+.34*Math.sin(ph+s));g.uniform1f(U('ph2'),ph);g.bindTexture(g.TEXTURE_2D,tx[1]);g.drawElements(g.TRIANGLES,ix.length,g.UNSIGNED_INT,0)};const bd=()=>{g.uniform1f(U('pecMode'),0);g.bindTexture(g.TEXTURE_2D,tx[0]);g.drawElements(g.TRIANGLES,ix.length,g.UNSIGNED_INT,0)};if(s===near){bd();pc()}else{pc();bd()}}};
 const n=D.swim+D.turn,o=document.createElement('canvas');o.width=D.w*n;o.height=D.h;const q=o.getContext('2d');q.imageSmoothingQuality='high';const Y=.3;
 for(let i=0;i<n;i++){const turn=i>=D.swim,k=turn?(i-D.swim+1)/(D.turn+1):0,e=k*k*(3-2*k),yaw=-Y-e*(Math.PI-2*Y);draw(yaw,-(i/D.swim)*Math.PI*2);q.drawImage(c,i*D.w,0,D.w,D.h)}
 document.body.innerHTML='<pre id=r>'+o.toDataURL('image/png')+'</pre>';
})().catch(e=>{document.body.innerHTML='<pre id=e>'+(e.stack||e)+'</pre>'});
</script>`;
}

const run = promisify(execFile), QUALITY = process.env.QUALITY ?? '62';
const keys = picked.length ? picked : Object.keys(CFG);
mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'commitreef-render-'));
async function bake(key) {
  const c = CFG[key], html = join(tmp, `${key}.html`), png = join(tmp, `${key}.png`), webp = join(out, `${key}.webp`);
  writeFileSync(html, CRITTERS[key] ? critterPage(key) : page(key));
  const { stdout } = await run(CHROME, ['--headless=new', `--use-angle=${process.env.ANGLE ?? 'metal'}`, `--user-data-dir=${tmp}/p-${key}`, '--virtual-time-budget=60000', '--dump-dom', `file://${html}`], { maxBuffer: 1 << 28, timeout: 180_000 });
  const m = stdout.match(/data:image\/png;base64,([^<]+)<\/pre>/);
  if (!m) throw new Error(`${key}: ${stdout.match(/<pre id="e">([^<]*)/)?.[1] ?? '렌더링 결과 없음'}`);
  writeFileSync(png, Buffer.from(m[1], 'base64'));
  await run('cwebp', ['-quiet', '-q', QUALITY, '-m', '6', '-pass', '6', '-alpha_q', '55', '-alpha_filter', 'best', png, '-o', webp]);
  const h = Math.round((c.w * (c.box[3] - c.box[1])) / (c.box[2] - c.box[0]));
  writeFileSync(join(out, `${key}.json`), JSON.stringify({ box: c.box, w: c.w, h, swim: c.swim, turn: c.turn }));
  console.log(key, `${(statSync(webp).size / 1024).toFixed(1)}KB`);
}
try {
  // Chrome 을 동시에 셋까지만 띄운다.
  await Promise.all([0, 1, 2].map(async () => { while (keys.length) await bake(keys.shift()); }));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
