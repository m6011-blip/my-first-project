import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { BEAT, C, COPY, FONT, H, T, W } from './brand';
import { Bg, Can, Flash, Grain, Ring, Sparks, SpeedLines, Vignette, Word, pulse, useFonts, useSpring } from './ui';

const Scene1: React.FC = () => {            // THE HOOK  (0-45)
  const f = useCurrentFrame(); useFonts();
  const n = Math.max(0, Math.min(COPY.hook.length, Math.floor((f - 8) / 3)));
  const cursor = f % 10 < 6;
  const out = interpolate(f, [38, 45], [1, 0], { extrapolateLeft: 'clamp' });
  const bars = [0.5, 0.8, 1, 0.8, 0.5].map((b, i) => 14 + 70 * b * (0.35 + 0.65 * Math.abs(Math.sin(f * .16 + i))) * interpolate(f, [0, 36], [1, .25], { extrapolateRight: 'clamp' }));
  return (
    <AbsoluteFill style={{ background: '#000', opacity: out }}>
      <div style={{ position: 'absolute', top: 700, width: W, display: 'flex', justifyContent: 'center', gap: 14, alignItems: 'center', height: 100 }}>
        {bars.map((h, i) => <div key={i} style={{ width: 10, height: h, borderRadius: 6, background: '#8b93a8' }} />)}
      </div>
      <div style={{ position: 'absolute', top: 860, width: W, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 200, color: '#fff', letterSpacing: -6 }}>
        {COPY.hook.slice(0, n)}<span style={{ opacity: cursor ? 1 : 0, color: C.blue }}>|</span>
      </div>
    </AbsoluteFill>
  );
};

const HeroImg: React.FC<{ scale: number; rot: number; x?: number; y?: number; glow?: number }> = ({ scale, rot, x = 0, y = 0, glow = 1 }) => (
  <div style={{ position: 'absolute', left: W / 2 - 760 + x, top: H / 2 - 760 + y, width: 1520, height: 1520, transform: `rotate(${rot}deg) scale(${scale})`,
    WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 52%, transparent 71%)', maskImage: 'radial-gradient(circle at 50% 50%, #000 52%, transparent 71%)', filter: `saturate(1.15) contrast(1.05) drop-shadow(0 0 ${60 * glow}px rgba(61,107,255,.6))` }}>
    <Img src={staticFile('img/can_splash.jpg')} style={{ width: '100%', height: '100%' }} />
  </div>
);

const Scene2: React.FC = () => {            // CAN ENTRY (45-150, local 0-105)
  const f = useCurrentFrame(); const sp = useSpring(0, 11, 120);
  const y = interpolate(sp, [0, 1], [-1500, 0]); const rot = interpolate(sp, [0, 1], [-18, 0]); const sc = interpolate(sp, [0, 1], [1.5, 1]);
  const p = pulse(f, 4);
  return (
    <AbsoluteFill>
      <Bg glow={.55} />
      <SpeedLines n={26} opacity={interpolate(f, [0, 20], [.4, 0], { extrapolateRight: 'clamp' })} />
      <HeroImg scale={(sc * .8) * (1 + .025 * p) * (1 + f * .0006)} rot={rot} y={y + 40} />
      <Ring at={8} /><Ring at={11} color={C.ice} size={1100} />
      <Sparks at={9} n={44} />
      <Flash at={8} amt={.9} />
    </AbsoluteFill>
  );
};

const Cut: React.FC<{ word: string; color: string; size: number; kind: 'focus' | 'energy' | 'go'; rot: number; len: number }> = ({ word, color, size, kind, rot, len }) => {
  const f = useCurrentFrame(); const sp = useSpring(0, 9, 200); const p = pulse(f, 3.5);
  const glyph = kind === 'focus'
    ? [0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: W / 2 - (330 + i * 190), top: 1180 - (330 + i * 190), width: (330 + i * 190) * 2, height: (330 + i * 190) * 2, borderRadius: '50%', border: `${6 - i}px solid ${C.blue}`, opacity: .55 - i * .15, transform: `scale(${1 + .04 * p})` }} />)
    : kind === 'energy'
    ? <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: .35 }}><polygon points="640,640 380,1260 560,1260 470,1760 780,1050 590,1050" fill={C.blue} /></svg>
    : <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: .5 }}>{[0, 1, 2].map((i) => <polyline key={i} points={`${200 + i * 230},700 ${430 + i * 230},1180 ${200 + i * 230},1660`} fill="none" stroke={i === 2 ? C.red : C.blue} strokeWidth={42} strokeLinejoin="round" strokeLinecap="round" opacity={.4 + i * .3} />)}</svg>;
  return (
    <AbsoluteFill>
      <Bg glow={.45 + .2 * p} glowY={60} />
      {glyph}
      {kind === 'go' && <SpeedLines n={48} opacity={.55} />}
      <Can h={900} cx={W / 2} cy={1130} rot={rot} scale={interpolate(sp, [0, 1], [.7, 1]) * (1 + .04 * p) * (kind === 'go' ? 1 + f * .004 : 1)} />
      <Word text={word} color={color} size={size} y={520} />
      <Flash at={0} amt={.6} len={5} />
    </AbsoluteFill>
  );
};

const Scene4: React.FC = () => {            // HERO (300-390, local 0-90)
  const f = useCurrentFrame(); const p = pulse(f, 5); const t = interpolate(f, [0, 90], [0, 1]);
  const a = useSpring(14, 16, 110); const b = useSpring(24, 16, 110);
  return (
    <AbsoluteFill>
      <Bg glow={.55 + .15 * p} glowY={42} />
      <HeroImg scale={.8 + .08 * t + .012 * p} rot={interpolate(t, [0, 1], [-4, 4])} y={-250} glow={1 + p} />
      <Ring at={0} size={1400} y={H * .38} />
      {[COPY.tagline[0], COPY.tagline[1]].map((w, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, width: W, top: 1275 + i * 118, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 118, letterSpacing: -4, color: i ? C.ice : '#fff',
          opacity: i ? b : a, transform: `translateY(${(1 - (i ? b : a)) * 50}px)`, textShadow: '0 6px 40px rgba(0,0,0,.7)' }}>{w}</div>))}
      <Flash at={0} amt={.7} len={7} />
    </AbsoluteFill>
  );
};

const Scene5: React.FC = () => {            // CTA (390-450, local 0-60)
  const f = useCurrentFrame(); const a = useSpring(0, 13, 140), b = useSpring(8, 13, 140), c = useSpring(14, 16, 120);
  const p = pulse(f, 5);
  return (
    <AbsoluteFill>
      <Bg glow={.5} glowY={34} />
      <Can h={820} cx={W / 2} cy={640} rot={interpolate(a, [0, 1], [-12, -4])} scale={interpolate(a, [0, 1], [.6, 1]) * (1 + .015 * p)} />
      <div style={{ position: 'absolute', top: 1190, left: W / 2 - 300, width: 600, height: 150, borderRadius: 75, background: C.red, color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 68, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transform: `scale(${interpolate(b, [0, 1], [.5, 1]) * (1 + .02 * p)})`, opacity: b, boxShadow: '0 20px 70px rgba(232,33,58,.55)' }}>{COPY.cta}</div>
      <div style={{ position: 'absolute', top: 1385, width: W, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 44, color: C.silver, opacity: c }}>{COPY.where}</div>
      <div style={{ position: 'absolute', top: 1462, width: W, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 28, letterSpacing: 5, color: '#6f7a99', opacity: c }}>{COPY.disclaimer}</div>
      <Flash at={0} amt={.8} len={8} />
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const punch = f >= T.s3 && f < T.s4 ? 1 + .02 * pulse(f - T.s3, 3) : 1;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        <Sequence from={T.s1} durationInFrames={T.s2 - T.s1}><Scene1 /></Sequence>
        <Sequence from={T.s2} durationInFrames={T.s3 - T.s2}><Scene2 /></Sequence>
        <Sequence from={T.focus} durationInFrames={T.energy - T.focus}><Cut word="FOCUS." color="#fff" size={230} kind="focus" rot={-10} len={45} /></Sequence>
        <Sequence from={T.energy} durationInFrames={T.go - T.energy}><Cut word="ENERGY." color={C.blue} size={200} kind="energy" rot={9} len={45} /></Sequence>
        <Sequence from={T.go} durationInFrames={T.s4 - T.go}><Cut word="GO." color={C.red} size={330} kind="go" rot={0} len={60} /></Sequence>
        <Sequence from={T.s4} durationInFrames={T.s5 - T.s4}><Scene4 /></Sequence>
        <Sequence from={T.s5} durationInFrames={T.end - T.s5}><Scene5 /></Sequence>
      </AbsoluteFill>
      <Vignette /><Grain />
      <Audio src={staticFile('audio/music.mp3')} />
    </AbsoluteFill>
  );
};
