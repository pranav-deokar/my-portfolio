'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useRef } from 'react';
import type { Group } from 'three';
type Vec=[number,number,number];
function Box({pos,size,color,metal=0,rotation=[0,0,0]}:{pos:Vec;size:Vec;color:string;metal?:number;rotation?:Vec}){return <mesh position={pos} rotation={rotation} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={.38}/></mesh>}
function Tube({pos,length,radius,color,rotation=[Math.PI/2,0,0]}:{pos:Vec;length:number;radius:number;color:string;rotation?:Vec}){return <mesh position={pos} rotation={rotation} castShadow><cylinderGeometry args={[radius,radius,length,32]}/><meshStandardMaterial color={color} roughness={.48} metalness={.25}/></mesh>}
function Boat({exploded}:{exploded:boolean}){
 const lift=exploded?.85:0;const group=useRef<Group>(null);useFrame((_,dt)=>{if(group.current)group.current.position.y+=(0-group.current.position.y)*Math.min(1,dt*5)});
 return <group ref={group}>
 {[-1,1].map(x=><group key={x}><Tube pos={[x,-.23,0]} length={3.7} radius={.31} color="#bdc8ca"/><mesh position={[x,-.23,1.85]}><sphereGeometry args={[.31,24,16]}/><meshStandardMaterial color="#c4cdd0"/></mesh><mesh position={[x,-.23,-1.85]}><sphereGeometry args={[.31,24,16]}/><meshStandardMaterial color="#c4cdd0"/></mesh><Tube pos={[x,-.12-lift*.4,-1.75-lift*.5]} length={.48} radius={.18} color="#df944e"/><Tube pos={[x,-.12-lift*.4,-2.02-lift*.5]} length={.22} radius={.09} color="#1d495c"/></group>)}
 <Box pos={[0,.06,-.5]} size={[2.26,.16,2.55]} color="#516c74" metal={.5}/>
 <Box pos={[0,.23+lift*.7,-.8]} size={[.84,.34,.82]} color="#253b45"/>
 <Box pos={[-.65,.28+lift,-.95]} size={[.45,.48,.8]} color="#e2aa68"/>
 <Box pos={[.7,.28+lift,-.95]} size={[.48,.36,.65]} color="#152d39"/>
 <group position={[0,.1+lift*.5,.95]} rotation={[-.37,0,0]}><Box pos={[0,0,0]} size={[1.12,.12,1.95]} color="#263f49"/><Box pos={[-.59,.12,0]} size={[.08,.2,2.02]} color="#a9b9bd"/><Box pos={[.59,.12,0]} size={[.08,.2,2.02]} color="#a9b9bd"/>{Array.from({length:12},(_,i)=><Box key={i} pos={[0,.085,-.9+i*.16]} size={[1.08,.08,.045]} color="#b97b40"/>)}</group>
 <Box pos={[0,.4+lift*.6,-.34]} size={[.07,.73,.07]} color="#b3c2c6"/>
 <Box pos={[0,.8+lift*.6,-.34]} size={[.36,.2,.16]} color="#172d36"/>
 <mesh position={[0,.8+lift*.6,-.235]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.069,.069,.055,24]}/><meshStandardMaterial color="#9ae1f0" metalness={.6} roughness={.16}/></mesh>
 </group>
}
function Transformer({exploded}:{exploded:boolean}){const e=exploded?.7:0;return <group><Box pos={[0,-.65,0]} size={[2.7,.13,1.65]} color="#506773"/><Box pos={[0,-.05,0]} size={[1.65,1.15,1.1]} color="#536e76" metal={.5}/>{[-1,1].map(side=><group key={side}>{Array.from({length:8},(_,i)=><Box key={i} pos={[side*(1.05+e),-.06,-.49+i*.14]} size={[.36,.96,.06]} color="#a3aeb0" metal={.6}/>)}</group>)}{[-.55,0,.55].map(x=><group key={x} position={[x,.58+e,0]}><Tube pos={[0,.22,0]} length={.45} radius={.09} color="#d7ab73" rotation={[0,0,0]}/>{[.07,.17,.27,.37].map(y=><Tube key={y} pos={[0,y,0]} length={.05} radius={.17} color="#d7ab73" rotation={[0,0,0]}/>)}</group>)}<Box pos={[1.65+e,-.12,0]} size={[.62,.55,.5]} color="#233e4b"/><Box pos={[1.65+e,.18,0]} size={[.34,.05,.36]} color="#de994e"/><Tube pos={[1.65+e,.38,0]} length={.38} radius={.035} color="#d5e7e9" rotation={[0,0,0]}/></group>}
export default function EngineeringScene({project,exploded}:{project:string;exploded:boolean}){return <Canvas camera={{position:[4.8,3.4,5.1],fov:40}} dpr={[1,1.5]} gl={{antialias:true,alpha:true}} onCreated={({gl})=>gl.setClearColor('#0d2430',0)}><ambientLight intensity={1.4}/><directionalLight position={[-4,6,5]} color="#ffc17d" intensity={3}/><directionalLight position={[5,2,-3]} color="#78bfd6" intensity={2.4}/>{project==='grid'?<Transformer exploded={exploded}/>:<Boat exploded={exploded}/>}<gridHelper args={[9,18,'#3e6878','#254652']} position={[0,-.66,0]}/><OrbitControls enablePan={false} minDistance={3.1} maxDistance={10} maxPolarAngle={Math.PI*.48}/></Canvas>}
