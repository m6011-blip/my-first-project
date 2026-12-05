import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Words} from '../components/Words';
import {INK, POPPINS, SAFE, SAFE_CX} from '../constants';
import {easeOut, fitFont, ramp} from '../util';
import {LayoutProps, SafeBox} from './common';

export function parseStat(s: string) {
  const m = s.match(/^(\D*?)([\d.,]*\d)(.*)$/);
  if (!m) return {prefix: '', value: 0, decimals: 0, comma: false, suffix: s};
  const raw = m[2];
  const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
  return {prefix: m[1], value: parseFloat(raw.replace(/,/g, '')), decimals, comma: raw.includes(','), suffix: m[3]};
}

export const Stat: React.FC<LayoutProps> = ({scene, tokens, hook}) => {
  const f = useCurrentFrame();
  const st = parseStat(scene.stat ?? '0');
  const cur = st.value * easeOut(ramp(f, 6, 52));
  const num = st.comma || st.value >= 10000 ? cur.toLocaleString('en-US', {minimumFractionDigits: st.decimals, maximumFractionDigits: st.decimals}) : cur.toFixed(st.decimals);
  const label = `${st.prefix}${num}${st.suffix}`;
  const finalLen = `${st.prefix}${st.value}${st.suffix}`.length;
  const size = Math.min(330, SAFE.width / (finalLen * 0.66));
  const fs = fitFont(tokens, SAFE.width, 470, hook ? 92 : 74);
  const pop = 1 + 0.06 * Math.sin(Math.PI * ramp(f, 48, 62));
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
