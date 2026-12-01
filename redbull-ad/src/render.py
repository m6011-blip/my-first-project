"""Red Bull 'Give It Wings' 30s vertical ad - procedural cinematic renderer.

Takes the cleaned storyboard panels in ../source and animates them (virtual camera moves,
speed ramps, whip transitions, grade, bloom, particles, shockwaves, kinetic type).
Usage: python render.py [scene ...] [--test t1,t2,...]
"""
import os, sys, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from common import *

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = '/usr/share/fonts/opentype/inter/Inter-BlackItalic.otf'

# ------------------------------------------------------------------ helpers
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def lerp(a, b, t): return a + (b - a) * t
def sstep(x): x = clamp(x); return x * x * (3 - 2 * x)
def eo_expo(x): x = clamp(x); return 1.0 if x >= 1 else 1 - 2 ** (-10 * x)
def eo_cubic(x): x = clamp(x); return 1 - (1 - x) ** 3
def eio(x): x = clamp(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def decay(t, k): return math.exp(-k * t) if t >= 0 else 0.0

def load(name): return Image.open(f'{ROOT}/source/{name}').convert('RGB')
def to_pil(a): return Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))
def to_f(im): return np.asarray(im, np.float32) / 255.0

def blurbg(img, dark=0.5, fx=0.5, fy=0.5):
    sw, sh = img.size
    tw = sh * W / H
    if tw <= sw:
        x0 = (sw - tw) * fx; box = (x0, 0, x0 + tw, sh)
    else:
        th = sw * H / W; y0 = (sh - th) * fy; box = (0, y0, sw, y0 + th)
    sm = img.resize((54, 96), Image.BICUBIC, box=box).filter(ImageFilter.GaussianBlur(2))
    return to_f(sm.resize((W, H), Image.BICUBIC)) * dark

def fg_img(src, cx, cy, w, fgh):
    h = w * fgh / W
    sw, sh = src.size
    if w > sw: w = sw; h = w * fgh / W
    if h > sh: h = sh; w = h * W / fgh
    x0 = clamp(cx - w / 2, 0, sw - w); y0 = clamp(cy - h / 2, 0, sh - h)
    return src.resize((W, fgh), Image.BICUBIC, box=(x0, y0, x0 + w, y0 + h))

_masks = {}
def vmask(fgh, feather):
    k = (fgh, feather)
    if k not in _masks:
        y = np.arange(fgh, dtype=np.float32)
        m = np.minimum(y, fgh - 1 - y) / max(feather, 1)
        m = np.clip(m, 0, 1); m = m * m * (3 - 2 * m)
        _masks[k] = m[:, None, None]
    return _masks[k]

def compose(bg, fg, yc=H / 2, feather=140):
    a = to_f(fg); fgh = a.shape[0]
    top = int(round(yc - fgh / 2)); out = bg.copy()
    m = vmask(fgh, feather)
    y0, y1 = max(top, 0), min(top + fgh, H)
    seg = a[y0 - top:y1 - top]; mm = m[y0 - top:y1 - top]
    out[y0:y1] = out[y0:y1] * (1 - mm) + seg * mm
    return out

def xform(a, s=1.0, rot=0.0, dx=0.0, dy=0.0):
    if abs(s - 1) < 1e-4 and abs(rot) < 1e-4 and abs(dx) < .01 and abs(dy) < .01:
        return a
    th = math.radians(rot); c, sn = math.cos(th), math.sin(th)
    cx, cy = W / 2, H / 2
    data = (c / s, sn / s, cx - (c * cx + sn * cy) / s - dx,
            -sn / s, c / s, cy - (-sn * cx + c * cy) / s - dy)
    return to_f(to_pil(a).transform((W, H), Image.AFFINE, data, Image.BICUBIC))

_vig = None
def vignette(a, st):
    global _vig
    if _vig is None:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2 * 0.55)
        _vig = np.clip(r - 0.35, 0, 1.3)[..., None] ** 2
    return a * (1 - st * _vig).clip(0, 1)

def grade(a, exp=1.0, con=1.0, sat=1.0, tint=(1, 1, 1), lift=0.0):
    a = a * exp
    a = (a - 0.5) * con + 0.5 + lift
    lum = (a * np.array([.299, .587, .114], np.float32)).sum(-1, keepdims=True)
    a = lum + (a - lum) * sat
    return a * np.array(tint, np.float32)

def grain(a, amt, seed):
    rng = np.random.default_rng(seed * 7919 + 13)
    g = rng.standard_normal((H // 2, W // 2), dtype=np.float32)
    g = np.repeat(np.repeat(g, 2, 0), 2, 1)[..., None] * amt
    return a + g

def hblur(a, k):
    if k <= 1: return a
    im = to_pil(a).resize((max(W // int(k), 2), H), Image.BOX).resize((W, H), Image.BICUBIC)
    return to_f(im)

def bloom(a, thr=0.6, k=0.6, rad=5, hk=0):
    sm = to_pil(a).resize((W // 6, H // 6), Image.BILINEAR)
    s = np.clip(to_f(sm) - thr, 0, 1) / (1 - thr)
    im = to_pil(s).filter(ImageFilter.GaussianBlur(rad))
    b = to_f(im.resize((W, H), Image.BICUBIC))
    out = a + k * b
    if hk:   # anamorphic streak
        sm2 = to_pil(s).resize((W // 6, H // 6)).resize((max(W // 60, 2), H // 6), Image.BOX)
        st = to_f(sm2.resize((W, H), Image.BICUBIC))
        out = out + hk * st * np.array([.5, .75, 1.0], np.float32)
    return out

def chroma(a, px):
    px = int(px)
    if px == 0: return a
    o = a.copy()
    o[..., 0] = np.roll(a[..., 0], px, 1); o[..., 2] = np.roll(a[..., 2], -px, 1)
    return o

def flash(a, v, col=(1, 1, 1)):
    if v <= 0: return a
    return a + v * np.array(col, np.float32)

# half-res additive FX canvas -------------------------------------------------
def canvas(): return Image.new('RGB', (W // 2, H // 2))
def add_layer(a, cv, k=1.0, blur=1.0):
    if blur: cv = cv.filter(ImageFilter.GaussianBlur(blur))
    return a + k * to_f(cv.resize((W, H), Image.BICUBIC))

def bokeh(a, t, seed, n, col, speed=18, rmin=5, rmax=22, bright=(.12, .35), k=1.0, wob=1):
    rng = np.random.default_rng(seed)
    cv = canvas(); d = ImageDraw.Draw(cv)
    for _ in range(n):
        x0 = rng.uniform(0, W); y0 = rng.uniform(0, H); r = rng.uniform(rmin, rmax)
        b = rng.uniform(*bright); sp = rng.uniform(.4, 1.6) * speed; ph = rng.uniform(0, 6.28)
        x = (x0 + wob * 20 * math.sin(t * .8 + ph)) % W
        y = (y0 - sp * t * 6) % H
        c = tuple(int(255 * clamp(b * ch)) for ch in col)
        d.ellipse((x / 2 - r / 2, y / 2 - r / 2, x / 2 + r / 2, y / 2 + r / 2), fill=c)
    return add_layer(a, cv, k, 1.6)

class Spray:
    def __init__(self, seed, n, origin, ang, spread, vmin, vmax, g, life, size, t0, slow=1.0, col=(205, 232, 255)):
        r = np.random.default_rng(seed)
        self.n = n; self.o = origin; self.t0 = t0; self.slow = slow; self.g = g; self.col = col
        a = np.radians(ang + r.uniform(-spread, spread, n))
        v = r.uniform(vmin, vmax, n)
        self.vx = np.cos(a) * v; self.vy = -np.sin(a) * v
        self.life = r.uniform(.5, 1.0, n) * life
        self.sz = r.uniform(.5, 1.0, n) * size
    def draw(self, d, t):
        dt = (t - self.t0) * self.slow
        if dt < 0: return
        pdt = max(dt - self.slow / FPS * 1.8, 0)
        ox, oy = self.o
        for i in range(self.n):
            if dt > self.life[i]: continue
            x = ox + self.vx[i] * dt; y = oy + self.vy[i] * dt + .5 * self.g * dt * dt
            px = ox + self.vx[i] * pdt; py = oy + self.vy[i] * pdt + .5 * self.g * pdt * pdt
            f = 1 - dt / self.life[i]
            c = tuple(int(ch * (.35 + .65 * f)) for ch in self.col)
            d.line((px / 2, py / 2, x / 2, y / 2), fill=c, width=max(1, int(self.sz[i] * (.5 + f) / 2)))

def ring(d, cx, cy, dt, speed=2600, width=26, fade=3.0, col=(180, 215, 255)):
    if dt < 0: return
    r = speed * (1 - math.exp(-dt * 5)) / 5 + 10
    f = math.exp(-dt * fade)
    c = tuple(int(ch * f) for ch in col)
    d.ellipse(((cx - r) / 2, (cy - r) / 2, (cx + r) / 2, (cy + r) / 2), outline=c, width=max(1, int(width * f / 2)))

def mist(a, cx, cy, dt, col=(.55, .75, 1.0), k=.5, s0=120, grow=420, fade=1.6):
    if dt < 0: return a
    sg = (s0 + grow * (1 - math.exp(-dt * 2.2))) / 2
    f = k * math.exp(-dt * fade) * sstep(dt / .08)
    yy, xx = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32)
    g = np.exp(-(((xx * 4 - cx) ** 2 + (yy * 4 - cy) ** 2 * 1.3) / (2 * (sg * 1.0) ** 2)))[..., None]
    g = to_f(to_pil(np.repeat(g, 3, 2)).resize((W, H), Image.BICUBIC))
    return a + f * g * np.array(col, np.float32)

def speed_lines(a, t, seed, k=.25, n=70):
    rng = np.random.default_rng(int(t * FPS) * 31 + seed)
    cv = canvas(); d = ImageDraw.Draw(cv)
    for _ in range(n):
        ang = rng.uniform(0, 6.283); r0 = rng.uniform(.28, .55) * W / 2; r1 = r0 + rng.uniform(.25, .7) * W / 2
        cx, cy = W / 4, H / 4
        c = int(255 * rng.uniform(.3, 1.0))
        d.line((cx + math.cos(ang) * r0, cy + math.sin(ang) * r0 * 1.7, cx + math.cos(ang) * r1, cy + math.sin(ang) * r1 * 1.7), fill=(c, c, c), width=1)
    return add_layer(a, cv, k, .7)

def light_wash(a, cx, cy, rad, col, k):
    yy, xx = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32)
    g = np.exp(-(((xx * 4 - cx) ** 2 + (yy * 4 - cy) ** 2) / (2 * rad * rad)))[..., None]
    g = to_f(to_pil(np.repeat(g, 3, 2)).resize((W, H), Image.BICUBIC))
    return a + k * g * np.array(col, np.float32)

def shake(t, amp, f=1.0):
    return amp * (math.sin(t * 61 * f) * .6 + math.sin(t * 97 * f + 1.3) * .4), amp * (math.sin(t * 53 * f + .7) * .6 + math.sin(t * 83 * f) * .4)

def finish(a, vig=.6, gr=.03, seed=0):
    a = vignette(a, vig)
    a = grain(a, gr, seed)
    return (np.clip(a, 0, 1) * 255).astype(np.uint8)

# ------------------------------------------------------------------ text
def make_text(lines, size, colors, maxw=960, gap=.92, glow=(255, 255, 255), glow_k=.35):
    fonts, widths = [], []
    for ln in lines:
        s = size
        while True:
            f = ImageFont.truetype(FONT, s)
            w = f.getlength(ln)
            if w <= maxw: break
            s -= 4
        fonts.append(f); widths.append(w)
    hs = [int(f.size * gap) for f in fonts]
    pad = 70
    Wl = int(max(widths)) + 2 * pad; Hl = sum(hs) + 2 * pad + 20
    mask_cols = [Image.new('L', (Wl, Hl), 0) for _ in lines]
    y = pad
    for i, ln in enumerate(lines):
        d = ImageDraw.Draw(mask_cols[i])
        d.text(((Wl - widths[i]) / 2, y - fonts[i].size * .12), ln, font=fonts[i], fill=255)
        y += hs[i]
    rgba = Image.new('RGBA', (Wl, Hl), (0, 0, 0, 0))
    allmask = Image.new('L', (Wl, Hl), 0)
    for m in mask_cols: allmask = Image.fromarray(np.maximum(np.asarray(allmask), np.asarray(m)))
    # shadow
    sh = allmask.filter(ImageFilter.GaussianBlur(10)); sh = sh.point(lambda v: int(v * .75))
    shadow = Image.new('RGBA', (Wl, Hl), (0, 0, 20, 0)); shadow.putalpha(sh)
    rgba.alpha_composite(shadow, (6, 12))
    # glow
    gl = allmask.filter(ImageFilter.GaussianBlur(22)).point(lambda v: int(v * glow_k))
    glowl = Image.new('RGBA', (Wl, Hl), glow + (0,)); glowl.putalpha(gl)
    rgba.alpha_composite(glowl)
    for i, m in enumerate(mask_cols):
        col = Image.new('RGBA', (Wl, Hl), colors[i] + (0,)); col.putalpha(m)
        rgba.alpha_composite(col)
    return rgba

def draw_text(a, layer, yc, ts, rate=1.0, shine=True):
    """Kinetic slam-in: scale-down + motion blur + alpha, then a light sweep."""
    if ts < 0: return a
    s = 1 + .75 * (1 - eo_expo(ts / .26))
    al = clamp(ts / .09)
    lw, lh = layer.size
    im = layer.resize((int(lw * s), int(lh * s)), Image.BICUBIC)
    br = 34 * decay(ts, 11)
    if br > 1.5: im = im.filter(ImageFilter.GaussianBlur(br * .5))
    arr = np.asarray(im, np.float32) / 255
    h, w = arr.shape[:2]
    x0 = int(W / 2 - w / 2); y0 = int(yc - h / 2)
    xs0, xs1 = max(x0, 0), min(x0 + w, W); ys0, ys1 = max(y0, 0), min(y0 + h, H)
    if xs1 <= xs0 or ys1 <= ys0: return a
    seg = arr[ys0 - y0:ys1 - y0, xs0 - x0:xs1 - x0]
    rgb, al_ = seg[..., :3], seg[..., 3:4] * al
    if shine and ts > .3:
        pos = lerp(-150, W + 150, clamp((ts - .3) / .7))
        xx = np.arange(xs0, xs1, dtype=np.float32)[None, :, None]
        band = np.exp(-(((xx - pos) + (np.arange(ys0, ys1, dtype=np.float32)[:, None, None] - y0) * .35) / 70) ** 2)
        rgb = rgb + .75 * band * (rgb.max(-1, keepdims=True) > .5)
    a[ys0:ys1, xs0:xs1] = a[ys0:ys1, xs0:xs1] * (1 - al_) + rgb * al_
    return a

# ------------------------------------------------------------------ scenes
def S1(i):
    t = i / FPS
    p = eio(t / 4)
    f = compose(S1.bg, fg_img(S1.p1, lerp(305, 335, p), lerp(172, 150, p), lerp(420, 300, p), 960), yc=H * .5, feather=190)
    hb = heartbeats()
    pulse = sum(decay(t - h, 9) + .55 * decay(t - h - .2, 9) for h in hb)
    dx, dy = shake(t, 3.5 + 1.5 * pulse, .35)
    s = 1.0 + .022 * pulse + .03 * (1 - eo_expo(t / .5))
    out_t = clamp((t - 3.62) / .38)
    s *= 1 + .55 * out_t ** 2.2
    f = xform(f, s, rot=.5 * math.sin(t * .9), dx=dx, dy=dy)
    f = grade(f, exp=1.0 + .14 * pulse, con=1.12, sat=.72, tint=(.84, .97, 1.2), lift=.0)
    f = bokeh(f, t, 11, 26, (.7, .85, 1.0), speed=5, rmin=3, rmax=9, bright=(.08, .22), k=.8)
    f = bloom(f, .5, .35 + .15 * pulse, 6)
    f = light_wash(f, W * .2, H * .3, 520, (.25, .5, 1.0), .16 + .1 * pulse)
    # hook: 5-frame subliminal teaser flash of the product on a heartbeat
    tf = int(round(t * FPS))
    if 40 <= tf < 45:
        tz = fg_img(S1.p2, 322, 172, 300, 1200)
        g = compose(S1.bg2, tz, yc=H * .52, feather=200)
        k = .85 if (tf % 2 == 0) else .6
        f = f * (1 - k) + grade(g, 1.15, 1.2, 1.1) * k
        f = flash(f, .12)
    f = chroma(f, 6 * pulse)
    if out_t > 0: f = hblur(f, 1 + 7 * out_t)
    f = f * clamp(t / .18)                       # fade in from black
    f = flash(f, .6 * clamp((out_t - .75) / .25))
    return finish(f, .75 + .15 * pulse, .035, i)
def S1_init():
    S1.p1 = load('p1_clean.png'); S1.p2 = load('p2_clean.png')
    S1.bg = blurbg(S1.p1, .9); S1.bg2 = blurbg(S1.p2, .5)

CAN_TOP = (332, 15)
def S2(i):
    t = i / FPS
    p = eio(t / 4)
    cx, cy, w = lerp(322, 316, p), lerp(172, 158, p), lerp(335, 262, p)
    yc = H * .52
    f = compose(S2.bg, fg_img(S2.p2, cx, cy, w, 1250), yc=yc, feather=210)
    sc = 1 + .5 * (1 - eo_expo(t / .22)) if t < .22 else 1.0
    pun = .085 * decay(t - 1.5, 7) + .035 * decay(t - 1.0, 12) + .02 * p
    sc *= 1 + pun
    amp = 16 * decay(t - 1.5, 6) + 6 * decay(t, 9) + 7 * decay(t - 1.0, 10)
    dx, dy = shake(t, amp, 1.4)
    ox = W / 2 + (CAN_TOP[0] - cx) * W / w; oy = yc + (CAN_TOP[1] - cy) * W / w - 20
    base_dx = dx
    f = xform(f, sc, rot=1.2 * math.sin(t * .7) - 1.2 * decay(t - 1.5, 5), dx=dx, dy=dy)
    f = grade(f, exp=1.05, con=1.15, sat=1.2, tint=(.95, 1.0, 1.1))
    f = bokeh(f, t, 5, 60, (.75, .9, 1.0), speed=10, rmin=4, rmax=16, bright=(.1, .35), k=1.1)
    # opening: slow-motion spray + mist + shock rings
    cv = canvas(); d = ImageDraw.Draw(cv)
    if t >= 1.0:
        S2.spray1.draw(d, t); S2.spray2.draw(d, t)
    ring(d, W / 2, H * .66, t, 2800, 14, 6.5, (120, 170, 255))
    ring(d, W / 2, H * .66, t - 1.5, 3000, 16, 5.5, (255, 120, 150))
    f = add_layer(f, cv, 1.0, 1.1)
    f = mist(f, ox, oy, t - 1.0, k=.55)
    # electric blue light sweep + red kicker on the drop
    sw = lerp(-300, W + 300, (t % 2.2) / 2.2)
    f = light_wash(f, sw, H * .35, 300, (.2, .45, 1.0), .14)
    f = light_wash(f, W * .85, H * .85, 480, (1.0, .1, .2), .22 * decay(t - 1.5, 2.2) * (t >= 1.5))
    f = bloom(f, .55, .55 + .5 * decay(t - 1.5, 6), 6, hk=.25)
    f = flash(f, .95 * decay(t, 18) + .55 * decay(t - 1.0, 16) + .4 * decay(t - 1.5, 14))
    f = chroma(f, 14 * decay(t - 1.5, 7) + 8 * decay(t, 10))
    out_t = clamp((t - 3.6) / .4)
    if out_t > 0:
        f = xform(f, 1 + .5 * out_t ** 2)
        f = hblur(f, 1 + 7 * out_t)
        f = flash(f, .5 * clamp((out_t - .7) / .3))
    return finish(f, .6, .03, i + 1000)
def S2_init():
    S2.p2 = load('p2_clean.png'); S2.bg = blurbg(S2.p2, .5)
    o = (W / 2 + 70, H * .27)
    S2.spray1 = Spray(3, 170, o, 90, 34, 700, 2200, 1100, 2.4, 7, 1.0, slow=.42)
    S2.spray2 = Spray(4, 70, o, 90, 70, 300, 900, 900, 2.2, 4, 1.02, slow=.42, col=(255, 255, 255))

def S3(i):
    t = i / FPS
    p = eio(t / 5)
    cx, cy, w = lerp(330, 385, p), lerp(160, 152, p), lerp(445, 330, p)
    f = compose(S3.bg, fg_img(S3.p3, cx, cy, w, 800), yc=H * .5, feather=200)
    m = sstep((t - 1.7) / 1.5)                 # dark -> energetic transformation
    pk = decay((t % BEAT) , 7) * m
    dx, dy = shake(t, 3 + 5 * m, .6)
    f = xform(f, 1 + .03 * pk + .05 * decay(t - 2.0, 4) + (.02 * p), rot=lerp(-2.6, 2.6, p), dx=dx + lerp(25, -25, p), dy=dy)
    f = grade(f, exp=lerp(.62, 1.08, m), con=lerp(1.2, 1.12, m), sat=lerp(.7, 1.3, m), tint=(lerp(.85, 1.0, m), lerp(.95, 1.0, m), lerp(1.15, 1.08, m)))
    f = light_wash(f, W * .05, H * .78, 520, (1.0, .08, .18), .5 * m * (.7 + .3 * math.sin(t * 5)))
    f = light_wash(f, W * .95, H * .2, 560, (.15, .45, 1.0), .35 * (.4 + .6 * m))
    f = bokeh(f, t, 8, 40, (.85, .92, 1.0), speed=8, rmin=3, rmax=14, bright=(.1, .3), k=1.0 * (.4 + .6 * m))
    f = bloom(f, .5, .4 + .5 * m + .4 * decay(t - 2.0, 3), 6, hk=.5 * m)
    f = flash(f, .5 * decay(t - 2.0, 9))
    f = chroma(f, 3 + 8 * decay(t - 2.0, 6))
    out_t = clamp((t - 4.6) / .4)
    if out_t > 0:
        f = xform(f, 1 + .5 * out_t ** 2); f = hblur(f, 1 + 7 * out_t); f = flash(f, .6 * clamp((out_t - .6) / .4))
    in_t = clamp(1 - t / .25)
    if in_t > 0: f = flash(hblur(f, 1 + 6 * in_t), .5 * in_t)
    return finish(f, .65, .03, i + 2000)
def S3_init():
    S3.p3 = load('p3_clean.png'); S3.bg = blurbg(S3.p3, .45, .7)

SHOTS = [  # src, (cx,cy,w) start, end, fg height, ramp, dutch, lines
    ('p4a', (200, 165, 340), (220, 150, 250), 1100, 'fs', 0, 0),
    ('p4a', (335, 290, 215), (325, 70, 215), 1500, 'sf', 0, 1),
    ('p4b', (97, 80, 194), (97, 72, 150), 760, 'fs', 4, 1),
    ('p4a', (125, 235, 260), (195, 205, 200), 1000, 'fs', -7, 0),
    ('p4c', (97, 79, 194), (104, 70, 150), 820, 'sf', 6, 1),
    ('p4a', (140, 285, 250), (300, 270, 250), 900, 'fs', 0, 0),
    ('p4b', (60, 70, 150), (135, 85, 150), 1000, 'sf', -5, 1),
    ('p4a', (200, 165, 386), (200, 175, 300), 1000, 'fs', 3, 0),
    ('p4c', (100, 92, 160), (97, 79, 194), 900, 'sf', -4, 1),
    ('p4a', (200, 170, 386), (235, 145, 215), 1100, 'sf', 0, 0),
]
def S4(i):
    t = i / FPS; gt = 13 + t
    k = min(int(t // 1.0), 9); u = (t - k) / 1.0
    src, r0, r1, fgh, ramp, dutch, lines = SHOTS[k]
    pu = eo_cubic(u) if ramp == 'fs' else u ** 2.0
    pu = lerp(pu, u, .25)
    cx, cy, w = [lerp(r0[j], r1[j], pu) for j in range(3)]
    bg = S4.bg[src]
    yc = H * (.5 + .015 * (-1) ** k)
    f = compose(bg, fg_img(S4.src[src], cx, cy, w, fgh), yc=yc, feather=220)
    beat_ph = (gt - T_DROP) % BEAT
    pk = decay(beat_ph, 9)
    dx, dy = shake(t, 5 + 8 * pk, 1.8)
    f = xform(f, 1.03 + .03 * pk + (.1 * u if ramp == 'sf' else 0), rot=dutch * (1 - .6 * u), dx=dx, dy=dy)
    f = grade(f, exp=1.06, con=1.16, sat=1.22, tint=(1.02, 1.0, .97))
    if lines: f = speed_lines(f, t, k, .22)
    f = bloom(f, .62, .35 + .2 * pk, 7, hk=.15)
    f = light_wash(f, W * (.15 if k % 2 else .85), H * .8, 520, (1.0, .1, .2), .12 + .12 * pk)
    f = light_wash(f, W * (.85 if k % 2 else .15), H * .15, 480, (.2, .5, 1.0), .14)
    # whip-in transition at every cut + whip-out in the last frames
    uf = u * 30
    f = hblur(f, 1 + 9 * max(0, 1 - uf / 3.5) + 6 * max(0, (uf - 27) / 3))
    f = flash(f, .5 * decay(uf, .55) * (k > 0) + .12 * pk)
    f = chroma(f, 12 * decay(uf, .35) + 3)
    if k == 9: f = flash(f, 1.0 * clamp((u - .8) / .2) ** 1.5)
    return finish(f, .55, .028, i + 3000)
def S4_init():
    S4.src = {'p4a': load('p4a_clean2.png'), 'p4b': load('p4b.png'), 'p4c': load('p4c.png')}
    S4.bg = {k: blurbg(v, .5) for k, v in S4.src.items()}

def S5(i):
    t = i / FPS; gt = 23 + t
    can = S5.can
    bob = 7 * math.sin(t * 1.6)
    sl = 1 + .32 * (1 - eo_expo(t / .35)) if t < .35 else 1.0
    base = S5.bg.copy()
    base = light_wash(base, W * .08, H * .12, 300, (1.0, .97, .85), .3 + .08 * math.sin(t * 9))
    base = light_wash(base, W * .92, H * .12, 300, (1.0, .97, .85), .3 + .08 * math.sin(t * 7 + 1))
    base = light_wash(base, W / 2, H * .5, 620, (.1, .3, 1.0), .16)
    # can (feathered into bg)
    ch = 920
    cw = int(can.size[0] * ch / can.size[1])
    ci = can.resize((cw, ch), Image.BICUBIC)
    ca = to_f(ci)
    yy = np.arange(ch, dtype=np.float32); xx = np.arange(cw, dtype=np.float32)
    mx = np.clip(np.minimum(xx, cw - 1 - xx) / 90, 0, 1); my = np.clip(np.minimum(yy, ch - 1 - yy) / 70, 0, 1)
    mk = (mx[None, :] * my[:, None]); mk = (mk * mk * (3 - 2 * mk))[..., None]
    x0 = int(W / 2 - cw / 2); y0 = int(H * .5 - ch / 2 - 40 + bob)
    base[y0:y0 + ch, x0:x0 + cw] = base[y0:y0 + ch, x0:x0 + cw] * (1 - mk) + ca * mk
    f = base
    # splash base fx
    bx, by = W / 2, y0 + ch - 80
    cv = canvas(); d = ImageDraw.Draw(cv)
    S5.spray.draw(d, t)
    for n, bt in enumerate([0.5 * j for j in range(2, 14)]):
        sp = S5.beat_sprays[n]; sp.draw(d, t)
    ring(d, bx, by, t, 2400, 14, 5.0)
    f = add_layer(f, cv, 1.0, 1.0)
    f = mist(f, bx, by, t, k=.5, s0=200, grow=500, fade=1.2)
    f = bokeh(f, t, 21, 55, (.8, .92, 1.0), speed=12, rmin=3, rmax=13, bright=(.1, .3), k=1.0)
    f = grade(f, exp=1.05, con=1.12, sat=1.15)
    # type
    f = draw_text(f, S5.t1, 300, t - (EV['txt1'] - 23))
    f = draw_text(f, S5.t2, 1475, t - (EV['txt2'] - 23))
    # logo reveal
    lt = t - (EV['logo'] - 23)
    if lt >= 0:
        ls = 1 + .35 * (1 - eo_expo(lt / .4))
        lg = S5.logo
        li = lg.resize((int(lg.size[0] * ls), int(lg.size[1] * ls)), Image.BICUBIC)
        arr = np.asarray(li, np.float32) / 255; h, w = arr.shape[:2]
        lx = int(W / 2 - w / 2); ly = int(1695 - h / 2)
        al = arr[..., 3:4] * clamp(lt / .15)
        f[ly:ly + h, lx:lx + w] = f[ly:ly + h, lx:lx + w] * (1 - al) + arr[..., :3] * al
        f = light_wash(f, W / 2, 1695, 300, (1.0, .8, .4), .35 * decay(lt, 3))
    # impacts / red flash on the second line
    f = flash(f, 1.0 * decay(t, 7) + .22 * decay(t - (EV['txt2'] - 23), 10) + .25 * decay(lt, 8) * (lt >= 0), (1, .95, .9))
    f = light_wash(f, W / 2, 1475, 520, (1.0, .1, .15), .35 * decay(t - (EV['txt2'] - 23), 4) * (t >= 2.2))
    pun = .05 * decay(t, 6) + .02 * decay(t - 2.5, 6) * (t > 2.5)
    pk = decay((gt - T_DROP) % BEAT, 8) * .012
    f = xform(f, 1 + .07 * eio(t / 7) + pun + pk, dx=shake(t, 7 * decay(t, 5) + 3 * decay(t - 2.2, 6), 1.2)[0], dy=shake(t, 7 * decay(t, 5), 1.2)[1])
    f = bloom(f, .62, .5 + .3 * decay(t, 4), 6, hk=.3)
    f = chroma(f, 10 * decay(t, 8))
    f = f * (1 - clamp((t - 6.65) / .35))
    return finish(f, .5, .028, i + 4000)
def S5_init():
    S5.can = load('can_hero.png')
    p2 = load('p2_clean.png'); S5.bg = blurbg(p2, .36)
    S5.t1 = make_text(["DON'T JUST", "DREAM IT."], 160, [(255, 255, 255)] * 2, 960)
    S5.t2 = make_text(["GIVE IT WINGS."], 118, [(255, 255, 255)], 960)
    # colour the WINGS part red: render GIVE IT white + WINGS. red on one line
    S5.t2 = make_two_tone("GIVE IT ", "WINGS.", 118, 960)
    lg = Image.open(f'{ROOT}/source/logo.png').convert('RGB')
    lg = lg.resize((int(lg.size[0] * 2.0), int(lg.size[1] * 2.0)), Image.LANCZOS)
    a = np.asarray(lg, np.float32)
    al = np.clip((a[..., 0] - .6 * a[..., 2] - 25) / 60, 0, 1)
    rgba = np.dstack([a, al * 255]).astype(np.uint8)
    li = Image.fromarray(rgba, 'RGBA')
    li = li.resize((330, int(330 * li.size[1] / li.size[0])), Image.LANCZOS)
    S5.logo = li
    S5.spray = Spray(7, 260, (W / 2, 1330), 90, 62, 500, 2400, 1500, 1.8, 6, 0.0, slow=.55)
    S5.beat_sprays = [Spray(100 + n, 45, (W / 2 + (n % 3 - 1) * 90, 1330), 90, 55, 350, 1300, 1400, 1.4, 5, 0.5 * (n + 2) - 0.0, slow=.6)
                      for n in range(12)]

def make_two_tone(a_txt, b_txt, size, maxw):
    s = size
    while True:
        f = ImageFont.truetype(FONT, s)
        w = f.getlength(a_txt + b_txt)
        if w <= maxw: break
        s -= 4
    wa = f.getlength(a_txt)
    pad = 70; Wl = int(w) + 2 * pad; Hl = int(s * 1.0) + 2 * pad + 20
    def m_for(txt, x):
        m = Image.new('L', (Wl, Hl), 0); ImageDraw.Draw(m).text((x, pad - s * .12), txt, font=f, fill=255); return m
    ma = m_for(a_txt, pad); mb = m_for(b_txt, pad + wa)
    allm = Image.fromarray(np.maximum(np.asarray(ma), np.asarray(mb)))
    rgba = Image.new('RGBA', (Wl, Hl), (0, 0, 0, 0))
    sh = allm.filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * .75))
    shd = Image.new('RGBA', (Wl, Hl), (0, 0, 20, 0)); shd.putalpha(sh); rgba.alpha_composite(shd, (6, 12))
    gl = mb.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * .8))
    g = Image.new('RGBA', (Wl, Hl), (255, 20, 50, 0)); g.putalpha(gl); rgba.alpha_composite(g)
    ca = Image.new('RGBA', (Wl, Hl), (255, 255, 255, 0)); ca.putalpha(ma); rgba.alpha_composite(ca)
    cb = Image.new('RGBA', (Wl, Hl), (232, 22, 52, 0)); cb.putalpha(mb); rgba.alpha_composite(cb)
    return rgba

SCENE_FN = {1: (S1, S1_init), 2: (S2, S2_init), 3: (S3, S3_init), 4: (S4, S4_init), 5: (S5, S5_init)}

def render_scene(n):
    fn, init = SCENE_FN[n]; init()
    t0, t1 = SCENES[n]; nf = int(round((t1 - t0) * FPS))
    out = f'{ROOT}/scenes/scene{n}.mp4'
    pr = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                           '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', str(FPS), out], stdin=subprocess.PIPE)
    for i in range(nf):
        pr.stdin.write(fn(i).tobytes())
    pr.stdin.close(); pr.wait()
    return out

def test_stills(n, times):
    fn, init = SCENE_FN[n]; init()
    for tt in times:
        Image.fromarray(fn(int(tt * FPS))).resize((540, 960)).save(f'/tmp/s{n}_{tt}.png')

if __name__ == '__main__':
    args = sys.argv[1:]
    if args and args[0] == '--test':
        n = int(args[1]); test_stills(n, [float(x) for x in args[2].split(',')])
    else:
        from multiprocessing import Pool
        sc = [int(x) for x in args] or [1, 2, 3, 4, 5]
        with Pool(min(4, len(sc))) as p: print(p.map(render_scene, sc))
