'use client';
import {useMemo,useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import * as THREE from 'three';
const copper='#bd9054',base='#0e303a';
const lerp=THREE.MathUtils.lerp;
function Engine({progress,paused}:{progress:number;paused:boolean}){
 const assembly=useRef<THREE.Group>(null),packageRef=useRef<THREE.Group>(null),die=useRef<THREE.Group>(null),lid=useRef<THREE.Group>(null),signal=useRef<THREE.Group>(null);
 const routes=useMemo(()=>{const paths:THREE.Vector3[][]=[];for(let side=0;side<4;side++){for(let i=0;i<12;i++){const a=-.83+i*.151;const pts=[[a,.035,1.04],[a,.035,1.36],[a*1.42,.035,1.7+((i%3)*.11)],[a*1.42,.035,2.02]];const angle=side*Math.PI/2;paths.push(pts.map(([x,y,z])=>new THREE.Vector3(x*Math.cos(angle)+z*Math.sin(angle),y,z*Math.cos(angle)-x*Math.sin(angle))))}}return paths},[]);
 const traces=useMemo(()=>{const coords:number[]=[];for(const path of routes)for(let i=0;i<path.length-1;i++)coords.push(...path[i].toArray(),...path[i+1].toArray());const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));return g},[routes]);
 const material=useMemo(()=>new THREE.MeshStandardMaterial({color:'#e3ae6a',emissive:'#e49b39',emissiveIntensity:2.5,roughness:.35,metalness:.35}),[]);
 const mats=useMemo(()=>({pin:new THREE.MeshStandardMaterial({color:copper,metalness:.7,roughness:.32}),chip:new THREE.MeshStandardMaterial({color:'#14222b',metalness:.48,roughness:.35}),cell:new THREE.MeshStandardMaterial({color:'#49738a',metalness:.7,roughness:.25,emissive:'#143a49',emissiveIntensity:.5})}),[]);
 useFrame((state,dt)=>{
  const t=state.clock.elapsedTime, q=THREE.MathUtils.clamp(progress,0,1);
  const explode=Math.sin(Math.PI*THREE.MathUtils.smoothstep(q,.05,.85));
  const k=Math.min(dt,.05),d=(a:number,b:number,s=4)=>THREE.MathUtils.damp(a,b,s,k);
  if(assembly.current){assembly.current.rotation.y=d(assembly.current.rotation.y,-.35+q*1.15+(paused?0:state.pointer.x*.24));assembly.current.rotation.z=d(assembly.current.rotation.z,paused?0:state.pointer.y*.08);assembly.current.position.y=d(assembly.current.position.y,-.42+q*.15);}
  if(packageRef.current)packageRef.current.position.y=d(packageRef.current.position.y,.15+explode*.30);
  if(die.current)die.current.position.y=d(die.current.position.y,.31+explode*.95);
  if(lid.current){lid.current.position.y=d(lid.current.position.y,.56+explode*1.85);lid.current.rotation.y=d(lid.current.rotation.y,explode*.13);lid.current.scale.setScalar(d(lid.current.scale.x,1-explode*.10));}
  const camera=state.camera;camera.position.x=d(camera.position.x,4.2-q*5.0,3);camera.position.y=d(camera.position.y,4.3+Math.sin(q*Math.PI)*1.5,3);camera.position.z=d(camera.position.z,6.1-q*.8,3);camera.lookAt(0,.45+explode*.25,0);
  if(signal.current)signal.current.children.forEach((mesh,i)=>{const path=routes[i*3%routes.length];const f=paused?.55:((t*.40+i*.143)%1);const segment=Math.min(2,Math.floor(f*3));mesh.position.copy(path[segment]).lerp(path[segment+1],f*3-segment);mesh.position.y=.085});
 });
 return <>
  <ambientLight intensity={.8}/><hemisphereLight args={['#9dbedb','#211810',1.7]}/>
  <directionalLight color="#ffd29b" position={[3,5,2]} intensity={3.4}/><directionalLight color="#75b9e4" position={[-5,2,-2]} intensity={2.6}/>
  <pointLight color="#efb56a" position={[0,2.8,0]} intensity={12} distance={6}/>
  <group ref={assembly}>
   <mesh position={[0,-.085,0]}><boxGeometry args={[4.45,.17,4.45]}/><meshStandardMaterial color={base} metalness={.33} roughness={.55}/></mesh>
   <mesh position={[0,.012,0]}><boxGeometry args={[4.34,.023,4.34]}/><meshStandardMaterial color="#142e36" metalness={.45} roughness={.64}/></mesh>
   <lineSegments geometry={traces}><lineBasicMaterial color={copper} transparent opacity={.85}/></lineSegments>
   {[-1,1].flatMap(x=>[-1,1].map(z=><group key={x+':'+z} position={[x*1.96,.05,z*1.96]}><mesh rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.085,.14,24]}/><meshStandardMaterial color="#d3af75" metalness={.65} roughness={.32} side={THREE.DoubleSide}/></mesh><mesh position={[0,-.012,0]}><cylinderGeometry args={[.07,.07,.025,18]}/><meshBasicMaterial color="#080c10"/></mesh></group>))}
   {[0,1,2,3].map(side=><group key={side} rotation={[0,side*Math.PI/2,0]}>{Array.from({length:7},(_,i)=><group key={i} position={[-1.05+i*.35,.09,1.86]}><mesh><boxGeometry args={[.21,.12,.16]}/><primitive object={mats.chip} attach="material"/></mesh>{[-1,1].map(s=><mesh key={s} position={[s*.105,0,0]}><boxGeometry args={[.035,.09,.17]}/><primitive object={mats.pin} attach="material"/></mesh>)}</group>)}</group>)}
   <group ref={packageRef} position={[0,.15,0]}><mesh><boxGeometry args={[2.08,.13,2.08]}/><meshStandardMaterial color="#17434a" roughness={.55} metalness={.3}/></mesh>{[0,1,2,3].map(s=><group key={s} rotation={[0,s*Math.PI/2,0]}>{Array.from({length:20},(_,i)=><mesh key={i} position={[-.91+i*.096,-.045,1.07]}><boxGeometry args={[.051,.08,.18]}/><primitive attach="material" object={mats.pin}/></mesh>)}</group>)}</group>
   <group ref={die} position={[0,.31,0]}><mesh><boxGeometry args={[1.49,.10,1.49]}/><meshStandardMaterial color="#bb9865" metalness={.65} roughness={.25}/></mesh>{Array.from({length:16},(_,i)=><mesh key={i} position={[(i%4-1.5)*.35,.067,(Math.floor(i/4)-1.5)*.35]}><boxGeometry args={[.31,.035,.31]}/><primitive attach="material" object={mats.cell}/></mesh>)}</group>
   <group ref={lid} position={[0,.56,0]}><mesh><boxGeometry args={[1.94,.19,1.94]}/><meshStandardMaterial color="#667781" roughness={.27} metalness={.8}/></mesh><mesh position={[0,.103,0]}><boxGeometry args={[1.69,.025,1.69]}/><meshStandardMaterial color="#283b45" roughness={.37} metalness={.63}/></mesh>{Array.from({length:9},(_,i)=><mesh key={i} position={[-.70+i*.175,.15,0]}><boxGeometry args={[.065,.11,1.45]}/><meshStandardMaterial color="#84949b" roughness={.30} metalness={.7}/></mesh>)}</group>
   <group ref={signal}>{Array.from({length:16},(_,i)=><mesh key={i} material={material}><sphereGeometry args={[.033,8,8]}/></mesh>)}</group>
  </group>
 </>;
}
export default function EngineScene({progress,paused}:{progress:number;paused:boolean}){return <Canvas camera={{position:[4.2,4.3,6.1],fov:39,near:.1,far:50}} dpr={[1,1.5]} frameloop={paused?'demand':'always'} gl={{alpha:true,antialias:true}}><Engine progress={progress} paused={paused}/></Canvas>}
