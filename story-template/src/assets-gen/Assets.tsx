import React from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {loadAllFonts} from '../fonts';

const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => { loadAllFonts().then(() => continueRender(h)).catch(() => continueRender(h)); }, [h]);
};

// Placeholder art generated procedurally (replace with your own: assets/shadow.png, stories/<slug>/images/*).
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/** White = no effect when multiplied. Window frame light + a leafy plant, soft blurred. */
export const AssetShadow: React.FC = () => {
  const r = rnd(7);
  const leaves: React.ReactNode[] = [];
  // plant in the lower-right, fronds fanning up-left
  const stems = [[-70, 1], [-48, 1.1], [-25, 1.2], [-5, 1.25], [18, 1.15], [40, 1], [62, 0.85]];
  stems.forEach(([ang, len], si) => {
    const L = 760 * (len as number);
    const a = ((ang as number) - 90) * (Math.PI / 180);
    const ex = Math.cos(a) * L, ey = Math.sin(a) * L;
    leaves.push(<path key={'s' + si} d={`M0 0 Q ${ex * 0.4 + 60} ${ey * 0.55} ${ex} ${ey}`} stroke="#888" strokeWidth={8} fill="none" />);
    for (let i = 0; i < 14; i++) {
      const t = 0.18 + i * 0.058;
      const px = ex * t + (1 - t) * t * 60 * 2 * 0.5, py = ey * t;
      const side = i % 2 ? 1 : -1;
      const la = a + side * (0.9 + r() * 0.3);
      const len2 = 190 * (1 - t * 0.55) + r() * 30;
      leaves.push(<ellipse key={`l${si}-${i}`} cx={px + Math.cos(la) * len2 * 0.5} cy={py + Math.sin(la) * len2 * 0.5} rx={len2 * 0.5} ry={len2 * 0.17} fill="#777"
        transform={`rotate(${(la * 180) / Math.PI} ${px + Math.cos(la) * len2 * 0.5} ${py + Math.sin(la) * len2 * 0.5})`} />);
    }
  });
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <filter id="b1"><feGaussianBlur stdDeviation="9" /></filter>
          <filter id="b2"><feGaussianBlur stdDeviation="16" /></filter>
          <linearGradient id="fall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#f0f0f0" /></linearGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#fall)" />
        {/* window mullions: skewed light pane = dark bars */}
        <g filter="url(#b1)" fill="#8a8a8a" opacity="0.7" transform="skewX(-18) translate(250 0)">
          <rect x="120" y="-100" width="46" height="2200" />
          <rect x="560" y="-100" width="46" height="2200" />
          <rect x="-200" y="640" width="1700" height="46" />
          <rect x="-200" y="1280" width="1700" height="46" />
        </g>
        <g filter="url(#b2)" fill="#6b6b6b" opacity="0.35" transform="translate(-60 40) skewX(-18) translate(250 0)">
          <rect x="120" y="-100" width="90" height="2200" />
          <rect x="560" y="-100" width="90" height="2200" />
        </g>
        <g filter="url(#b1)" opacity="0.92" transform="translate(900 1500) scale(1.0)">{leaves}</g>
        <g filter="url(#b2)" opacity="0.5" transform="translate(240 -100) rotate(35) scale(0.8)">{leaves}</g>
      </svg>
    </AbsoluteFill>
  );
};

const PALETTES = [
  ['#f3b27a', '#d9645a', '#3d4a7a', '#232a4a'], // dusk
  ['#bcd7e6', '#8fb3a0', '#5b7f6b', '#2f4a3e'], // green hills
  ['#f1d9a7', '#e5a15c', '#b4573f', '#4a2a2a'], // warm interior
];

const Mattress: React.FC = () => (
  <AbsoluteFill>
    <svg width={800} height={800} viewBox="0 0 800 800">
      <rect width="800" height="800" fill="#ecdcc0" />
      <rect x="520" y="90" width="190" height="260" fill="#bfe0ee" stroke="#8a6a46" strokeWidth="12" />
      <path d="M615 90V350M520 220H710" stroke="#8a6a46" strokeWidth="8" />
      <rect y="470" width="800" height="330" fill="#b58a5c" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M0 ${500 + i * 55} H800`} stroke="#9c7249" strokeWidth="3" />)}
      {[[60, 560, '#3d8fd1'], [250, 520, '#e0603c'], [440, 560, '#3fae7a']].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i === 1 ? -2 : 2})`}>
          <rect x="6" y="30" width="300" height="130" rx="46" fill="rgba(0,0,0,.25)" />
          <rect width="300" height="130" rx="46" fill={c as string} stroke="#1a1a1a" strokeWidth="6" />
          {[1, 2, 3].map((k) => <path key={k} d={`M${k * 75} 10V120`} stroke="rgba(255,255,255,.45)" strokeWidth="9" strokeLinecap="round" />)}
          <ellipse cx="80" cy="30" rx="60" ry="9" fill="rgba(255,255,255,.35)" />
        </g>
      ))}
      <circle cx="120" cy="150" r="46" fill="#f3b25f" opacity="0.8" />
    </svg>
  </AbsoluteFill>
);

const Cereal: React.FC = () => {
  useFonts();
  const box = (x: number, c1: string, c2: string, l1: string, l2: string, rot: number) => (
    <g transform={`translate(${x} 130) rotate(${rot} 150 300)`}>
      <rect x="14" y="14" width="300" height="440" fill="rgba(0,0,0,.22)" />
      <rect width="300" height="440" fill={c1} stroke="#1a1a1a" strokeWidth="8" />
      <path d="M300 0 L350 -24 V416 L300 440Z" fill={c2} stroke="#1a1a1a" strokeWidth="8" strokeLinejoin="round" />
      <path d="M0 0 L50 -24 H350 L300 0Z" fill={c2} stroke="#1a1a1a" strokeWidth="8" strokeLinejoin="round" opacity=".9" />
      <rect x="20" y="22" width="260" height="120" rx="14" fill="#fbfaf7" stroke="#1a1a1a" strokeWidth="6" />
      <text x="150" y="82" textAnchor="middle" fontFamily="Poppins" fontWeight="800" fontSize="46" fill="#1a1a1a">{l1}</text>
      <text x="150" y="124" textAnchor="middle" fontFamily="Poppins" fontWeight="800" fontSize="38" fill="#c8262b">{l2}</text>
      <circle cx="150" cy="270" r="84" fill="#fbfaf7" stroke="#1a1a1a" strokeWidth="6" />
      <circle cx="150" cy="270" r="58" fill="#e8b25a" />
      {[[120, 250], [165, 235], [150, 290], [190, 280], [112, 296]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="13" fill="#c9852f" stroke="#1a1a1a" strokeWidth="3" />)}
      <rect x="20" y="380" width="260" height="38" rx="8" fill="#1a1a1a" />
      <text x="150" y="408" textAnchor="middle" fontFamily="Poppins" fontWeight="800" fontSize="24" fill="#fbfaf7">LIMITED EDITION</text>
    </g>
  );
  return (
    <AbsoluteFill>
      <svg width={800} height={800} viewBox="0 0 800 800">
        <rect width="800" height="800" fill="#f4e3a1" />
        <rect y="610" width="800" height="190" fill="#d9a85b" />
        <path d="M0 610H800" stroke="#8a6a3a" strokeWidth="8" />
        {box(60, '#2f6fd0', '#1f4a95', "OBAMA", "O's", -4)}
        {box(430, '#d9453d', '#9c2c27', "CAP'N", 'McCAIN’S', 4)}
        <text x="400" y="770" textAnchor="middle" fontFamily="Poppins" fontWeight="800" fontSize="44" fill="#3a2a14">$40</text>
      </svg>
    </AbsoluteFill>
  );
};

export const AssetPhoto: React.FC<{variant: number}> = ({variant}) => {
  if (variant === 3) return <Mattress />;
  if (variant === 4) return <Cereal />;
  const [a, b, c, d] = PALETTES[variant % PALETTES.length];
  return (
    <AbsoluteFill>
      <svg width={800} height={800} viewBox="0 0 800 800">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} /><stop offset="0.55" stopColor={b} /><stop offset="1" stopColor={a} /></linearGradient>
        </defs>
        <rect width="800" height="800" fill="url(#sky)" />
        <circle cx={560} cy={330} r={95} fill={a} opacity="0.95" />
        <path d="M0 520 Q 160 400 320 500 T 640 470 T 800 520 V800 H0Z" fill={c} opacity="0.85" />
        <path d="M0 600 Q 200 500 400 590 T 800 580 V800 H0Z" fill={d} />
        {variant % 3 === 0 && (
          <g fill={d}>
            <rect x="120" y="360" width="70" height="250" /><rect x="205" y="300" width="90" height="310" /><rect x="310" y="400" width="60" height="210" />
            {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={222} y={324 + i * 50} width={14} height={20} fill={a} opacity="0.9" />)}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

/** Transparent-background cutouts. variant 0: smartphone with an app screen; 1: paper rocket. */
export const AssetCutout: React.FC<{variant: number}> = ({variant}) => (
  <AbsoluteFill>
    <svg width={900} height={1000} viewBox="0 0 900 1000">
      {variant === 0 ? (
        <g transform="translate(250 90) rotate(6 200 400)">
          <rect width="400" height="800" rx="64" fill="#1a1a1a" />
          <rect x="16" y="16" width="368" height="768" rx="50" fill="#f6f2ea" />
          <rect x="140" y="34" width="120" height="30" rx="15" fill="#1a1a1a" />
          <rect x="44" y="110" width="312" height="150" rx="26" fill="#e0603c" />
          <circle cx="110" cy="185" r="38" fill="#fff" />
          <rect x="166" y="160" width="150" height="20" rx="10" fill="#fff" opacity="0.9" />
          <rect x="166" y="198" width="100" height="16" rx="8" fill="#fff" opacity="0.6" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x="44" y={300 + i * 130} width="312" height="108" rx="22" fill="#fff" />
              <rect x="64" y={322 + i * 130} width="64" height="64" rx="16" fill={['#2f6f6a', '#d9a441', '#3d4a7a'][i]} />
              <rect x="148" y={328 + i * 130} width="170" height="16" rx="8" fill="#1a1a1a" opacity="0.8" />
              <rect x="148" y={360 + i * 130} width="120" height="12" rx="6" fill="#1a1a1a" opacity="0.3" />
            </g>
          ))}
        </g>
      ) : (
        <g transform="translate(450 500) rotate(32)">
          <path d="M0 -330 C 90 -220 100 -60 70 120 L-70 120 C -100 -60 -90 -220 0 -330Z" fill="#fbf8f1" stroke="#1a1a1a" strokeWidth="10" strokeLinejoin="round" />
          <path d="M-70 40 L-170 200 L-60 150Z M70 40 L170 200 L60 150Z" fill="#d9453d" stroke="#1a1a1a" strokeWidth="10" strokeLinejoin="round" />
          <circle cx="0" cy="-130" r="44" fill="#3d7f8f" stroke="#1a1a1a" strokeWidth="10" />
          <path d="M-46 160 L0 280 L46 160Z" fill="#f2b230" stroke="#1a1a1a" strokeWidth="10" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  </AbsoluteFill>
);

/** Credit card cutout (variant 0 blue, 1 gold). */
export const AssetCard: React.FC<{variant: number}> = ({variant}) => {
  const [a, b] = variant ? ['#e8b84a', '#b9852a'] : ['#2f5fb0', '#1c3a73'];
  return (
    <AbsoluteFill>
      <svg width={1080} height={680} viewBox="0 0 1080 680">
        <defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
        <g transform="translate(90 60) rotate(-4 450 280)">
          <rect width="900" height="560" rx="46" fill="url(#cg)" stroke="#1a1a1a" strokeWidth="9" />
          <rect x="60" y="130" width="130" height="100" rx="18" fill="#f3d98a" stroke="#1a1a1a" strokeWidth="6" />
          <path d="M60 180H190M125 130V230" stroke="#1a1a1a" strokeWidth="5" />
          {[0, 1, 2, 3].map((i) => <g key={i}>{[0, 1, 2, 3].map((k) => <circle key={k} cx={70 + i * 200 + k * 36} cy={340} r="10" fill="#fff" opacity=".9" />)}</g>)}
          <rect x="60" y="440" width="300" height="26" rx="13" fill="#fff" opacity=".7" />
          <circle cx="760" cy="460" r="52" fill="#e0603c" opacity=".9" /><circle cx="820" cy="460" r="52" fill="#f3b25f" opacity=".9" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Overdue-bill cutout. */
export const AssetBill: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <svg width={1080} height={680} viewBox="0 0 1080 680">
        <g transform="translate(240 20) rotate(5 300 320)">
          <path d="M0 0H600V610 l-30 -22 -30 22 -30 -22 -30 22 -30 -22 -30 22 -30 -22 -30 22 -30 -22 -30 22 -30 -22 -30 22 -30 -22 -30 22 -30 -22 -30 22 -30 -22 -30 22 V0Z" fill="#fbfaf7" stroke="#1a1a1a" strokeWidth="8" strokeLinejoin="round" />
          <rect x="50" y="50" width="200" height="34" rx="6" fill="#1a1a1a" />
          <text x="550" y="140" textAnchor="end" fontFamily="Poppins" fontWeight="800" fontSize="64" fill="#c8262b">$ 2,450</text>
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="50" y={190 + i * 52} width={i % 2 ? 360 : 480} height="14" rx="7" fill="#1a1a1a" opacity=".28" />)}
          <g transform="rotate(-14 300 520)"><rect x="150" y="470" width="300" height="86" rx="10" fill="none" stroke="#c8262b" strokeWidth="8" /><text x="300" y="535" textAnchor="middle" fontFamily="Poppins" fontWeight="800" fontSize="54" fill="#c8262b">OVERDUE</text></g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
