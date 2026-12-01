import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender, Easing } from 'remotion';
import { BEAT, C, FONT, W, H } from './brand';

export const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    const faces = [['700', 'sg700.woff2'], ['500', 'sg500.woff2']].map(([w, f]) => new FontFace('Space Grotesk', `url(${staticFile('fonts/' + f)})`, { weight: w }));
    Promise.all(faces.map((f) => f.load())).then((l) => { l.forEach((f) => document.fonts.add(f)); continueRender(h); });
  }, [h]);
};
export const pulse = (frame: number, k = 4) => Math.exp(-(frame % BEAT) / k);
export const useSpring = (delay = 0, damping = 14, stiffness = 140) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness, mass: .8 } });
};
export const Bg: React.FC<{ glow?: number; glowY?: number }> = ({ glow = .5, glowY = 50 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% ${glowY}%, ${C.navy2} 0%, ${C.navy} 62%, #02050f 100%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${glowY}%, rgba(61,107,255,${glow}) 0%, transparent 52%)`, mixBlendMode: 'screen' }} />
  </AbsoluteFill>
);
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundImage: `url(${staticFile('img/noise.png')})`, backgroundSize: '270px', backgroundPosition: `${(f * 37) % 270}px ${(f * 61) % 270}px`, opacity: .07, mixBlendMode: 'overlay', pointerEvents: 'none' }} />;
};
export const Vignette: React.FC = () => <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.65) 100%)', pointerEvents: 'none' }} />;
export const Flash: React.FC<{ at: number; amt?: number; len?: number }> = ({ at, amt = .8, len = 6 }) => {
  const f = useCurrentFrame(); const o = interpolate(f - at, [0, len], [amt, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ background: '#fff', opacity: f < at ? 0 : o, pointerEvents: 'none' }} />;
};
export const Ring: React.FC<{ at: number; color?: string; size?: number; y?: number }> = ({ at, color = C.blue, size = 1500, y = H / 2 }) => {
  const f = useCurrentFrame(); const p = interpolate(f - at, [0, 28], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  if (f < at) return null;
  return <div style={{ position: 'absolute', left: W / 2 - size * p / 2, top: y - size * p / 2, width: size * p, height: size * p, borderRadius: '50%', border: `${Math.max(2, 14 * (1 - p))}px solid ${color}`, opacity: 1 - p, boxShadow: `0 0 40px ${color}` }} />;
};
export const SpeedLines: React.FC<{ n?: number; opacity?: number }> = ({ n = 40, opacity = .35 }) => {
  const f = useCurrentFrame();
  const lines = React.useMemo(() => Array.from({ length: n }, (_, i) => ({ a: (i * 137.5) % 360, r0: 330 + (i * 53) % 220, len: 280 + (i * 97) % 520 })), [n]);
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity }}>
      {lines.map((l, i) => { const a = (l.a * Math.PI) / 180, j = ((f * 13 + i * 29) % 40) - 20; const r0 = l.r0 + j, r1 = r0 + l.len;
        return <line key={i} x1={W / 2 + Math.cos(a) * r0} y1={H / 2 + Math.sin(a) * r0 * 1.5} x2={W / 2 + Math.cos(a) * r1} y2={H / 2 + Math.sin(a) * r1 * 1.5} stroke={i % 5 === 0 ? C.red : C.ice} strokeWidth={i % 3 === 0 ? 4 : 2} strokeLinecap="round" />; })}
    </svg>
  );
};
export const Sparks: React.FC<{ at: number; n?: number; color?: string; y?: number }> = ({ at, n = 36, color = C.ice, y = H / 2 }) => {
  const f = useCurrentFrame(); const t = (f - at) / 30;
  if (t < 0 || t > 1.4) return null;
  return <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>{Array.from({ length: n }, (_, i) => { const a = ((i * 47) % 360) * Math.PI / 180, v = 380 + (i * 61) % 700;
    const x = W / 2 + Math.cos(a) * v * t, yy = y + Math.sin(a) * v * t + 520 * t * t; return <circle key={i} cx={x} cy={yy} r={Math.max(.5, (3 + (i % 4) * 2) * (1 - t / 1.4))} fill={color} opacity={1 - t / 1.4} />; })}</svg>;
};
export const Word: React.FC<{ text: string; color: string; size: number; y: number; at?: number }> = ({ text, color, size, y, at = 0 }) => {
  const f = useCurrentFrame(); const s = interpolate(f - at, [0, 6], [1.35, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const o = interpolate(f - at, [0, 2], [0, 1], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' });
  return <div style={{ position: 'absolute', left: 0, width: W, top: y - size * .6, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: size, color, letterSpacing: -size * .03, lineHeight: 1.1, opacity: o, transform: `scale(${s})`, textShadow: `0 8px 40px rgba(0,0,0,.6), 0 0 60px ${color}55` }}>{text}</div>;
};
export const Can: React.FC<{ h: number; cx: number; cy: number; rot?: number; scale?: number }> = ({ h, cx, cy, rot = 0, scale = 1 }) => {
  const w = h * 396 / 1120;
  return <Img src={staticFile('img/can_cutout.png')} style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `rotate(${rot}deg) scale(${scale})`, filter: 'drop-shadow(0 40px 60px rgba(0,0,0,.55)) drop-shadow(0 0 50px rgba(61,107,255,.45))' }} />;
};
