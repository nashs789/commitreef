// 물고기 몸이 아닌 생물의 3D 모델. 거리장(SDF)을 WebGL 에서 따라가며 그린다. y 는 위, z 는 보는 사람 쪽.
// box: 화면 범위(그림 좌표, y 는 아래), ph: 한 주기 0~2π, map: 가장 가까운 거리와 색(gC)을 정한다.
export const CRITTERS = {
  starfish: { box: [-52, -40, 52, 40], w: 60, swim: 1, pitch: 0.2, glsl: `
    float map(vec3 p){ p=rx(p,.75); float a=atan(p.y,p.x),k=6.28318/5.,s=mod(a+k*.5+.314,k)-k*.5,r=length(p.xy); vec2 q=r*vec2(cos(s),sin(s));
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
  octopus: { box: [-76, -62, 76, 42], w: 128, swim: 14, pitch: 0.24, glsl: `
    float map(vec3 p){ float br=1.+.035*sin(ph); vec3 m=rz(p-vec3(-8.,30.,-4.),.32); float d=ell(m,vec3(21.,25.,20.)*br); d=smin(d,ell(p-vec3(3.,8.,5.),vec3(17.,14.,15.)),9.); float un=0.;
      for(int i=0;i<8;i++){ float f=float(i),a=f*.7854+.35,s=mod(f,2.)*2.-1.,l=1.+.12*sin(f*2.7); vec3 dir=vec3(cos(a),0.,sin(a)*.62),sd=vec3(-dir.z,0.,dir.x); vec3 u=vec3(0.,0.,4.)+dir*8.; float e=1e3,rp=8.5;
        for(int j=1;j<=8;j++){ float t=float(j)/8.; vec3 v=vec3(0.,-1.,4.)+dir*(8.+t*52.*l)+sd*s*(sin(t*4.6+f)*7.*t+2.5*t*sin(ph+t*4.+f)); v.y=mix(0.,-24.,smoothstep(0.,.45,t))+max(0.,t-.6)*(18.+7.*sin(ph+f*1.3)); float r=8.5*(1.-t)+1.3; e=min(e,cap(p,u,v,rp,r)); u=v; rp=r; } d=smin(d,e,4.5); }
      float n=sin(p.x*.42+1.)*sin(p.y*.38)*sin(p.z*.4+2.)+.5*sin(p.x*.9)*sin(p.y*.8+1.); gC=mix(vec3(.72,.2,.12),vec3(.95,.5,.28),smoothstep(-.35,.5,n)); gC=mix(gC,vec3(1.,.8,.66),smoothstep(-14.,-26.,p.y)*.35); d-=.5*smoothstep(.1,.6,n);
      for(int j=0;j<2;j++){ float z=j==0?1.:-1.; vec3 y=vec3(4.+z*9.5,15.,16.); float e=length(p-y)-5.6; if(e<d)gC=vec3(.97,.82,.5); d=smin(d,e,1.2); vec3 v=(p-y-vec3(0.,.4,5.2))/vec3(4.2,1.7,2.2); if(length(v)<1.)gC=vec3(.01); } return d*.72; }` },
};

export function critterPage(key) {
  const c = CRITTERS[key], [x0, y0, x1, y1] = c.box, h = Math.round((c.w * (y1 - y0)) / (x1 - x0));
  const fs = `#version 300 es
precision highp float; uniform vec2 res; uniform float ph; out vec4 o; vec3 gC;
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y+s*p.z,-s*p.y+c*p.z);} vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r0,r1,h);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
${c.glsl}
float caus(vec2 p,float t){float c=0.;for(int i=0;i<3;i++){float f=float(i);p+=vec2(sin(p.y*.9+t+f*2.1),cos(p.x*1.1-t+f));c+=1./(.35+abs(sin(p.x+f)+cos(p.y)));}return pow(c/5.2,2.6);}
void main(){ vec2 u=gl_FragCoord.xy/res; vec3 ro=vec3(mix(${x0}.,${x1}.,u.x),mix(${-y1}.,${-y0}.,u.y),160.),rd=vec3(0.,0.,-1.); float T=0.; bool hit=false; vec3 p;
 for(int i=0;i<150;i++){ p=rx(ro+rd*T,-${c.pitch.toFixed(2)}); float d=map(p); if(d<.06){hit=true;break;} T+=d; if(T>330.)break; }
 if(!hit){o=vec4(0.);return;} map(p); vec3 al=pow(gC,vec3(1.9)); vec2 e=vec2(.25,0.); vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
 vec3 L=normalize(vec3(.25,1.,.6)),V=rx(vec3(0.,0.,1.),-${c.pitch.toFixed(2)}); float dif=max(0.,(dot(n,L)+.25)/1.25),ao=clamp(.35+.65*(map(p+n*6.)/6.),.3,1.); ao*=clamp(.45+.55*(map(p+L*14.)/9.),.45,1.);
 vec3 amb=mix(vec3(.05,.1,.17),vec3(.26,.42,.5),n.y*.5+.5); float gl=dot(al,vec3(1.))<.05?3.:1.,sp=pow(max(0.,dot(n,normalize(L+V))),gl>1.?20.:38.)*.32*gl,fr=pow(1.-max(0.,dot(n,V)),3.);
 vec3 col=al*(amb*.95+vec3(1.,.95,.86)*dif*1.2)*ao+al*caus(p.xz*.09,ph)*max(0.,n.y)*.6+vec3(.85,.95,1.)*sp*ao+vec3(.16,.42,.58)*fr*.28*(n.y*.5+.6);
 col=pow(clamp(col,0.,1.),vec3(1./2.2)); o=vec4(col,1.); }`;
  return `<body><script>const W=${c.w},H=${h},N=${c.swim},SS=4,FS=${JSON.stringify(fs)};
try{ const c=document.createElement('canvas');c.width=W*SS;c.height=H*SS;const g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw g.getShaderInfoLog(x);return x};
 const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0);
 g.viewport(0,0,c.width,c.height);g.uniform2f(g.getUniformLocation(p,'res'),c.width,c.height);const o=document.createElement('canvas');o.width=W*N;o.height=H;const q=o.getContext('2d');q.imageSmoothingQuality='high';
 for(let i=0;i<N;i++){g.uniform1f(g.getUniformLocation(p,'ph'),i/N*Math.PI*2);g.drawArrays(g.TRIANGLES,0,3);q.drawImage(c,i*W,0,W,H)}
 document.body.innerHTML='<pre id=r>'+o.toDataURL('image/png')+'</pre>';
}catch(e){document.body.innerHTML='<pre id=e>'+(e.stack||e)+'</pre>'}</script>`;
}
