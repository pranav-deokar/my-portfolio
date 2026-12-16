'use client';
import { useEffect,useRef,useState } from 'react';
import { ArrowUpRight, ArrowRight, Play, Pause, Github } from 'lucide-react';
import styles from './Atmosphere.module.css';

export function Portrait(){
 const ref=useRef<HTMLCanvasElement>(null);
 const [paused,setPaused]=useState(false);const [ready,setReady]=useState(false);
 useEffect(()=>{
  const canvas=ref.current;if(!canvas)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const image=new Image();let frame=0,active=true,visible=true,w=1,h=1,px=0,py=0;
  let points:{x:number;y:number;z:number;l:number;r:number;g:number;b:number}[]=[];
  const draw=(now:number)=>{ctx.clearRect(0,0,w,h);const t=motion.matches||paused?0:now/1000;
   const scale=Math.min(w/140,h/170)*.91;const cx=w*.5,cy=h*.49;
   const sway=motion.matches||paused?0:Math.sin(t*.36)*.055+px*.12;
   for(const p of points){const x=(p.x-70)*scale,y=(p.y-85)*scale,z=p.z*scale;
    const xx=x*Math.cos(sway)+z*Math.sin(sway);const yy=y+z*py*.035;const f=1+Math.sin(t*.6+p.x*.045+p.y*.033)*.1;
    ctx.fillStyle='rgba('+p.r+','+p.g+','+p.b+','+Math.min(.94,(.18+p.l*.77)*f)+')';
    const size=Math.max(.7,scale*(.28+p.l*.27));ctx.fillRect(cx+xx,cy+yy,size,size);
   }
  };
  const resize=()=>{const r=canvas.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);const d=Math.min(devicePixelRatio||1,2);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw(0)};
  const tick=(t:number)=>{if(visible&&!document.hidden)draw(t);frame=requestAnimationFrame(tick)};
  image.onload=()=>{if(!active)return;const scratch=document.createElement('canvas');scratch.width=140;scratch.height=170;const c=scratch.getContext('2d');if(!c)return;
   const ratio=Math.max(140/image.width,170/image.height);c.drawImage(image,(140-image.width*ratio)/2,(170-image.height*ratio)/2,image.width*ratio,image.height*ratio);
   const pixels=c.getImageData(0,0,140,170).data;
   for(let y=0;y<170;y++)for(let x=0;x<140;x++){const i=(y*140+x)*4;const l=(pixels[i]*.2126+pixels[i+1]*.7152+pixels[i+2]*.0722)/255;const edge=Math.min(x/12,(139-x)/12,y/12,(169-y)/12,1);if(l<.08||edge<.15)continue;
    const warm=Math.min(1,Math.max(0,1-x/140+.18));points.push({x,y,z:(l-.45)*13,l:l*edge,r:Math.round(30+l*(warm*214+(1-warm)*78)),g:Math.round(44+l*(warm*124+(1-warm)*147)),b:Math.round(53+l*(warm*33+(1-warm)*177))});
   }resize();setReady(true);if(!paused&&!motion.matches)frame=requestAnimationFrame(tick)
  };image.src='/profile.jpeg';
  const move=(e:PointerEvent)=>{const r=canvas.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5};
  const ro=new ResizeObserver(resize);ro.observe(canvas);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting});io.observe(canvas);canvas.addEventListener('pointermove',move);resize();
  return()=>{active=false;cancelAnimationFrame(frame);ro.disconnect();io.disconnect();canvas.removeEventListener('pointermove',move)}
 },[paused]);
 return <div className={styles.portrait}><img src="/profile.jpeg" alt="Pranav Deokar" className={ready?styles.hiddenPhoto:styles.photo}/><canvas ref={ref} aria-hidden="true"/><div className={styles.portraitBottom}><span>PORTRAIT / LUMINANCE STUDY</span><button onClick={()=>setPaused(!paused)} aria-label={paused?'Play portrait animation':'Pause portrait animation'}>{paused?<Play size={16}/>:<Pause size={16}/>}</button></div></div>
}
const domains=[
 {title:'Intelligent software',sub:'01 / REASONING',headline:'From a question to an action.',desc:'Agentic workflows with document retrieval, structured tool calls and bounded execution.',steps:['Query','Retrieve context','Select tool','Respond'],evidence:'FinPilot AI · 10 tools · 5-call limit',project:'fin'},
 {title:'Edge intelligence',sub:'02 / PERCEPTION',headline:'Make intelligence physical.',desc:'Quantized computer vision, microcontrollers and device-side control in a floating-waste retrieval prototype.',steps:['Camera','YOLO11n','UART','Actuators'],evidence:'AquaSweep · 90.53% detection precision',project:'aqua'},
 {title:'Data & analytics',sub:'03 / RELIABILITY',headline:'Make the data worth trusting.',desc:'Incremental ingestion, layered transformations and validation for analytics-ready datasets.',steps:['Azure Blob','Bronze','Silver','Gold'],evidence:'Celebal internship · 7,946 rows · 15+ validation queries',project:'experience'},
 {title:'Software platforms',sub:'04 / DELIVERY',headline:'Design around the workflow.',desc:'Full-stack applications with access control, approval state and auditability.',steps:['Employee','Review','Approve','Report'],evidence:'AtomQuest · 3 roles · 4 review windows',project:'atom'}
];
export function DomainExplorer({onProject}:{onProject:(id:string)=>void}){
 const [index,setIndex]=useState(0);const d=domains[index];
 return <section id="domains" className={styles.section}><span className={styles.kicker}>00 / ENGINEERING PRACTICE</span><h2>Four disciplines.<br/><em>One connected system.</em></h2><div className={styles.domainLayout}><div className={styles.domainList}>{domains.map((item,i)=><button key={item.title} onClick={()=>setIndex(i)} aria-pressed={index===i}><small>{item.sub}</small><strong>{item.title}</strong><ArrowRight size={20}/></button>)}</div><div key={index} className={styles.domainStory}><span className={styles.kicker}>{d.sub}</span><h3>{d.headline}</h3><p>{d.desc}</p><div className={styles.flow}>{d.steps.map((s,i)=><div key={s}><small>0{i+1}</small><strong>{s}</strong>{i<d.steps.length-1&&<ArrowRight size={14}/>}</div>)}</div><p className={styles.evidence}>{d.evidence}</p><button className={styles.inline} onClick={()=>onProject(d.project)}>Explore evidence <ArrowUpRight size={18}/></button></div></div></section>
}
type Repo={id:number;name:string;description:string|null;html_url:string;language:string|null;stargazers_count:number;pushed_at:string;fork:boolean};
type Profile={public_repos:number;followers:number;avatar_url:string};
export function GithubLab(){
 const [profile,setProfile]=useState<Profile|null>(null);const [repos,setRepos]=useState<Repo[]>([]);const [status,setStatus]=useState('Loading public GitHub data…');const [command,setCommand]=useState('');const [output,setOutput]=useState('Type help to explore this portfolio.');const [filter,setFilter]=useState('All');
 useEffect(()=>{const ac=new AbortController();const url='https://api.github.com/users/pranav-deokar';Promise.all([fetch(url,{signal:ac.signal}),fetch(url+'/repos?per_page=100&sort=pushed',{signal:ac.signal})]).then(async ([a,b])=>{if(!a.ok||!b.ok)throw Error('GitHub unavailable');return [await a.json(),await b.json()]}).then(([p,r])=>{if(!Array.isArray(r))throw Error('Unexpected response');setProfile(p);setRepos(r.filter((x:Repo)=>!x.fork));setStatus('Public GitHub API · fetched for this visit')}).catch(()=>{if(!ac.signal.aborted)setStatus('GitHub data unavailable. Open the profile for current activity.')});return()=>ac.abort()},[]);
 const languages=Array.from(new Set(repos.map(r=>r.language).filter((x):x is string=>!!x))).sort();
 const selected=repos.filter(r=>filter==='All'||r.language===filter).slice(0,7);
 const run=(s:string)=>{const c=s.trim().toLowerCase();const commands:Record<string,string>={help:'Commands: projects, research, experience, skills, contact, clear',projects:'Selected: AquaSweep, FinPilot AI, Transformer intelligence, AtomQuest.',research:'AquaSweep — accepted for oral presentation at ICIP 2027.',experience:'Celebal Technologies (Jun–Aug 2026), ServiceNow (Feb–Mar 2026).',skills:'Python, JavaScript, SQL, React, FastAPI, PySpark, computer vision, LLM integration.',contact:'pranavdeokar6@gmail.com',clear:''};setOutput(commands[c]??'Unknown command. Type help.');setCommand('');};
 return <section aria-label="Repository explorer and portfolio terminal" className={styles.section}><span className={styles.kicker}>06 / OPEN SOURCE RECORD</span><h2>Behind the<br/><em>builds.</em></h2><p>{status}</p><div className={styles.githubLayout}><div><div className={styles.gitStats}>{profile&&<><div><strong>{profile.public_repos}</strong><small>Public repositories</small></div><div><strong>{profile.followers}</strong><small>Followers</small></div></>}</div><div className={styles.repoFilter}><label htmlFor="repo-lang">Filter by language</label><select id="repo-lang" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{languages.map(l=><option key={l}>{l}</option>)}</select></div>{selected.map(r=><a key={r.id} className={styles.repo} href={r.html_url} target="_blank" rel="noreferrer"><div><strong>{r.name}</strong><small>{r.language||'Other'} · {r.description||'Source repository'}</small></div><ArrowUpRight size={18}/></a>)}<a className={styles.inline} href="https://github.com/pranav-deokar" target="_blank" rel="noreferrer"><Github size={18}/> GitHub profile <ArrowUpRight size={16}/></a></div><div className={styles.terminal}><div className={styles.terminalHead}><span>PORTFOLIO QUERY INTERFACE</span><span>LOCAL</span></div><div aria-live="polite" className={styles.output}>{output}</div><form onSubmit={e=>{e.preventDefault();run(command)}}><label htmlFor="terminal-query">$</label><input id="terminal-query" value={command} onChange={e=>setCommand(e.target.value)} placeholder="Type help" autoComplete="off"/><button type="submit" aria-label="Run portfolio command"><ArrowRight size={18}/></button></form><div className={styles.commands}>{['help','projects','research','experience','skills','contact'].map(c=><button key={c} onClick={()=>run(c)}>{c}</button>)}</div><small>Portfolio navigation only. No system commands execute.</small></div></div></section>
}
