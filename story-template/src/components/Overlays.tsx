import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {H, W} from '../constants';

/** Window light + plant shadow (assets/shadow.png): multiply, ~25%, drifting slowly. Sits above everything. */
export const ShadowOverlay: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{mixBlendMode: 'multiply', opacity: 0.25, overflow: 'hidden', pointerEvents: 'none'}}>
      <Img
        src={staticFile('assets/shadow.png')}
        style={{
          position: 'absolute', left: -120, top: -160, width: W + 240, height: H + 320, objectFit: 'cover',
          transform: `translate(${Math.sin(t * 0.35) * 38}px, ${Math.cos(t * 0.27) * 26}px) rotate(${Math.sin(t * 0.2) * 0.8}deg) scale(${1.04 + Math.sin(t * 0.3) * 0.015})`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Animated film grain (noise re-seeded every other frame). */
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 9;
  return (
    <AbsoluteFill style={{mixBlendMode: 'multiply', opacity: 0.1, pointerEvents: 'none'}}>
      <svg width={W} height={H}>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(40,30,20,0.20) 100%)'}} />
);
