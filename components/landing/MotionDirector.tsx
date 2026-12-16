'use client';
import {useEffect,useRef,useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import styles from './MotionDirector.module.css';

export default function MotionDirector(){
 const layer=useRef<HTMLDivElement>(null);const cursor=useRef<HTMLDivElement>(null);const label=useRef<HTMLSpanElement>(null);
 const [chapter,setChapter]=useState('01');
 useEffect(()=>{
  const root=document.getElementById('home');if(!root)return;
  const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(mq.matches)return;
  gsap.registerPlugin(ScrollTrigger);
  const ctx=gsap.context(()=>{
   const desktop=matchMedia('(min-width: 850px) and (pointer:fine)').matches;
   const hero=root.querySelector('section');
   if(hero&&desktop){
    const copy=hero.querySelector('[class*="heroCopy"]');
    const art=hero.querySelector('[class*="heroVisual"]');
    if(copy&&art)gsap.timeline({scrollTrigger:{trigger:hero,start:'top top+=76',end:'bottom top+=76',scrub:.7}}).to(copy,{y:-75,opacity:.32,scale:.97,ease:'none'},0).to(art,{y:100,scale:1.10,opacity:.45,ease:'none'},0);
   }
   const chapters=Array.from(root.querySelectorAll<HTMLElement>('section[id],footer[id]')).filter(el=>!['activity','github-explorer'].includes(el.id));
   chapters.forEach((el,i)=>{
    ScrollTrigger.create({trigger:el,start:'top center',end:'bottom center',onEnter:()=>setChapter(String(i+1).padStart(2,'0')),onEnterBack:()=>setChapter(String(i+1).padStart(2,'0'))});
    if(!desktop||['domains','about'].includes(el.id))return;
    const headings=Array.from(el.querySelectorAll<HTMLElement>('h2')).filter(h=>h.closest('section,footer')===el);
    headings.forEach(h=>gsap.fromTo(h,{clipPath:'inset(0 0 100% 0)',y:22},{clipPath:'inset(0 0 0% 0)',y:0,duration:1.05,ease:'power3.out',scrollTrigger:{trigger:h,start:'top 92%',once:true}}));
   });
   if(desktop)root.querySelectorAll<HTMLElement>('article[id^="project-"]').forEach((article)=>{
    const text=article.querySelector('h3');
    if(text)gsap.fromTo(text,{y:42,opacity:.45},{y:0,opacity:1,ease:'none',scrollTrigger:{trigger:article,start:'top 95%',end:'top 35%',scrub:.65}});

   });
   if(desktop){
    const record=root.querySelector('#experience');if(record){
     record.querySelectorAll<HTMLElement>('article').forEach(el=>gsap.fromTo(el,{y:36,opacity:.2},{y:0,opacity:1,ease:'none',scrollTrigger:{trigger:el,start:'top 96%',end:'top 66%',scrub:.65}}));
    }
    const research=root.querySelector('#research');if(research){const visual=research.querySelector('[class*="bars"]');if(visual)gsap.fromTo(visual,{x:55,opacity:.28},{x:0,opacity:1,ease:'none',scrollTrigger:{trigger:research,start:'top 90%',end:'top 22%',scrub:.8}});}
    const tools=root.querySelector('#skills');if(tools){const index=tools.querySelector('[class*="toolIndex"]');if(index)gsap.fromTo(index,{x:-35,opacity:.3},{x:0,opacity:1,ease:'none',scrollTrigger:{trigger:tools,start:'top 94%',end:'top 30%',scrub:.85}});}
    const footer=root.querySelector('#contact');if(footer){const social=footer.querySelector('[class*="social"]');if(social)gsap.fromTo(social,{y:40,opacity:.25},{y:0,opacity:1,ease:'none',scrollTrigger:{trigger:footer,start:'top 87%',end:'bottom 92%',scrub:.75}});}
   }
   if(layer.current)gsap.to(layer.current,{'--travel':1,ease:'none',scrollTrigger:{trigger:root,start:'top top',end:'bottom bottom',scrub:1}});
  },root);
  const observer=new ResizeObserver(()=>ScrollTrigger.refresh());observer.observe(root);
  let detach=()=>{};
  if(matchMedia('(pointer:fine) and (min-width:850px)').matches&&cursor.current){
   const node=cursor.current;const x=gsap.quickTo(node,'x',{duration:.28,ease:'power3.out'}),y=gsap.quickTo(node,'y',{duration:.28,ease:'power3.out'});
   const move=(e:PointerEvent)=>{x(e.clientX);y(e.clientY);node.style.opacity='1';const target=e.target instanceof Element?e.target:null;const portrait=target?.closest('[data-engine-art], [class*="identityArt"]');const interactive=target?.closest('a,button,summary,input,select');const mode=portrait?'portrait':interactive?'action':'idle';if(node.dataset.mode!==mode){node.dataset.mode=mode;if(label.current)label.current.textContent=portrait?'INSPECT':interactive?'':'';
   }};
   const leave=()=>{node.style.opacity='0'};const press=()=>node.classList.add(styles.pressed);const release=()=>node.classList.remove(styles.pressed);
   window.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerleave',leave);window.addEventListener('pointerdown',press);window.addEventListener('pointerup',release);window.addEventListener('blur',leave);
   detach=()=>{window.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',leave);window.removeEventListener('pointerdown',press);window.removeEventListener('pointerup',release);window.removeEventListener('blur',leave);gsap.killTweensOf(node)};
  }
  return()=>{detach();observer.disconnect();ctx.revert()};
 },[]);
 return <><div className={styles.director} ref={layer} aria-hidden="true"><div className={styles.grain}/><div className={styles.sweep}/><div className={styles.chapter}><span/> CH. {chapter}</div></div><div className={styles.cursor} ref={cursor} aria-hidden="true" data-mode="idle"><div/><span ref={label}/></div></>
}

export function Interlude(){return <div className={styles.interlude} aria-label="Engineering disciplines"><div className={styles.track}>{[0,1].map(i=><div key={i} aria-hidden={i===1}><span>Intelligence</span><i/> <span>Perception</span><i/> <span>Data</span><i/> <span>Execution</span><i/> <span>Research</span><i/></div>)}</div></div>}
