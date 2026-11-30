import numpy as np, subprocess, sys, wave
from scipy import signal
SR=48000; DUR=19.0; N=int(SR*DUR)
K=1.5
def WMAP(t): return t/K if t<21 else (14.0+(t-21)/K if t<23.25 else 15.5+(t-23.25))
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

import glob,json
FPS=30
_add=add
def add(buf,x,t0,pan=0.0,gain=1.0): _add(buf,x,WMAP(t0),pan,gain)
mus=np.zeros((2,N)); padb=np.zeros((2,N)); bassb=np.zeros((2,N)); kick_trig=np.zeros(N)
CH=[[45,48,52,57],[41,45,48,53],[48,52,55,60],[43,47,50,55]]; RT=[33,29,36,31]
LEAD=[[76,79,81,79],[77,81,84,81],[76,79,84,79],[74,79,83,79]]
def bar(t): return int(t//2)%4
def put(buf,x,t0,gain=1.0,pan=0.0): add(buf,x,t0,pan=pan,gain=gain)
def bass_note(t,m,dur,gain=0.34):
    n=int(SR*(dur+0.05)); tt=np.arange(n)/SR; f=mtof(m)
    x=np.sin(2*np.pi*f*tt)+0.35*lp(saw(f,n),420,2); x*=np.minimum(1,tt/0.01)*np.exp(-tt*2.2)*np.minimum(1,(n/SR-tt)/0.05)
    put(bassb,x,t,gain)
def stab(t,notes,dur=0.5,gain=0.16,cut=3500):
    for k,m in enumerate(notes):
        n=int(SR*dur); x=sum(saw(mtof(m),n,d) for d in (-.005,0,.005))/3; x=lp(x,cut,2); tt=np.arange(n)/SR; x*=np.exp(-tt*5)*np.minimum(1,tt/0.004)
        put(mus,x,t,gain,pan=(k-1.5)*0.3)
# ---- intro 0-1s: impact + stabs ----
put(mus,kick(1.0,1.6),0.0,0.7); n=int(SR*2.0); tt=np.arange(n)/SR; put(mus,np.sin(2*np.pi*(38+40*np.exp(-tt*3))*tt)*np.exp(-tt*1.6),0.0,0.55)
put(mus,lp(rng.standard_normal(n),6000)*np.exp(-tt*3)*0.5,0.0,0.18)
stab(0.0,[57,60,64,69],0.9,0.18); stab(0.5,[64,69],0.3,0.12); stab(0.75,[67,72],0.3,0.12)
add(mus,sweep(0.0,1.0/K),0.0,gain=0.06)
# ---- kicks (sidechain trigger) ----
def kk(t,v=0.85):
    put(mus,kick(v),t,0.58); kick_trig[int(WMAP(t)*SR)]=1
for t in np.arange(1.0,20.5,0.5): kk(t)
for t in np.arange(21.0,24.6,0.5): kk(t,0.9)
kk(21.0,1.0)
# ---- backbeat claps and hats ----
def clap(t,g=0.30):
    n=int(SR*0.22); tt=np.arange(n)/SR; x=hp(lp(rng.standard_normal(n),7000),900)*(np.exp(-tt*28)+0.6*np.exp(-((tt-0.012)**2)*4e4)); put(mus,x,t,g)
for t in np.arange(3.5,20.5,1.0): clap(t)
for t in np.arange(21.5,24.6,1.0): clap(t,0.22)
for t in np.arange(3.0,20.5,0.25): put(mus,hat(0.45 if (t*4)%2==0 else 0.7),t,0.13,pan=0.3)
for t in np.arange(21.0,24.6,0.25): put(mus,hat(0.5 if (t*4)%2==0 else 0.7),t,0.11,pan=0.3)
# ---- bass 3-20.5 and 21-25 ----
def bass_section(a,b):
    t=a
    while t<b-0.01:
        m=RT[bar(t)]; bass_note(t,m,0.38); bass_note(t+0.25,m+12,0.18,0.22); t+=0.5
bass_section(3.0,20.5); bass_section(21.0,24.5)
# ---- pads (chords) ----
def pad_section(a,b,vel=0.8,cut=1800):
    t=a
    while t<b-0.01:
        ch=CH[bar(t)]; seg=min(2.0-(t%2.0),b-t)
        for k,m in enumerate(ch): put(padb,pad_note(m,seg+0.6,vel,cut=cut),t,0.15,pan=(k-1.5)*0.3)
        t+=seg
pad_section(3.0,20.5); pad_section(21.0,25.0,0.9,2400)
# ---- arpeggio plucks 6-20.5 ----
t=6.0; i=0
while t<20.5:
    ch=CH[bar(t)]; m=ch[[0,1,2,3,2,1,3,2][i%8]]+24; put(mus,pluck(m,0.55 if i%2 else 0.8),t,0.20,pan=-0.5+0.14*(i%8)); t+=0.125; i+=1
# ---- lead bells 9-20.5 and 21-25 ----
def lead_section(a,b,g):
    t=a
    while t<b-0.01:
        ph=[0,0.75,1.0,1.5]; notes=LEAD[bar(t)]
        for p_,m in zip(ph,notes):
            tt_=t+p_
            if tt_<b: put(mus,bell(m,1.2,0.7),tt_,g,pan=0.2)
        t+=2.0
lead_section(9.0,20.5,0.10); lead_section(21.0,25.0,0.10)
# ---- snare fills before scene boundaries, crashes at scene starts ----
def snare(t,g=0.25):
    n=int(SR*0.18); tt=np.arange(n)/SR; x=hp(rng.standard_normal(n),1500)*np.exp(-tt*24)+0.4*np.sin(2*np.pi*190*tt)*np.exp(-tt*32); put(mus,x,t,g)
for sb in (3,6,9,12,15):
    for tt_,g in ((sb-0.375,0.16),(sb-0.25,0.2),(sb-0.125,0.26)): snare(tt_,g)
    put(mus,lp(rng.standard_normal(int(SR*1.4)),9000)*np.exp(-np.arange(int(SR*1.4))/SR*3)*0.5,sb,0.16)
# build 18-20.95: snare roll accelerating + riser
add(mus,sweep(0.0,2.9/K),18.0,gain=0.12)
t=19.0
while t<20.9:
    snare(t,0.12+0.14*(t-19)/1.9); t+=0.25 if t<19.75 else (0.125 if t<20.4 else 0.0625)
# drop at 21.0: impact + chord + boom
put(mus,kick(1.0,1.8),21.0,0.7); n=int(SR*2.5); tt=np.arange(n)/SR; put(mus,np.sin(2*np.pi*(36+44*np.exp(-tt*3))*tt)*np.exp(-tt*1.2),21.0,0.6)
stab(21.0,[57,60,64,69],1.2,0.20)
for k,m in enumerate([57,64,69,72,76]): put(mus,bell(m,5.0,0.9),21.0+k*0.02,0.10,pan=(k-2)*0.3)
# ---- gating: nothing sounds in the 20.5-21.0 "held breath" except the riser/snare roll ----
gate=np.ones(N); gate[int(WMAP(20.55)*SR):int(WMAP(20.98)*SR)]=0.0
# sidechain pump on pads/bass
sc=np.ones(N); ks=np.where(kick_trig>0)[0]
for k in ks:
    L=int(0.28*SR); e=1-0.6*np.exp(-np.arange(L)/SR/0.09); sc[k:k+L]=np.minimum(sc[k:k+L],e[:max(0,min(L,N-k))])
mus=mus+(padb+bassb)*sc[None,:]
mus=mus*gate[None,:]
# reverb
ir_n=int(SR*3.0); ir=rng.standard_normal((2,ir_n))*np.exp(-np.arange(ir_n)/SR*1.6)[None,:]; ir=np.array([lp(c,5500,1) for c in ir]); ir[:, :int(0.02*SR)]*=np.linspace(0,1,int(0.02*SR))
wet=np.array([signal.fftconvolve(mus[c],ir[c])[:N] for c in range(2)])*0.05
mus=mus*0.85+wet; mus=mus*(0.6/np.abs(mus).max())
# ---- SFX ----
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
    x=x/np.abs(x).max(); off={'peak':peakpos(x),'onset':onset(x),'end':len(x)/SR}[mode]; t0=WMAP(t)-off
    if t0<0: x=x[int(-t0*SR):]; t0=0
    _add(sfx,x,t0,pan=pan,gain=gain)
W_=[('s1',[.5,.75,1.0,1.25]),('s2',[3.25,3.75,4.0]),('s3',[6.25,6.5,6.75,7.0]),('s4',[9.25,9.5,9.75]),('s5',[12.25,12.5,12.75,13.0]),('s6',[15.25,15.75,16.0]),('s7',[18.25,18.75,19.25,19.5]),('s8',[21.0,21.25])]
for k,(sn,ts) in enumerate(W_):
    for j,t in enumerate(ts):
        S(['whoosh_fast_transition','whoosh_cinematic_fast','whoosh_arrow','swoosh_fast'][(k+j)%4],t-0.03,'peak',0.40,hpf=300,pan=(j%3-1)*0.25,trim=1.0)
        S('hit_short_bass',t,'onset',0.30+0.12*(j==len(ts)-1))
# scene starts
for st in (3,6,9,12,15,18):
    S('impact_whoosh_deep',st,'onset',0.50,trim=1.6); S('swoosh_flying',st-0.08,'peak',0.32,hpf=400); S('sweep_magic',st+0.1,'peak',0.16,hpf=800)
S('impact_big_cinematic',0.0,'onset',0.80,lpf=9000); S('impact_big_cinematic',21.0,'onset',0.85,lpf=9000)
S('swoosh_flying',20.9,'end',0.30,hpf=400); S('sparkle_sweeping_intro',1.9,'onset',0.28,hpf=600)
# S1 ring emblem: sparkle + riser
S('swell_short_scifi',1.0,'end',0.30,hpf=300); 
# S2 cards
for i in range(7): S('pop_light',3.1+0.12*i,'onset',0.22,hpf=600,pan=(i%5-2)*0.3); S('whoosh_air',3.05+0.12*i,'peak',0.12,hpf=900,trim=0.6)
S('sparkle_fairy',4.55,'onset',0.22,hpf=700)
# S3 phone + UI
S('swoosh_vacuum',6.1,'peak',0.40,hpf=300)
for i,tt in enumerate([7.0,7.25,7.5,7.75,8.0,8.25,8.5]): S('click_cool_interface',tt,'onset',0.22,hpf=900,pan=(i%3-1)*0.3,rate=1.0+0.06*i)
S('sparkle_magic',7.55,'onset',0.20,hpf=900,trim=1.5); S('click_select',8.0,'onset',0.35)
# S4 devices
for i,tt in enumerate([9.1,9.3,9.5]): S('whoosh_dagger',tt,'peak',0.30,hpf=500,pan=(i-1)*0.5); S('hit_metal',tt+0.12,'onset',0.28,hpf=300,pan=(i-1)*0.5)
S('sparkle_fairy',10.6,'onset',0.22,hpf=700)
# S5 mic + waves
S('swoosh_vacuum',12.1,'peak',0.40,hpf=300)
for i,tt in enumerate([12.5,13.0,13.5,14.0,14.5]): S('sparkle_magic',tt,'onset',0.14,hpf=1000,trim=1.2,pan=(i%2)*0.6-0.3)
# S6 headphones
S('whoosh_rocket',15.0,'peak',0.40,hpf=300,trim=2.0)
for tt in (16.0,17.0): S('sparkle_magic',tt,'onset',0.18,hpf=900,trim=1.5)
# S7 build
S('riser_cinematic_trailer',20.9,'end',0.50,hpf=250); S('whoosh_rocket',18.0,'peak',0.36,hpf=300,trim=2.0)
for i,tt in enumerate(np.concatenate([np.arange(18.5,19.5,0.25),np.arange(19.5,20.5,0.125),np.arange(20.5,20.9,0.0625)])):
    S('click_cool_interface',tt,'onset',0.12+0.12*min(1,(tt-18.5)/2.4),hpf=1000,pan=(i%5-2)*0.2,rate=1.0+0.25*min(1,(tt-18.5)/2.4))
for tt in (19.25,19.5): S('hit_metal',tt,'onset',0.35,hpf=300)
# S8 conversion
for i,tt in enumerate(np.arange(21.5,22.0,0.1)): S('click_cool_interface',tt,'onset',0.16,hpf=1000,pan=(i%3-1)*0.3,rate=1.0+0.1*i)
S('pop_light',22.0,'onset',0.40); S('sparkle_fairy',22.05,'onset',0.25,hpf=700)
S('whoosh_arrow',22.2,'peak',0.36,hpf=400); S('hit_short_bass',22.25,'onset',0.42)
S('swoosh_fast',22.7,'peak',0.40,hpf=400); S('hit_short_bass',22.75,'onset',0.5); S('click_select',22.8,'onset',0.40)
S('interface_start',23.0,'onset',0.28)
S('notification_magic',23.25,'onset',0.60); S('bell_notification',23.27,'onset',0.30,hpf=600); S('pop_light',23.5,'onset',0.40)
S('sparkle_sweeping_intro',23.7,'onset',0.30,hpf=600)
fade=np.ones(N); nf=int(0.3*SR); fade[-nf:]=np.linspace(1,0,nf)**1.5
sfx*=fade[None,:]; mus_d=mus*fade[None,:]
# ---- voice-over: one clip per scene, onset aligned to each headline ----
VOT=[0.60,3.35,6.35,9.35,12.35,15.35,18.35,21.25,None]
vo=np.zeros(N); wins=[]; prev_end=0.0
for i in range(9):
    raw=subprocess.run(['ffmpeg','-v','error','-i','../assets_in/vo/vo%d.mp3'%i,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=hp(np.frombuffer(raw,dtype=np.float32).astype(np.float64),90,2)
    idx=np.where(np.abs(x)>0.04*np.abs(x).max())[0]; a=max(0,idx[0]-int(0.02*SR)); b=min(len(x),idx[-1]+int(0.05*SR)); x=x[a:b]; x=x/np.abs(x).max()*0.8
    # compress internal pauses longer than 0.22 s to 0.12 s
    q=np.abs(x)<0.03; out_=[];i1=0;L=len(x)
    while i1<L:
        if q[i1]:
            j1=i1
            while j1<L and q[j1]: j1+=1
            gap=j1-i1
            out_.append(x[i1:i1+int(0.12*SR)] if gap>int(0.22*SR) else x[i1:j1]); i1=j1
        else:
            j1=i1
            while j1<L and not q[j1]: j1+=1
            out_.append(x[i1:j1]); i1=j1
    x=np.concatenate(out_)
    t0=WMAP(VOT[i]) if VOT[i] is not None else prev_end+0.2
    dur=len(x)/SR
    limit=(WMAP(VOT[i+1])-0.12 if (i<7) else (16.9 if i==7 else 18.85))-t0
    if dur>limit: rate=min(1.25,dur/limit); x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x); dur=len(x)/SR
    fi=int(0.01*SR); x[:fi]*=np.linspace(0,1,fi); x[-fi:]*=np.linspace(1,0,fi)
    i0=int(t0*SR); vo[i0:i0+len(x)]+=x[:N-i0]; wins.append((t0,t0+dur)); prev_end=t0+dur
print('VO windows',[(round(a_,2),round(b_,2)) for a_,b_ in wins])
act=np.zeros(N)
for k_,(a_,b_) in enumerate(wins): act[int((a_-0.03)*SR):int((b_+0.08)*SR)]=1
dec=48; a_d=act[::dec]; y=0.0; ka=np.exp(-1/(0.03*SR/dec)); kr=np.exp(-1/(0.25*SR/dec)); env=np.zeros_like(a_d)
for i_,v in enumerate(a_d):
    k=ka if v>y else kr; y=k*y+(1-k)*v; env[i_]=y
env=np.interp(np.arange(N),np.arange(len(env))*dec,env)
def rms_db(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-12)
need=0.0
for a_,b_ in wins:
    s_=slice(int(a_*SR),int(b_*SR)); need=max(need,rms_db(mus_d[:,s_])-(rms_db(vo[s_])-18.0))
gm=10**(-max(need,6.0)/20); mus_d=mus_d*((1-env)+gm*env)[None,:]
sfx=sfx*((1-env)+10**(-24/20)*env)[None,:]
for a_,b_ in wins:
    s_=slice(int(a_*SR),int(b_*SR)); print('%.2f-%.2f  VO %.1f dB  music ratio %.1f  sfx ratio %.1f'%(a_,b_,rms_db(vo[s_]),rms_db(vo[s_])-rms_db(mus_d[:,s_]),rms_db(vo[s_])-rms_db(sfx[:,s_])))
VOs=np.stack([vo,vo])*fade[None,:]
# ---- audio-reactive data from the music (30 fps) ----
mono=mus.mean(0); nfr=int(DUR*FPS); NB=32; edges=np.geomspace(50,12000,NB+1); win=2048
bands=np.zeros((nfr,NB))
for f in range(nfr):
    c=int(f/FPS*SR); seg=mono[max(0,c-win//2):c+win//2]
    if len(seg)<win: seg=np.pad(seg,(0,win-len(seg)))
    sp=np.abs(np.fft.rfft(seg*np.hanning(win)))**2; fr=np.fft.rfftfreq(win,1/SR)
    for b in range(NB):
        m=(fr>=edges[b])&(fr<edges[b+1]); bands[f,b]=sp[m].mean() if m.any() else 0
bands=np.log10(bands+1e-9); lo,hi=np.percentile(bands,5),np.percentile(bands,99.5); bands=np.clip((bands-lo)/(hi-lo),0,1)
sm=np.zeros_like(bands)
for f in range(nfr): sm[f]=bands[f] if f==0 else np.maximum(bands[f],sm[f-1]*0.8)
kick_env=np.zeros(nfr)
for ks_ in np.where(kick_trig>0)[0]:
    fk=int(ks_/SR*FPS)
    for d in range(0,9):
        if fk+d<nfr: kick_env[fk+d]=max(kick_env[fk+d],np.exp(-d/2.6))
json.dump({'fps':FPS,'bands':np.round(sm,3).tolist(),'kick':np.round(kick_env,3).tolist()},open('audio.json','w'))
from scipy.io import wavfile
def save(name,x): wavfile.write(name,SR,x.T.astype(np.float32))
save('vo_stem.wav',VOs); save('music_stem.wav',mus_d); save('sfx_stem.wav',sfx); save('mix_raw.wav',VOs+mus_d+sfx)
print('peak',np.abs(VOs+mus_d+sfx).max(),'frames',nfr)
