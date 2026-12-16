'use client';
import {useEffect,useRef} from 'react';

/* One optical compositor for all real photographs and application screenshots.
   DOM images remain the source of truth and accessible fallback. */
export default function OpticalFilm(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
 const canvas=ref.current;if(!canvas||matchMedia('(prefers-reduced-motion:reduce), (pointer:coarse)').matches)return;
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});if(!gl)return;
 const make=(type:number,source:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}return s};
 const vs=make(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
 const fs=make(gl.FRAGMENT_SHADER,`
 precision mediump float;
 uniform sampler2D tex; uniform vec2 viewport; uniform vec4 rect; uniform vec4 crop; uniform vec2 mouse; uniform vec2 wake; uniform float power; uniform float clock; uniform vec4 uvTransform; uniform float styleMode;
 void main(){
 vec2 pt=vec2(gl_FragCoord.x,viewport.y-gl_FragCoord.y);
 vec2 uv=(pt-rect.xy)/rect.zw;
 if(pt.x<crop.x||pt.y<crop.y||pt.x>crop.z||pt.y>crop.w||uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){gl_FragColor=vec4(0.);return;}
 vec2 d=(pt-mouse)/max(1.,min(rect.z,rect.w));vec2 w=(pt-wake)/max(1.,min(rect.z,rect.w));
 float radius=length(d), lens=1.-smoothstep(.065,.28,radius);float tail=1.-smoothstep(.06,.24,length(w));
 vec2 dir=d/(radius+.05); vec2 warped=uv+dir*(lens*.016+sin(radius*64.-clock*7.)*.006*lens)*power+vec2(-dir.y,dir.x)*tail*.005*power;
 vec2 shift=dir*lens*.0015*power;warped=warped*uvTransform.xy+uvTransform.zw;vec3 color=vec3(texture2D(tex,clamp(warped+shift,0.,1.)).r,texture2D(tex,clamp(warped,0.,1.)).g,texture2D(tex,clamp(warped-shift,0.,1.)).b);if(styleMode>.5){float lum=dot(color,vec3(.2126,.7152,.0722));color=mix(vec3(lum),color,.58);color=clamp((color-.5)*1.13+.5,0.,1.)*.76;}
 color+=vec3(.14,.075,.02)*lens*power*.45;
 float scan=sin(pt.y*.75+clock*7.)*.018+sin(radius*95.-clock*4.)*.025;
 color+=vec3(.8,.54,.28)*scan*lens*power;
 float edge=smoothstep(0.,.025,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
 gl_FragColor=vec4(color,clamp((lens+tail*.30)*power*edge,0.,1.));
 }`);
 if(!vs||!fs)return;const program=gl.createProgram()!;gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;gl.useProgram(program);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const attr=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 const u=(name:string)=>gl.getUniformLocation(program,name);const loc={viewport:u('viewport'),rect:u('rect'),crop:u('crop'),mouse:u('mouse'),wake:u('wake'),power:u('power'),clock:u('clock'),tex:u('tex'),uvTransform:u('uvTransform'),styleMode:u('styleMode')};gl.uniform1i(loc.tex,0);
 const cache=new Map<string,WebGLTexture>();let pointer={x:-999,y:-999};let mouse={...pointer},wake={...pointer};let target:HTMLImageElement|null=null;let strength=0;let frame=0;let dirty=true;let last=0;
 const move=(e:PointerEvent)=>{if(e.pointerType==='touch')return;pointer={x:e.clientX,y:e.clientY};const el=document.elementFromPoint(e.clientX,e.clientY);const host=el?.closest('[data-optical-host]');const img=host?.querySelector<HTMLImageElement>('img[data-optical]');target=img||null;dirty=true};
 const leave=()=>{target=null;dirty=true};const scrollTarget=()=>{const el=document.elementFromPoint(pointer.x,pointer.y);target=el?.closest('[data-optical-host]')?.querySelector<HTMLImageElement>('img[data-optical]')||null;dirty=true};const size=()=>{const d=Math.min(devicePixelRatio,1.5);canvas.width=Math.round(innerWidth*d);canvas.height=Math.round(innerHeight*d);gl.viewport(0,0,canvas.width,canvas.height);dirty=true};
 const texture=(img:HTMLImageElement)=>{const key=img.currentSrc||img.src;if(cache.has(key))return cache.get(key);if(!img.complete||!img.naturalWidth||new URL(key,location.href).origin!==location.origin)return undefined;const t=gl.createTexture();if(!t)return;try{gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);cache.set(key,t);return t}catch{gl.deleteTexture(t);return undefined}};
 let current:HTMLImageElement|null=null;
 const draw=(now:number)=>{frame=requestAnimationFrame(draw);if(document.hidden)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;const k=1-Math.exp(-dt*14);const slow=1-Math.exp(-dt*4);
 if(target&&target!==current){current=target;mouse={...pointer};wake={...pointer};strength=0}
 const film=document.getElementById('systems');if(film){const b=film.getBoundingClientRect();if(b.top<innerHeight*.8&&b.bottom>innerHeight*.2)target=null;}strength+=( (target?1:0)-strength)*k;
 if(strength<.008&&!target){if(dirty){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);dirty=false}current=null;return}
 mouse.x+=(pointer.x-mouse.x)*k;mouse.y+=(pointer.y-mouse.y)*k;wake.x+=(mouse.x-wake.x)*slow;wake.y+=(mouse.y-wake.y)*slow;dirty=true;
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(!current||!current.isConnected)return;
 const t=texture(current);if(!t)return;const r=current.getBoundingClientRect();const fit=getComputedStyle(current).objectFit;let x=r.left,y=r.top,w=r.width,h=r.height;let ux=1,uy=1,ox=0,oy=0;
 if(fit==='contain'){const scale=Math.min(w/current.naturalWidth,h/current.naturalHeight);const iw=current.naturalWidth*scale,ih=current.naturalHeight*scale;x+=(w-iw)/2;y+=(h-ih)/2;w=iw;h=ih}
 else if(fit==='cover'){const scale=Math.max(w/current.naturalWidth,h/current.naturalHeight);ux=w/(current.naturalWidth*scale);uy=h/(current.naturalHeight*scale);ox=(1-ux)/2;oy=(1-uy)/2}
 if(w<1||h<1)return;const clip=current.closest('[data-optical-clip]')?.getBoundingClientRect()||r;const d=canvas.width/innerWidth;const l=Math.max(0,clip.left,x),top=Math.max(0,clip.top,y),right=Math.min(innerWidth,clip.right,x+w),bottom=Math.min(innerHeight,clip.bottom,y+h);if(right<=l||bottom<=top)return;
 gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform2f(loc.viewport,canvas.width,canvas.height);gl.uniform4f(loc.rect,x*d,y*d,w*d,h*d);gl.uniform4f(loc.crop,l*d,top*d,right*d,bottom*d);gl.uniform2f(loc.mouse,mouse.x*d,mouse.y*d);gl.uniform2f(loc.wake,wake.x*d,wake.y*d);gl.uniform4f(loc.uvTransform,ux,uy,ox,oy);gl.uniform1f(loc.styleMode,fit==='cover'?1:0);gl.uniform1f(loc.power,strength);gl.uniform1f(loc.clock,now*.001);gl.drawArrays(gl.TRIANGLES,0,6);
 };
 size();window.addEventListener('resize',size);window.addEventListener('scroll',scrollTarget,{passive:true});window.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerleave',leave);window.addEventListener('blur',leave);frame=requestAnimationFrame(draw);
 return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',size);window.removeEventListener('scroll',scrollTarget);window.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',leave);window.removeEventListener('blur',leave);cache.forEach(t=>gl.deleteTexture(t));gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs)};
 },[]);
 return <canvas ref={ref} aria-hidden="true" style={{position:'fixed',inset:0,width:'100%',height:'100%',pointerEvents:'none',zIndex:12}}/>;
}
