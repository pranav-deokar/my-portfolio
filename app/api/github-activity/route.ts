import { NextResponse } from 'next/server';
export const dynamic='force-dynamic';
type Day={date:string;level:number};
type Commit={sha:string;html_url:string;commit:{message:string;author:{date:string}|null};author:{login:string}|null};
export async function GET(){
 const headers={'User-Agent':'Pranav-Portfolio','Accept':'application/vnd.github+json'};
 const names=['my-portfolio','Celebal_CLE','Agentic-AI-Finance-Advisory-Agent','AtomQuest-Goal-Intelligence-Platform','transformer-fault-prediction'];
 const [calendar,history]=await Promise.all([
 (async()=>{try{const r=await fetch('https://github.com/users/pranav-deokar/contributions',{next:{revalidate:3600},headers:{'User-Agent':'Mozilla/5.0'}});if(!r.ok)return null;const html=await r.text();const days:Day[]=[];for(const tag of html.match(/<(?:td|rect)\b[^>]*data-date="[^"]+"[^>]*>/g)||[]){const date=tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];const level=tag.match(/data-level="([0-4])"/)?.[1];if(date&&level!==undefined)days.push({date,level:Number(level)})}return days.length?days.sort((a,b)=>a.date.localeCompare(b.date)):null}catch{return null}})(),
 Promise.all(names.map(async name=>{try{const r=await fetch('https://api.github.com/repos/pranav-deokar/'+name+'/commits?per_page=4&author=pranav-deokar',{headers,next:{revalidate:3600}});if(!r.ok)return [];const rows:Commit[]=await r.json();return Array.isArray(rows)?rows.filter(c=>c.commit.author?.date).map(c=>({repo:name,sha:c.sha.slice(0,7),url:c.html_url,message:c.commit.message.split('\n')[0],date:c.commit.author!.date})):[]}catch{return []}}))
 ]);
 return NextResponse.json({calendar,commits:history.flat().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,9)},{headers:{'Cache-Control':'public, s-maxage=900, stale-while-revalidate=3600'}})
}
