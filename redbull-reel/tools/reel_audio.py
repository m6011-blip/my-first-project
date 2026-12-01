"""15s original 120 BPM track for the Red Bull spec reel. Reuses the synth voices from the 30s spot."""
import sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'redbull-ad', 'src'))
import audio as A
from scipy.io import wavfile
SR, B = A.SR, 0.5
N = A.N                                    # buffers are 30 s; trimmed to 15 s at the end
fx = np.zeros((2, N)); mus = np.zeros((2, N)); sub = np.zeros((2, N)); amb = np.zeros((2, N))
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
t = A.tarr(30)
# 0-1.5 s: tired hum + typing ticks, then a gap of silence before the hit
hum = A.lp(A.noise(30), 220) * .22 + np.sin(2 * np.pi * 55 * t) * .08
amb[0] += hum * np.interp(t, [0, .3, 1.2, 1.42, 1.5, 1.7], [0, .8, 1, 0, 0, .15]); amb[1] = amb[0]
for i in range(5):
    tick = A.bp(A.noise(.04), 2000, 6000) * np.exp(-A.tarr(.04) * 110) * .5
    A.place(fx, tick, .27 + i * .1 + .0, .6)
# 1.5: can slam
A.place(fx, A.whoosh(.35, True, .8), 1.15, .7)
A.place(fx, A.impact(2.6, 1.2), 1.5, 1.0); A.place(sub, A.sub808(41, 2.2, 1.1, 2.2), 1.5, 1.0)
chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]; roots = [33, 29, 36, 31]
kick, clap = A.kick(1), A.clap(.8)
def pad(tb, ch, d, cut, vol):
    p = np.zeros(int(d * SR))
    for m in ch:
        n = A.sawsynth(mf(m), d, cut=cut, vol=.16, det=(0, .008, -.008, .014), atk=.3, rel=.25); p[:len(n)] += n[:len(p)]
    A.place(mus, p, tb, vol)
for b in range(7):
    tb = 1.5 + b * 2.0
    if tb < 15: pad(tb, chords[b % 4], 2.4, np.interp(tb, [1.5, 5, 10, 13], [700, 3500, 2500, 1800]), .55)
sc = np.ones(N)
def duck(tt):
    i = int(tt * SR); e = 1 - .65 * np.exp(-np.arange(int(.7 * SR)) / SR / .2); sc[i:i + len(e)] *= e[:max(0, min(len(e), N - i))]
for n in range(int((15 - 1.5) / B)):
    tt = 1.5 + n * B
    if tt >= 14.9: break
    full = 5.0 <= tt < 10.0; mid = 10.0 <= tt < 13.0; build = 3.0 <= tt < 5.0; end = tt >= 13.0
    if full or mid or build or tt == 13.0:
        A.place(mus, kick, tt, 1.0 if full else (.75 if mid else .6)); duck(tt)
    if full and n % 2 == 1: A.place(mus, clap, tt, .8)
    if tt >= 2.5 and not end:
        A.place(mus, A.hat(.05, .55), tt + B / 2, 1, .25)
        if full: A.place(mus, A.hat(.05, .35), tt + B / 4, 1, -.25); A.place(mus, A.hat(.05, .35), tt + 3 * B / 4, 1, .25)
    if (full or mid or build) :
        root = roots[(n // 4) % 4]
        for h in range(2):
            A.place(mus, A.sawsynth(mf(root + 12), B / 2 * .92, cut=np.interp(tt, [3, 5, 10], [400, 1500, 900]), vol=.5, det=(0, .004), rel=.05), tt + h * B / 2, .85 * (1 if h == 0 else .7))
    if (full or mid) and tt >= 5.0:
        ch = chords[(n // 4) % 4]; pat = [0, 2, 1, 2, 0, 2, 1, 2]
        for s in range(4):
            m = ch[pat[(n * 4 + s) % 8]] + 24
            A.place(mus, A.sawsynth(mf(m), B / 4 * .8, cut=5000 if full else 3200, vol=.22, det=(0, .005), rel=.04), tt + s * B / 4, (.7 if full else .4) * (.7 + .3 * (s == 0)), -.4 if s % 2 else .4)
# word hits (FOCUS 5.0 / ENERGY 6.5 / GO 8.0), riser into 5.0, hero hit 10.0
A.place(fx, A.whoosh(1.0, True, .9), 4.0, .8)
for tw, g in ((5.0, 1.0), (6.5, .8), (8.0, 1.0)):
    A.place(fx, A.impact(1.2, .9), tw, g); A.place(fx, A.whoosh(.25, False, .6), tw - .02, .5)
A.place(sub, A.sub808(43, 1.8, 1.0, 1.8), 8.0, .9)
A.place(fx, A.impact(2.4, 1.0), 10.0, .8); A.place(fx, A.whoosh(.5, False, .8), 9.8, .6)
A.place(fx, A.hp(A.noise(2.0), 5000) * np.exp(-A.tarr(2.0) * 2) * .12, 10.0, 1)
# 13.0: logo/CTA sting + final hit
A.place(fx, A.impact(3.0, 1.2), 13.0, .95); A.place(sub, A.sub808(41, 2.0, 1.1, 2.0), 13.0, 1.0)
for k, m in enumerate((69, 72, 76, 79, 83)):
    A.place(mus, A.sawsynth(mf(m), .2, cut=7000, vol=.2, det=(0, .003), atk=.003, rel=1.2, tail=1.4), 13.0 + k * .04, .8, -.5 + .25 * k)
mix = mus * (.55 + .45 * sc) + sub * .9 + fx + amb
mix = A.reverb(mix, .16, 2.0); mix = A.sat(mix * .9, 1.3)
tt = np.arange(N) / SR; mix = mix * np.clip((15 - tt) / .7, 0, 1) * np.clip(tt / .03, 0, 1)
mix = mix[:, :15 * SR]; mix /= np.abs(mix).max(); mix *= 10 ** (-1 / 20)
os.makedirs('public/audio', exist_ok=True)
wavfile.write('public/audio/music.wav', SR, (mix.T * 32767).astype(np.int16)); print('ok', mix.shape)
