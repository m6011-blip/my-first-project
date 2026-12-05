import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {H, W} from '../constants';

/** Window light + plant shadow (assets/shadow.png): multiply, ~25%, drifting slowly. Sits above everything. */
export const ShadowOverlay: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{opacity: 0.25, overflow: 'hidden', pointerEvents: 'none'}}>
      <svg width="0" height="0" style={{position: 'absolute'}}><filter id="lum2alpha" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.299 -0.587 -0.114 0 1" /></filter></svg>
      <Img
        src={staticFile('assets/shadow.png')}
        style={{
          filter: 'url(#lum2alpha)', position: 'absolute', left: -120, top: -160, width: W + 240, height: H + 320, objectFit: 'cover',
          transform: `translate(${Math.sin(t * 0.35) * 38}px, ${Math.cos(t * 0.27) * 26}px) rotate(${Math.sin(t * 0.2) * 0.8}deg) scale(${1.04 + Math.sin(t * 0.3) * 0.015})`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Animated film grain (noise re-seeded every other frame). */
export const Grain: React.FC = () => {
  // static grain (re-seeding it every few frames reads as a 15fps judder); a slow drift keeps it alive
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: 0.07, pointerEvents: 'none'}}>
      <svg width={W + 40} height={H + 40} style={{position: 'absolute', left: -20, top: -20}}>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={4} stitchTiles="stitch" />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.9 -0.9 -0.9 0 1.5" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(40,30,20,0.20) 100%)'}} />
);
