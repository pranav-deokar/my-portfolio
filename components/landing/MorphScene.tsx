'use client';
import {useMemo,useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import * as THREE from 'three';

type V=[number,number,number];
const N=18000;
function makeShape(mode:number){
 let seed=12345+mode*197;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const pts:V[]=[];const push=(x:number,y:number,z:number)=>pts.push([x,y,z]);
 const line=(a:V,b:V,n=120)=>{for(let i=0;i<n;i++){const t=rand();push(a[0]+(b[0]-a[0])*t+(rand()-.5)*.025,a[1]+(b[1]-a[1])*t+(rand()-.5)*.025,a[2]+(b[2]-a[2])*t+(rand()-.5)*.025)}};
 const sphere=(c:V,r:number,n=650)=>{for(let i=0;i<n;i++){const a=rand()*Math.PI*2,u=rand()*2-1,s=Math.sqrt(1-u*u);push(c[0]+r*s*Math.cos(a),c[1]+r*u,c[2]+r*s*Math.sin(a))}};
 const box=(c:V,s:V,n=550)=>{for(let i=0;i<n;i++){const axis=Math.floor(rand()*3),v:V=[(rand()-.5)*s[0],(rand()-.5)*s[1],(rand()-.5)*s[2]];v[axis]=s[axis]*(rand()>.5?.5:-.5);push(c[0]+v[0],c[1]+v[1],c[2]+v[2])}};
 if(mode===0){
  const layers:V[][]=[[[-2,0,0]],[[-.8,-.95,0],[-.8,0,0],[-.8,.95,0]],[[.65,-1.35,0],[.65,-.45,0],[.65,.45,0],[.65,1.35,0]],[[2,0,0]]];
  layers.forEach((l,i)=>{l.forEach(c=>sphere(c,i===0||i===3?.31:.22,600));if(i<layers.length-1)l.forEach(a=>layers[i+1].forEach(b=>line(a,b,145)))});
 }else if(mode===1){
  for(const x of [-.95,.95]){
   for(let i=0;i<2200;i++){const a=rand()*Math.PI*2,z=(rand()-.5)*3.5;push(x+.3*Math.cos(a),-.35+.3*Math.sin(a),z)}
   sphere([x,-.35,-1.75],.3,300);sphere([x,-.35,1.75],.3,300);
   box([x,-.05,-1.48],[.35,.35,.42],250);
  }
  box([0,-.04,-.4],[2.2,.14,2.3],1300);box([0,.28,-.72],[.85,.48,.75],650);
  for(let i=0;i<1700;i++){const z=rand()*1.8;push((rand()-.5)*1.15,.05-z*.24,z)}
  box([0,.64,-.25],[.07,1,.07],250);box([0,1.05,-.25],[.42,.22,.2],350);
 }else if(mode===2){
  for(let k=0;k<4;k++){const x=-1.65+k*1.1;for(let l=0;l<3;l++){const y=-.7+l*.47;for(let i=0;i<600;i++){const a=rand()*Math.PI*2,r=.43*Math.sqrt(rand());push(x+r*Math.cos(a),y+(rand()-.5)*.035,r*Math.sin(a))}for(let i=0;i<350;i++){const a=rand()*Math.PI*2;push(x+.43*Math.cos(a),y+rand()*.22,.43*Math.sin(a))}}if(k<3){line([x+.48,-.05,0],[x+.62,-.05,0],170)}}
 }else{
  sphere([0,0,0],1.35,3600);
  for(let k=0;k<5;k++){const a=k*Math.PI*2/5,c:V=[2.03*Math.cos(a),2.03*Math.sin(a),.28*Math.sin(a*2)];sphere(c,.22,550);line([0,0,0],c,230)}
  for(let i=0;i<1300;i++){const t=rand()*Math.PI*2;push(1.8*Math.cos(t),.46*Math.sin(t),1.8*Math.sin(t))}
 }
 const out=new Float32Array(N*3);for(let i=0;i<N;i++){const v=pts[i%pts.length];out.set(v.map(x=>x+(rand()-.5)*.022),i*3)}return out
}
function Cloud({chapter,progress}:{chapter:number;progress:number}){
 const group=useRef<THREE.Group>(null);const cloud=useRef<THREE.Points>(null);
 const shapes=useMemo(()=>[0,1,2,3].map(makeShape),[]);
 const geometry=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(shapes[0].slice(),3));return g},[shapes]);
 const material=useMemo(()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:{value:0},uPixel:{value:1}},vertexShader:`uniform float uTime; uniform float uPixel; varying float vWarm; varying float vDepth; void main(){vec3 p=position; p += .013*sin(p.yzx*7.+uTime*.6);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(17.*uPixel/-m.z,1.6,4.2);vWarm=smoothstep(-1.7,1.7,-p.x+.25*sin(uTime+p.y));vDepth=clamp(1.-(-m.z-5.)*.11,.28,1.);}`,fragmentShader:`varying float vWarm;varying float vDepth;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.08,.5,d))*vDepth;vec3 c=mix(vec3(.35,.83,1.),vec3(1.,.76,.44),vWarm);gl_FragColor=vec4(c,a*.93);}`}),[]);
 useFrame((state,dt)=>{const a=geometry.attributes.position as THREE.BufferAttribute;const phase=THREE.MathUtils.clamp(progress*4-.5,0,3);const from=Math.floor(phase),to=Math.min(3,from+1);const mix=THREE.MathUtils.smoothstep(phase-from,.12,.88);const source=shapes[from],target=shapes[to];const k=1-Math.exp(-dt*8.5);for(let i=0;i<target.length;i++){const value=source[i]+(target[i]-source[i])*mix;a.array[i]+=(value-a.array[i])*k;}a.needsUpdate=true;material.uniforms.uTime.value=state.clock.elapsedTime;material.uniforms.uPixel.value=state.gl.getPixelRatio();if(group.current){const desired=Math.sin(progress*Math.PI*2)*.36+Math.sin(state.clock.elapsedTime*.3)*.13;group.current.rotation.y+=(desired+state.pointer.x*.22-group.current.rotation.y)*k*.3;group.current.rotation.x+=((chapter===1?.25:0)+state.pointer.y*.12-group.current.rotation.x)*0.06;}});
 return <group ref={group}><points ref={cloud} geometry={geometry} material={material} frustumCulled={false}/></group>
}
export default function MorphScene({chapter,progress}:{chapter:number;progress:number}){return <Canvas camera={{position:[0,0,6.15],fov:43}} dpr={[1,1.5]} gl={{alpha:true,antialias:false}}><Cloud chapter={chapter} progress={progress}/></Canvas>}
