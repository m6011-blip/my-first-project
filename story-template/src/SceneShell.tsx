import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ramp} from './util';

/** Gives every scene a soft exit and the hook scene its quick zoom. */
export const SceneShell: React.FC<{duration: number; hook: boolean; children: React.ReactNode}> = ({duration, hook, children}) => {
  const f = useCurrentFrame();
  const out = ramp(f, duration - 8, duration);
  const zoom = hook ? 1 + 0.12 * (1 - ramp(f, 0, 14)) ** 2 + 0.02 * (1 - ramp(f, 14, 60)) : 1;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out, filter: out > 0 ? `blur(${out * 6}px)` : undefined, transform: `scale(${zoom}) translateY(${-14 * out}px)`}}>
      {children}
    </div>
  );
};
