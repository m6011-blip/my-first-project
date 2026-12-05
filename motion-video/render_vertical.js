// usage: node render_vertical.js <html> <outdir> [workers] [stills "t1,t2,..."]
// Renders frames at the page's own window.FPS (stop-motion look); encode with encode.sh
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [,, html,out,wA,stills]=process.argv;const W=+(wA||4);
(async()=>{
fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();
const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error('PAGEERR',e.message));await p.goto('file://'+path.resolve(html));await p.evaluate(()=>window.READY||document.fonts.ready);return p};
const p0=await mk();const D=await p0.evaluate(()=>window.DURATION),fps=await p0.evaluate(()=>window.FPS||30);
if(stills&&stills!=='-'){for(const t of stills.split(',')){await p0.evaluate(x=>window.seek(x),+t);await p0.screenshot({path:`${out}/still_${t}.png`})}await b.close();return}
const n=Math.round(D*fps),per=Math.ceil(n/W);
await Promise.all([...Array(W)].map(async(_,w)=>{const p=w?await mk():p0;
 for(let i=w*per;i<Math.min(n,(w+1)*per);i++){await p.evaluate(t=>window.seek(t),i/fps);await p.screenshot({path:`${out}/f_${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:93})}}));
console.log('frames',n,'fps',fps);
await b.close();})();
