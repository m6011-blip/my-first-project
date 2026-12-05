/* Shared helpers for the 25 style frames: same content, different art direction. */
const T={tag:'قصص النجاح · الحلقة 1',h1:'أنفق معظم ثروته',h2:'وكاد يخسر كل شيء',name:'إيلون ماسك',stat:'$1.5B',statL:'ثمن PayPal عام 2002',cap:'الفشل ليس عكس النجاح… بل جزء منه',year:'2008'};
window.READY=new Promise(r=>{window.__ready=r});
function mul(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const $=(s,r=document)=>r.querySelector(s);
const E=(html,parent=document.body)=>{const t=document.createElement('template');t.innerHTML=html.trim();const n=t.content.firstElementChild;parent.appendChild(n);return n};
document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=T[e.dataset.t]});

/* ---------- rocket (flat / outlined / misregistered) ---------- */
let _rid=0;
const BODY='M60 8 C90 48 94 122 86 178 L34 178 C26 122 30 48 60 8 Z';
function rocket(o={}){
  const id='rk'+(_rid++);
  const c=Object.assign({body:'#f9f2df',fin:'#d8352a',win:'#23707a',stripe:'#f2b42f',noz:'#7c6a52',fl1:'#f2b42f',fl2:'#d8352a',stroke:'#17130f',sw:5.5,flame:true,off:[0,0],w:120,h:260,hl:true,cls:'',style:''},o);
  const st=c.stroke?`stroke="${c.stroke}" stroke-width="${c.sw}" stroke-linejoin="round" stroke-linecap="round"`:'';
  const fl=c.flame?`<g class="fl"><path d="M42 194 L60 258 L78 194 Z" fill="${c.fl1}" ${st}/><path d="M50 196 L60 234 L70 196 Z" fill="${c.fl2}"/></g>`:'';
  return `<svg class="${c.cls}" viewBox="0 0 120 260" width="${c.w}" height="${c.h}" style="overflow:visible;${c.style}"><defs><clipPath id="${id}"><path d="${BODY}"/></clipPath></defs>${fl}
  <g transform="translate(${c.off[0]},${c.off[1]})"><g clip-path="url(#${id})"><path d="${BODY}" fill="${c.body}"/><rect x="20" y="116" width="80" height="18" fill="${c.stripe}"/></g>
  <path d="M34 142 L8 204 L36 188 Z M86 142 L112 204 L84 188 Z" fill="${c.fin}"/><circle cx="60" cy="86" r="15" fill="${c.win}"/><rect x="42" y="178" width="36" height="14" rx="3" fill="${c.noz}"/></g>
  <g fill="none" ${st}><path d="${BODY}"/><path d="M34 142 L8 204 L36 188"/><path d="M86 142 L112 204 L84 188"/><circle cx="60" cy="86" r="15"/><path d="M30 118 Q60 124 90 118"/><path d="M30 134 Q60 140 90 134"/><rect x="42" y="178" width="36" height="14" rx="3"/></g>
  ${c.hl?'<path d="M52 80 Q57 73 64 76" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>':''}</svg>`;
}
/* outline-only rocket (blueprint / chalk / neon / monoline) */
function rocketLine(stroke='#fff',sw=4,w=120,h=260,extra=''){return rocket({body:'none',fin:'none',win:'none',stripe:'none',noz:'none',fl1:'none',fl2:'none',stroke,sw,w,h,hl:false,style:extra})}

/* ---------- geometry ---------- */
function starPts(spikes,r1,r2,rnd,cx=0,cy=0){const p=[];for(let i=0;i<spikes*2;i++){const a=Math.PI*i/spikes-Math.PI/2,r=(i%2?r2:r1)*(rnd?(.85+rnd()*.3):1);p.push((cx+Math.cos(a)*r).toFixed(1)+','+(cy+Math.sin(a)*r).toFixed(1))}return p.join(' ')}
function octagram(cx,cy,R){return starPts(8,R,R*.7654,null,cx,cy)}

/* ---------- textures ---------- */
function tex(cv,o={}){
  const {base='#f1e7cf',blotch=[[120,85,40,.035],[255,250,235,.06]],fibers=2600,fiberCols=['90,60,30','255,255,245'],specks=6000,speckCol='60,40,20',seed=7,w=1080,h=1920,nb=70}=o;
  cv.width=w;cv.height=h;const x=cv.getContext('2d'),r=mul(seed);
  x.fillStyle=base;x.fillRect(0,0,w,h);
  for(let i=0;i<nb;i++){const cx=r()*w,cy=r()*h,rad=120+r()*380,g=x.createRadialGradient(cx,cy,0,cx,cy,rad),b=blotch[r()<.5?0:1];g.addColorStop(0,`rgba(${b[0]},${b[1]},${b[2]},${b[3]})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-rad,cy-rad,rad*2,rad*2)}
  x.lineWidth=1;for(let i=0;i<fibers;i++){const px=r()*w,py=r()*h,a=r()*6.28,l=6+r()*24;x.strokeStyle=`rgba(${fiberCols[r()<.5?0:1]},${.05+r()*.09})`;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}
  for(let i=0;i<specks;i++){x.fillStyle=`rgba(${speckCol},${r()*.2})`;x.fillRect(r()*w,r()*h,1+r()*1.7,1+r()*1.7)}
  return cv;
}
function grain(o={}){
  const {opacity=.2,blend='multiply',seed=99,w=1080,h=1920,z=90}=o;
  const c=document.createElement('canvas');c.width=w;c.height=h;c.style.cssText=`position:absolute;left:0;top:0;width:${w}px;height:${h}px;mix-blend-mode:${blend};opacity:${opacity};pointer-events:none;z-index:${z}`;
  const x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data,q=mul(seed);
  for(let i=0;i<d.length;i+=4){const v=120+q()*135;d[i]=d[i+1]=d[i+2]=v;d[i+3]=60+q()*120}
  x.putImageData(im,0,0);document.body.appendChild(c);return c;
}

/* ---------- halftone: svg string -> canvas of dots (darkness = dot size) ---------- */
async function halftone(svg,w,h,o={}){
  const {cell=10,ink='#000',angle=45,gamma=1,bg=null,k=.72}=o;
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(img,0,0,w,h);
  const d=x.getImageData(0,0,w,h).data;
  const out=document.createElement('canvas');out.width=w;out.height=h;const q=out.getContext('2d');
  if(bg){q.fillStyle=bg;q.fillRect(0,0,w,h)}
  q.fillStyle=ink;const a=angle*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),R=Math.hypot(w,h);
  for(let gy=-R;gy<R;gy+=cell)for(let gx=-R;gx<R;gx+=cell){
    const px=gx*ca-gy*sa+w/2,py=gx*sa+gy*ca+h/2;if(px<0||py<0||px>=w||py>=h)continue;
    const i=(Math.floor(py)*w+Math.floor(px))*4,al=d[i+3]/255,lum=(.299*d[i]+.587*d[i+1]+.114*d[i+2])/255;
    const dark=al*(1-lum),r=cell*k*Math.pow(dark,gamma*.5);
    if(r>.45){q.beginPath();q.arc(px,py,r,0,6.2832);q.fill()}
  }
  return out;
}

/* ---------- fit text to a max width, then signal ready ---------- */
function textW(e){const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width}
function fit(e){const max=+e.dataset.fit;e.style.whiteSpace='nowrap';let fs=parseFloat(getComputedStyle(e).fontSize);for(let i=0;i<4;i++){const w=textW(e);if(w<=max)break;fs*=max/w*.995;e.style.fontSize=fs+'px'}}
async function finish(extra=[]){
  await Promise.all(extra);
  const els=[...document.querySelectorAll('[data-t],.fnt')];
  await Promise.all(els.map(e=>{const cs=getComputedStyle(e);return document.fonts.load(`${cs.fontStyle} ${cs.fontWeight} 40px ${cs.fontFamily}`,e.textContent||'أ').catch(()=>{})}));
  await document.fonts.ready;
  document.querySelectorAll('[data-fit]').forEach(fit);
  if(window.AFTER)await window.AFTER();
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  window.__ready();
}
