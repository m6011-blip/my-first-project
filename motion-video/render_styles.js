// usage: node render_styles.js [prefix ...]   e.g. node render_styles.js s01 s07
// Renders styles/sNN-*.html at 1080x1920 (or low-res then nearest-neighbour upscaled when data-pixel="N")
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
const dir=path.join(__dirname,'styles'),out=path.join(dir,'out');fs.mkdirSync(out,{recursive:true});
const only=process.argv.slice(2);
(async()=>{
  const b=await chromium.launch();
  const files=fs.readdirSync(dir).filter(f=>/^s\d\d-.*\.html$/.test(f)).sort().filter(f=>!only.length||only.some(o=>f.startsWith(o)));
  for(const f of files){
    const src=fs.readFileSync(path.join(dir,f),'utf8');const px=+(src.match(/data-pixel="(\d+)"/)||[0,1])[1];
    const p=await b.newPage({viewport:{width:1080/px,height:1920/px}});
    const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
    await p.goto('file://'+path.join(dir,f));
    await Promise.race([p.evaluate(()=>window.READY),new Promise(r=>setTimeout(r,15000))]);
    const base=f.replace('.html','');
    const png=path.join(out,base+'.png');await p.screenshot({path:png});await p.close();
    if(px>1)execFileSync('ffmpeg',['-y','-loglevel','error','-i',png,'-vf','scale=1080:1920:flags=neighbor',png.replace('.png','_up.png')]),fs.renameSync(png.replace('.png','_up.png'),png);
    console.log(base,errs.length?errs.join(' | '):'ok');
  }
  await b.close();
})();
