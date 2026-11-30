import numpy as np, subprocess, sys, wave
from scipy import signal
SR=48000; DUR=19.0; N=int(SR*DUR); VO_OFF=1.0
rng=np.random.default_rng(7)
def t_(n): return np.arange(n)/SR
def mtof(m): return 440*2**((m-69)/12)
def env_ad(n,a,d,curve=3):
    t=np.arange(n)/SR; e=np.minimum(1,t/max(a,1e-4)); return e*np.exp(-t*curve/max(d,1e-3))
def add(buf,x,t0,pan=0.0,gain=1.0):
    i=int(t0*SR); 
    if i>=buf.shape[1]: return
    x=x[:buf.shape[1]-i]; l=np.cos((pan+1)*np.pi/4); r=np.sin((pan+1)*np.pi/4)
    buf[0,i:i+len(x)]+=x*l*gain; buf[1,i:i+len(x)]+=x*r*gain
def lp(x,f,o=2): b,a=signal.butter(o,f/(SR/2),'low'); return signal.lfilter(b,a,x)
def hp(x,f,o=2): b,a=signal.butter(o,f/(SR/2),'high'); return signal.lfilter(b,a,x)
def saw(f,n,det=0.0):
    t=np.arange(n)/SR; return 2*((t*f*(1+det))%1)-1
def pad_note(m,dur,vel=1.0,cut=1800):
    n=int(SR*dur); x=sum(saw(mtof(m),n,d) for d in (-.004,0,.004))/3
    x=lp(x,cut,2); t=np.arange(n)/SR; e=np.minimum(1,t/0.6)*np.minimum(1,(dur-t)/0.8); return x*e*vel
def pluck(m,vel=1.0,dur=0.9):
    n=int(SR*dur); t=np.arange(n)/SR; f=mtof(m)
    x=np.sin(2*np.pi*f*t)+0.35*np.sin(2*np.pi*2*f*t+0.3)*np.exp(-t*9)+0.12*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*14)
    return x*np.exp(-t*5.5)*np.minimum(1,t/0.004)*vel
def bell(m,dur,vel=1.0):
    n=int(SR*dur); t=np.arange(n)/SR; f=mtof(m)
    mod=np.sin(2*np.pi*f*3.5*t)*np.exp(-t*2.2)*2.2
    x=np.sin(2*np.pi*f*t+mod)+0.4*np.sin(2*np.pi*f*2*t)*np.exp(-t*1.0)
    return x*np.minimum(1,t/0.01)*np.exp(-t*0.55)*vel
def kick(vel=1.0,dur=0.5):
    n=int(SR*dur); t=np.arange(n)/SR; f=45+110*np.exp(-t*28); ph=2*np.pi*np.cumsum(f)/SR
    return (np.sin(ph)*np.exp(-t*7)+0.25*lp(rng.standard_normal(n),900)*np.exp(-t*60))*vel
def hat(vel=1.0): n=int(SR*.06); t=np.arange(n)/SR; return hp(rng.standard_normal(n),7000)*np.exp(-t*70)*vel
def sweep(t0,t1,vel=1.0):
    n=int(SR*(t1-t0)); t=np.arange(n)/SR; x=rng.standard_normal(n)
    # rising band-pass via block filtering
    out=np.zeros(n); blocks=40; bl=n//blocks
    for k in range(blocks):
        fc=300*(2**(5*k/blocks)); b,a=signal.butter(2,[fc*0.8/(SR/2),min(fc*1.3,20000)/(SR/2)],'band')
        out[k*bl:(k+1)*bl]=signal.lfilter(b,a,x[k*bl:(k+1)*bl])
    e=(t/(t1-t0))**2.2; return out*e*vel*3

WORDS=[(1.0,2.01),(3.0,4.0),(5.04,6.12),(7.14,8.12),(8.31,9.35),(9.55,10.78),(11.81,12.72),(13.78,14.71)]
BPM=120; beat=60/BPM
mus=np.zeros((2,N)); dry_kick=np.zeros(N)
def chord(t0,t1,notes,vel=1.0,cut=1600,gain=0.18,pan_w=0.25):
    for k,m in enumerate(notes):
        x=pad_note(m,t1-t0+0.8,vel,cut=cut); add(mus,x,t0,pan=(k-len(notes)/2)*pan_w,gain=gain)
def sub(t0,t1,m,gain=0.32):
    n=int(SR*(t1-t0+0.3)); t=np.arange(n)/SR; x=np.sin(2*np.pi*mtof(m)*t)*np.minimum(1,t/0.1)*np.minimum(1,(n/SR-t)/0.25); add(mus,x,t0,gain=gain)
# arcs: three soft sine "bloops" rising
for k,(tt,m) in enumerate([(0.15,67),(0.45,74),(0.75,79)]): add(mus,bell(m,1.6,0.7),tt,pan=(k-1)*0.4,gain=0.14)
add(mus,sweep(0.0,1.0),0.0,gain=0.06)
# FOCUS 1.0-3.0  Gm9 soft keys (lofi)
chord(1.0,3.0,[43,55,58,62,65],0.6,cut=1200,gain=0.16); sub(1.0,3.0,31)
for i,m in enumerate([70,74,77,81,77,74,70,74]): add(mus,pluck(m,0.55),1.0+i*0.25,pan=-0.3+0.1*i,gain=0.24)
# HUSTLE 3.0-5.04 driving
t=3.0
while t<5.04:
    add(mus,kick(0.9),t,gain=0.55); dry_kick[int(t*SR)]=1; t+=0.5
t=3.25
while t<5.04: add(mus,hat(0.5),t,pan=0.3,gain=0.14); t+=0.25
t=3.5
while t<5.04:
    n=int(SR*0.18); tt=np.arange(n)/SR; sn=(hp(rng.standard_normal(n),1500)*np.exp(-tt*22)+0.4*np.sin(2*np.pi*190*tt)*np.exp(-tt*30)); add(mus,sn,t,gain=0.30); t+=1.0
chord(3.0,5.04,[48,55,60,63],0.7,cut=2400,gain=0.15)
for tt,m in [(3.0,31),(3.5,31),(4.0,27),(4.5,29)]: sub(tt,tt+0.45,m,0.34)
for i,m in enumerate([79,82,86,82,79,82,86,89]): add(mus,pluck(m,0.7),3.0+i*0.25+0.0,pan=0.2,gain=0.22)
# CALM 5.04-7.14 pads, no drums
chord(5.04,7.14,[39,51,55,58,62],0.9,cut=1100,gain=0.18); sub(5.04,7.14,27,0.30)
for i,m in enumerate([74,70,67,70]): add(mus,bell(m+12 if m<70 else m,1.8,0.5),5.2+i*0.5,pan=(i-1.5)*0.3,gain=0.11)
# RING BUILD 7.14-10.78
t=7.14
while t<10.78:
    add(mus,kick(0.8),t,gain=0.5); dry_kick[int(t*SR)]=1; t+=1.0
t=7.14
while t<10.78: add(mus,hat(0.45),t+0.25,pan=0.3,gain=0.14); add(mus,hat(0.3),t+0.75,pan=-0.3,gain=0.12); t+=1.0
for (a,b,notes,r) in [(7.14,8.3,[43,55,58,62],31),(8.3,9.55,[39,51,55,58],27),(9.55,10.78,[46,58,62,65],34)]:
    chord(a,b,notes,0.8,cut=2000,gain=0.15); sub(a,b,r,0.30)
for i in range(14): add(mus,pluck([74,77,81,86,81,77,74][i%7]+(12 if i>6 else 0),0.6+0.03*i),7.14+i*0.25,pan=-0.4+0.06*i,gain=0.2)
add(mus,sweep(9.0,10.78),9.0,gain=0.10)
# snare roll into collapse
for i,tt in enumerate(np.linspace(10.0,10.78,9)):
    n=int(SR*0.1); tt2=np.arange(n)/SR; add(mus,hp(rng.standard_normal(n),1800)*np.exp(-tt2*35),tt,gain=0.10+0.02*i)
# LOGO 11.81 G major add9 bells + pad + sub, rings to the end
for k,m in enumerate([55,62,67,71,74,79]): add(mus,bell(m,8.0,0.9),11.81+k*0.02,pan=(k-2.5)*0.3,gain=0.12)
chord(11.81,DUR+1,[43,55,62,67,71,74],0.9,cut=2600,gain=0.14); sub(11.81,DUR,31,0.34)
add(mus,kick(1.0),11.81,gain=0.6); dry_kick[int(11.81*SR)]=1
# PRESS PLAY 13.78 little bell motif
add(mus,bell(91,3.0,0.7),13.78,pan=0.3,gain=0.10); add(mus,bell(86,3.0,0.7),13.90,pan=-0.3,gain=0.10)
# reverb
ir_n=int(SR*3.2); ir=rng.standard_normal((2,ir_n))*np.exp(-np.arange(ir_n)/SR*1.6)[None,:]; ir=np.array([lp(c,5500,1) for c in ir]); ir[:, :int(0.02*SR)]*=np.linspace(0,1,int(0.02*SR))
wet=np.array([signal.fftconvolve(mus[c],ir[c])[:N] for c in range(2)])*0.045
mus=mus*0.8+wet; mus=mus*(0.5/np.abs(mus).max())
mus_raw=mus.copy()    # un-ducked music, used to drive the audio-reactive visuals
# ---- VO (Maya take, HPF only) ----
raw=subprocess.run(['ffmpeg','-v','error','-i','../assets_in/vo/maya_take.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
vo=hp(np.frombuffer(raw,dtype=np.float32).astype(np.float64),90,2)
VO=np.zeros(N); i0=int(VO_OFF*SR); VO[i0:i0+len(vo)]=vo[:N-i0]
words=WORDS
act=np.zeros(N)
for a_,b_ in words: act[int((a_-0.12)*SR):int((b_+0.12)*SR)]=1
dec=48; a_d=act[::dec]; y=0.0; ka=np.exp(-1/(0.03*SR/dec)); kr=np.exp(-1/(0.30*SR/dec)); env=np.zeros_like(a_d)
for i,v in enumerate(a_d):
    k=ka if v>y else kr; y=k*y+(1-k)*v; env[i]=y
env=np.interp(np.arange(N),np.arange(len(env))*dec,env)
def rms_db(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-12)
need=0.0
for a_,b_ in words:
    s=slice(int(a_*SR),int(b_*SR)); d=rms_db(VO[s])-rms_db(mus[0][s]*0.5+mus[1][s]*0.5); need=max(need,17.5-d)
base_db=-9.0; speech_db=-need
g_out=10**(base_db/20); g_in=10**(min(base_db,speech_db-2.5)/20)
gain=g_out*(1-env)+g_in*env; mus_d=mus*gain[None,:]
fade=np.ones(N); nf=int(0.5*SR); fade[-nf:]=np.linspace(1,0,nf)**1.5; mus_d*=fade[None,:]
for a_,b_ in words:
    s=slice(int(a_*SR),int(b_*SR)); print('%.2f-%.2f  VO %.1f dB  music %.1f dB  ratio %.1f'%(a_,b_,rms_db(VO[s]),rms_db(mus_d[:,s]),rms_db(VO[s])-rms_db(mus_d[:,s])))
# ---- SFX ----
import glob
def load_sfx(key):
    f=glob.glob('../assets_in/sfx/%s_*.mp3'%key)[0]
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw,dtype=np.float32).astype(np.float64)
def onset(x,thr=0.08):
    m=np.abs(x).max(); idx=np.where(np.abs(x)>thr*m)[0]; return idx[0]/SR if len(idx) else 0.0
def peakpos(x):
    e=np.convolve(np.abs(x),np.ones(int(0.03*SR))/int(0.03*SR),'same'); return int(np.argmax(e))/SR
sfx=np.zeros((2,N))
def S(key,t,mode='peak',gain=0.5,pan=0.0,hpf=None,lpf=None,trim=None,rate=1.0):
    x=load_sfx(key).copy()
    if rate!=1.0: x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x)
    if trim: x=x[:int(trim*SR)]; fo=int(min(0.12,trim/4)*SR); x[-fo:]*=np.linspace(1,0,fo)
    if hpf: x=hp(x,hpf,2)
    if lpf: x=lp(x,lpf,2)
    x=x/np.abs(x).max()
    off={'peak':peakpos(x),'onset':onset(x),'end':len(x)/SR}[mode]
    t0=t-off
    if t0<0: x=x[int(-t0*SR):]; t0=0
    add(sfx,x,t0,pan=pan,gain=gain)
def ticks(t_end,n=7,span=0.28,gain=0.22):   # slot-roll ticks, accelerating, ending at the landing
    for k in range(n):
        tt=t_end-span*(1-(k/(n-1))**0.6)*1.0-0.0
        S('click_cool_interface',max(0.05,tt),'onset',gain*(0.6+0.4*k/(n-1)),hpf=900,pan=(k%3-1)*0.25,rate=1.0+0.12*k)
for k,tt in enumerate([0.15,0.45,0.75]):                 # arcs
    S('sweep_fast_small',tt+0.05,'peak',0.28,hpf=500,pan=(k-1)*0.4); S('hit_short_bass',tt,'onset',0.30,lpf=2500)
S('whoosh_fast_transition',1.00,'peak',0.45,hpf=250); S('hit_short_bass',1.00,'onset',0.55); ticks(1.66,n=9,span=0.6); S('hit_short_bass',1.66,'onset',0.5)
S('whoosh_cinematic_fast',3.00,'peak',0.50,hpf=250,pan=0.2); S('hit_short_bass',3.00,'onset',0.60); S('impact_whoosh_deep',3.0,'onset',0.25,trim=1.2); ticks(3.29,n=9,span=0.55); S('hit_short_bass',3.29,'onset',0.55)
S('whoosh_arrow',5.04,'peak',0.40,hpf=250,pan=-0.2); S('hit_short_bass',5.04,'onset',0.35); S('swoosh_windy',5.0,'peak',0.28,hpf=300); ticks(5.66,n=8,span=0.55,gain=0.16); S('hit_short_bass',5.66,'onset',0.4)
S('swoosh_vacuum',7.10,'peak',0.45,hpf=300); S('impact_whoosh_deep',7.14,'onset',0.55); S('hit_short_bass',7.14,'onset',0.5)
for tt in (8.31,9.55): S('whoosh_arrow',tt,'peak',0.28,hpf=500,pan=0.3)
S('riser_cinematic_trailer',11.78,'end',0.45,hpf=250)
S('impact_big_cinematic',11.81,'onset',0.75,lpf=9000)
S('sparkle_sweeping_intro',12.95,'peak',0.38,hpf=500)
S('click_select',13.78,'onset',0.50); S('click_cool_interface',13.80,'onset',0.35,hpf=600); S('hit_short_bass',13.78,'onset',0.30)
S('sweep_fast_small',17.15,'peak',0.25,hpf=400)
for i in range(6): S('click_cool_interface',17.35+i*0.09,'onset',0.12,hpf=900)
# ---- v2: denser sound design ----
for k,tt in enumerate([0.15,0.45,0.75]): S('pop_light',tt+0.02,'onset',0.35,hpf=600,pan=(k-1)*0.4)
S('swell_short_scifi',1.0,'end',0.35,hpf=300)
for base,n in [(1.0,7),(3.0,6),(5.04,10)]:
    for i in range(n): S('click_cool_interface',base+0.04*i+0.04,'onset',0.10,hpf=1200,pan=(i%5-2)*0.2,rate=1.0+0.05*i)
for ww in (1.0,3.0,5.04): S('whoosh_dagger',ww-0.02,'peak',0.35,hpf=500); S('sweep_magic',ww+0.15,'peak',0.18,hpf=700)
S('sparkle_fairy',1.71,'onset',0.28,hpf=700); S('click_select',1.66,'onset',0.35)
S('hit_metal',3.29,'onset',0.38,hpf=300); S('swoosh_fast',3.19,'peak',0.3,hpf=400)
S('sparkle_fairy',5.71,'onset',0.25,hpf=700); S('click_select',5.66,'onset',0.30)
for tt in (3.5,4.0,4.5): S('whoosh_air',tt-0.05,'peak',0.14,hpf=900,trim=0.6); S('hit_short_bass',tt,'onset',0.22,lpf=2000)
S('whoosh_rocket',7.14,'peak',0.40,hpf=300,trim=2.0)
for tt in (8.14,9.14,10.14): S('hit_short_bass',tt,'onset',0.32); S('sparkle_magic',tt,'onset',0.15,hpf=1000,trim=1.5)
for tt,n in [(7.14,3),(8.31,4),(9.55,4)]:
    S('whoosh_arrow',tt-0.05,'peak',0.25,hpf=500)
    for i in range(n): S('pop_light',tt+0.22*i+0.05,'onset',0.18,hpf=800,pan=(i%3-1)*0.3)
S('swoosh_flying',11.5,'peak',0.35,hpf=400); S('sweep_magic',11.8,'end',0.30,hpf=500)
S('sparkle_magic',11.95,'onset',0.35,hpf=600); S('swoosh_fast',12.0,'peak',0.35,hpf=400); S('whoosh_air',11.81,'peak',0.2,hpf=500)
S('pop_light',13.35,'onset',0.35); S('sparkle_fairy',13.8,'onset',0.22,hpf=800); S('whoosh_dagger',14.0,'peak',0.2,hpf=700)
sg=10**(-10.0/20); sfx=sfx*((1-env)+sg*env)[None,:]; sfx*=fade[None,:]
for a_,b_ in words:
    s=slice(int(a_*SR),int(b_*SR)); print('SFX %.2f-%.2f  ratio %.1f'%(a_,b_,rms_db(VO[s])-rms_db(sfx[:,s])))
# ---- audio-reactive analysis (from the un-ducked music) -> JSON, 60 fps ----
import json
mono=mus_raw.mean(0); FPS=60; nfr=int(DUR*FPS); NB=32; edges=np.geomspace(50,12000,NB+1); win=2048
bands=np.zeros((nfr,NB))
for f in range(nfr):
    c=int(f/FPS*SR); seg=mono[max(0,c-win//2):c+win//2]
    if len(seg)<win: seg=np.pad(seg,(0,win-len(seg)))
    sp=np.abs(np.fft.rfft(seg*np.hanning(win)))**2; fr=np.fft.rfftfreq(win,1/SR)
    for b in range(NB):
        m=(fr>=edges[b])&(fr<edges[b+1]); bands[f,b]=sp[m].mean() if m.any() else 0
bands=np.log10(bands+1e-9); lo,hi=np.percentile(bands,5),np.percentile(bands,99.5); bands=np.clip((bands-lo)/(hi-lo),0,1)
sm=np.zeros_like(bands)
for f in range(nfr): sm[f]=bands[f] if f==0 else np.maximum(bands[f],sm[f-1]*0.82)
kick_env=np.zeros(nfr)
for ks in np.where(dry_kick>0)[0]:
    fk=int(ks/SR*FPS)
    for d in range(0,18):
        if fk+d<nfr: kick_env[fk+d]=max(kick_env[fk+d],np.exp(-d/5.0))
json.dump({'fps':FPS,'bands':np.round(sm,3).tolist(),'kick':np.round(kick_env,3).tolist()},open('audio.json','w'))
from scipy.io import wavfile
def save(name,x): wavfile.write(name,SR,x.T.astype(np.float32))
VOs=np.stack([VO,VO]); save('vo_stem.wav',VOs); save('music_stem.wav',mus_d); save('sfx_stem.wav',sfx); save('mix_raw.wav',VOs+mus_d+sfx)
print('peak mix',np.abs(VOs+mus_d+sfx).max(),'frames',nfr)
