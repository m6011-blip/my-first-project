const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {spawn}=require('child_process');
// modes: sheet <t1,t2,..> <outdir> | seg <startFrame> <endFrame> <out.mp4>   env: VERT=1 (9:16), S2=1 (4K), N=<subframes>
const [,, mode, a, b, c]=process.argv;
(async()=>{
 const VERT=!!process.env.VERT,S2=!!process.env.S2,N=+(process.env.N||8);
 const br=await chromium.launch({args:['--no-sandbox','--disable-gpu']});
 const pg=await br.newPage({viewport:VERT?{width:1080,height:1920}:{width:1920,height:1080}});
 pg.on('pageerror',e=>console.error('PAGEERR',e.message));
 await pg.goto('file://'+path.resolve('scene.html')+'#'+(VERT?'v':'')+(S2?'s2':''));await pg.evaluate(()=>window.ready);
 const FPS=await pg.evaluate(()=>window.FPS||60);
 if(mode==='sheet'){fs.mkdirSync(b,{recursive:true});
  for(const t of a.split(',').map(Number)){const f=Math.round(t*FPS);const d=await pg.evaluate(([f,N])=>window.renderFrame(f,N,.8,'jpeg'),[f,N]);
   fs.writeFileSync(path.join(b,'t_'+t.toFixed(2)+'.jpg'),Buffer.from(d.split(',')[1],'base64'));}}
 else if(mode==='seg'){const s0=+a,s1=+b;const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','png','-i','-','-c:v','libx264','-preset','medium','-crf','12','-pix_fmt','yuv420p','-g',String(FPS),'-r',String(FPS),'-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',c]);
  ff.stderr.on('data',d=>process.stderr.write(d));const done=new Promise(r=>ff.on('close',r));
  for(let f=s0;f<s1;f++){const d=await pg.evaluate(([f,N])=>window.renderFrame(f,N,.8,'png'),[f,N]);const buf=Buffer.from(d.split(',')[1],'base64');
   if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if((f-s0)%20===0)console.log('seg',s0,'frame',f,'/',s1);}
  ff.stdin.end();await done;}
 await br.close();
})();
