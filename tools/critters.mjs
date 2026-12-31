// 물고기 몸이 아닌 생물의 3D 모델. 거리장(SDF)을 WebGL 에서 따라가며 그린다. y 는 위, z 는 보는 사람 쪽.
// box: 화면 범위(그림 좌표, y 는 아래), ph: 한 주기 0~2π, map: 가장 가까운 거리와 색(gC)을 정한다.
import { SCENERY } from './scenery.mjs';

export const CRITTERS = {
  ...SCENERY,
  starfish: { box: [-52, -40, 52, 40], w: 60, swim: 1, pitch: 0.2, glsl: `
    float map(vec3 p){ p=rx(p,.5); float a=atan(p.y,p.x),k=6.28318/5.,s=mod(a+k*.5+.314,k)-k*.5,r=length(p.xy); vec2 q=r*vec2(cos(s),sin(s));
      float d=cap(vec3(q,p.z*1.25),vec3(0.),vec3(39.,0.,-3.),13.,4.2); float b=length(vec2(mod(q.x,7.)-3.5,q.y)); float c=length(vec2(mod(q.x+3.5,7.)-3.5,abs(q.y)-5.2+q.x*.07));
      gC=mix(vec3(.93,.36,.12),vec3(.75,.16,.08),smoothstep(6.,40.,r)); if(p.z>0.){ float m=max(smoothstep(2.2,1.2,b),smoothstep(1.7,.8,c)); gC=mix(gC,vec3(1.,.86,.6),m); d-=m*.9; } return d*.7; }` },
  crab: { box: [-74, -42, 74, 44], w: 96, swim: 12, pitch: 0.3, glsl: `
    float map(vec3 p){ float bob=1.2*sin(ph*2.); vec3 b=p-vec3(0.,4.+bob,0.); float d=ell(b,vec3(31.,14.,21.)); d=smin(d,ell(b-vec3(0.,4.,-3.),vec3(24.,13.,16.)),5.);
      gC=mix(vec3(.93,.3,.1),vec3(.72,.1,.05),smoothstep(-6.,16.,b.y)); gC=mix(gC,vec3(1.,.72,.45),smoothstep(-3.,-12.,b.y)); gC=mix(gC,vec3(1.,.6,.32),.5*smoothstep(2.6,1.2,length(vec2(mod(b.x,13.)-6.5,mod(b.z+3.,12.)-6.)))*step(4.,b.y));
      float x=abs(p.x),sg=sign(p.x);
      for(int i=0;i<4;i++){ float f=float(i),w=sin(ph*1.+f*1.7+(sg>0.?0.:3.14)),l=max(0.,w)*5.; vec3 h=vec3(22.,3.+bob,10.-f*8.),k=vec3(34.+f*4.5,9.+f*3.+l,15.-f*11.),t=vec3(38.+f*9.5+cos(ph+f*1.7)*4.*sg,-24.+l,17.-f*13.); vec3 q=vec3(x,p.yz);
        float e=min(cap(q,h,k,4.4,3.6),cap(q,k,t,3.6,1.1)); if(e<d)gC=mix(vec3(.88,.26,.1),vec3(.35,.05,.05),smoothstep(-8.,-24.,p.y)); d=min(d,e); }
      vec3 q=vec3(x,p.y-bob-1.5*sin(ph+sg),p.z); float e=min(cap(q,vec3(24.,3.,13.),vec3(40.,-4.,24.),5.,5.),cap(q,vec3(40.,-4.,24.),vec3(38.,4.,33.),5.,7.)); vec3 c=q-vec3(33.,8.,38.); e=smin(e,ell(c,vec3(12.,9.,7.5)),3.); e=max(e,-ell(c-vec3(-9.,6.,2.),vec3(9.,3.,12.))); e=smin(e,cap(c,vec3(-2.,8.,0.),vec3(-15.,8.,1.),4.,1.6),2.); e=min(e,cap(c,vec3(0.,0.,0.),vec3(-15.,2.,1.),5.,1.8));
      if(e<d)gC=mix(vec3(.95,.32,.12),vec3(.24,.05,.06),smoothstep(-8.,-14.,c.x)); d=min(d,e);
      vec3 y=vec3(x,p.y-bob,p.z)-vec3(9.,17.,18.); e=cap(y,vec3(0.,-6.,-3.),vec3(0.),1.8,1.8); if(e<d)gC=vec3(.85,.25,.1); d=min(d,e); e=length(y-vec3(0.,2.,0.))-4.; if(e<d)gC=vec3(.01); d=min(d,e); return d*.8; }` },
  hermit: { box: [-58, -56, 62, 38], w: 88, swim: 12, pitch: 0.22, glsl: `
    float map(vec3 p){ float bob=sin(ph*2.)*.8; vec3 s=p-vec3(-4.,-9.+bob,-2.); float d=1e3; float idx=0.;
      for(int i=0;i<14;i++){ float f=float(i),r=31.*pow(.845,f),a=f*.72; vec3 c=vec3(-f*2.5,f*2.3,0.)+r*.62*vec3(sin(a)*.35,cos(a),sin(a)); float e=length(s-c)-r*.72; if(e<d)idx=f; d=smin(d,e,2.2); }
      float band=.5+.5*sin(idx*1.9+s.x*.18+s.y*.1); gC=mix(vec3(.93,.82,.66),vec3(.58,.3,.18),smoothstep(.45,.8,band)); d-=.5*sin(s.x*.9+s.y*.5);
      vec3 q=p-vec3(0.,bob,0.); float e=smin(ell(q-vec3(16.,-6.,4.),vec3(15.,10.,11.)),ell(q-vec3(29.,-3.,6.),vec3(9.,8.,8.)),4.); if(e<d)gC=mix(vec3(.96,.45,.18),vec3(1.,.72,.45),smoothstep(-6.,-14.,q.y)); d=min(d,e);
      for(int i=0;i<3;i++) for(int j=0;j<2;j++){ float f=float(i),z=j==0?1.:-1.,w=ph+f*2.1+float(j)*3.14,l=max(0.,sin(w))*4.; vec3 h=vec3(16.+f*5.,-7.,z*8.),k=vec3(24.+f*8.,2.+l,z*17.+3.),t=vec3(28.+f*10.+cos(w)*4.,-26.+l,z*20.+3.); e=min(cap(q,h,k,3.6,3.),cap(q,k,t,3.,1.)); if(e<d)gC=mix(vec3(.94,.4,.16),vec3(.98,.86,.7),step(.5,fract(p.y*.09))); d=min(d,e); }
      vec3 c=q-vec3(40.,-9.,17.); e=smin(ell(c,vec3(12.,8.,7.)),cap(q,vec3(27.,-7.,9.),vec3(35.,-9.,15.),5.,5.),3.); e=max(e,-ell(c-vec3(9.,1.5,2.),vec3(8.,1.8,10.))); if(e<d)gC=mix(vec3(.9,.3,.14),vec3(.99,.8,.66),smoothstep(4.,13.,c.x)); d=min(d,e);
      for(int j=0;j<2;j++){ float z=j==0?1.:-1.; vec3 y=vec3(36.,13.,6.+z*4.5); e=cap(q,vec3(30.,2.,6.+z*3.),y,1.7,1.7); if(e<d)gC=vec3(.95,.55,.3); d=min(d,e); e=length(q-y-vec3(.5,1.5,0.))-3.4; if(e<d)gC=vec3(.01); d=min(d,e); e=cap(q,vec3(33.,1.,6.+z*2.),vec3(56.,16.+4.*sin(ph+z),6.+z*12.),1.,.5); if(e<d)gC=vec3(.85,.3,.16); d=min(d,e); }
      return d*.75; }` },
  shrimp: { box: [-60, -46, 82, 34], w: 80, swim: 12, pitch: 0.18, glsl: `
    float map(vec3 p){ float bob=sin(ph)*.8; vec3 q=p-vec3(0.,bob,0.); float d=ell(q-vec3(12.,0.,0.),vec3(22.,11.,10.)); float id=0.;
      for(int i=0;i<6;i++){ float f=float(i),a=f*.34; vec3 c=vec3(-8.-f*7.6+f*f*.25,3.-f*f*.95+1.5,0.); float e=length((q-c)*vec3(.95,1.,1.05))-(10.2-f*1.05); if(e<d)id=f+1.; d=smin(d,e,1.4); }
      float e=ell(rz(q-vec3(-48.,-23.,0.),-.7),vec3(12.,2.6,9.)); if(e<d)id=7.; d=min(d,e); gC=mix(vec3(.56,.68,.36),vec3(.96,.8,.5),mod(id,2.)*.55); gC=mix(gC,vec3(.98,.9,.72),smoothstep(2.,-10.,q.y)*.6); if(id>6.5)gC=vec3(.95,.45,.25);
      for(int i=0;i<4;i++) for(int j=0;j<2;j++){ float f=float(i),z=j==0?1.:-1.; vec3 h=vec3(4.+f*6.,-6.,z*6.),t=vec3(-2.+f*9.,-24.,z*14.); e=min(cap(q,h,(h+t)*.5+vec3(3.,3.,z*3.),1.8,1.6),cap(p,(h+t)*.5+vec3(3.,3.+bob,z*3.),t,1.6,.8)); if(e<d)gC=vec3(.95,.62,.4); d=min(d,e); }
      float o=.5+.5*sin(ph); vec3 c=q-vec3(45.,-6.,13.); e=smin(ell(c,vec3(16.,8.5,7.)),cap(q,vec3(26.,-4.,7.),vec3(34.,-7.,12.),3.4,3.6),2.); e=min(e,cap(c,vec3(6.,6.,0.),vec3(20.,5.+5.*o,0.),3.6,1.8)); if(e<d)gC=mix(vec3(.93,.42,.2),vec3(1.,.84,.62),smoothstep(6.,20.,c.x)); d=min(d,e);
      for(int j=0;j<2;j++){ float z=j==0?1.:-1.; e=length(q-vec3(31.,7.,z*4.6))-2.9; if(e<d)gC=vec3(.01); d=min(d,e); vec3 m=vec3(46.,20.+3.*sin(ph+z),z*9.); e=min(cap(q,vec3(33.,3.,z*2.),m,.9,.7),cap(q,m,vec3(18.,38.+3.*cos(ph),z*16.),.7,.45)); if(e<d)gC=vec3(.96,.5,.3); d=min(d,e); } return d*.8; }` },
  seahorse: { box: [-58, -82, 58, 78], w: 88, swim: 10, turn: 8, yaw: 0.35, pitch: 0.1, glsl: `
    float map(vec3 p){ float sw=2.*sin(ph); vec3 q=p; q.x-=sw*smoothstep(0.,-60.,p.y); float d=1e3,b=1e3;
      b=cap(q,vec3(2.,51.,0.),vec3(-11.,40.,0.),10.,8.); b=smin(b,cap(q,vec3(-11.,40.,0.),vec3(-13.,22.,0.),8.,10.),5.); b=smin(b,cap(q,vec3(-13.,22.,0.),vec3(-4.,4.,0.),10.,15.5),6.); b=smin(b,cap(q,vec3(-4.,4.,0.),vec3(-8.,-18.,0.),15.5,11.),6.); b=smin(b,cap(q,vec3(-8.,-18.,0.),vec3(-15.,-38.,0.),11.,6.5),5.); b=smin(b,cap(q,vec3(-15.,-38.,0.),vec3(-11.,-55.,0.),6.5,4.6),4.);
      b=min(b,cap(q,vec3(-11.,-55.,0.),vec3(1.,-64.,0.),4.6,3.8)); b=min(b,cap(q,vec3(1.,-64.,0.),vec3(12.,-60.,0.),3.8,3.1)); b=min(b,cap(q,vec3(12.,-60.,0.),vec3(14.,-50.,0.),3.1,2.6)); b=min(b,cap(q,vec3(14.,-50.,0.),vec3(6.,-47.,0.),2.6,2.));
      float ring=.5+.5*sin((q.y+q.x*.25)*1.15),on=smoothstep(42.,34.,q.y); b-=on*ring*.9; d=b; gC=mix(vec3(.62,.36,.18),vec3(.36,.18,.09),ring*on*.8); gC=mix(gC,vec3(.93,.74,.5),smoothstep(-2.,12.,q.x+ (q.y>20.?-6.:0.))*on*.75); gC=mix(gC,vec3(.98,.85,.6),.7*smoothstep(1.9,1.,length(vec2(mod(q.y,11.)-5.5,mod(q.z*1.2+q.x+3.,9.)-4.5))));
      float e=smin(cap(q,vec3(6.,51.,0.),vec3(33.,43.,0.),5.,3.2),length(q-vec3(34.,42.5,0.))-4.2,2.); if(e<d)gC=vec3(.72,.46,.26); d=smin(d,e,3.);
      e=min(cap(q,vec3(-1.,58.,0.),vec3(-5.,70.,0.),4.,1.6),min(cap(q,vec3(-5.,57.,0.),vec3(-14.,65.,0.),3.,1.2),cap(q,vec3(3.,59.,0.),vec3(6.,68.,0.),2.6,1.1))); e=min(e,min(cap(q,vec3(-16.,44.,0.),vec3(-25.,47.,0.),2.6,1.),cap(q,vec3(-20.,28.,0.),vec3(-28.,30.,0.),2.8,1.))); if(e<d)gC=vec3(.8,.52,.3); d=smin(d,e,2.);
      vec3 f=q-vec3(-24.,0.,0.); f.z+=2.5*sin(f.y*.5-ph*2.)*smoothstep(4.,-8.,f.x); e=ell(f,vec3(11.,14.,1.8)); if(e<d)gC=mix(vec3(.96,.78,.45),vec3(.7,.42,.2),step(.6,fract(f.y*.22))); d=min(d,e);
      vec3 y=vec3(q.xy,abs(q.z))-vec3(8.,53.,8.); e=length(y)-4.6; if(e<d)gC=vec3(.95,.78,.4); d=min(d,e); e=length(y-vec3(.8,.3,1.8))-3.6; if(e<d)gC=vec3(.01); d=min(d,e); return d*.7; }` },
  gardeneel: { box: [-34, -112, 44, 12], w: 62, swim: 14, pitch: 0.12, glsl: `
    float map(vec3 p){ float d=1e3; vec3 a=vec3(0.,-14.,0.); float ra=6.; float hy=0.;
      for(int i=1;i<=9;i++){ float t=float(i)/9.; vec3 b=vec3(sin(ph+t*2.6)*7.*t-5.*sin(t*3.1)+15.*smoothstep(.62,1.,t),-14.+t*(102.-6.*t),cos(ph+t*2.)*4.*t); float r=6.+.8*t; d=min(d,cap(p,a,b,ra,r)); a=b; ra=r; }
      vec3 h=a+vec3(11.,-1.,0.); d=smin(d,cap(p,a,h,6.8,5.8),6.); d=smin(d,ell(p-h-vec3(4.,-.5,0.),vec3(9.,4.8,5.2)),2.);
      gC=mix(vec3(.93,.9,.78),vec3(1.,.98,.9),.5); vec2 g=vec2(atan(p.z,p.x+3.)*5.,p.y*.55); vec2 c=floor(g/3.2),f=fract(g/3.2)-.5; f+=.25*sin(c.yx*vec2(12.9,7.7)); gC=mix(gC,vec3(.16,.12,.12),smoothstep(.27,.17,length(f))); if(length((p-vec3(-2.,46.,2.))/vec3(20.,5.,20.))<1.)gC=vec3(.14,.1,.11);
      for(int j=0;j<2;j++){ float z=j==0?1.:-1.; float e=length(p-h-vec3(4.5,2.2,z*3.6))-2.7; if(e<d)gC=vec3(.01); d=min(d,e); }
      float e=ell(p-vec3(0.,-10.,0.),vec3(13.,4.,10.)); if(e<d)gC=vec3(.3,.36,.42); d=smin(d,e,3.); return d*.75; }` },
  glaucus: { box: [-78, -46, 78, 46], w: 132, swim: 12, turn: 8, yaw: 0.3, pitch: 0.75, glsl: `
    float map(vec3 p){ vec3 q=p; q.y+=2.5*sin(ph-p.x*.05); q.z=abs(q.z); float d=cap(q,vec3(40.,0.,0.),vec3(0.,0.,0.),8.,10.); d=smin(d,cap(q,vec3(0.,0.,0.),vec3(-66.,2.,0.),10.,1.4),5.); d=smin(d,ell(q-vec3(45.,0.,0.),vec3(8.,6.,9.)),3.);
      float s=smoothstep(2.6,1.6,abs(q.z-4.5)); gC=mix(vec3(.78,.88,.96),vec3(.08,.22,.75),s); 
      for(int i=0;i<3;i++){ float f=float(i),l=i==0?26.:i==1?20.:13.; vec3 r=vec3(24.-f*25.,0.,6.),h=r+vec3(1.-f*2.,1.,l*.52); float e=cap(q,r,h,4.8-f,4.2-f*.8); if(e<d)gC=vec3(.3,.55,.92); d=smin(d,e,3.);
        for(int j=0;j<7;j++){ float a=(float(j)-3.)*.36+.08*sin(ph+float(j)*.8+f); vec3 t=h+vec3(sin(a)*l,2.*sin(ph+float(j)+f),cos(a)*l); e=cap(q,h,t,2.8-f*.4,.6); if(e<d)gC=mix(vec3(.24,.6,1.),vec3(.05,.1,.5),smoothstep(l*.35,l,length(q-h))); d=min(d,e); } }
      float e=cap(q,vec3(48.,4.,4.),vec3(53.,8.,6.),1.6,.8); if(e<d)gC=vec3(.1,.25,.8); d=min(d,e); return d*.8; }` },
  horseshoe: { box: [-104, -40, 54, 38], w: 124, swim: 12, pitch: 0.3, glsl: `
    float map(vec3 p){ vec3 q=p; q.y-=.8*sin(ph*2.); float d=max(ell(q-vec3(8.,-12.,0.),vec3(39.,32.,36.)),-(q.y+13.)); d=max(d,-(q.x+16.+.012*q.z*q.z)); d=smin(d,-min(0.,0.)+cap(q,vec3(20.,17.,0.),vec3(-12.,17.,0.),3.4,3.),7.); gC=mix(vec3(.58,.42,.2),vec3(.36,.26,.12),smoothstep(-10.,20.,q.y)); gC=mix(gC,vec3(.8,.62,.34),smoothstep(-9.,-13.,q.y));
      float e=max(ell(q-vec3(-24.,-12.,0.),vec3(28.,24.,25.)),-(q.y+13.)); e=max(e,q.x+17.); for(int i=0;i<5;i++){ float f=float(i); e=min(e,cap(vec3(q.xy,abs(q.z)),vec3(-20.-f*6.,-10.,21.-f*2.6),vec3(-28.-f*6.,-11.,29.-f*3.),2.4,.5)); } if(e<d)gC=mix(vec3(.62,.45,.22),vec3(.4,.28,.13),smoothstep(-10.,10.,q.y)); d=min(d,e);
      e=cap(q,vec3(-46.,-8.,0.),vec3(-98.,-10.+3.*sin(ph),5.*cos(ph)),3.6,.8); if(e<d)gC=vec3(.4,.28,.14); d=min(d,e);
      vec3 y=vec3(q.xy,abs(q.z))-vec3(8.,12.,22.); e=ell(y,vec3(6.,4.,4.)); if(e<d)gC=vec3(.03); d=smin(d,e,1.5);
      for(int i=0;i<4;i++){ float f=float(i),w=sin(ph*2.+f*1.6)*4.; e=cap(q,vec3(22.-f*10.,-12.,20.),vec3(26.-f*11.+w,-28.,29.),2.4,1.); if(e<d)gC=vec3(.5,.34,.18); d=min(d,e); } return d*.75; }` },
  mantis: { box: [-84, -42, 74, 40], w: 124, swim: 12, pitch: 0.26, glsl: `
    float map(vec3 p){ vec3 q=p; q.y-=1.*sin(ph*2.); float d=1e3,id=0.;
      for(int i=0;i<9;i++){ float f=float(i); vec3 c=vec3(22.-f*9.4,2.+2.2*sin(f*.5),0.); float e=ell(q-c,vec3(8.4,10.5-f*.15,11.)); if(e<d)id=f; d=smin(d,e,1.2); }
      gC=mix(vec3(.1,.5,.32),vec3(.35,.62,.18),smoothstep(0.,8.,q.y)); gC=mix(gC,vec3(.95,.35,.12),smoothstep(.3,.0,abs(fract((q.x+27.)/9.4)-.5))*.55); gC=mix(gC,vec3(.96,.72,.4),smoothstep(-2.,-8.,q.y));
      float e=ell(q-vec3(33.,4.,0.),vec3(13.,9.5,9.)); if(e<d)gC=mix(vec3(.12,.55,.42),vec3(.95,.5,.2),smoothstep(6.,12.,q.y)); d=smin(d,e,3.);
      vec3 z=vec3(q.xy,abs(q.z)); for(int i=0;i<4;i++){ float a=(float(i)-1.)*.42; vec3 c=vec3(-62.,1.,0.); e=ell(rz(z-c-vec3(-9.*cos(a),9.*sin(a),4.+float(i)*1.5),a),vec3(13.,2.4,6.)); if(e<d)gC=mix(vec3(.95,.3,.12),vec3(.15,.35,.9),smoothstep(-70.,-78.,q.x)); d=min(d,e); }
      e=cap(z,vec3(36.,-1.,6.),vec3(50.,-12.,13.),4.,4.6); e=min(e,cap(z,vec3(50.,-12.,13.),vec3(40.,-15.-1.5*sin(ph),18.),5.4,6.)); if(e<d)gC=mix(vec3(.95,.32,.14),vec3(.96,.62,.3),smoothstep(-8.,-16.,q.y)); d=min(d,e);
      e=cap(z,vec3(41.,9.,3.),vec3(47.,18.+sin(ph),7.),2.,2.2); if(e<d)gC=vec3(.2,.6,.9); d=min(d,e); e=ell(z-vec3(48.5,22.+sin(ph),8.),vec3(5.,6.5,5.)); if(e<d)gC=abs(q.y-22.)<1.5?vec3(.05,.05,.12):vec3(.72,.5,.92); d=min(d,e);
      e=min(cap(z,vec3(44.,5.,3.),vec3(68.,20.+3.*sin(ph),12.),1.2,.5),cap(z,vec3(45.,3.,4.),vec3(66.,-2.,16.),2.6,.8)); if(e<d)gC=vec3(.95,.35,.2); d=min(d,e);
      for(int i=0;i<6;i++){ float f=float(i),w=sin(ph*2.+f*1.4+(q.z>0.?0.:2.))*4.; e=cap(z,vec3(26.-f*13.,-5.,7.),vec3(29.-f*13.5+w,-27.,13.),2.6,1.); if(e<d)gC=f<3.?vec3(.96,.45,.15):vec3(.92,.2,.16); d=min(d,e); } return d*.75; }` },
  spidercrab: { box: [-94, -52, 94, 52], w: 128, swim: 12, pitch: 0.26, glsl: `
    float map(vec3 p){ float bob=1.5*sin(ph*2.); vec3 b=p-vec3(0.,8.+bob,0.); float d=ell(b,vec3(20.,15.,18.)); d=smin(d,ell(b-vec3(0.,5.,9.),vec3(11.,9.,10.)),5.); float n=length(vec2(mod(b.x+3.5,7.)-3.5,mod(b.z+b.y,7.)-3.5)); d-=1.6*smoothstep(2.4,.4,n)*step(0.,b.y); gC=mix(vec3(.92,.42,.16),vec3(1.,.8,.56),smoothstep(2.4,.8,n)); gC=mix(gC,vec3(1.,.84,.66),smoothstep(-4.,-12.,b.y));
      float x=abs(p.x),sg=sign(p.x); vec3 q=vec3(x,p.yz);
      for(int i=0;i<4;i++){ float f=float(i),w=sin(ph+f*1.7+(sg>0.?0.:3.14)),l=max(0.,w)*6.; vec3 h=vec3(15.,6.+bob,9.-f*7.),k=vec3(38.+f*5.,28.+f*2.+l*.6,16.-f*13.),t=vec3(54.+f*10.+cos(ph+f*1.7)*4.*sg,-32.+l,20.-f*14.); float e=min(cap(q,h,k,3.6,2.8),cap(q,k,t,2.8,.9)); if(e<d)gC=mix(vec3(.95,.45,.18),vec3(1.,.86,.7),step(.62,fract(length(q-h)*.05))); d=min(d,e); }
      vec3 k=vec3(27.,-3.+bob,28.),t=vec3(18.+3.*sin(ph),-19.+bob,40.); float e=min(cap(q,vec3(13.,2.+bob,12.),k,3.2,3.),cap(q,k,t,3.4,3.6)); e=min(e,min(cap(q,t,t+vec3(-7.,-7.,4.),2.6,.7),cap(q,t,t+vec3(-2.,-9.,5.),2.6,.7))); if(e<d)gC=mix(vec3(.95,.45,.18),vec3(1.,.95,.88),smoothstep(-14.,-24.,q.y-bob)); d=min(d,e);
      e=length(q-vec3(6.,20.+bob,20.))-3.4; if(e<d)gC=vec3(.01); d=min(d,e); e=cap(q,vec3(3.,15.+bob,20.),vec3(5.,24.+bob,31.),2.,.6); if(e<d)gC=vec3(.95,.6,.35); d=min(d,e); return d*.78; }` },
  lobster: { box: [-84, -50, 96, 52], w: 140, swim: 12, pitch: 0.42, glsl: `
    float map(vec3 p){ vec3 q=p; q.y-=.8*sin(ph*2.); float d=ell(q-vec3(12.,0.,0.),vec3(27.,12.,12.5)); d=smin(d,cap(q,vec3(32.,4.,0.),vec3(48.,8.,0.),5.,1.),4.); gC=mix(vec3(.12,.34,.92),vec3(.05,.12,.5),smoothstep(-2.,11.,q.y)); gC=mix(gC,vec3(.5,.75,1.),.65*smoothstep(.62,.8,sin(q.x*.7+1.)*sin(q.z*.6+q.y*.5)));
      float id=0.; for(int i=0;i<6;i++){ float f=float(i); vec3 c=vec3(-14.-f*8.6,1.-f*f*.35,0.); float e=ell(q-c,vec3(7.6,10.4-f*.8,11.6-f*.8)); if(e<d)gC=mix(vec3(.14,.4,.96),vec3(.04,.1,.45),smoothstep(-1.,8.,q.y-c.y)); d=smin(d,e,.8); }
      vec3 z=vec3(q.xy,abs(q.z)); for(int i=0;i<3;i++){ float f=float(i); vec3 c=vec3(-68.+f*2.5,-9.,f*7.5); float e=ell(z-c,vec3(11.,2.2,5.2)); if(e<d)gC=mix(vec3(.1,.3,.85),vec3(.55,.8,1.),smoothstep(-70.,-79.,q.x)); d=min(d,e); }
      vec3 k=vec3(44.,-3.,24.),c=vec3(64.,-1.+1.5*sin(ph),25.); float e=min(cap(z,vec3(28.,-3.,8.),k,4.,4.4),cap(z,k,c,4.4,6.)); vec3 u=z-c-vec3(6.,0.,0.); e=smin(e,ell(u,vec3(17.,6.5,9.5)),3.); e=max(e,-ell(u-vec3(13.,1.,-1.),vec3(12.,9.,2.+1.2*sin(ph)))); if(e<d)gC=mix(vec3(.14,.42,1.),vec3(.05,.14,.55),smoothstep(0.,7.,u.y)); if(e<d)gC=mix(gC,vec3(.98,.7,.5),smoothstep(9.,16.,u.x)); d=min(d,e);
      for(int i=0;i<4;i++){ float f=float(i),w=sin(ph*2.+f*1.6)*4.; vec3 h=vec3(26.-f*9.,-5.,8.),m=vec3(30.-f*11.,-1.,24.),t=vec3(32.-f*13.+w,-25.,31.); e=min(cap(z,h,m,2.4,2.1),cap(z,m,t,2.1,.8)); if(e<d)gC=mix(vec3(.95,.5,.32),vec3(.15,.4,.95),smoothstep(-20.,-8.,q.y)); d=min(d,e); }
      e=length(z-vec3(37.,9.,5.))-3.2; if(e<d)gC=vec3(.01); d=min(d,e); vec3 m=vec3(58.,30.,14.); e=min(cap(z,vec3(40.,5.,4.),m,1.4,1.),cap(z,m,vec3(10.+4.*sin(ph),40.,32.),1.,.5)); if(e<d)gC=vec3(.95,.45,.3); d=min(d,e); return d*.75; }` },
  octopus: { box: [-76, -62, 76, 42], w: 128, swim: 14, pitch: 0.24, glsl: `
    float map(vec3 p){ float br=1.+.035*sin(ph); vec3 m=rz(p-vec3(-8.,30.,-4.),.32); float d=ell(m,vec3(21.,25.,20.)*br); d=smin(d,ell(p-vec3(3.,8.,5.),vec3(17.,14.,15.)),9.); float un=0.;
      for(int i=0;i<8;i++){ float f=float(i),a=f*.7854+.35,s=mod(f,2.)*2.-1.,l=1.+.12*sin(f*2.7); vec3 dir=vec3(cos(a),0.,sin(a)*.62),sd=vec3(-dir.z,0.,dir.x); vec3 u=vec3(0.,0.,4.)+dir*8.; float e=1e3,rp=8.5;
        for(int j=1;j<=8;j++){ float t=float(j)/8.; vec3 v=vec3(0.,-1.,4.)+dir*(8.+t*52.*l)+sd*s*(sin(t*4.6+f)*7.*t+2.5*t*sin(ph+t*4.+f)); v.y=mix(0.,-24.,smoothstep(0.,.45,t))+max(0.,t-.6)*(18.+7.*sin(ph+f*1.3)); float r=8.5*(1.-t)+1.3; e=min(e,cap(p,u,v,rp,r)); u=v; rp=r; } d=smin(d,e,4.5); }
      float n=sin(p.x*.42+1.)*sin(p.y*.38)*sin(p.z*.4+2.)+.5*sin(p.x*.9)*sin(p.y*.8+1.); gC=mix(vec3(.72,.2,.12),vec3(.95,.5,.28),smoothstep(-.35,.5,n)); gC=mix(gC,vec3(1.,.8,.66),smoothstep(-14.,-26.,p.y)*.35); d-=.5*smoothstep(.1,.6,n);
      for(int j=0;j<2;j++){ float z=j==0?1.:-1.; vec3 y=vec3(4.+z*9.5,15.,16.); float e=length(p-y)-5.6; if(e<d)gC=vec3(.97,.82,.5); d=smin(d,e,1.2); vec3 v=(p-y-vec3(0.,.4,5.2))/vec3(4.2,1.7,2.2); if(length(v)<1.)gC=vec3(.01); } return d*.72; }` },
};

export function critterPage(key) {
  const c = CRITTERS[key], [x0, y0, x1, y1] = c.box;
  // 속이 비치는 생물: 앞에서 뒤로 가며 색과 불투명도를 쌓는다.
  const GLOW = `void main(){ vec2 u=gl_FragCoord.xy/res; vec3 ro=vec3(mix(${x0}.,${x1}.,u.x),mix(${-y1}.,${-y0}.,u.y),62.); vec4 a=vec4(0.); for(int i=0;i<200;i++){ vec4 g=glow(mdl(ro-vec3(0.,0.,float(i)*.62))); float k=clamp(g.a,0.,1.)*(1.-a.a); if(g.a>0.)a+=vec4(g.rgb/g.a*k,k); if(a.a>.98)break; } o=a; }`;
  const h = Math.round((c.w * (y1 - y0)) / (x1 - x0));
  const fs = `#version 300 es
precision highp float; uniform vec2 res; uniform float ph,yaw; out vec4 o; vec3 gC;
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y+s*p.z,-s*p.y+c*p.z);} vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r0,r1,h);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
${c.glsl}
float caus(vec2 p,float t){float c=0.;for(int i=0;i<3;i++){float f=float(i);p+=vec2(sin(p.y*.9+t+f*2.1),cos(p.x*1.1-t+f));c+=1./(.35+abs(sin(p.x+f)+cos(p.y)));}return pow(c/5.2,2.6);}
vec3 yw(vec3 p){float c=cos(yaw),s=sin(yaw);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);} vec3 mdl(vec3 p){return yw(rx(p,${c.pitch.toFixed(2)}));}
${/vec4 glow\(/.test(c.glsl) ? GLOW : `void main(){ vec2 u=gl_FragCoord.xy/res; vec3 ro=vec3(mix(${x0}.,${x1}.,u.x),mix(${-y1}.,${-y0}.,u.y),160.),rd=vec3(0.,0.,-1.); float T=0.; bool hit=false; vec3 p;
 for(int i=0;i<150;i++){ p=mdl(ro+rd*T); float d=map(p); if(d<.06){hit=true;break;} T+=d; if(T>330.)break; }
 if(!hit){o=vec4(0.);return;} map(p); vec3 al=pow(gC,vec3(1.9)); vec2 e=vec2(.25,0.); vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
 vec3 L=normalize(vec3(.25,1.,.6)),V=mdl(vec3(0.,0.,1.)); L=yw(L); float dif=max(0.,(dot(n,L)+.25)/1.25),ao=clamp(.35+.65*(map(p+n*6.)/6.),.3,1.); ao*=clamp(.45+.55*(map(p+L*14.)/9.),.45,1.);
 vec3 amb=mix(vec3(.05,.1,.17),vec3(.26,.42,.5),n.y*.5+.5); float gl=dot(al,vec3(1.))<.05?3.:1.,sp=pow(max(0.,dot(n,normalize(L+V))),gl>1.?20.:38.)*.32*gl,fr=pow(1.-max(0.,dot(n,V)),3.);
 vec3 col=al*(amb*.95+vec3(1.,.95,.86)*dif*1.2)*ao+al*caus(p.xz*.09,ph)*max(0.,n.y)*.6+vec3(.85,.95,1.)*sp*ao+vec3(.16,.42,.58)*fr*.28*(n.y*.5+.6);
 col=pow(clamp(col,0.,1.),vec3(1./2.2)); o=vec4(col,1.); }`}`;
  return `<body><script>const W=${c.w},H=${h},SW=${c.swim},N=${c.swim + (c.turn ?? 0)},Y=${c.yaw ?? 0},SS=4,FS=${JSON.stringify(fs)};
try{ const c=document.createElement('canvas');c.width=W*SS;c.height=H*SS;const g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw g.getShaderInfoLog(x);return x};
 const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0);
 g.viewport(0,0,c.width,c.height);g.uniform2f(g.getUniformLocation(p,'res'),c.width,c.height);const o=document.createElement('canvas');o.width=W*N;o.height=H;const q=o.getContext('2d');q.imageSmoothingQuality='high';
 for(let i=0;i<N;i++){const k=i<SW?0:(i-SW+1)/(N-SW+1);g.uniform1f(g.getUniformLocation(p,'yaw'),Y+k*k*(3-2*k)*(Math.PI-2*Y));g.uniform1f(g.getUniformLocation(p,'ph'),i/SW*Math.PI*2);g.drawArrays(g.TRIANGLES,0,3);q.drawImage(c,i*W,0,W,H)}
 document.body.innerHTML='<pre id=r>'+o.toDataURL('image/png')+'</pre>';
}catch(e){document.body.innerHTML='<pre id=e>'+(e.stack||e)+'</pre>'}</script>`;
}
