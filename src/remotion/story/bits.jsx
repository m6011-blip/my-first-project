import {C, AR, SERIF, MONO} from './theme.js';
import {ramp, ease} from './util.js';

export const Grid = ({x, y, w, h, color = 'rgba(255,255,255,0.35)', op = 1}) => (
  <div style={{position: 'absolute', inset: 0, opacity: op, pointerEvents: 'none'}}>
    {[x, x + w].map((px, i) => (
      <div key={'v' + i} style={{position: 'absolute', left: px, top: 0, bottom: 0, width: 1, background: color}} />
    ))}
    {[y, y + h].map((py, i) => (
      <div key={'h' + i} style={{position: 'absolute', top: py, left: 0, right: 0, height: 1, background: color}} />
    ))}
    {[x, x + w].flatMap((px) =>
      [y, y + h].map((py) => (
        <div key={px + '-' + py} style={{position: 'absolute', left: px - 5, top: py - 5, width: 10, height: 10, border: `1px solid ${color}`, background: C.ink}} />
      )),
    )}
  </div>
);

export const Bricks = ({dim = 0.55}) => (
  <div
    style={{
      position: 'absolute', inset: 0,
      background: `
        linear-gradient(rgba(0,0,0,${dim}),rgba(0,0,0,${dim})),
        repeating-linear-gradient(0deg, #6a6a6a 0 3px, transparent 3px 46px),
        repeating-linear-gradient(90deg, #555 0 3px, transparent 3px 92px),
        #8c8c8c`,
      filter: 'grayscale(1)',
    }}
  />
);

export const Text = ({children, size = 140, color = C.cobalt, font = AR, weight = 700, style, ...rest}) => (
  <div style={{fontFamily: font, fontSize: size, color, fontWeight: weight, direction: 'rtl', lineHeight: 1.1, ...style}} {...rest}>
    {children}
  </div>
);

// text that pops in: slides up + fades
export const Pop = ({f, at = 0, children, dist = 50, style}) => (
  <div style={{opacity: ramp(f, at, at + 8, 0, 1), transform: `translateY(${ramp(f, at, at + 14, dist, 0)}px)`, ...style}}>
    {children}
  </div>
);

export const Tear = ({f, at, w = 900, h = 520, color = C.cream}) => {
  const t = ramp(f, at, at + 10);
  const pts = [];
  const n = 14;
  for (let i = 0; i <= n; i++) pts.push(`${50 + Math.sin(i * 2.3) * 7}% ${(i / n) * 100}%`);
  return (
    <div style={{position: 'absolute', left: '50%', top: 0, width: 140 * t, height: '100%', marginLeft: -70 * t, background: color, clipPath: `polygon(${pts.join(',')}, 100% 100%, 0 100%)`, opacity: t > 0 ? 1 : 0}} />
  );
};

export const Paper = ({children, w, h, style}) => (
  <div style={{width: w, height: h, background: '#dfe3e6', boxShadow: '0 30px 60px rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', ...style}}>
    {children}
  </div>
);

export const Sticker = ({children, bg, size = 120, rot = 0}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.3, background: bg, border: '6px solid #fff', boxShadow: '0 6px 16px rgba(0,0,0,.35)', transform: `rotate(${rot}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: SERIF, fontSize: size * 0.5}}>
    {children}
  </div>
);
