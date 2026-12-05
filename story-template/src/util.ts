import {Easing, interpolate} from 'remotion';
import type {Token} from './types';

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const easeOut = (t: number) => Easing.out(Easing.cubic)(clamp01(t));
export const easeInOut = (t: number) => Easing.inOut(Easing.cubic)(clamp01(t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

let RTL = false;
export const setRtl = (v: boolean) => { RTL = v; };

/** Largest font size (<= max) at which the tokens fit in w x h (estimated for Poppins ExtraBold + script keyword). */
export function fitFont(tokens: Token[], w: number, h: number, max: number, min = 44, keyScale = 1.5): number {
  for (let fs = max; fs > min; fs -= 2) {
    const gap = fs * 0.26;
    let lines = 1, x = 0;
    for (const t of tokens) {
      const size = t.key ? fs * keyScale : fs;
      const ww = t.text.length * size * (RTL ? (t.key ? 0.4 : 0.55) : t.key ? 0.4 : 0.64);
      if (x > 0 && x + gap + ww > w) { lines++; x = ww; } else x += (x > 0 ? gap : 0) + ww;
    }
    if (lines * fs * 1.2 * (RTL ? 1.08 : 1) * (tokens.some((t) => t.key) ? 1.18 : 1) <= h) return fs;
  }
  return min;
}
