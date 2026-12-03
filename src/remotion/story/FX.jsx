import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ramp} from './util.js';

// Film grain + vignette on top of everything.
export const Overlay = () => {
  const f = useCurrentFrame();
  const seed = (f * 7) % 50;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.22}}>
        <filter id="g">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.28) 100%)'}} />
    </AbsoluteFill>
  );
};

// Per-scene wrapper: quick punch-in + white flash + chromatic jolt at the cut.
export const Cut = ({children, glitch = false}) => {
  const f = useCurrentFrame();
  const zoom = ramp(f, 0, 9, 1.06, 1);
  const flash = ramp(f, 0, 5, 0.45, 0);
  const j = glitch && f < 8 ? (f % 2 ? 1 : -1) * (8 - f) : 0;
  return (
    <AbsoluteFill style={{transform: `scale(${zoom}) translateX(${j}px)`}}>
      {children}
      <AbsoluteFill style={{background: '#fff', opacity: flash, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
