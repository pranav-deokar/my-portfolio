/* All GLSL for the persistent stage. Everything is display-referred (no colour-space conversion). */

export const noise = /* glsl */ `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vnoise(p);p=p*2.03+vec2(11.7,3.1);a*=.5;}return s;}
`;

/* ───────────────────────── atmosphere (full-screen) ───────────────────────── */
export const bgVert = /* glsl */ `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.9999,1.);}
`;
export const bgFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime,uVel,uScroll,uHero,uAspect,uLightK;
uniform vec2 uLight;
uniform vec3 uA,uB;
uniform sampler2D uFlow;
${noise}
void main(){
  vec2 uv=vUv;
  vec2 flow=(texture2D(uFlow,uv).rg-.5)*2.;
  vec2 p=(uv-.5)*vec2(uAspect,1.);
  float t=uTime*.05;
  vec2 q=p*1.35+vec2(0.,uScroll*1.6)+flow*.22;
  float f1=fbm(q+vec2(t,-t*.7));
  float f2=fbm(q*1.7+f1*1.6+vec2(-t*1.3,t));
  float fog=smoothstep(.25,.95,f2);

  vec3 col=vec3(.012,.014,.02);
  col+=uB*(.28+.55*fog)*smoothstep(1.,-.2,uv.y+.15);
  col+=uB*.12*f1;

  vec2 L=(uLight-.5)*vec2(uAspect,1.);
  vec2 d=p-L;
  float r=length(d);
  float ang=atan(d.y,d.x);
  float rays=pow(max(0.,sin(ang*9.+f1*3.+uTime*.07)*.5+.5),3.)*.55+pow(max(0.,sin(ang*21.-f2*4.)*.5+.5),4.)*.25;
  col+=uA*exp(-r*1.5)*(.2+rays*.55*fog+fog*.18)*uLightK;
  col+=uA*exp(-r*5.)*.35*uLightK;

  float floorGlow=exp(-pow((uv.y-.04)*3.2,2.))*clamp(1.-uScroll*3.,0.,1.);
  col+=uA*floorGlow*.08*uHero;

  float v=smoothstep(1.15,.2,length(p*vec2(.9,1.1)));
  col*=mix(.55,1.,v);
  gl_FragColor=vec4(col,1.);
}
`;

/* ───────────────────────── shared plane vertex ───────────────────────── */
export const planeVert = /* glsl */ `
varying vec2 vUv;
varying vec2 vScreen;
uniform float uBend,uVelBend;
uniform vec2 uSize;
void main(){
  vUv=uv;
  vec3 pos=position;
  // velocity-sensitive bend: planes curl with scroll speed
  pos.y+=sin(uv.x*3.14159)*uVelBend*uBend/max(uSize.y,1.);
  pos.z+=sin(uv.y*3.14159)*uVelBend*uBend*.6;
  vec4 clip=projectionMatrix*modelViewMatrix*vec4(pos,1.);
  vScreen=(clip.xy/clip.w)*.5+.5;
  gl_Position=clip;
}
`;

/* ───────────────────────── kinetic title ───────────────────────── */
export const titleFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;varying vec2 vScreen;
uniform sampler2D uTex,uFlow;
uniform float uTime,uReveal,uVel,uOut;
uniform vec2 uPtr;
uniform vec3 uA;
void main(){
  vec2 flow=(texture2D(uFlow,vScreen).rg-.5)*2.;
  vec2 uv=vUv+flow*.035;
  float ca=.0004+abs(uVel)*.003+length(flow)*.002;
  float g=texture2D(uTex,uv).a;
  float r=texture2D(uTex,uv+vec2(ca,0.)).a;
  float b=texture2D(uTex,uv-vec2(ca,0.)).a;
  float a=g;
  // metallic gold: vertical banding + moving sheen that follows the pointer
  float band=.5+.5*sin(uv.y*18.+uv.x*2.);
  vec3 metal=mix(vec3(.5,.34,.16),vec3(1.,.84,.54),smoothstep(.15,.95,band*.55+uv.y*.5));
  float sheen=smoothstep(.16,0.,abs(uv.x-(uPtr.x*1.2-.1)-uv.y*.15));
  metal+=vec3(1.,.9,.7)*sheen*.45;
  vec3 col=metal;
  col.r+=max(r-g,0.)*.5; col.b+=max(b-g,0.)*.5;
  // letter-by-letter masked reveal (left to right) with a hot edge
  float edge=uReveal*1.25-vUv.x;
  float m=smoothstep(0.,.18,edge);
  float hot=smoothstep(.0,.04,edge)*(1.-smoothstep(.04,.14,edge));
  col+=hot*vec3(1.,.85,.55)*.6;
  float alpha=max(max(r,g),b)*m*(1.-uOut)*.96;
  gl_FragColor=vec4(col,alpha);
}
`;

/* ───────────────────────── portrait (depth, relight, optical lens) ───────────────────────── */
export const portraitFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;varying vec2 vScreen;
uniform sampler2D uTex,uDepth,uFlow;
uniform float uTime,uReveal,uOut,uLens,uAspect,uVel;
uniform vec2 uPtr;      // pointer in portrait uv (0..1)
uniform vec2 uTexel;
uniform vec3 uA,uB;
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec4 smp(vec2 uv){return texture2D(uTex,clamp(uv,0.001,.999));}
void main(){
  vec2 uv=vUv;
  vec2 flow=(texture2D(uFlow,vScreen).rg-.5)*2.;
  float depth=texture2D(uDepth,uv).r;
  // multi-layer parallax from depth
  vec2 shift=(uPtr-.5)*vec2(.028,.016)*(depth-.42);
  vec2 puv=uv+shift+flow*.004*depth;

  // ---- optical lens (refraction + magnification) ----
  vec2 ar=vec2(uAspect,1.);
  vec2 dl=(uv-uPtr)*ar;
  float rl=length(dl);
  float R=.105*uLens;
  float inside=1.-smoothstep(R*.94,R,rl);
  float ring=smoothstep(R*1.012,R*.995,rl)*smoothstep(R*.965,R*.992,rl);
  vec2 magn=uPtr+(puv-uPtr)*mix(1.,.62,inside);
  vec2 lensDir=normalize(dl+1e-5);
  float rr=rl/max(R,1e-4);
  vec2 sUv=magn-lensDir*inside*pow(rr,3.)*.012/ar;

  vec4 albedo4=smp(sUv);
  vec3 alb=albedo4.rgb;
  float alpha=albedo4.a;

  // chromatic fringe inside lens
  float ca=inside*.006*rr;
  alb.r=mix(alb.r,smp(sUv+lensDir*ca).r,inside);
  alb.b=mix(alb.b,smp(sUv-lensDir*ca).b,inside);

  // ---- normals from the depth field ----
  vec2 e=uTexel*3.;
  float dx=texture2D(uDepth,uv+vec2(e.x,0.)).r-texture2D(uDepth,uv-vec2(e.x,0.)).r;
  float dy=texture2D(uDepth,uv+vec2(0.,e.y)).r-texture2D(uDepth,uv-vec2(0.,e.y)).r;
  vec3 N=normalize(vec3(-dx*7.,-dy*7.,1.));

  // ---- grade: blue-hour daylight -> warm studio ----
  float l=lum(alb);
  vec3 graded=mix(vec3(l),alb,.62);
  graded*=vec3(.99,.94,.88);
  graded=graded*graded*(3.-2.*graded);       // gentle S-curve
  graded*=.86;

  // ---- lights: warm key follows pointer, petrol fill from left, gold rim from behind ----
  vec3 P=vec3((uv-.5)*ar,0.);
  vec3 keyPos=vec3((uPtr-.5)*ar*1.1+vec2(.15,.1),.55);
  vec3 Lk=normalize(keyPos-P);
  float dk=max(dot(N,Lk),0.);
  float dist=length(keyPos-P);
  float key=dk*(.9/(.6+dist*dist*2.2));
  vec3 H=normalize(Lk+vec3(0.,0.,1.));
  float spec=pow(max(dot(N,H),0.),38.)*.5*(.4+depth);
  vec3 Lf=normalize(vec3(-.8,.2,.5));
  float fill=max(dot(N,Lf),0.)*.34;

  vec3 col=graded*(.42+key*1.25)*mix(vec3(1.),uA*1.25,.10);
  col+=graded*fill*uB*3.2;
  col+=uA*spec*.55;

  // rim light: alpha minus blurred alpha -> silhouette edge
  float aBlur=0.;
  for(int i=0;i<8;i++){float a=float(i)*.7854;aBlur+=texture2D(uTex,uv+vec2(cos(a),sin(a))*uTexel*7.).a;}
  aBlur/=8.;
  float rim=clamp(alpha-aBlur,0.,1.)*3.2;
  float side=.5+.5*clamp((uv.x-uPtr.x)*-3.,-1.,1.);
  col+=mix(uB*1.6,uA*1.5,side)*rim*(.4+key*.4);

  // ---- inside the lens: engineering scan (Sobel edges + fine grid) ----
  vec2 t2=uTexel*2.2;
  float s00=lum(smp(sUv+vec2(-t2.x,-t2.y)).rgb),s10=lum(smp(sUv+vec2(0.,-t2.y)).rgb),s20=lum(smp(sUv+vec2(t2.x,-t2.y)).rgb);
  float s01=lum(smp(sUv+vec2(-t2.x,0.)).rgb),s21=lum(smp(sUv+vec2(t2.x,0.)).rgb);
  float s02=lum(smp(sUv+vec2(-t2.x,t2.y)).rgb),s12=lum(smp(sUv+vec2(0.,t2.y)).rgb),s22=lum(smp(sUv+vec2(t2.x,t2.y)).rgb);
  float gx=-s00-2.*s01-s02+s20+2.*s21+s22,gy=-s00-2.*s10-s20+s02+2.*s12+s22;
  float edge=smoothstep(.22,.9,length(vec2(gx,gy))*1.6);
  vec2 gp=sUv*vec2(uAspect,1.)*90.;
  float grid=max(smoothstep(.985,1.,abs(sin(gp.x*3.14159))),smoothstep(.985,1.,abs(sin(gp.y*3.14159))))*.07;
  float scanY=fract(uTime*.12+uPtr.y);
  float scanLine=smoothstep(.012,0.,abs(sUv.y-scanY))*.35;
  vec3 scan=mix(graded*.5,uB*.55,.4)+uA*(edge*1.05+grid+scanLine)+vec3(l)*.12;
  col=mix(col,scan,inside*.55*alpha);
  col+=uA*ring*.5;
  col+=vec3(1.,.92,.8)*ring*.12;

  // ---- composition: reveal sweep, feet fade, exit ----
  float rv=smoothstep(uReveal-.08,uReveal,1.-uv.y)*0.;
  float front=uReveal*1.12-(1.-uv.y)*1.;   // wipes from the top down
  float m=smoothstep(0.,.1,front);
  float hot=smoothstep(0.,.02,front)*(1.-smoothstep(.02,.1,front));
  col+=hot*uA*1.4;
  float feet=smoothstep(.02,.4,uv.y);
  float outA=(1.-uOut);
  float aOut=max(alpha,ring*step(.001,alpha+inside))*m*feet*outA;
  col*=mix(1.,.55,uOut);
  gl_FragColor=vec4(col,aOut);
}
`;

/* ───────────────────────── gold dust ───────────────────────── */
export const dustVert = /* glsl */ `
attribute vec3 aSeed; // x,y in 0..1, z depth 0..1
uniform float uTime,uScroll,uVelS,uPx,uAspectW,uAspectH;
uniform vec2 uPtr;
uniform sampler2D uFlow;
varying float vA;varying float vD;
void main(){
  float z=aSeed.z;
  vec2 p=aSeed.xy;
  p.y=fract(p.y+uTime*(.004+.014*z)*(.4+fract(aSeed.x*37.))+uScroll*(.2+z*.9));
  p.x=fract(p.x+sin(uTime*.07+aSeed.y*19.)*.01);
  vec2 sc=p;
  vec2 flow=(texture2D(uFlow,sc).rg-.5)*2.;
  sc+=flow*.05*(.4+z)+ (uPtr-.5)*(z-.5)*.03;
  vec2 world=(sc-.5)*vec2(uAspectW,uAspectH);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(world,(z-.5)*500.,1.);
  float focus=abs(z-.62);
  float size=(1.1+z*2.4)+focus*5.5;
  gl_PointSize=size*uPx;
  vA=(.25+.5*z)*mix(1.,.22,smoothstep(.1,.6,focus));
  vD=focus;
}
`;
export const dustFrag = /* glsl */ `
precision highp float;
uniform vec3 uA;
varying float vA;varying float vD;
void main(){
  vec2 c=gl_PointCoord-.5;
  float d=length(c)*2.;
  float soft=mix(.9,.15,smoothstep(0.,.5,vD));
  float a=smoothstep(1.,soft,d)*vA;
  if(a<.01)discard;
  gl_FragColor=vec4(uA*1.15+vec3(.1,.07,.04),a*.7);
}
`;

/* ───────────────────────── DOM-synced media planes ───────────────────────── */
export const mediaFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;varying vec2 vScreen;
uniform sampler2D uTex,uFlow;
uniform float uTime,uReveal,uHover,uVel,uDim,uTint;
uniform vec2 uMouse,uRes;
uniform vec3 uA;
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
  vec2 uv=vUv;
  vec2 flow=(texture2D(uFlow,vScreen).rg-.5)*2.;
  // pointer ripple (lens-like swelling) + flowmap displacement
  vec2 dm=(uv-uMouse)*vec2(uRes.x/uRes.y,1.);
  float rm=length(dm);
  float swell=exp(-rm*7.)*uHover;
  uv+= -normalize(dm+1e-5)*swell*.028 + flow*.012*uHover;
  float ca=.0006+abs(uVel)*.0016+swell*.002;
  vec3 c=vec3(texture2D(uTex,uv+vec2(ca,0.)).r,texture2D(uTex,uv).g,texture2D(uTex,uv-vec2(ca,0.)).b);
  // grade toward the stage palette without destroying the real screenshot
  float l=lum(c);
  c=mix(c,c*vec3(1.04,.98,.9),.5);
  c=mix(c,mix(vec3(l),uA*1.4*l,.35),uTint);
  c*=mix(1.,.62,uDim);
  // soft inner vignette + hairline
  vec2 e=min(vUv,1.-vUv);
  float edge=min(e.x*uRes.x,e.y*uRes.y);
  c*=mix(.78,1.,smoothstep(0.,160.,edge));
  c=mix(c,uA*1.1,(1.-smoothstep(0.,1.6,edge))*.55);
  // diagonal reveal wipe with a bright front
  float front=uReveal*1.5-(vUv.x*.55+(1.-vUv.y)*.45);
  float m=smoothstep(0.,.12,front);
  float hot=smoothstep(0.,.02,front)*(1.-smoothstep(.02,.14,front));
  c+=hot*uA*1.3;
  gl_FragColor=vec4(c,m);
}
`;

/* ───────────────────────── post ───────────────────────── */
export const postVert = /* glsl */ `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
export const postFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene;
uniform float uTime,uVel,uGlow;
uniform vec2 uRes;
${noise}
void main(){
  vec2 uv=vUv;
  vec2 c=uv-.5;
  float r2=dot(c,c);
  float ca=(.0007+abs(uVel)*.0028)*(.4+r2*3.);
  vec3 col;
  col.r=texture2D(tScene,uv+c*ca*2.).r;
  col.g=texture2D(tScene,uv).g;
  col.b=texture2D(tScene,uv-c*ca*2.).b;
  if(uGlow>.5){
    vec3 glow=vec3(0.);
    for(int i=0;i<10;i++){
      float a=float(i)*2.39996;float rad=sqrt(float(i)+.5)*.0042;
      vec3 s=texture2D(tScene,uv+vec2(cos(a),sin(a))*rad*vec2(1.,uRes.x/uRes.y)).rgb;
      glow+=max(s-.62,0.);
    }
    col+=glow*.07;
  }
  col*=1.-r2*.55;
  float g=hash(uv*uRes+fract(uTime)*91.7)-.5;
  col+=g*.028;
  gl_FragColor=vec4(col,1.);
}
`;
