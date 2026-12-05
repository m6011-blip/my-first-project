import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background} from '../components/Background';
import {Words} from '../components/Words';
import {H, SAFE, W} from '../constants';
import {easeInOut, fitFont, ramp} from '../util';
import {LayoutProps, Pic, SafeBox} from './common';

type P = [number, number];
const ANG = (52 * Math.PI) / 180;
const N: P = [Math.cos(ANG), Math.sin(ANG)];
const dot = (p: P) => p[0] * N[0] + p[1] * N[1];
const RECT: P[] = [[0, 0], [W, 0], [W, H], [0, H]];
const M = dot([W, H]);

/** Sutherland–Hodgman against the half-plane dot(p,N) <= d (keepLE) or >= d. */
function clip(poly: P[], d: number, keepLE: boolean): P[] {
  const out: P[] = [];
  const inside = (p: P) => (keepLE ? dot(p) <= d : dot(p) >= d);
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const ia = inside(a), ib = inside(b);
    if (ia) out.push(a);
    if (ia !== ib) {
      const t = (d - dot(a)) / (dot(b) - dot(a));
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}
const css = (poly: P[]) => `polygon(${poly.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')})`;
const THETA = (Math.atan2(N[0], -N[1]) * 180) / Math.PI;

export const CURL_IN = 10; // frames before the scene's end the peel starts
export const CURL_OUT = 22; // frames the peel keeps going into the next scene

/** Paper sheet that peels off diagonally (bottom-right → top-left), revealing the next scene underneath. */
export const PageCurl: React.FC<LayoutProps> = ({scene, tokens, hook, duration}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = easeInOut(ramp(f, duration - CURL_IN, duration + CURL_OUT));
  const d = M * (1 - t);
  const T = 230 * Math.min(1, (M - d) / 160);
  const sheet = clip(RECT, d, true);
  const band = clip(clip(RECT, d, false), d + T, true);
  const flap: P[] = band.map((p) => {
    const k = 2 * (dot(p) - d);
    return [p[0] - k * N[0], p[1] - k * N[1]] as P;
  });
  const shade = clip(clip(RECT, d, false), d + 110, true);
  if (t >= 0.995) return null;
  const hasImg = !!scene.image;
  const fs = fitFont(tokens, SAFE.width, hasImg ? 430 : 1000, hook ? 138 : 104);
  const p = spring({frame: f - 3, fps, config: {damping: 14, stiffness: 90}});

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      {shade.length > 2 && t > 0 && (
        <div style={{position: 'absolute', inset: 0, clipPath: css(shade), background: `linear-gradient(${THETA}deg, rgba(0,0,0,.34) ${d}px, rgba(0,0,0,0) ${d + 110}px)`}} />
      )}
      {sheet.length > 2 && (
        <div style={{position: 'absolute', inset: 0, clipPath: css(sheet)}}>
          <Background inset={0} />
          {hasImg && (
            <div style={{position: 'absolute', left: W / 2 - 300, top: 220, width: 600, height: 640}}>
              <Pic name={scene.image} style={{width: 600, height: 640, objectFit: 'contain', filter: 'drop-shadow(0 26px 26px rgba(0,0,0,.28))',
                transform: `translateY(${180 * (1 - p)}px) rotateZ(${-3 + 4 * (1 - p)}deg)`, opacity: Math.min(1, p * 2.5)}} />
            </div>
          )}
          <SafeBox top={hasImg ? 960 : SAFE.top} height={hasImg ? 580 : SAFE.height}>
            <Words tokens={tokens} fontSize={fs} keyScale={1.55} underlineKey />
          </SafeBox>
          {/* soft light along the fold edge of the sheet */}
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${THETA}deg, rgba(255,255,255,0) ${d - 90}px, rgba(255,255,255,.55) ${d}px)`, opacity: t > 0 ? 1 : 0}} />
        </div>
      )}
      {flap.length > 2 && (
        <div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(-14px -14px 16px rgba(0,0,0,.30))'}}>
          <div style={{position: 'absolute', inset: 0, clipPath: css(flap),
            background: `linear-gradient(${THETA}deg, #f4f1ea ${d - T}px, #e6e2da ${d - T * 0.55}px, #cbc6bb ${d - T * 0.12}px, #a9a498 ${d}px)`}} />
        </div>
      )}
    </div>
  );
};
