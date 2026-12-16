'use client';
import {useEffect} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
export default function CinematicMotion(){useEffect(()=>{
 const root=document.querySelector('main#home');if(!root||matchMedia('(prefers-reduced-motion:reduce)').matches)return;gsap.registerPlugin(ScrollTrigger);const desktop=matchMedia('(min-width:901px) and (pointer:fine)').matches;const ctx=gsap.context(()=>{
 for(const id of ['research','experience','skills','credentials','github','contact']){
 const section=document.getElementById(id);if(!section)continue;const heading=section.querySelector('h2');if(heading){gsap.fromTo(heading,{y:desktop?75:25,clipPath:'inset(0 0 15% 0)',opacity:.45},{y:0,clipPath:'inset(0 0 0% 0)',opacity:1,ease:'none',scrollTrigger:{trigger:heading,start:'top 98%',end:'top 37%',scrub:.65}})}
 const children=Array.from(section.querySelectorAll<HTMLElement>(id==='research'?'[class*="paper"],[class*="instrument"]':id==='experience'?'article':id==='skills'?'[class*="stackIndex"],[class*="stackGraph"]':id==='credentials'?'[class*="ipr"],[class*="vault"]':id==='github'?'[class*="githubBar"],[class*="heatmap"],[class*="commitList"]':'[class*="contactLinks"],[class*="email"]')).filter(el=>!el.closest('[aria-hidden=true]'));
 children.forEach((el,i)=>{gsap.fromTo(el,{y:desktop?40:16,x:desktop?(i%2?26:-18):0,opacity:.4},{y:0,x:0,opacity:1,ease:'none',scrollTrigger:{trigger:el,start:'top 99%',end:'top 68%',scrub:.55}})});
 if(id==='experience'){const track=section.querySelector<HTMLElement>('[class*="journeyTrack"]');if(track)gsap.fromTo(track,{'--trace-progress':0},{'--trace-progress':1,ease:'none',scrollTrigger:{trigger:track,start:'top 75%',end:'bottom 60%',scrub:.6}})}
 }
 if(desktop){const hero=root.querySelector('[data-film-hero]');if(hero){const copy=hero.querySelector('[class*="heroCopy"]');if(copy)gsap.fromTo(copy,{y:0,opacity:1},{y:-95,opacity:.25,ease:'none',scrollTrigger:{trigger:hero,start:'top top+=76',end:'bottom top+=76',scrub:.7}})}}
 },root);
 const pointer=(e:PointerEvent)=>{if(!desktop||e.pointerType==='touch')return;const t=e.target instanceof Element?e.target:null;const media=t?.closest<HTMLElement>('[class*="filmVisual"]');if(media){const r=media.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;media.style.setProperty('--rx',(-y*7)+'deg');media.style.setProperty('--ry',(x*9)+'deg')}const photo=t?.closest<HTMLElement>('[class*="heroPhoto"]');if(photo){const r=photo.getBoundingClientRect();photo.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*-15+'px');photo.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*-12+'px')}};
 const leave=(e:PointerEvent)=>{const t=e.target instanceof Element?e.target:null;const el=t?.closest<HTMLElement>('[class*="filmVisual"],[class*="heroPhoto"]');if(!el||e.relatedTarget instanceof Node&&el.contains(e.relatedTarget))return;for(const k of ['--rx','--ry','--px','--py'])el.style.removeProperty(k)};
 root.addEventListener('pointermove',pointer as EventListener,{passive:true});root.addEventListener('pointerout',leave as EventListener);const resize=new ResizeObserver(()=>ScrollTrigger.refresh());resize.observe(root);return()=>{resize.disconnect();root.removeEventListener('pointermove',pointer as EventListener);root.removeEventListener('pointerout',leave as EventListener);ctx.revert()};
 },[]);return null}
