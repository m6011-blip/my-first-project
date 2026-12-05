import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Words} from '../components/Words';
import {Layer} from '../ctx';
import {INK, POPPINS, SAFE, SAFE_CX} from '../constants';
import {fitFont, ramp} from '../util';
import {LayoutProps, Pic, SafeBox} from './common';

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
          fontSize: bigSize, lineHeight: 1, color: INK, opacity: 0.11 * ramp(f, 0, 16), letterSpacing: -4,
          transform: `scale(${1.12 - 0.12 * ramp(f, 0, 40)})`}}>
          {big}
        </div>
      </Layer>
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
