"""Original synthesized sound design + music for the 30s spot (no samples => no licensing issues).
Timing comes from common.py so it stays locked to the picture."""
import numpy as np
from scipy import signal
from scipy.io import wavfile
import os
from common import *

SR = 44100
N = int(SR * DUR)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(42)

def tarr(d): return np.arange(int(d * SR)) / SR
def place(buf, snd, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(snd) <= 0: return
    j = max(i, 0); k = min(i + len(snd), N)
    seg = snd[j - i:k - i] * gain
    buf[0, j:k] += seg * (1 - max(pan, 0)); buf[1, j:k] += seg * (1 + min(pan, 0))
def lp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def noise(d): return rng.standard_normal(int(d * SR))
def sat(x, k=2.0): return np.tanh(x * k) / np.tanh(k)

# ---------------------------------------------------------------- one-shots
def kick(vol=1.0):
    t = tarr(.45); f = 45 + 110 * np.exp(-t * 38)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 7) + .35 * np.sin(2 * ph) * np.exp(-t * 20)
    s += hp(noise(.45), 2500) * np.exp(-t * 90) * .15
    return sat(s, 1.8) * vol
def clap(vol=1.0):
    t = tarr(.3); s = np.zeros_like(t)
    for o in (0, .011, .022): s[int(o * SR):] += (noise(.3)[:len(t) - int(o * SR)]) * np.exp(-tarr(.3)[:len(t) - int(o * SR)] * 120) * .6
    s += noise(.3) * np.exp(-t * 18) * .35
    return bp(s, 900, 6500) * vol * 1.6
def hat(d=.06, vol=1.0): t = tarr(d); return hp(noise(d), 7000) * np.exp(-t * (500 if d < .1 else 22)) * vol
def whoosh(d=.8, up=True, vol=1.0):
    n = noise(d); t = tarr(d); out = np.zeros_like(n)
    cs = np.linspace(300, 9000, 8) if up else np.linspace(9000, 300, 8)
    for a, b in zip(range(8), range(1, 9)):
        pass
    # swept bandpass via block filtering
    blocks = 24; bl = len(n) // blocks
    for b in range(blocks):
        fr = b / blocks if up else 1 - b / blocks
        fc = 300 * (30 ** fr)
        seg = n[b * bl:(b + 1) * bl]
        out[b * bl:(b + 1) * bl] = bp(seg, fc * .7, min(fc * 1.5, 20000), 2)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** (1.5 if up else 1.5)
    env = (t / d) ** 1.6 if up else (1 - t / d) ** 1.6
    return out * env * vol * 2.2
def impact(d=2.5, vol=1.0):
    t = tarr(d); f = 38 + 90 * np.exp(-t * 14)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
    s += lp(noise(d), 700) * np.exp(-t * 7) * .7 + hp(noise(d), 3000) * np.exp(-t * 14) * .25
    return sat(s, 1.5) * vol
def sub808(note=45, d=1.6, vol=1.0, glide=1.8):
    t = tarr(d); f = note * (1 + glide * np.exp(-t * 14))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.8)
    return sat(s, 2.2) * vol
def sawsynth(f, d, cut=2000, vol=1.0, det=(0, .006, -.006), atk=.005, rel=.1, tail=0.0):
    t = tarr(d + tail); s = np.zeros_like(t)
    for dt in det:
        s += signal.sawtooth(2 * np.pi * f * (1 + dt) * t) / len(det)
    s = lp(s, cut)
    env = np.clip(t / atk, 0, 1) * np.where(t < d, 1, np.exp(-(t - d) / rel))
    return s * env * vol
def heartbeat(vol=1.0, deep=True):
    t = tarr(.35); s = np.sin(2 * np.pi * (52 + 40 * np.exp(-t * 30)) * t) * np.exp(-t * 14)
    s += lp(noise(.35), 180) * np.exp(-t * 25) * .5
    return sat(s, 1.6) * vol

def can_open(vol=1.0):
    # tab "tick", pressurised pop, then fizz
    t = tarr(.06); tick = bp(noise(.06), 1800, 6000) * np.exp(-t * 90) * .8
    t = tarr(.25); pop = np.sin(2 * np.pi * np.cumsum(1100 * np.exp(-t * 14) + 180) / SR) * np.exp(-t * 28) * .9
    pop += lp(noise(.25), 3500) * np.exp(-t * 35) * .9
    d = 3.2; t = tarr(d)
    fz = hp(noise(d), 2500) * np.exp(-t * 1.6)
    crackle = (rng.random(len(t)) < .012 * np.exp(-t * .8)).astype(float)
    crackle = signal.lfilter([1], [1, -.55], crackle) * 2.2
    fz = fz * (.55 + .45 * np.abs(np.sin(t * 40 + np.cumsum(rng.standard_normal(len(t))) * .002))) + hp(crackle, 2000) * .9
    out = np.zeros(int(d * SR)); out[:len(tick)] += tick
    out[int(.045 * SR):int(.045 * SR) + len(pop)] += pop
    out[int(.05 * SR):] += fz[:len(out) - int(.05 * SR)] * .55
    return out * vol

# ---------------------------------------------------------------- reverb
def reverb_ir(d=2.2):
    t = tarr(d)
    ir = np.stack([noise(d) * np.exp(-t * 2.6), noise(d) * np.exp(-t * 2.6)])
    ir = lp(ir, 7000)
    return ir / np.sqrt((ir ** 2).sum())
def reverb(x, wet=.2, d=2.2):
    ir = reverb_ir(d)
    l = signal.fftconvolve(x[0], ir[0])[:N]; r = signal.fftconvolve(x[1], ir[1])[:N]
    out = x.copy(); out[0] += wet * l * 3; out[1] += wet * r * 3
    return out

# ---------------------------------------------------------------- tracks
def build():
    fx = np.zeros((2, N)); mus = np.zeros((2, N)); sub = np.zeros((2, N)); amb = np.zeros((2, N))
    bar = 4 * BEAT; B = BEAT

    # ----- Scene 1: ambience + heartbeat (0-4s) + tension drone
    t = tarr(DUR)
    drone = lp(noise(DUR), 260) * .22 + np.sin(2 * np.pi * 55 * t) * .08 + np.sin(2 * np.pi * 82.4 * t) * .04
    drone *= np.interp(t, [0, 1.5, 3.7, 4.0, 5.4, 8], [0, .7, 1, .3, .12, .05])
    amb[0] += drone; amb[1] += drone
    hiss = hp(noise(DUR), 5000) * .018 * np.interp(t, [0, 1, 3.9, 4.2], [0, 1, 1, 0])
    amb[0] += hiss; amb[1] += hiss
    for h in heartbeats():
        g = .9 + .25 * (h / 4)
        place(fx, heartbeat(), h, g); place(fx, heartbeat(), h + .2, g * .6)
    # rising tension riser into scene 2
    place(fx, whoosh(1.1, True, .7), 3.0, .5)

    # ----- Scene 2: slam / pop / drop
    place(fx, impact(2.8, 1.0), EV['slam'], .95)
    place(fx, whoosh(.45, False, .7), EV['slam'] - .05, .6)
    place(fx, can_open(), EV['pop'], .95, 0)
    place(fx, whoosh(.5, True, .6), EV['drop'] - .5, .6)
    place(fx, impact(3.0, 1.2), EV['drop'], 1.0)
    place(sub, sub808(41, 2.5, 1.1, 2.4), EV['drop'], 1.0)
    place(fx, hat(.4, .7), EV['drop'], .4)
    # water-spray textures
    sp = hp(noise(2.0), 3500) * np.exp(-tarr(2.0) * 1.8) * .35
    place(fx, sp, EV['pop'] + .2, 1.0)

    # ----- Music (120 BPM, grid origin T_DROP). Am - F - C - G, 2 beats per chord? use 1 bar per chord
    chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]        # MIDI
    roots = [33, 29, 36, 31]                                                # A1 F1 C2 G1
    mf = lambda m: 440 * 2 ** ((m - 69) / 12)
    k_kick = kick(1.0); k_clap = clap(.8)
    sidechain = np.ones(N)
    def sc_hit(tt, depth=.7, rel=.22):
        i = int(tt * SR); L = int(rel * 3 * SR)
        if i >= N: return
        e = 1 - depth * np.exp(-np.arange(min(L, N - i)) / SR / rel)
        sidechain[i:i + len(e)] *= e
    def energy(tt):   # overall music intensity: builds to peak in scene 4
        return float(np.interp(tt, [5.5, 8.0, 10.5, 13.0, 14.0, 21.5, 23.0, 27, 29.5, 30], [.35, .45, .6, .85, 1.0, 1.0, .9, .75, .6, 0]))
    # pad (full length from the drop)
    t0 = T_DROP; nbars = int((DUR - t0) / bar) + 1
    for b in range(nbars):
        tb = t0 + b * bar; ch = chords[b % 4]
        if tb >= DUR: break
        d = bar + .6
        pad = np.zeros(int(d * SR))
        for m in ch:
            n = sawsynth(mf(m), d, cut=np.interp(tb, [5.5, 10, 13, 23, 30], [600, 1400, 3500, 3000, 1800]), vol=.16, det=(0, .008, -.008, .014), atk=.35, rel=.25)
            pad[:len(n)] += n[:len(pad)]
        place(mus, pad, tb, .8 * energy(tb) + .1, 0)
    # bass + kick + hats + clap + arp
    nb = int((DUR - t0) / B)
    for n in range(nb):
        tt = t0 + n * B
        if tt >= DUR - .2: break
        bar_i = int((n // 4)) ; e = energy(tt)
        in_s3 = 8.0 <= tt < 13.0; in_s4 = 13.0 <= tt < 21.5; in_s5 = tt >= 23.0
        has_kick = (tt >= 8.0 and tt < 21.5) or tt >= 23.0
        if has_kick:
            place(mus, k_kick, tt, (.6 if in_s3 else .95) if not in_s5 else .85); sc_hit(tt, .75 if in_s4 else .55)
            if in_s4 and n % 2 == 0 and tt > 13.9: pass
        if (in_s4 or in_s5) and n % 2 == 1:
            place(mus, k_clap, tt, .75 if in_s4 else .5)
        # off-beat hats
        if tt >= 6.0 and not (21.5 <= tt < 23.0):
            place(mus, hat(.05, .55 * e), tt + B / 2, 1, .25)
            if in_s4:
                place(mus, hat(.05, .35), tt + B / 4, 1, -.25); place(mus, hat(.05, .35), tt + 3 * B / 4, 1, .25)
            if n % 4 == 3 and tt >= 8.0: place(mus, hat(.25, .5 * e), tt + B / 2 + .0, 1, 0)
        # rolling bass (8th notes) once kick enters
        if tt >= 8.0 and not (21.5 <= tt < 23.0):
            root = roots[(n // 4) % 4]
            for h in range(2):
                tb = tt + h * B / 2
                bs = sawsynth(mf(root + 12), B / 2 * .92, cut=np.interp(tb, [8, 13, 23], [350, 1400, 900]), vol=.5, det=(0, .004), rel=.05)
                place(mus, bs, tb, .85 * (1 if h == 0 else .7))
        # 16th arp lead
        if tt >= 10.0 and not (21.5 <= tt < 23.0) and (in_s4 or in_s5 or tt >= 10.5):
            ch = chords[(n // 4) % 4]; pat = [0, 2, 1, 2, 0, 2, 1, 2]
            for s_i in range(4):
                tb = tt + s_i * B / 4
                m = ch[pat[(n * 4 + s_i) % len(pat)]] + 24
                a = sawsynth(mf(m), B / 4 * .8, cut=np.interp(tb, [10, 13, 23, 30], [1500, 5500, 4500, 3000]), vol=.22, det=(0, .005), rel=.04)
                lv = (.35 if in_s3 else (.7 if in_s4 else .4)) * (.7 + .3 * (s_i == 0))
                place(mus, a, tb, lv, (-.4 if s_i % 2 else .4))
    # snare roll + riser into the end of scene 4
    for j in range(24):
        tt = 21.5 + j * (B / 4) * (1 - j / 60)
        if tt < 23.0: place(mus, clap(.6), tt, .25 + .5 * j / 24)
    place(fx, whoosh(1.5, True, 1.0), 21.5, .9)
    # montage whooshes at each cut (soft) + hits
    for c in CUTS[1:]:
        place(fx, whoosh(.3, True, .6), c - .22, .45, rng.uniform(-.4, .4))
    place(fx, impact(2.0, .9), EV['montage'], .85)
    place(fx, whoosh(.45, True, .8), EV['montage'] - .5, .7)
    place(fx, whoosh(.5, False, .8), 7.55, .8)           # scene2->3 whip
    place(fx, whoosh(.5, True, .8), 12.5, .8)            # scene3 -> montage
    # scene 3 sip: gulp/swallow textures + energy swell
    place(fx, can_open(.35), 9.0, .0)  # (silent placeholder keeps timing explicit)
    gl = lp(noise(.5), 600) * np.sin(np.pi * tarr(.5) / .5) ** 2 * .5
    place(fx, gl, 10.15, .6); place(fx, gl, 10.8, .4)
    place(fx, whoosh(1.8, True, .6), 8.1, .5)
    place(fx, impact(2.2, .85), 10.0, .7)

    # ----- Scene 5: massive impact + text hits + logo sting
    place(fx, impact(4.0, 1.4), EV['impact'], 1.0); place(sub, sub808(43, 3.0, 1.2, 2.0), EV['impact'], 1.0)
    place(fx, hp(noise(3.0), 4500) * np.exp(-tarr(3.0) * 1.6) * .35, EV['impact'], 1.0)   # splash/crash
    place(fx, impact(2.0, .8), EV['txt1'], .65); place(fx, whoosh(.3, False, .7), EV['txt1'] - .05, .6)
    place(fx, impact(2.4, 1.0), EV['txt2'], .85); place(fx, whoosh(.3, False, .7), EV['txt2'] - .05, .6)
    place(sub, sub808(41, 1.4, .9, 1.5), EV['txt2'], .8)
    # logo sting: shimmering Am add9 chord + sub hit
    for k, m in enumerate((69, 72, 76, 79, 83)):
        n = sawsynth(mf(m), .2, cut=7000, vol=.2, det=(0, .003), atk=.003, rel=1.4, tail=1.6)
        place(mus, n, EV['logo'] + k * .045, .8, (-.5 + .25 * k))
    place(fx, impact(3.0, .8), EV['logo'], .6)
    place(fx, whoosh(.6, False, .6), EV['logo'] - .1, .5)
    # sparkle tail
    sp = hp(noise(2.5), 6000) * np.exp(-tarr(2.5) * 2.2) * .12
    place(fx, sp, EV['logo'], 1.0)

    # ---------------------------------------------------------------- mix
    side = sidechain
    mus_m = mus.copy(); mus_m[:, :] = mus * np.where(np.arange(N) / SR < 8.0, 1.0, 1.0)   # keep kick punchy
    # sidechain only the harmonic content (kick is in the same bus -> apply gently to bass/pads via ratio)
    mix = mus_m * (.55 + .45 * side) + sub * .9 + fx * 1.0 + amb
    mix = reverb(mix, .16, 2.2)
    # glue + master
    mix = sat(mix * .9, 1.3)
    fade = np.ones(N); tt = np.arange(N) / SR
    fade *= np.clip((DUR - tt) / .8, 0, 1) ** 1.2
    fade *= np.clip(tt / .05, 0, 1)
    mix *= fade
    mix /= max(np.abs(mix).max(), 1e-6); mix *= 10 ** (-1.0 / 20)
    return mix.T

if __name__ == '__main__':
    m = build()
    os.makedirs(f'{ROOT}/audio', exist_ok=True)
    wavfile.write(f'{ROOT}/audio/soundtrack.wav', SR, (m * 32767).astype(np.int16))
    print('wrote soundtrack.wav', m.shape, 'peak', np.abs(m).max())
