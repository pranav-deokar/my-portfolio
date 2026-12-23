import {mkdir,writeFile} from 'node:fs/promises';
const dest='public/studio/pbr';await mkdir(dest,{recursive:true});const id='wood_table_001';
const response=await fetch('https://api.polyhaven.com/files/'+id,{headers:{'User-Agent':'PranavDeokarPortfolio/1.0 (asset preparation)'}});if(!response.ok)throw Error('Asset metadata '+response.status);const data=await response.json();
const specs=[['diff','wood-color.jpg'],['nor_gl','wood-normal.jpg'],['rough','wood-rough.jpg']];
for(const [key,file] of specs){let url;const group=data[key]||data[key==='diff'?'Diffuse':key==='nor_gl'?'Normal':'Roughness'];for(const res of ['1k','2k','4k']){if(group?.[res]?.jpg?.url){url=group[res].jpg.url;break}}if(!url)url='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/'+id+'/'+id+'_'+key+'_1k.jpg';const r=await fetch(url);if(!r.ok)throw Error('Texture '+key+' '+r.status);const bytes=Buffer.from(await r.arrayBuffer());if(bytes[0]!==255||bytes[1]!==216)throw Error('Not a JPEG: '+key);await writeFile(dest+'/'+file,bytes);}
await writeFile(dest+'/CREDITS.txt','Wood Table 001 — Poly Haven, CC0. https://polyhaven.com/a/wood_table_001\nhttps://polyhaven.com/license\n');
