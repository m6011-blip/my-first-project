const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [,, mode, a, b, o5]=process.argv; const outdir=(mode==="sheet")?b:o5; // mode: frames <shard> <count> | sheet
(async()=>{
 const br=await chromium.launch({args:['--no-sandbox','--disable-gpu']});
 const VERT=!!process.env.VERT;const pg=await br.newPage({viewport:VERT?{width:1080,height:1920}:{width:1920,height:1080}});
 pg.on('pageerror',e=>console.error('PAGEERR',e.message));
 await pg.goto('file://'+path.resolve('scene.html')+(VERT?'#v':''));await pg.evaluate(()=>window.ready);
 const total=await pg.evaluate(()=>window.TOTAL);
 fs.mkdirSync(outdir,{recursive:true});
 if(mode==='frames'){const sh=+a,cnt=+b;
  for(let f=sh;f<total;f+=cnt){const d=await pg.evaluate(f=>window.renderFrame(f),f);
   fs.writeFileSync(path.join(outdir,'f_'+String(f).padStart(5,'0')+'.jpg'),Buffer.from(d.split(',')[1],'base64'));
   if(f%60===sh)console.log('shard',sh,'frame',f,'/',total);}}
 else if(mode==='sheet'){const times=a.split(',').map(Number);
  for(const t of times){const f=Math.round(t*60);const d=await pg.evaluate(f=>window.renderFrame(f,5,.8,'jpeg'),f);
   fs.writeFileSync(path.join(outdir,'t_'+t.toFixed(2)+'.jpg'),Buffer.from(d.split(',')[1],'base64'));}}
 await br.close();
})();
