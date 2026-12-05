import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Words} from '../components/Words';
import {Layer} from '../ctx';
import {SAFE, SAFE_CX, SCRIPT} from '../constants';
import {fitFont, ramp} from '../util';
import {LayoutProps, Pic, SafeBox} from './common';

const Pin: React.FC = () => (
  <svg width="86" height="104" viewBox="0 0 86 104" style={{overflow: 'visible'}}>
    <ellipse cx="46" cy="92" rx="26" ry="8" fill="rgba(0,0,0,.28)" style={{filter: 'blur(3px)'}} />
    <rect x="40" y="52" width="6" height="40" rx="3" fill="#8d8d8d" />
    <circle cx="43" cy="36" r="32" fill="#c8262b" />
    <circle cx="43" cy="36" r="32" fill="url(#pinShade)" />
    <defs>
      <radialGradient id="pinShade" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#ff8a85" stopOpacity="0.9" />
        <stop offset="0.45" stopColor="#c8262b" stopOpacity="0" />
        <stop offset="1" stopColor="#5a0b0e" stopOpacity="0.55" />
      </radialGradient>
    </defs>
  </svg>
);

export const Pinned: React.FC<LayoutProps> = ({scene, tokens, hook}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const hasNote = !!scene.note;
  const hasImg = !!scene.image && !hasNote;
  const NW = 780, PADX = 60;
  const fs = fitFont(tokens, NW - PADX * 2, hasImg ? 440 : 620, hook ? 96 : 76);
  const land = spring({frame: f - 3, fps, config: {damping: 15, stiffness: 110}});
  const pin = spring({frame: f - 10, fps, config: {damping: 9, stiffness: 160, mass: 0.6}});
  const top = hasNote ? 300 : hasImg ? 640 : 470;
  const fsBelow = fitFont(tokens, SAFE.width, 560, hook ? 100 : 84);
  return (
    <>
      {hasImg && (
        <Layer depth={1.6}>
          <div style={{position: 'absolute', left: SAFE_CX - 330, top: 235, width: 330, height: 330, background: '#fbfaf7', padding: 14, boxSizing: 'border-box',
            transform: `rotate(${-7 - 12 * (1 - land)}deg) translateY(${-300 * (1 - land)}px)`, boxShadow: '0 16px 28px rgba(0,0,0,.2)'}}>
            <Pic name={scene.image} style={{width: 302, height: 302, objectFit: 'cover', display: 'block'}} />
            <div style={{position: 'absolute', left: 112, top: -22, width: 120, height: 40, background: 'rgba(226,205,150,.78)', transform: 'rotate(-4deg)', boxShadow: '0 2px 4px rgba(0,0,0,.15)'}} />
          </div>
        </Layer>
      )}
      <Layer depth={1.25}>
        <div style={{position: 'absolute', left: SAFE_CX - NW / 2, top, width: NW, perspective: 1500}}>
          <div
            style={{
              minHeight: hasNote ? 330 : 520, boxSizing: 'border-box', padding: `78px ${PADX}px 64px`, background: '#f8f4e8',
              backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 83px, rgba(70,110,170,.22) 83px, rgba(70,110,170,.22) 85px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transform: `rotate(${2.2 + 8 * (1 - land)}deg) translateY(${240 * (1 - land)}px) rotateX(${18 * (1 - land)}deg)`,
              opacity: Math.min(1, land * 2),
              boxShadow: `0 ${6 + 22 * land}px ${12 + 26 * land}px rgba(0,0,0,${0.10 + 0.12 * land})`,
              position: 'relative',
            }}
          >
            <div style={{position: 'absolute', left: -70, top: 0, bottom: 0, width: 70}} />
            {hasNote ? (
              <div style={{fontFamily: SCRIPT, fontSize: 168, lineHeight: 1.1, color: '#b3261e', textAlign: 'center', padding: '30px 0 10px', whiteSpace: 'nowrap',
                opacity: ramp(f, 12, 26), transform: `scale(${1.15 - 0.15 * ramp(f, 12, 30)}) rotate(-3deg)`}}>
                {scene.note}
                <svg viewBox="0 0 400 24" width="100%" height="24" preserveAspectRatio="none" style={{display: 'block'}}>
                  <path d="M4 8 C100 2 250 14 396 6 M20 19 C130 12 260 22 380 15" pathLength={1} fill="none" stroke="#b3261e" strokeWidth={4} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ramp(f, 24, 44)} />
                </svg>
              </div>
            ) : (
              <Words tokens={tokens} fontSize={fs} align="left" keyScale={1.5} />
            )}
            <div style={{position: 'absolute', left: NW / 2 - 43, top: -52, transform: `translateY(${-90 * (1 - pin)}px) scale(${1 + 0.8 * (1 - pin)})`, opacity: Math.min(1, pin * 3)}}>
              <Pin />
            </div>
          </div>
        </div>
      </Layer>
      {hasNote && (
        <SafeBox top={880} height={660}>
          <Words tokens={tokens} fontSize={fsBelow} underlineKey />
        </SafeBox>
      )}
    </>
  );
};
