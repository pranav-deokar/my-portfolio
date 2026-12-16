'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {useTexture} from '@react-three/drei';
import * as THREE from 'three';
import {Suspense} from 'react';

const amber=new THREE.Color('#ffc281'),blue=new THREE.Color('#9ad3e5');
const photo='/profile.jpeg';
function PortraitPoints({paused}:{paused:boolean}){
 const [geometry,setGeometry]=useState<THREE.BufferGeometry|null>(null);
 const group=useRef<THREE.Group>(null);
 const pointer=useRef({x:0,y:0,inside:0});const cursor=useMemo(()=>new THREE.Vector2(),[]);const trail=useMemo(()=>new THREE.Vector2(),[]);const gl=useThree(s=>s.gl);
 useEffect(()=>{const el=gl.domElement;const move=(e:PointerEvent)=>{if(e.pointerType==='touch')return;const r=el.getBoundingClientRect();pointer.current={x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2,inside:1}};const leave=()=>{pointer.current.inside=0};el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);return()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave)}},[gl]);
 const mat=useMemo(()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},pixel:{value:1},mouse:{value:new THREE.Vector2()},trail:{value:new THREE.Vector2()},strength:{value:0},aspect:{value:1}},vertexShader:`
 attribute float tone; attribute float warm; varying float lightness; varying float warmth; varying float glow; uniform float time; uniform float pixel; uniform vec2 mouse; uniform vec2 trail; uniform float strength; uniform float aspect;
 void main(){
 vec3 p=position; p.x+=sin(p.y*4.+time*.75)*.009; p.z+=cos(p.x*5.+p.y*3.+time*.8)*.019;
 vec4 mv=modelViewMatrix*vec4(p,1.);vec4 clip=projectionMatrix*mv;vec2 ndc=clip.xy/clip.w;
 vec2 d=(ndc-mouse)*vec2(aspect,1.);vec2 td=(ndc-trail)*vec2(aspect,1.);
 float dist=length(d);float influence=(1.-smoothstep(.035,.30,dist))*strength;float wake=(1.-smoothstep(.04,.27,length(td)))*strength;
 vec2 direction=d/(dist+.025);float ripple=sin(dist*54.-time*8.+tone*4.)*.035;
 mv.xy+=direction*(.40*influence+ripple*influence)+vec2(-direction.y,direction.x)*wake*.085;
 mv.z+=influence*(.40+tone*.22)+wake*.10;
 gl_Position=projectionMatrix*mv;gl_PointSize=clamp((7.2+tone*6.+influence*5.)*pixel/-mv.z,.9,3.9);lightness=tone;warmth=warm;glow=influence*.8+wake*.2;
 }`,
 fragmentShader:`varying float lightness;varying float warmth;varying float glow;void main(){float r=length(gl_PointCoord-.5);float a=1.-smoothstep(.17,.5,r);vec3 cool=vec3(.35,.73,.91);vec3 gold=vec3(1.,.69,.38);vec3 c=mix(cool,gold,warmth);c=mix(c,vec3(1.,.96,.88),lightness*.58);c=mix(c,vec3(1.,.82,.55),glow*.82);gl_FragColor=vec4(c*(.42+lightness*.82+glow*.32),a*(.48+.49*lightness));}`}),[]);
 useEffect(()=>{
  let live=true;const im=new Image();
  im.onload=()=>{if(!live)return;const c=document.createElement('canvas');c.width=220;c.height=280;const ctx=c.getContext('2d');if(!ctx)return;
   // The mask is traced from the existing, verified 1200 x 1600 portrait; not a generated face.
   const ox=355,oy=350,cw=515,ch=655,scaleX=220/cw,scaleY=280/ch;
   const polygon=[[498,432],[505,401],[535,385],[578,372],[619,382],[654,398],[665,423],[663,481],[674,504],[665,544],[651,572],[656,603],[706,617],[764,634],[795,669],[819,736],[842,813],[839,868],[843,899],[823,927],[775,953],[721,980],[650,1005],[580,1010],[487,985],[401,977],[380,951],[380,900],[385,852],[396,786],[406,716],[428,676],[467,651],[516,630],[538,615],[534,590],[519,558],[499,534],[497,504],[510,490],[500,459]];
   ctx.beginPath();polygon.forEach(([x,y],i)=>{const a=(x-ox)*scaleX,b=(y-oy)*scaleY;i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.closePath();ctx.clip();
   ctx.drawImage(im,ox,oy,cw,ch,0,0,220,280);
   const rgba=ctx.getImageData(0,0,220,280).data;
   const pos:number[]=[],tone:number[]=[],warm:number[]=[];
   for(let y=0;y<280;y++)for(let x=0;x<220;x++){const j=(y*220+x)*4;if(rgba[j+3]<120)continue;const l=(.2126*rgba[j]+.7152*rgba[j+1]+.0722*rgba[j+2])/255;const t=Math.pow(l,.63);const jitter=Math.sin(x*127.1+y*311.7)*43758.5453;const dx=(jitter-Math.floor(jitter)-.5)*.65;const px=((x+dx)/220-.5)*3.5,py=(.5-(y+dx*.6)/280)*4.4;const head=y<113;const z=(head?Math.max(0,1-((x-105)/66)**2)*.38:.04)+t*.10;pos.push(px,py,z);tone.push(t);warm.push(THREE.MathUtils.clamp(.25+x/220*.65+(rgba[j]-rgba[j+2])/300,.05,1));}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('tone',new THREE.Float32BufferAttribute(tone,1));g.setAttribute('warm',new THREE.Float32BufferAttribute(warm,1));setGeometry(g);
  };im.src=photo;return()=>{live=false}
 },[]);
 useEffect(()=>()=>{geometry?.dispose()},[geometry]);useEffect(()=>()=>mat.dispose(),[mat]);
 useFrame((state,dt)=>{const k=Math.min(dt,.06);const m=pointer.current;const target=paused?0:m.inside;cursor.x=THREE.MathUtils.damp(cursor.x,m.x,16,k);cursor.y=THREE.MathUtils.damp(cursor.y,m.y,16,k);trail.x=THREE.MathUtils.damp(trail.x,cursor.x,4,k);trail.y=THREE.MathUtils.damp(trail.y,cursor.y,4,k);
 mat.uniforms.time.value=paused?0:state.clock.elapsedTime;mat.uniforms.pixel.value=state.gl.getPixelRatio();mat.uniforms.mouse.value.copy(cursor);mat.uniforms.trail.value.copy(trail);mat.uniforms.aspect.value=state.size.width/Math.max(1,state.size.height);mat.uniforms.strength.value=THREE.MathUtils.damp(mat.uniforms.strength.value,target,7,k);
 if(group.current){group.current.rotation.y=THREE.MathUtils.damp(group.current.rotation.y,target*cursor.x*.28,5,k);group.current.rotation.x=THREE.MathUtils.damp(group.current.rotation.x,target*-cursor.y*.10,5,k);group.current.position.x=THREE.MathUtils.damp(group.current.position.x,target*cursor.x*.075,5,k);}
 });
 return <group ref={group} position={[0,-.02,0]}>{geometry&&<points geometry={geometry} material={mat} frustumCulled={false}/>}</group>
}
function Dust(){const geo=useMemo(()=>{const g=new THREE.BufferGeometry();const p=[];let s=91;const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};for(let i=0;i<750;i++)p.push((rnd()-.5)*9,(rnd()-.5)*7,-2+rnd()*3);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return g},[]);const r=useRef<THREE.Points>(null);useFrame((s)=>{if(r.current)r.current.rotation.y=Math.sin(s.clock.elapsedTime*.08)*.1});useEffect(()=>()=>geo.dispose(),[geo]);return <points ref={r} geometry={geo}><pointsMaterial color="#ecc18d" size={.019} opacity={.45} transparent depthWrite={false}/></points>}
export function HeroScene({paused}:{paused:boolean}){return <Canvas camera={{position:[0,0,6.4],fov:43}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}} frameloop={paused?'demand':'always'}><PortraitPoints paused={paused}/>{!paused&&<Dust/>}</Canvas>}

const artwork=[
 {src:photo,label:'The person behind the work'},
 {src:'/evidence/aquasweep-front.webp',label:'AquaSweep: front conveyor'},
 {src:'/evidence/aquasweep-rear.webp',label:'AquaSweep: rear deck'}
];
function Frame({src,z,side}:{src:string;z:number;side:number}){
 const tex=useTexture(src);tex.colorSpace=THREE.SRGBColorSpace;const img=tex.image as HTMLImageElement | undefined;const aspect=(img?.naturalWidth || img?.width || 1)/(img?.naturalHeight || img?.height || 1);const h=aspect<1?2.6:2.1;const w=Math.min(3.5,h*aspect);
 return <group position={[side*3.95,1.85,z]} rotation={[0,side===1?-Math.PI/2:Math.PI/2,0]}>
 <mesh position={[0,0,-.035]}><boxGeometry args={[w+.18,h+.18,.13]}/><meshStandardMaterial color="#8f582e" metalness={.65} roughness={.36}/></mesh>
 <mesh><planeGeometry args={[w,h]}/><meshBasicMaterial map={tex} toneMapped={false}/></mesh>
 <mesh position={[0,h/2+.28,.16]}><boxGeometry args={[w*.7,.055,.13]}/><meshBasicMaterial color="#ffce92"/></mesh>
 </group>
}
function Room({progress}:{progress:number}){
 const camera=useThree(s=>s.camera);const target=useMemo(()=>new THREE.Vector3(0,1.8,-1),[]);const look=useMemo(()=>new THREE.Vector3(),[]);
 const wallMaterial=useMemo(()=>new THREE.MeshStandardMaterial({color:'#172b35',roughness:.86,metalness:.08}),[]);
 const floorMaterial=useMemo(()=>new THREE.MeshStandardMaterial({color:'#17252e',roughness:.58,metalness:.25}),[]);
 const n=Math.min(2,Math.max(0,progress*3));const z=1.4-n*6.5;
 useFrame((_,dt)=>{const side=Math.floor(n+.5)%2===0?-1:1;const cx=side*.45;camera.position.x=THREE.MathUtils.damp(camera.position.x,cx,3.5,dt);camera.position.z=THREE.MathUtils.damp(camera.position.z,z+2.9,3.5,dt);camera.position.y=THREE.MathUtils.damp(camera.position.y,1.72,3.5,dt);look.set(side*3.2,1.8,z-2.5);target.lerp(look,1-Math.exp(-dt*3.2));camera.lookAt(target)});
 return <>
 <ambientLight intensity={.75}/><hemisphereLight args={['#8ec6e2','#402719',1.6]}/>
 <fog attach="fog" args={['#09161f',10,29]}/>
 <mesh position={[0,-.09,-9]} rotation={[-Math.PI/2,0,0]} material={floorMaterial}><planeGeometry args={[8,40]}/></mesh>
 <mesh position={[0,4.2,-9]} rotation={[Math.PI/2,0,0]} material={wallMaterial}><planeGeometry args={[8,40]}/></mesh>
 {[-1,1].map(s=><group key={s}><mesh position={[s*4.07,2.1,-9]} rotation={[0,s===1?-Math.PI/2:Math.PI/2,0]} material={wallMaterial}><planeGeometry args={[40,4.2]}/></mesh><mesh position={[s*3.96,.09,-9]}><boxGeometry args={[.08,.18,40]}/><meshBasicMaterial color="#9d592a"/></mesh><mesh position={[s*3.93,3.98,-9]}><boxGeometry args={[.04,.035,40]}/><meshBasicMaterial color="#ffb77b"/></mesh></group>)}
 {Array.from({length:14},(_,i)=><group key={i} position={[0,0,5-i*2.8]}><mesh position={[0,4.13,0]}><boxGeometry args={[7.7,.1,.12]}/><meshStandardMaterial color="#263741" metalness={.7}/></mesh><mesh position={[0,4.03,0]}><boxGeometry args={[2.3,.045,.08]}/><meshBasicMaterial color="#d8e8f0"/></mesh><mesh position={[0,.015,0]}><boxGeometry args={[7.9,.015,.035]}/><meshBasicMaterial color="#35535d"/></mesh>{i%2===0&&<pointLight position={[0,3.65,0]} intensity={24} color={i%4===0?'#ffb36d':'#8eb6d6'} distance={8} decay={2}/>}</group>)}
 {artwork.map((a,i)=><Suspense key={a.src} fallback={null}><Frame src={a.src} z={-1.1-i*6.5} side={i%2===0?-1:1}/></Suspense>)}
 <mesh position={[0,2,-29]}><planeGeometry args={[8,4.2]}/><meshStandardMaterial color="#10212b"/></mesh>
 </>
}
export function GalleryScene({progress}:{progress:number}){return <Canvas camera={{position:[0,1.72,4.3],fov:66,near:.1,far:55}} dpr={[1,1.5]} gl={{antialias:true}} style={{background:'#09161f'}}><Room progress={progress}/></Canvas>}
