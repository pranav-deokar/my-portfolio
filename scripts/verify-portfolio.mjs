import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
const require=createRequire(join(process.env.CAPTURE_HOME,'package.json'));const {chromium}=require('playwright');
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={errors:[],checks:[]};await mkdir('qa-output',{recursive:true});let failures=0;
const check=(name,pass,detail='')=>{report.checks.push({name,pass,detail});if(!pass)failures++;console.log((pass?'PASS':'FAIL'),name,detail)};
async function shot(page,name){const bytes=await page.screenshot({path:'qa-output/'+name+'.jpg',type:'jpeg',quality:70});const b64=bytes.toString('base64');for(let i=0;i<b64.length;i+=5000)console.log('QA_IMAGE:'+name+':'+b64.slice(i,i+5000))}
try{
 for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
  const page=await browser.newPage({viewport,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  // Keep the visual test independent of database credentials. Real project media are local assets.
  await page.route('**/api/**',route=>route.fulfill({json:route.request().url().includes('github-activity')?{calendar:null,commits:[]}:[]}));
  await page.goto('http://127.0.0.1:3000/',{waitUntil:'domcontentloaded',timeout:120000});
  await page.getByRole('heading',{name:/Beyond the code/i}).waitFor({timeout:120000});
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1400);
  check(name+' no horizontal overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  check(name+' hero photo loaded',await page.locator('img[alt="Pranav Deokar"]').evaluate(img=>img.complete&&img.naturalWidth>0));
  await shot(page,name+'-hero');
  await page.locator('#systems').scrollIntoViewIfNeeded();await page.evaluate(()=>window.scrollTo(0,document.getElementById('systems').getBoundingClientRect().top+scrollY-76));await page.waitForTimeout(1800);check(name+' engineering film canvas',await page.locator('#systems canvas').count()>0);await shot(page,name+'-film-first');await page.getByRole('navigation',{name:'Choose engineering film chapter'}).getByRole('button').nth(2).click();await page.waitForTimeout(2000);check(name+' engineering film chapter change',await page.getByRole('navigation',{name:'Choose engineering film chapter'}).getByRole('button').nth(2).getAttribute('aria-pressed')==='true');await shot(page,name+'-film-boat');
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
