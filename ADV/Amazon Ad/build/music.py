import numpy as np, subprocess, sys, wave
from scipy import signal
SR=48000; DUR=14.0; N=int(SR*DUR); VO_OFF=0.8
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
HITS=[0.8,1.45,1.75,2.37,3.29,4.22,6.36,7.82,8.83]
chords=[(0.0,4.22,[50,57,62,66,69]),(4.22,6.36,[47,54,59,62,66]),(6.36,7.82,[43,50,55,59,62]),(7.82,DUR+1,[38,50,57,62,66,69,73])]  # D, Bm7, Gmaj7, Dmaj9
mus=np.zeros((2,N))
# pad
for (a,b,notes) in chords:
    for k,m in enumerate(notes):
        x=pad_note(m+12 if m<45 else m,min(b,DUR+1)-a+0.8,0.5 if a<7 else 0.7,cut=1500 if a<7 else 2600)
        add(mus,x,a,pan=(k-2)*0.25,gain=0.18)
# sub
for (a,b,notes) in chords:
    n=int(SR*(min(b,DUR)-a+0.5)); t=np.arange(n)/SR; f=mtof(notes[0]); x=np.sin(2*np.pi*f*t)*np.minimum(1,t/0.2)*np.minimum(1,(n/SR-t)/0.4)
    add(mus,x,a,gain=0.34)
# risers
add(mus,sweep(0.0,0.8),0.0,gain=0.07); add(mus,sweep(6.75,7.82),6.75,gain=0.12)
# hits
for h in HITS: add(mus,kick(1.0 if h in (6.36,7.82) else 0.7),h,gain=0.5)
# arpeggio plucks on 8ths from 2.37 to 6.36
scale=[62,64,66,69,71,74,78,81]  # D major pentatonic-ish
beat=60/110; step=beat/2; i=0; t=2.37
chord_roots=lambda tt: 0 if tt<4.22 else (2 if tt<6.36 else 4)
patterns=[[0,2,3,5,3,2,4,2],[0,2,4,6,4,2,3,1],[1,3,5,6,5,3,4,2]]
while t<7.6:
    p=patterns[0 if t<4.22 else (1 if t<6.36 else 2)]; m=scale[p[i%8]]
    if t>=4.22 and t<6.36: m-=3 if p[i%8]%2 else 0
    add(mus,pluck(m,0.9 if i%2==0 else 0.6),t,pan=-0.5+0.1*(i%11)-0.2,gain=0.30); t+=step; i+=1
# hats
t=4.22
while t<6.36: add(mus,hat(0.5),t,pan=0.3,gain=0.12); t+=beat/4
# big chord bell stack at 7.82 + ring
for k,m in enumerate([62,66,69,73,76,81]): add(mus,bell(m,7.0,0.9),7.82+k*0.02,pan=(k-2.5)*0.3,gain=0.12)
# reverb
ir_n=int(SR*3.0); ir=rng.standard_normal((2,ir_n))*np.exp(-np.arange(ir_n)/SR*1.7)[None,:]; ir=np.array([lp(c,5000,1) for c in ir]); ir[:, :int(0.02*SR)]*=np.linspace(0,1,int(0.02*SR))
wet=np.array([signal.fftconvolve(mus[c],ir[c])[:N] for c in range(2)])*0.045
mus=mus*0.8+wet
mus=mus*(0.5/np.abs(mus).max())
# ---- VO ----
wav=subprocess.run(['ffmpeg','-v','error','-i','../assets_in/vo/jessica_take1.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
vo=np.frombuffer(wav,dtype=np.float32).astype(np.float64)
vo=hp(vo,90,2)
# gentle presence +2.5 dB @3.2k
b,a=signal.iirpeak(3200/(SR/2),1.2); vo=vo+0.33*signal.lfilter(b,a,vo)
VO=np.zeros(N); i0=int(VO_OFF*SR); VO[i0:i0+len(vo)]=vo[:N-i0]
# ---- ducking: speech windows ----
words=[(0.8,2.02),(2.37,3.05),(3.29,3.83),(4.22,5.94),(6.36,7.40),(7.82,8.45),(8.83,9.42)]
act=np.zeros(N)
for a_,b_ in words: act[int((a_-0.12)*SR):int((b_+0.12)*SR)]=1
def smooth(x,att,rel):
    out=np.zeros_like(x); y=0; ka=np.exp(-1/(att*SR)); kr=np.exp(-1/(rel*SR))
    for i in range(0,len(x),1):
        k=ka if x[i]>y else kr; y=k*y+(1-k)*x[i]; out[i]=y
    return out
sm=smooth(act[::48],0.03*SR/48,0.28*SR/48) if False else None
# do smoothing on decimated envelope then interpolate
dec=48; a_d=act[::dec]; y=0.0; ka=np.exp(-1/(0.03*SR/dec)); kr=np.exp(-1/(0.30*SR/dec)); env=np.zeros_like(a_d)
for i,v in enumerate(a_d):
    k=ka if v>y else kr; y=k*y+(1-k)*v; env[i]=y
env=np.interp(np.arange(N),np.arange(len(env))*dec,env)
def rms_db(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-12)
# compute required duck depth so that music RMS in each speech window is >= 17 dB under VO RMS
need=0.0
for a_,b_ in words:
    s=slice(int(a_*SR),int(b_*SR)); d=rms_db(VO[s])-rms_db(mus[0][s]*0.5+mus[1][s]*0.5)
    need=max(need,16.0-d+0.0)   # need extra attenuation beyond current level
print('extra duck needed (dB) before music base gain:',round(need,2))
base_db=-9.0                     # music base level before ducking (outside speech)
speech_db=-need-0.0 if need>0 else 0.0
# gain curve: base outside speech; inside speech enforce ratio >=17 dB (so absolute min(base, speech_db))
g_out=10**(base_db/20); g_in=10**(min(base_db,speech_db-2.5)/20)
gain=g_out*(1-env)+g_in*env
mus_d=mus*gain[None,:]
# music tail fade
fade=np.ones(N); nf=int(0.4*SR); fade[-nf:]=np.linspace(1,0,nf)**1.5; mus_d*=fade[None,:]
VOs=np.stack([VO,VO])*1.0
# verify
for a_,b_ in words:
    s=slice(int(a_*SR),int(b_*SR)); print('%.2f-%.2f  VO %.1f dB  music %.1f dB  ratio %.1f'%(a_,b_,rms_db(VO[s]),rms_db(mus_d[:,s]),rms_db(VO[s])-rms_db(mus_d[:,s])))
from scipy.io import wavfile
def save(name,x): wavfile.write(name,SR,x.T.astype(np.float32))
save('vo_stem.wav',VOs); save('music_stem.wav',mus_d); save('mix_raw.wav',VOs*1.0+mus_d)
print('peak mix',np.abs(VOs+mus_d).max())
