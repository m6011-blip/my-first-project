import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Words} from '../components/Words';
import {Layer} from '../ctx';
import {INK, POPPINS, SAFE, SAFE_CX} from '../constants';
import {easeOut, fitFont, lerp, ramp} from '../util';
import {LayoutProps, Pic, SafeBox} from './common';

const Envelope: React.FC = () => (
  <svg width="230" height="160" viewBox="0 0 230 160" style={{overflow: 'visible', filter: 'drop-shadow(0 10px 12px rgba(0,0,0,.25))'}}>
    <rect x="4" y="4" width="222" height="152" rx="10" fill="#fbfaf7" stroke="#1a1a1a" strokeWidth="5" />
    <path d="M8 10 L115 88 L222 10" fill="none" stroke="#1a1a1a" strokeWidth="5" strokeLinejoin="round" />
    <circle cx="206" cy="18" r="30" fill="#c8262b" stroke="#fbfaf7" strokeWidth="5" />
    <path d="M194 6 L218 30 M218 6 L194 30" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
  </svg>
);
const MAIL = [[-300, -300, -14], [290, -250, 12], [-310, 80, 9], [300, 150, -10], [20, -400, 4], [-60, 300, -6], [250, -20, 16]];

export const BigLetter: React.FC<LayoutProps> = ({scene, tokens, hook}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const big = scene.bigText ?? '';
  const bigSize = Math.min(560, 880 / (Math.max(1, big.length) * 0.66));
  const p = spring({frame: f - 4, fps, config: {damping: 14, stiffness: 90}});
  const fs = fitFont(tokens, SAFE.width, 430, hook ? 100 : 80);
  return (
    <>
      <Layer depth={0.45}>
        <div style={{position: 'absolute', left: SAFE.left, top: 250, width: SAFE.width, textAlign: 'center', fontFamily: POPPINS, fontWeight: 800,
          fontSize: bigSize, lineHeight: 1, color: INK, opacity: (scene.image ? 0.11 : 0.15) * ramp(f, 0, 16), letterSpacing: -4,
          transform: `scale(${1.12 - 0.12 * ramp(f, 0, 40)})`}}>
          {big}
        </div>
      </Layer>
      {scene.decor === 'emails' && (
        <Layer depth={1.8}>
          {MAIL.map(([dx, dy, rot], i) => {
            const t0 = 14 + i * 8, tp = ramp(f, t0, t0 + 40);
            const e = easeOut(tp);
            const x = lerp(0, dx, e), y = lerp(0, dy, e) - 60 * Math.sin(Math.PI * tp);
            return (
              <div key={i} style={{position: 'absolute', left: SAFE_CX - 115 + x, top: 640 - 80 + y, opacity: Math.min(ramp(f, t0, t0 + 6), 1 - ramp(f, t0 + 40, t0 + 58) * 0.85),
                transform: `rotate(${rot * e + (1 - e) * -50}deg) scale(${0.3 + 0.7 * e})`}}>
                <Envelope />
              </div>
            );
          })}
        </Layer>
      )}
      {scene.image && (
        <Layer depth={1.6}>
          <div style={{position: 'absolute', left: SAFE_CX - 290, top: 390, width: 580, height: 660, perspective: 1300}}>
            <Pic
              name={scene.image}
              style={{width: 580, height: 660, objectFit: 'contain', filter: 'drop-shadow(0 30px 28px rgba(0,0,0,.30)) drop-shadow(0 4px 6px rgba(0,0,0,.2))',
                transform: `translateY(${220 * (1 - p)}px) rotateY(${-16 * (1 - p)}deg) rotateZ(${-3 + 5 * (1 - p)}deg)`, opacity: Math.min(1, p * 2.5)}}
            />
          </div>
        </Layer>
      )}
      <SafeBox top={1090} height={450}>
        <Words tokens={tokens} fontSize={fs} underlineKey />
      </SafeBox>
    </>
  );
};
