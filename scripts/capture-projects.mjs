import { createRequire } from 'node:module';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
const require=createRequire(join(process.env.CAPTURE_HOME,'package.json'));
const {chromium}=require('playwright');
const targets=[
 {id:'fin',urls:['https://finpilot.pranavdeokar.in/','https://agentic-ai-finance-advisory-agent.vercel.app/','https://agentic-ai-finance-advisory-agent-8ukgt0zlx.vercel.app/'],brand:/FinPilot|Your wealth|reasoned through|Agentic AI, not a chatbot/i,title:'FinPilot AI — public landing page'},
 {id:'atom',urls:['https://atom-quest-goal-intelligence-platfo.vercel.app/','https://atom-quest-goal-intelligence-platform-1r1tv2gho.vercel.app/'],brand:/AtomQuest/i,title:'AtomQuest — public sign-in / product introduction'}
];
if(process.env.TRANSFORMER_LOCAL_URL)targets.push({id:'grid',urls:[process.env.TRANSFORMER_LOCAL_URL],brand:/AI-POWERED|Transformer/i,title:'Transformer Monitoring — original React landing page rendered from source'});
const browser=await chromium.launch({headless:true});
await mkdir('public/evidence/captures',{recursive:true});
let results=[];try{results=JSON.parse(await readFile('public/evidence/project-captures.json','utf8'))}catch{}
try{
 for(const t of targets){
  for(const url of t.urls){
   const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
   try{
    const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
    if(!res?.ok())throw Error('HTTP '+res?.status());
    await page.locator('body').waitFor();
    await page.waitForFunction((brand)=>new RegExp(brand,'i').test(document.title+' '+document.body.innerText),t.brand.source,{timeout:15000});
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(2400);
    const body=await page.locator('body').innerText();
    if(/deployment not found|vercel authentication|application error|internal server error|access denied/i.test(body))throw Error('Not a project page');
    const src='/evidence/captures/'+t.id+'-landing.jpg';
    await page.screenshot({path:'public'+src,type:'jpeg',quality:87,animations:'disabled',fullPage:false});
    results=results.filter(x=>x.id!==t.id);results.push({id:t.id,src,title:t.title,source:t.id==='grid'?'https://github.com/pranav-deokar/transformer-fault-prediction':page.url(),capturedAt:new Date().toISOString()});
    console.log('Captured',t.id,page.url());
    break;
   }catch(e){console.warn(t.id,url,String(e))}finally{await page.close()}
  }
 }
}finally{await browser.close()}
if(!results.length)throw Error('Neither public project could be captured; no evidence published.');
await writeFile('public/evidence/project-captures.json',JSON.stringify(results,null,2)+'\n');
