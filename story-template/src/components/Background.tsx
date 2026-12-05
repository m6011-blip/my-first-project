import React from 'react';
import {BG, H, W} from '../constants';

/** Off-white paper with a faint grid. Oversized so camera drift never shows an edge. */
export const Background: React.FC<{inset?: number}> = ({inset = 160}) => (
  <div
    style={{
      position: 'absolute', left: -inset, top: -inset, width: W + inset * 2, height: H + inset * 2, background: BG,
      backgroundImage:
        'linear-gradient(rgba(26,26,26,0.055) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(26,26,26,0.055) 1.5px, transparent 1.5px)',
      backgroundSize: '60px 60px', backgroundPosition: '30px 30px',
    }}
  />
);
