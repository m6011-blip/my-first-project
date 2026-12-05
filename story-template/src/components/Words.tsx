import React, {useContext} from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {StoryCtx} from '../ctx';
import {INK, POPPINS, SCRIPT} from '../constants';
import type {Token} from '../types';
import {ramp} from '../util';

/** Word-by-word kinetic text: each word springs in (blur 12→0, opacity, y 20→0) on its spoken frame. */
const LATIN = /^[\p{Script=Latin}\d$%&'.,:;!?()…\u060C-]+$/u;
/** In RTL text, glue neighbouring Latin words ("Y Combinator") into one left-to-right unit. */
function mergeLatin(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (const t of tokens) {
    const prev = out[out.length - 1];
    if (prev && LATIN.test(prev.text) && LATIN.test(t.text) && prev.key === t.key && /\p{L}/u.test(prev.text)) out[out.length - 1] = {...prev, text: `${prev.text} ${t.text}`};
    else out.push(t);
  }
  return out;
}

export const Words: React.FC<{
  tokens: Token[];
  fontSize: number;
  keyScale?: number;
  align?: 'center' | 'left';
  color?: string;
  underlineKey?: boolean;
}> = ({tokens, fontSize, keyScale = 1.5, align = 'center', color = INK, underlineKey = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {rtl} = useContext(StoryCtx);
  const list = rtl ? mergeLatin(tokens) : tokens;
  return (
    <div
      style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'baseline',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        columnGap: fontSize * 0.26, rowGap: fontSize * 0.04,
        direction: rtl ? 'rtl' : 'ltr', textAlign: align, color,
        fontFamily: POPPINS, fontWeight: 800, fontSize, lineHeight: rtl ? 1.3 : 1.12, letterSpacing: rtl ? 0 : -0.5,
      }}
    >
      {list.map((t, i) => {
        const p = spring({frame: frame - t.start, fps, config: {damping: 15, stiffness: 150, mass: 0.7}});
        const pc = Math.min(1, Math.max(0, p));
        const style: React.CSSProperties = {
          display: 'inline-block', position: 'relative', unicodeBidi: 'isolate', direction: LATIN.test(t.text) ? 'ltr' : undefined,
          opacity: Math.min(1, pc * 1.7),
          filter: `blur(${12 * (1 - pc)}px)`,
          transform: `translateY(${20 * (1 - p)}px)`,
          willChange: 'transform, filter, opacity',
          ...(t.key ? {fontFamily: SCRIPT, fontWeight: rtl ? 700 : 400, fontSize: fontSize * (rtl ? keyScale * 0.8 : keyScale), lineHeight: rtl ? 1.1 : 0.9, letterSpacing: 0} : {}),
        };
        const draw = ramp(frame, t.start + 6, t.start + 22);
        return (
          <span key={i} style={style}>
            {t.text}
            {t.key && underlineKey && (
              <svg viewBox="0 0 100 14" preserveAspectRatio="none" style={{position: 'absolute', left: 0, bottom: -fontSize * 0.1, width: '100%', height: fontSize * 0.24, overflow: 'visible'}}>
                <path d="M1 9 C 25 2, 55 13, 99 4" pathLength={1} fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - draw} />
              </svg>
            )}
          </span>
        );
      })}
    </div>
  );
};
