// 산호초의 붙박이 풍경: 산호, 말미잘, 해초, 해파리, 보물상자의 3D 모델. 뿌리가 y=0 이고 높이는 약 100 이다.
import { rng } from '../src/stats.ts';
import { CORALS, PALETTES } from '../src/aquarium/corals.ts';

const n3 = (v) => (Math.round(v * 100) / 100).toFixed(2);
const V = Math.hypot, norm = (a) => { const l = V(...a) || 1; return a.map((x) => x / l); };
const rgb = (hex) => `vec3(${[1, 3, 5].map((i) => n3(parseInt(hex.slice(i, i + 2), 16) / 255)).join(',')})`;

/** 가지를 3차원으로 뻗어 캡슐 목록을 만든다. flat 이 1 이면 부채처럼 한 평면에 펼쳐진다. */
function branches(seed, { trunks, depth, len, shrink, spread, radius, taper, up, flat = 0, fork = 0.3, lean = 0.5 }) {
  const r = rng(seed), out = [];
  const grow = (p, dir, l, rad, d) => {
    const q = p.map((v, i) => v + dir[i] * l), r2 = rad * taper;
    out.push({ a: p, b: q, ra: rad, rb: d === depth ? r2 * 0.9 : r2, level: d });
    if (d === depth) return;
    const n = d === 0 && !flat ? 3 : r() < fork ? 3 : 2, turn = r() * 6.28;
    for (let i = 0; i < n; i++) {
      const az = turn + (i / n) * 6.28 + (r() - 0.5) * 0.7, s = spread * (0.75 + r() * 0.5);
      const side = flat ? [(i - (n - 1) / 2) * 2 * s, 0, (r() - 0.5) * 0.12] : [Math.cos(az) * s, 0, Math.sin(az) * s * 0.85];
      grow(q, norm([dir[0] + side[0], dir[1] + up + side[1], dir[2] * (flat ? 0.5 : 1) + side[2]]), l * (shrink + r() * 0.16), r2, d + 1);
    }
  };
  for (let i = 0; i < trunks; i++) { const k = trunks === 1 ? 0 : i / (trunks - 1) - 0.5; grow([k * 12, -3, flat ? 0 : ((i % 2) - 0.5) * 8], norm([k * 2 * lean, 1, flat ? 0 : ((i % 2) - 0.5) * lean]), len, radius, 0); }
  return out;
}
const capsules = (list, depth, k) => `
  const int N=${list.length}; const vec4 A[N]=vec4[N](${list.map((s) => `vec4(${[...s.a, s.ra].map(n3)})`).join(',')}); const vec4 B[N]=vec4[N](${list.map((s) => `vec4(${[...s.b, s.rb].map(n3)})`).join(',')}); const float L[N]=float[N](${list.map((s) => n3(s.level / depth)).join(',')});
  float limbs(vec3 p,out float lv){ float d=1e3,m=1e3; lv=0.; for(int i=0;i<N;i++){ vec3 q=p-A[i].xyz,e=B[i].xyz-A[i].xyz; float h=clamp(dot(q,e)/dot(e,e),0.,1.),x=length(q-e*h)-mix(A[i].w,B[i].w,h); if(x<m){m=x;lv=L[i]+h*${n3(1 / depth)};} d=smin(d,x,${n3(k)}); } return d; }`;

const MODELS = {
  stag: () => ({ box: [-84, -112, 84, 14], glsl: `${capsules(branches('stag3', { trunks: 5, depth: 3, len: 31, shrink: 0.74, spread: 0.6, radius: 6, taper: 0.78, up: 0.2, lean: 0.85 }), 3, 1.6)}
    float map(vec3 p){ float lv; float d=limbs(p,lv); vec3 c=fract(p*.23)-.5; gC=mix(D,C,smoothstep(-.1,.5,lv)); gC=mix(gC,T,.8*smoothstep(1.12,1.33,lv)); d-=.35*smoothstep(.3,.12,length(c)); return d*.85; }` }),
  bush: () => ({ box: [-78, -92, 78, 14], glsl: `${capsules(branches('bush3', { trunks: 7, depth: 3, len: 24, shrink: 0.72, spread: 0.8, radius: 5, taper: 0.84, up: 0.16, lean: 1.15 }), 3, 1.4)}
    float map(vec3 p){ float lv; float d=limbs(p,lv); gC=mix(D,C,smoothstep(0.,.6,lv)); gC=mix(gC,T,.8*smoothstep(1.16,1.33,lv)); return d*.85; }` }),
  fan: () => ({ box: [-86, -118, 86, 14], glsl: `${capsules(branches('fan3', { trunks: 3, depth: 5, len: 25, shrink: 0.76, spread: 0.24, radius: 3.6, taper: 0.76, up: 0.05, flat: 1, fork: 0.35, lean: 0.62 }), 5, 1)}
    float map(vec3 p){ p.z+=.0016*p.x*p.x-4.; float lv; float d=limbs(p,lv); vec2 g=mat2(.8,.6,-.6,.8)*p.xy; g+=1.3*sin(g.yx*.31); vec2 f=abs(fract(g/4.6)-.5)*4.6; float net=max(length(vec2(min(f.x,f.y),p.z))-.42,d-3.6); gC=mix(D,C,smoothstep(0.,.5,lv)); if(net<d)gC=mix(C,T,.25); d=min(d,net); return d*.75; }` }),
  plate: () => ({ box: [-74, -104, 74, 14], glsl: `
    float disc(vec3 p,vec3 c,float R,float k){ vec3 q=p-c; q.y-=q.x*k*.1; float r=length(q.xz),a=atan(q.z,q.x),w=R+1.8*sin(a*5.+c.y)+1.2*sin(a*9.+k*7.); float d=max(abs(q.y-r*r*.0042)-(3.2-r*.03),r-w); float rib=sin(a*34.); gC=mix(mix(C,D,.45*smoothstep(-.2,.9,rib)),T,smoothstep(w-5.,w-1.,r)); if(q.y-r*r*.0042<-.6)gC=D*.85; return d-.6-.35*rib*smoothstep(4.,20.,r); }
    float map(vec3 p){ float d=smin(cap(p,vec3(-4.,-4.,0.),vec3(3.,40.,0.),13.,7.),cap(p,vec3(3.,40.,0.),vec3(-3.,76.,0.),7.,5.),4.); vec3 g=D; vec4 S[5]=vec4[5](vec4(16.,24.,6.,44.),vec4(-20.,38.,-2.,44.),vec4(13.,53.,2.,40.),vec4(-11.,68.,4.,35.),vec4(4.,82.,-2.,25.)); for(int i=0;i<5;i++){ float e=disc(p,S[i].xyz,S[i].w,i%2==0?1.:-1.); if(e<d)g=gC; d=smin(d,e,2.); } gC=g; return d*.6; }` }),
  brain: () => ({ box: [-74, -72, 74, 14], glsl: `
    float map(vec3 p){ vec3 b=p-vec3(0.,-4.,0.); float d=ell(b,vec3(65.,66.,58.)); vec3 q=normalize(b/vec3(65.,66.,58.))*62.; float u=q.x*.4+2.3*sin(q.y*.15+q.z*.09)+1.4*sin(q.z*.21+1.),v=q.y*.37+2.2*sin(q.x*.14+2.)+1.5*sin(q.z*.18); float m=abs(sin(u)+sin(v+q.z*.2)); float r=smoothstep(.12,.75,m); gC=mix(D,C,r); gC=mix(gC,T,.45*smoothstep(1.1,1.7,m)); return max(d-2.2*r,-(p.y+3.))*.6; }` }),
  tube: () => {
    const T7 = [[-26, 4, 62, 8.5, -7], [22, 6, 70, 9.5, 8], [-9, -6, 94, 10.5, -4], [36, 0, 42, 7.5, 10], [9, -9, 78, 10, 2], [-38, -3, 36, 7, -9], [-1, 13, 48, 9, -2], [16, 17, 30, 7, 5]];
    return { box: [-66, -112, 66, 14], glsl: `
    const vec4 P[8]=vec4[8](${T7.map(([x, z, h, w]) => `vec4(${[x, z, h, w].map(n3)})`)}); const float K[8]=float[8](${T7.map((t) => n3(t[4]))});
    float map(vec3 p){ float d=1e3; for(int i=0;i<8;i++){ vec3 a=vec3(P[i].x*.6,-4.,P[i].y*.6),b=vec3(P[i].x+K[i],P[i].z,P[i].y),x=normalize(b-a); float l=length(b-a),w=P[i].w,s=dot(p-a,x),r=length(p-a-x*s),t=clamp(s/l,0.,1.),R=w*(.72+.34*t-.12*sin(t*6.))+.45*sin(s*.75+K[i]); float e=max(r-R,s-l); float rim=length(vec2(r-w*.86,s-l))-1.9; e=smin(e,rim,1.2); float hole=max(r-w*.7,l-26.-s); e=max(e,-hole); if(e<d){ gC=mix(D,C,.35+.65*smoothstep(0.,.5,t)); gC=mix(gC,D,.35*smoothstep(.2,1.,sin(s*.75+K[i]+2.))); if(rim<e+.4)gC=T; if(r<w*.74&&s<l-1.&&s>l-27.)gC=D*.35; } d=min(d,e); } return d*.7; }` };
  },
  anem: () => ({ box: [-66, -84, 66, 14], w: 118, swim: 10, glsl: `
    float map(vec3 p){ float d=smin(cap(p,vec3(0.,0.,0.),vec3(0.,12.,0.),20.,19.),ell(p-vec3(0.,20.,0.),vec3(31.,9.,25.)),6.); gC=mix(D,C,.25+.2*sin(atan(p.z,p.x)*16.));
      for(int i=0;i<44;i++){ float f=float(i),r=sqrt((f+.5)/44.),a=f*2.4; vec3 o=vec3(cos(a)*r,0.,sin(a)*r*.8); float s=sin(ph+f*1.3+o.x*2.),l=58.-24.*r+6.*sin(f*3.7); vec3 b=vec3(o.x*26.,22.-5.*r*r,o.z*26.),m=b+vec3(o.x*12.+3.*s,l*.55,o.z*12.),t=b+vec3(o.x*(30.)+8.*s,l*(1.-.25*r),o.z*28.+4.*cos(ph+f)); float e=min(cap(p,b,m,3.6,2.9),cap(p,m,t,2.9,2.5)),k=length(p-t)-3.9; if(min(e,k)<d){ float h=clamp((p.y-b.y)/l,0.,1.); gC=mix(mix(D,C,.4),C,smoothstep(0.,.5,h)); if(k<e+.3)gC=T; } d=min(d,smin(e,k,1.5)); } return d*.8; }` }),
};
export const SCENERY = {};
for (const [kind, pals] of Object.entries(CORALS)) pals.forEach((pal, i) => {
  const [c, d, t] = PALETTES[pal], m = MODELS[kind]();
  SCENERY[`coral-${kind}-${i}`] = { w: Math.round((m.box[2] - m.box[0]) * 1.3), swim: 1, pitch: 0.2, ...m, glsl: `const vec3 C=${rgb(c)},D=${rgb(d)},T=${rgb(t)};\n${m.glsl.replace('float map(', 'float raw(')}\n float map(vec3 p){ float d=raw(p); gC*=mix(.5,1.,smoothstep(-2.,26.,p.y)); return d; }` };
});

SCENERY.kelp = { box: [-56, -200, 56, 12], w: 92, swim: 12, pitch: 0.08, glsl: `
  float map(vec3 p){ float d=1e3; for(int s=0;s<3;s++){ float f=float(s),H=s==0?150.:s==1?186.:122.,t=clamp(p.y/H,0.,1.); vec3 q=p; q.x-=(f-1.)*13.+sin(t*4.6+f*2.)*8.*t+sin(ph-t*2.6+f*1.4)*9.*t*t; q.z-=(f==1.?-6.:5.)+cos(ph-t*2.+f)*3.*t; float e=max(length(q.xz)-1.7+.7*t,max(p.y-H,-p.y-6.)); if(e<d)gC=vec3(.3,.42,.16); d=min(d,e);
      float c=floor(q.y/11.); for(int j=-1;j<=1;j++){ float k=c+float(j),y=k*11.+5.; if(y<12.||y>H-2.)continue; float a=k*2.4+f,z=1.-.5*y/H; vec3 b=q-vec3(0.,y,0.); b.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*b.xz; float w=sin(ph+k*.9+f)*.12; b=rz(b,-(.62+w)); b.y+=.009*b.x*b.x; b=rx(b,.95*sign(cos(a))); float g=ell(b-vec3(16.*z,0.,0.),vec3(17.*z,1.5,6.4*z)); if(g<d)gC=mix(vec3(.24,.42,.18),vec3(.62,.72,.3),smoothstep(0.,30.*z,b.x))*(1.-.25*smoothstep(1.,0.,abs(b.z))); d=min(d,g); } } gC*=mix(.55,1.,smoothstep(0.,70.,p.y)); return d*.55; }` };
const chest = (open) => ({ box: [-46, open ? -66 : -38, 42, 28], w: 100, swim: 1, pitch: 0.3, yaw: -0.32, glsl: `
  float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
  void wood(vec3 p){ float g=sin(p.x*.5+3.*sin(p.y*.35))*.5+.5; gC=mix(vec3(.5,.31,.18),vec3(.36,.21,.12),g); gC*=mix(.45,1.,smoothstep(0.,.9,abs(fract(p.y/6.5)-.5)*6.5)); }
  float lid(vec3 p){ float r=length(p.yz*vec2(1.15,1.)),d=max(max(r-15.,-p.y),abs(p.x)-26.); ${open ? 'd=max(d,-(max(r-12.5,abs(p.x)-23.5)));' : ''} return d; }
  float map(vec3 p){ vec3 b=p-vec3(0.,-10.,0.); float d=bx(b,vec3(26.,10.5,15.),1.2); wood(b); ${open ? 'float in_=bx(b-vec3(0.,6.,0.),vec3(23.5,10.,12.5),1.); d=max(d,-in_);' : ''}
    vec3 l=p-vec3(0.,1.,0.); ${open ? 'l=p-vec3(0.,1.,-15.); { float c=cos(1.15),s=sin(1.15); l.yz=vec2(c*l.y-s*l.z,s*l.y+c*l.z); } l.z-=15.;' : ''} float e=lid(l); if(e<d)wood(l.xzy); d=min(d,e);
    float bx1=min(abs(abs(b.x)-17.),abs(abs(b.x)-25.6)); vec3 gold=vec3(.93,.72,.3); if(bx1<2.2&&d<.8){ d-=.7; gC=gold*(.82+.18*step(.6,length(fract(vec2(b.y,b.z)/6.)-.5)*2.)); }
    e=bx(b-vec3(0.,10.5,15.2),vec3(26.4,1.1,.9),.4); if(e<d)gC=gold; d=min(d,e); e=bx(b-vec3(0.,${open ? '6.' : '9.5'},15.8),vec3(4.4,5.,1.6),1.); if(e<d)gC=gold*1.05; d=min(d,e); e=min(length(b-vec3(0.,${open ? '7.' : '10.5'},17.4))-1.3,bx(b-vec3(0.,${open ? '4.8' : '8.3'},17.2),vec3(.6,2.,1.),.2)); if(e<d)gC=vec3(.05); d=min(d,e);
    ${open ? `e=ell(p-vec3(0.,-3.,0.),vec3(23.,10.,12.)); if(e<d)gC=vec3(.8,.52,.1); d=min(d,e);
    for(int i=0;i<34;i++){ float f=float(i),a=f*2.4,r=sqrt(f/34.); vec3 c=vec3(cos(a)*r*20.,6.8-6.5*r*r+sin(f*5.)*.9,sin(a)*r*10.); if(i>29)c=vec3(-38.+float(i-30)*4.6,-20.+(i==32?1.6:0.),12.+float(i%2)*7.); vec3 q=p-c; q=rx(rz(q,sin(f*7.)*.55),sin(f*3.)*.5); float h=max(abs(q.y)-.8,length(q.xz)-4.2)-.25; if(h<d)gC=length(q.xz)<2.8?vec3(1.,.84,.38):vec3(.95,.68,.18); d=min(d,h); }
    e=ell(p-vec3(9.,8.5,5.),vec3(3.6,3.,3.6)); if(e<d)gC=vec3(.85,.08,.16); d=min(d,e); e=ell(p-vec3(-8.,8.,6.),vec3(3.,3.2,3.)); if(e<d)gC=vec3(.1,.62,.5); d=min(d,e);` : ''} return d*.75; }` });
SCENERY['chest-1'] = chest(false);
SCENERY['chest-2'] = chest(true);

// 해파리는 속이 비치므로 표면 대신 빛이 지나는 길을 따라 색을 쌓는다.
SCENERY.jelly = { box: [-46, -50, 46, 96], w: 100, swim: 12, pitch: 0.16, glsl: `
  vec4 glow(vec3 p){ float pu=sin(ph),k=1.-.1*pu,H=36.*(1.+.09*pu); vec3 q=p; vec4 o=vec4(0.); float a=atan(q.z,q.x),r=length(q.xz)/(33.*k),y=(q.y+4.)/H;
    float rim=.045*sin(a*16.),s=length(vec2(r,max(y,0.)*.98)); if(y>-.16+rim){ float sh=y<0.?abs(r-1.+.25*y*y):abs(s-1.); float lines=.5+.5*pow(abs(cos(a*8.)),14.)*smoothstep(.15,.8,r); o+=vec4(.86,.8,1.,1.)*smoothstep(.07,0.,sh)*.075*(.7+lines*1.6); o+=vec4(.62,.55,.98,1.)*smoothstep(1.,.55,s)*.002; if(y<.02)o+=vec4(1.,.9,1.,1.)*smoothstep(.09,0.,abs(r-1.))*.1; }
    for(int i=0;i<4;i++){ float b=float(i)*1.5708+.6; vec3 c=q-vec3(cos(b)*11.,14.+2.*pu,sin(b)*11.); float t=length(vec2(length(c.xz*vec2(1.,1.))-5.6,c.y))-1.5; o+=vec4(1.,.62,.86,1.)*smoothstep(1.2,-.8,t)*.13; }
    float dn=clamp((8.-q.y)/80.,0.,1.); if(q.y<8.){ for(int i=0;i<4;i++){ float f=float(i),b=f*1.57+.3; vec2 c=vec2(cos(b),sin(b))*(6.+2.*dn)+vec2(sin(ph-dn*7.+f*1.6),cos(ph-dn*6.+f))*6.*dn; vec2 e=q.xz-c; float w=4.6*(1.-dn*.75)*(1.+.35*sin(q.y*.7+f*2.)); float l=length(e); if(dn<.82)o+=vec4(.98,.86,1.,1.)*smoothstep(w,w*.2,l)*.075*(1.-dn*.7); } }
    if(q.y<2.){ float m=clamp((2.-q.y)/88.,0.,1.); for(int i=0;i<18;i++){ float f=float(i),b=f*.349; vec2 c=vec2(cos(b),sin(b))*(31.*k-5.*m)+vec2(sin(ph-m*8.+f*.9),cos(ph-m*7.+f*1.7))*7.*m; float L=.62+.38*fract(sin(f*12.9)*43.7); if(m<L)o+=vec4(.8,.88,1.,1.)*smoothstep(1.25,.3,length(q.xz-c))*.42*(1.-m/L*.75); } } return o; }` };
