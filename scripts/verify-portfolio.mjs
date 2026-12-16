import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
const require=createRequire(join(process.env.CAPTURE_HOME,'package.json'));const {chromium}=require('playwright');
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={errors:[],checks:[]};await mkdir('qa-output',{recursive:true});let failures=0;
const check=(name,pass,detail='')=>{report.checks.push({name,pass,detail});if(!pass)failures++;console.log((pass?'PASS':'FAIL'),name,detail)};
async function shot(page,name){const bytes=await page.screenshot({path:'qa-output/'+name+'.jpg',type:'jpeg',quality:70,timeout:45000});if(name.includes('-film-')){const stats=await page.evaluate(async data=>{const img=new Image();img.src='data:image/jpeg;base64,'+data;await img.decode();const c=document.createElement('canvas');c.width=64;c.height=40;const x=c.getContext('2d');x.drawImage(img,0,0,64,40);const a=x.getImageData(0,0,64,40).data;let lo=255,hi=0;for(let i=0;i<a.length;i+=4){const v=(a[i]+a[i+1]+a[i+2])/3;lo=Math.min(lo,v);hi=Math.max(hi,v)}return hi-lo},bytes.toString('base64'));check(name+' rendered nonblank frame',stats>45,'luminance range '+stats.toFixed(1))}const b64=bytes.toString('base64');for(let i=0;i<b64.length;i+=5000)console.log('QA_IMAGE:'+name+':'+b64.slice(i,i+5000))}
try{
 for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
  const page=await browser.newPage({viewport,deviceScaleFactor:1});page.setDefaultTimeout(45000);
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  // Keep the visual test independent of database credentials. Real project media are local assets.
  await page.route('**/api/**',route=>route.fulfill({json:route.request().url().includes('github-activity')?{calendar:null,commits:[]}:[]}));
  await page.goto('http://127.0.0.1:3000/',{waitUntil:'domcontentloaded',timeout:120000});
  await page.getByRole('heading',{name:/Beyond the code/i}).waitFor({timeout:120000});
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1400);
  check(name+' no horizontal overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  check(name+' hero photo loaded',await page.locator('img[alt="Pranav Deokar"]').evaluate(img=>img.complete&&img.naturalWidth>0));
  await shot(page,name+'-hero');
  await page.evaluate(()=>window.scrollTo({top:document.getElementById('systems').getBoundingClientRect().top+scrollY-(innerWidth<=900?64:76),behavior:'instant'}));await page.locator('#systems [data-film-ready=true]').waitFor({timeout:45000});check(name+' engineering film canvas',await page.locator('#systems canvas').count()>0);
  const chapters=page.getByRole('navigation',{name:'Choose engineering film chapter'});await chapters.getByRole('button').nth(0).click();await page.waitForTimeout(1600);await page.getByRole('button',{name:'Pause 3D film'}).click();await page.waitForTimeout(350);await shot(page,name+'-film-first');
  await chapters.getByRole('button').nth(2).click();await page.waitForFunction(()=>document.querySelector('#systems nav button:nth-child(3)')?.getAttribute('aria-pressed')==='true');await page.waitForTimeout(1800);check(name+' engineering film chapter change',await chapters.getByRole('button').nth(2).getAttribute('aria-pressed')==='true');await page.getByRole('button',{name:'Pause 3D film'}).click();await page.waitForTimeout(350);await shot(page,name+'-film-boat');
  await page.getByRole('button',{name:'Resume 3D film'}).click();
  const work=page.locator('#work');await work.scrollIntoViewIfNeeded();await page.evaluate(()=>window.scrollTo(0,document.getElementById('work').getBoundingClientRect().top+scrollY-76));await page.waitForTimeout(1100);
  await shot(page,name+'-work');
  for(const [i,id] of ['aqua','fin','grid','atom'].entries()){
   const nav=page.getByRole('navigation',{name:'Choose project'});await nav.getByRole('button').nth(i).click();await page.waitForTimeout(1300);
   const panel=page.locator('#project-'+id);check(name+' '+id+' visible',await panel.evaluate(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-2&&r.right<=innerWidth+2&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(el).visibility==='visible'}));
   const imgs=panel.locator('img');if(await imgs.count())check(name+' '+id+' evidence loaded',await imgs.first().evaluate(img=>img.complete&&img.naturalWidth>0));
   check(name+' '+id+' one active panel',await page.locator('[data-film-panel][data-current=true]').count()===1);if(i===1||i===3)await shot(page,name+'-'+id);
  }
  await page.evaluate(()=>document.getElementById('research').scrollIntoView({behavior:'instant'}));await page.waitForTimeout(400);await page.getByRole('button',{name:/Recall/}).click();check(name+' metric interaction',await page.getByRole('button',{name:/Recall/}).getAttribute('aria-pressed')==='true');await shot(page,name+'-research');
  check(name+' no runtime errors',errors.length===0,errors.join(' | '));report.errors.push(...errors);await page.close();
 }
}finally{await browser.close();await writeFile('qa-output/report.json',JSON.stringify(report,null,2))}
if(failures)process.exitCode=1;
