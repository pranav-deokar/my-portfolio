'use client';
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ArrowDown, Github, Linkedin, Mail, Menu, X, ChevronRight } from 'lucide-react';
import styles from './EditorialLab.module.css';
import { GithubLab } from './Atmosphere';
import EngineOpening,{IdentityStudio,ResearchStudio} from './EngineOpening';
import { ResumeMenu, Opening } from './Cinema';
import { ProjectWalk } from './Immersive';
import GithubActivity from './GithubActivity';
import MotionDirector,{Interlude} from './MotionDirector';
import { RecordStudio, ToolStudio, DocumentStudio, CopyContact } from './RecordStudio';

const gh='https://github.com/pranav-deokar';
const projects=[
 {id:'aqua',title:'AquaSweep',kind:'EDGE AI / ROBOTICS',year:'2026–27',desc:'An autonomous floating-waste collection prototype that connects computer vision, embedded control and physical retrieval.',stack:'YOLO11n · Raspberry Pi · ESP32 · Kotlin',metrics:[['90.53%','Detection precision'],['75 ms','Inference latency']],repo:'Aquasweep-FloatingWasteCollectionRobot-FirmwareAndSoftware',flow:['Camera','INT8 inference','Target selection','Motor control'],detail:'A lightweight quantized model runs on the edge. The Raspberry Pi communicates with an ESP32 over UART; the mobile interface provides manual and autonomous modes. Detection metrics are from the research evaluation, not a measured autonomous retrieval rate.'},
 {id:'fin',title:'FinPilot AI',kind:'APPLIED AI / SOFTWARE',year:'2026',desc:'A context-aware financial assistant combining tool selection, retrieval over user documents and a full-stack personal workspace.',stack:'Gemini · Next.js · PostgreSQL · pgvector · Zod',metrics:[['10','Agent tools'],['25','Application pages']],flow:['User query','Context + retrieval','Tool selection','Grounded response'],detail:'Document ingestion uses 1,200-character chunks with 200-character overlap, top-five retrieval above a 0.65 similarity threshold, and a five-tool-call limit per turn.',repo:'Agentic-AI-Finance-Advisory-Agent',live:'https://finpilot.pranavdeokar.in'},
 {id:'grid',title:'Transformer intelligence',kind:'ML / INTERNET OF THINGS',year:'2026',desc:'A sensor-to-dashboard system for transformer fault classification and interpretable alerts.',stack:'Python · FastAPI · scikit-learn · ESP32 · React',metrics:[['6','Sensor features'],['5','REST endpoints']],flow:['ESP32','FastAPI','Decision tree','Dashboard'],detail:'Classifies sensor readings and applies checks for five fault types. The OpenRouter integration generates explanations, with a fallback when the API fails.',repo:'transformer-fault-prediction'},
 {id:'atom',title:'AtomQuest',kind:'FULL-STACK / ANALYTICS',year:'2026',desc:'A workforce goal-management platform with approval workflows, audit history and organizational analytics.',stack:'React · Supabase · PostgreSQL · RLS',metrics:[['3','User roles'],['4','Review windows']],flow:['Employee','Manager review','Approval','Analytics'],detail:'Built for AtomQuest Hackathon 1.0. Structured quarterly check-ins, shared goals, validation and audit trails support the employee-to-manager-to-admin workflow.',repo:'AtomQuest-Goal-Intelligence-Platform',live:'https://atom-quest-goal-intelligence-platfo.vercel.app/'}
];
type Item={id:string;title:string;description?:string;abstract?:string;image_url?:string;images?:string[];github_url?:string;live_url?:string;pdf_url?:string;certificate_url?:string;url?:string;platform?:string;visible?:boolean;featured?:boolean};
function safeUrl(s?:string){if(!s)return undefined;try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:undefined}catch{return undefined}}
function Reveal({children}:{children:React.ReactNode}){const reduce=useReducedMotion();return <motion.div initial={reduce?false:{opacity:0,y:22}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={{duration:.65}}>{children}</motion.div>}
export default function EditorialLab(){
 const [data,setData]=useState<Record<string,Item[]>>({});const [menu,setMenu]=useState(false);const [progress,setProgress]=useState(0);
 useEffect(()=>{const ac=new AbortController();const names=['projects','research','certifications','achievements','socials'];Promise.all(names.map(async name=>{try{const res=await fetch('/api/'+name,{signal:ac.signal});const arr=await res.json();return [name,Array.isArray(arr)?arr:[]] as const}catch{return [name,[]] as const}})).then(entries=>{if(!ac.signal.aborted)setData(Object.fromEntries(entries))});return()=>ac.abort()},[]);
 useEffect(()=>{const update=()=>setProgress(window.scrollY/Math.max(1,document.documentElement.scrollHeight-window.innerHeight));window.addEventListener('scroll',update,{passive:true});update();return()=>window.removeEventListener('scroll',update)},[]);
 const links=[['work','Work'],['about','About'],['research','Research'],['experience','Experience'],['skills','Skills'],['credentials','Credentials'],['github','GitHub'],['contact','Contact']];
 return <main className={styles.lab} id="home">
 <Opening/>
 <MotionDirector/>
 <a className={styles.skip} href="#work">Skip to work</a>
 <div className={styles.progress} style={{transform:'scaleX('+progress+')'}}/>
 <header className={styles.nav}><a className={styles.brand} href="#home">PD<span>.</span></a><nav className={menu?styles.open:styles.navLinks} aria-label="Main navigation">{links.map(([id,label])=><a key={id} href={'#'+id} onClick={()=>setMenu(false)}>{label}</a>)}</nav><ResumeMenu/><button className={styles.menu} onClick={()=>setMenu(!menu)} aria-label={menu?'Close menu':'Open menu'} aria-expanded={menu}>{menu?<X/>:<Menu/>}</button></header>
 <EngineOpening/>
 <ProjectWalk projects={projects} items={data.projects||[]}/>
 <Interlude/>
 <IdentityStudio/>
 <section className={styles.section} aria-label="Project archive"> <details className={styles.archive}><summary>Additional projects from my portfolio</summary>{(data.projects||[]).filter(p=>!(/aqua|finpilot|transformer|atomquest|nexus/i.test(p.title))).map(p=><div className={styles.archiveRow} key={p.id}><div><h3>{p.title}</h3><p>{p.description}</p></div>{safeUrl(p.github_url)&&<a href={safeUrl(p.github_url)} target="_blank" rel="noreferrer">Source <ArrowUpRight size={16}/></a>}{safeUrl(p.live_url)&&<a href={safeUrl(p.live_url)} target="_blank" rel="noreferrer">Demo <ArrowUpRight size={16}/></a>}</div>)}<a href={gh+'?tab=repositories'} target="_blank" rel="noreferrer">All repositories <ArrowUpRight size={16}/></a></details></section>
 <section id="research" className={styles.section}><Reveal><div className={styles.kicker}>04 / RESEARCH LAB</div><h2>Evidence, not<br/><em>assumptions.</em></h2></Reveal><div className={styles.research}><div><div className={styles.eyebrow}>ACCEPTED / ICIP 2027 · ORAL PRESENTATION</div><h3>AquaSweep: Detection-to-Retrieval Analysis and Domain Adaptation for Floating-Waste Collection</h3><p>VIT Pune · 25–27 February 2027 · Sensors and IoT track. The paper examines lightweight floating-waste detection and the connection between detection and retrieval.</p><p className={styles.stack}>Model evaluation · YOLO11n · Edge inference</p><p className={styles.detail}>Accepted for presentation; not represented as already published.</p></div><ResearchStudio/></div>{(data.research||[]).filter(r=>!/aquasweep|aqua sweep/i.test(r.title)).map(r=><div className={styles.archiveRow} key={r.id}><div><h3>{r.title}</h3><p>{r.abstract}</p></div>{safeUrl(r.pdf_url)&&<a href={safeUrl(r.pdf_url)} target="_blank" rel="noreferrer">Read <ArrowUpRight size={16}/></a>}</div>)}</section>
 <RecordStudio achievements={data.achievements||[]}/>
 <ToolStudio/>
 <DocumentStudio items={[...(data.achievements||[]),...(data.certifications||[])]}/>
 <div id="github" className={styles.githubUnified}><GithubActivity/><GithubLab/></div>
 <footer id="contact" className={styles.contact}><div className={styles.closingAtmosphere} aria-hidden="true"><div/><div/></div><div className={styles.kicker}>09 / ESTABLISH CONNECTION</div><h2>Let's build<br/><em>something useful.</em></h2><p>Open to AI/ML, data analytics, data science and AI-native software engineering opportunities.</p><a className={styles.email} href="mailto:pranavdeokar6@gmail.com">pranavdeokar6@gmail.com <ArrowUpRight/></a><div className={styles.social}><a href={gh} target="_blank" rel="noreferrer"><Github size={19}/> GitHub</a><a href="https://www.linkedin.com/in/pranav-deokar" target="_blank" rel="noreferrer"><Linkedin size={19}/> LinkedIn</a><CopyContact/>{(data.socials||[]).filter(s=>s.visible&&safeUrl(s.url)&&!['github','linkedin','email','mail'].includes((s.platform||'').toLowerCase())).map(s=><a key={s.id} href={safeUrl(s.url)} target="_blank" rel="noreferrer">{s.platform} <ArrowUpRight size={16}/></a>)}</div><div className={styles.end}><span>© {new Date().getFullYear()} PRANAV BALASAHEB DEOKAR</span><a href="#home">BACK TO TOP ↑</a></div></footer>
 </main>
}
