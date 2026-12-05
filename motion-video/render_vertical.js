// usage: node render_vertical.js <html> <outdir> [fps] [workers] [frameFilter "a,b,c" seconds => stills]
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [,, html,out,fpsA,wA,stills]=process.argv;const fps=+(fpsA||30),W=+(wA||4);
(async()=>{
fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();
const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+path.resolve(html));await p.evaluate(()=>document.fonts.ready);return p};
const p0=await mk();const D=await p0.evaluate(()=>window.DURATION);
if(stills){for(const t of stills.split(',')){await p0.evaluate(x=>window.seek(x),+t);await p0.screenshot({path:`${out}/still_${t}.png`})}await b.close();return}
const n=D*fps;const per=Math.ceil(n/W);
await Promise.all([...Array(W)].map(async(_,w)=>{const p=w?await mk():p0;
 for(let i=w*per;i<Math.min(n,(w+1)*per);i++){await p.evaluate(t=>window.seek(t),i/fps);await p.screenshot({path:`${out}/f_${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:93})}}));
await b.close();})();
