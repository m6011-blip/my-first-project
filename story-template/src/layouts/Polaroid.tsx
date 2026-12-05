import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Words} from '../components/Words';
import {Layer} from '../ctx';
import {SAFE, SAFE_CX, SCRIPT} from '../constants';
import {fitFont} from '../util';
import {LayoutProps, Pic, SafeBox} from './common';

export const Polaroid: React.FC<LayoutProps> = ({scene, tokens, hook}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - 2, fps, config: {damping: 13, stiffness: 85, mass: 1}});
  const FW = 600, PAD = 26, PH = 548, BOT = 130, FH = PAD + PH + BOT;
  const fs = fitFont(tokens, SAFE.width, 470, hook ? 100 : 84);
  return (
    <>
      <Layer depth={1.4}>
        <div style={{position: 'absolute', left: SAFE_CX - FW / 2, top: 205, width: FW, height: FH, perspective: 1400}}>
          <div
            style={{
              width: FW, height: FH, background: '#fbfaf7', padding: PAD, paddingBottom: BOT, boxSizing: 'border-box',
              transform: `translateY(${-460 * (1 - p)}px) rotateX(${34 * (1 - p)}deg) rotateZ(${-4 - 10 * (1 - p)}deg)`,
              boxShadow: `0 ${8 + 26 * p}px ${14 + 30 * p}px rgba(0,0,0,${0.10 + 0.16 * Math.min(1, p)}), 0 1px 2px rgba(0,0,0,.2)`,
              position: 'relative',
            }}
          >
            <Pic name={scene.image} style={{width: PH, height: PH, objectFit: 'cover', display: 'block', filter: 'contrast(1.04) saturate(.92)'}} />
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: BOT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SCRIPT, fontSize: 64, color: '#1a1a1a', paddingBottom: 6}}>
              {scene.caption}
            </div>
          </div>
        </div>
      </Layer>
      <SafeBox top={1010} height={520}>
        <Words tokens={tokens} fontSize={fs} underlineKey />
      </SafeBox>
    </>
  );
};
