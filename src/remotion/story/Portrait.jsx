import {useMemo} from 'react';
import {rand} from './util.js';

// Procedural halftone portrait (generic stand-in, not a real likeness).
// reveal 0..1 : dots appear in random order. tint: dot colour.
export const Portrait = ({
  size = 700,
  reveal = 1,
  cap = false,
  glasses = false,
  beard = false,
  tint = '#111',
  bg = 'transparent',
  step = 14,
}) => {
  const dots = useMemo(() => {
    const out = [];
    const cx = 0.5, cy = 0.42;
    for (let y = 0; y < 1; y += step / size) {
      for (let x = 0; x < 1; x += step / size) {
        const px = x + (Math.floor(y * size / step) % 2) * (step / size / 2);
        const dx = (px - cx) / 0.2, dy = (y - cy) / 0.26;
        const head = dx * dx + dy * dy < 1;
        const neck = Math.abs(px - cx) < 0.075 && y > 0.6 && y < 0.78;
        const sh = y > 0.74 && Math.abs(px - cx) < 0.36 - (y - 0.74) * 0.0 && y < 1;
        const inCap = cap && y < cy - 0.12 && head;
        if (!(head || neck || sh)) continue;
        let r = 0.5;
        const light = 0.55 - dx * 0.25 - dy * 0.15;
        r = 0.35 + (1 - light) * 0.65;
        if (head && Math.abs(dx) > 0.7) r += 0.2;
        if (beard && y > cy + 0.1 && head) r = 0.95;
        if (glasses && Math.abs(y - (cy - 0.03)) < 0.025 && Math.abs(dx) < 0.85 && Math.abs(dx) > 0.15) r = 1.1;
        if (inCap) r = 0.9;
        if (sh) r = 0.85;
        out.push({x: px, y, r: Math.min(1.05, r), k: rand(x * 91 + y * 17)});
      }
    }
    return out;
  }, [size, cap, glasses, beard, step]);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{background: bg}}>
      {dots.map((d, i) => {
        const vis = d.k < reveal;
        if (!vis) return null;
        const fade = Math.min(1, (reveal - d.k) * 6);
        return (
          <circle key={i} cx={d.x * size} cy={d.y * size} r={(step / 2) * d.r * fade} fill={tint} />
        );
      })}
      {cap && (
        <path
          d={`M ${size * 0.3} ${size * 0.34} Q ${size * 0.5} ${size * 0.1} ${size * 0.7} ${size * 0.34} L ${size * 0.8} ${size * 0.36} L ${size * 0.3} ${size * 0.36} Z`}
          fill={tint}
          opacity={reveal}
        />
      )}
    </svg>
  );
};
