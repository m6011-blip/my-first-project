import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Words} from '../components/Words';
import {INK, POPPINS, SAFE, SAFE_CX} from '../constants';
import {easeOut, fitFont, ramp} from '../util';
import {spring, useVideoConfig} from 'remotion';
import {Layer} from '../ctx';
import {LayoutProps, Pic, SafeBox} from './common';

export function parseStat(s: string) {
  const m = s.match(/^(\D*?)([\d.,]*\d)(.*)$/);
  if (!m) return {prefix: '', value: 0, decimals: 0, comma: false, suffix: s};
  const raw = m[2];
  const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
  return {prefix: m[1], value: parseFloat(raw.replace(/,/g, '')), decimals, comma: raw.includes(','), suffix: m[3]};
}

export const Stat: React.FC<LayoutProps> = ({scene, tokens, hook}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = parseStat(scene.stat ?? '0');
  const cur = st.value * easeOut(ramp(f, 6, 52));
  const num = st.comma || st.value >= 10000 ? cur.toLocaleString('en-US', {minimumFractionDigits: st.decimals, maximumFractionDigits: st.decimals}) : cur.toFixed(st.decimals);
  const label = `${st.prefix}${num}${st.suffix}`;
  const finalLen = `${st.prefix}${st.value}${st.suffix}`.length;
  const size = Math.min(330, SAFE.width / (finalLen * 0.66));
  const fs = fitFont(tokens, SAFE.width, 470, hook ? 92 : 74);
  const pop = 1 + 0.06 * Math.sin(Math.PI * ramp(f, 48, 62));
  const imgs = scene.images ?? [];
  const POS = [[-170, 40, -13], [150, 20, 9], [-10, 300, -3], [60, 520, 14]];
  if (!scene.stat) {
    return (
      <>
        <Layer depth={1.5}>
          {imgs.map((name, i) => {
            const p = spring({frame: f - 4 - i * 7, fps, config: {damping: 12, stiffness: 100}});
            const [dx, dy, rot] = POS[i % POS.length];
            return (
              <div key={i} style={{position: 'absolute', left: SAFE_CX - 270 + dx, top: 220 + dy, width: 540, height: 340, transform: `translateY(${-520 * (1 - p)}px) rotate(${rot + 25 * (1 - p)}deg)`, opacity: Math.min(1, p * 3)}}>
                <Pic name={name} style={{width: 540, height: 340, objectFit: 'contain', filter: 'drop-shadow(0 22px 20px rgba(0,0,0,.30)) drop-shadow(0 3px 4px rgba(0,0,0,.2))'}} />
              </div>
            );
          })}
        </Layer>
        <SafeBox top={1010} height={520}>
          <Words tokens={tokens} fontSize={fs} underlineKey />
        </SafeBox>
      </>
    );
  }
  return (
    <>
      <div style={{position: 'absolute', left: SAFE.left, top: 330, width: SAFE.width, textAlign: 'center', fontFamily: POPPINS, fontWeight: 800, color: INK, fontSize: size, lineHeight: 1,
        letterSpacing: -4, fontVariantNumeric: 'tabular-nums', opacity: ramp(f, 0, 8), transform: `scale(${pop})`, whiteSpace: 'nowrap'}}>
        {label}
      </div>
      <svg width={760} height={40} viewBox="0 0 760 40" style={{position: 'absolute', left: SAFE_CX - 380, top: 330 + size * 1.02, overflow: 'visible'}}>
        <path d="M8 24 C 140 6, 260 34, 420 16 S 650 8, 752 22" pathLength={1} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round"
          strokeDasharray={1} strokeDashoffset={1 - ramp(f, 40, 64)} />
      </svg>
      <SafeBox top={1010} height={520}>
        <Words tokens={tokens} fontSize={fs} underlineKey />
      </SafeBox>
    </>
  );
};
