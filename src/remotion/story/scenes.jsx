import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {C, AR, SERIF, MONO, W, H} from './theme.js';
import {ramp, ease, clamp, fmt, rand} from './util.js';
import {Portrait} from './Portrait.jsx';
import {Photo} from './Photo.jsx';
import {Planet} from './Planet.jsx';
import {Grid, Bricks, Text, Pop, Tear, Paper, Sticker} from './bits.jsx';

const Center = ({children, style}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', ...style}}>{children}</AbsoluteFill>
);

// ---- 0: title card ----
export const S0 = () => {
  const f = useCurrentFrame();
  const s = ramp(f, 0, 20, 0.4, 1);
  const spin = f * 1.5;
  const out = ramp(f, 100, 120, 1, 0);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <Center style={{flexDirection: 'row', gap: 120, opacity: out}}>
        <div style={{transform: `scale(${s})`, position: 'relative', width: 340, height: 340}}>
          <div style={{position: 'absolute', inset: -50, borderRadius: '45%', background: '#a9c3f2', opacity: 0.55}} />
          <div style={{position: 'absolute', inset: 0, background: '#1a7af0', clipPath: 'polygon(14% 6%, 94% 50%, 14% 94%)', borderRadius: 80}} />
        </div>
        <div style={{transform: `scale(${s}) rotate(${spin}deg)`, width: 340, height: 340}}>
          <svg viewBox="-100 -100 200 200" width="340" height="340">
            {Array.from({length: 12}).map((_, i) => (
              <rect key={i} x="-5" y="-96" width="10" height="92" rx="5" fill={C.orange} transform={`rotate(${i * 30})`} />
            ))}
          </svg>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// ---- 1: face dissolving in ----
export const S1 = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <Center>
        <div style={{clipPath: `circle(${ramp(f, 0, 36, 0, 75)}% at 50% 45%)`, opacity: ramp(f, 0, 10)}}><Photo src="sundar.jpg" w={820} h={900} mode="halftone" dot={13} pos="40% 15%" /></div>
      </Center>
    </AbsoluteFill>
  );
};

// ---- 2: bar across eyes + "3 سنين" ----
export const S2 = () => {
  const f = useCurrentFrame();
  const bar = ramp(f, 0, 12);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <Grid x={W / 2 - 410} y={140} w={820} h={800} color="rgba(0,0,0,0.18)" />
      <Center><Photo src="sundar.jpg" w={820} h={800} mode="halftone" dot={13} pos="40% 12%" /></Center>
      <div style={{position: 'absolute', left: W / 2 - 330 * bar, top: 400, width: 660 * bar, height: 120, background: C.ink, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: -40, background: 'radial-gradient(circle at 40% 50%, #e8c9a8, #8b4a45 60%, #2a1520)'}} />
      </div>
      <Pop f={f} at={14} style={{position: 'absolute', left: W / 2 + 480, top: 400}}>
        <Text size={120} color={C.navy}>3 سنين</Text>
      </Pop>
    </AbsoluteFill>
  );
};

// ---- 3: planet + chat ----
export const S3 = () => {
  const f = useCurrentFrame();
  const px = interpolate(f, [0, 30, 60], [W / 2 - 250, W / 2 - 250, 260 - 300], clamp);
  const ps = interpolate(f, [0, 90], [1, 1.12], clamp);
  const msg = 'tell me what I would see if I visited';
  const typed = msg.slice(0, Math.floor(ramp(f, 40, 80, 0, msg.length, (x) => x)));
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <div style={{position: 'absolute', left: px, top: H / 2 - 250, transform: `scale(${ps})`}}>
        <Planet size={500} rot={f} />
      </div>
      <div style={{position: 'absolute', right: 140, top: 120, width: 760, height: 840, background: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,.12)', padding: 50, fontFamily: 'Helvetica, Arial, sans-serif', opacity: ramp(f, 8, 20)}}>
        <div style={{fontSize: 20, color: '#9aa'}}>LaMDA</div>
        <div style={{fontSize: 40, color: '#5a7bb5', marginTop: 10, lineHeight: 1.3}}>I sense your excitement.<br />Ask me anything.</div>
        <div style={{fontSize: 40, color: '#666', textAlign: 'right', marginTop: 90, minHeight: 110}}>{typed}</div>
        {f > 82 && (
          <>
            <div style={{fontSize: 20, color: '#9aa', marginTop: 40}}>LaMDA</div>
            <div style={{fontSize: 40, color: '#5a7bb5'}}>You</div>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---- 4: bw man on brick, crop guides then cutout ----
export const S4 = () => {
  const f = useCurrentFrame();
  const col = ramp(f, 50, 62);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Bricks />
      <Center style={{transform: `scale(${ramp(f, 0, 90, 1, 1.06, (x) => x)})`}}>
        <Portrait size={900} cap beard tint="#e8e8e8" step={16} />
      </Center>
      <Grid x={W / 2 - 160} y={80} w={320} h={920} color="rgba(255,255,255,.5)" op={ramp(f, 4, 12) * (1 - col)} />
      <div style={{position: 'absolute', inset: 0, background: C.cobalt, opacity: col}} />
      <Center style={{opacity: col}}>
        <div style={{transform: `scale(${ramp(f, 50, 66, 0.85, 1)})`}}>
          <Portrait size={820} cap beard tint="#f7f7f7" step={16} />
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// ---- 5: blue + stickers + GPT ----
export const S5 = () => {
  const f = useCurrentFrame();
  const stickers = [
    {bg: '#6aa88f', t: '◎', r: -8},
    {bg: '#6a5de8', t: '✦', r: 4},
    {bg: '#ee5a1c', t: '✺', r: -3},
    {bg: '#3a7be8', t: '❖', r: 6},
  ];
  return (
    <AbsoluteFill style={{background: C.cobalt}}>
      <Grid x={W / 2 - 420} y={60} w={840} h={960} color="rgba(255,255,255,.3)" />
      <Center><Portrait size={820} cap beard tint="#f7f7f7" step={16} /></Center>
      <div style={{position: 'absolute', left: W / 2 - 330, top: 440, display: 'flex', gap: 0}}>
        {stickers.map((s, i) => (
          <div key={i} style={{transform: `translateY(${ramp(f, i * 4, i * 4 + 10, -300, 0)}px)`, opacity: ramp(f, i * 4, i * 4 + 6)}}>
            <Sticker bg={s.bg} rot={s.r}>{s.t}</Sticker>
          </div>
        ))}
      </div>
      <Pop f={f} at={20} style={{position: 'absolute', left: W / 2 + 140, top: 420}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 190, color: 'transparent', WebkitTextStroke: '3px #cfd6ff'}}>GPT</div>
      </Pop>
    </AbsoluteFill>
  );
};

// ---- 6: planet in frame, paper tear, "لا" ----
export const S6 = () => {
  const f = useCurrentFrame();
  const tilt = ramp(f, 40, 60, 0, -2);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <Center style={{transform: `rotate(${tilt}deg) translateX(${ramp(f, 40, 70, 0, -120)}px)`}}>
        <div style={{width: 1100, height: 700, background: '#0b0b0d', position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 420, top: 70}}><Planet size={420} gray rot={f} /></div>
          <div style={{position: 'absolute', left: 90, bottom: 40, width: 60, height: 230, background: 'linear-gradient(#ddd, #555)', borderRadius: 30}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 80, background: 'radial-gradient(ellipse at 50% 100%, #ddd, transparent 70%)'}} />
          <Tear f={f} at={40} color={C.cream} />
        </div>
      </Center>
      <Pop f={f} at={48} style={{position: 'absolute', right: 260, top: H / 2 - 100}}>
        <Text size={230} color={C.cobalt}>لا</Text>
      </Pop>
    </AbsoluteFill>
  );
};

// ---- 7: dark frame + 2021 ----
export const S7 = () => {
  const f = useCurrentFrame();
  const x = ramp(f, 0, 40, 0, 0);
  return (
    <AbsoluteFill style={{background: '#111112'}}>
      <Grid x={W / 2 - 480} y={190} w={460} h={700} color="rgba(255,255,255,.35)" />
      <div style={{position: 'absolute', left: W / 2 - 480, top: 190, width: 460, height: 700, overflow: 'hidden'}}>
        <Bricks dim={0.5} />
        <div style={{position: 'absolute', left: -140, top: 90}}><Portrait size={740} cap beard tint="#e8e8e8" step={14} /></div>
      </div>
      <Pop f={f} at={30} style={{position: 'absolute', left: W / 2 + 40, top: 420}}>
        <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 130, color: '#dcd6c6'}}>2021</div>
      </Pop>
    </AbsoluteFill>
  );
};

// ---- 8: DEVDAY figure ----
const Figure = ({color = '#3b3f44', scale = 1}) => (
  <div style={{width: 360 * scale, height: 820 * scale, position: 'relative'}}>
    <div style={{position: 'absolute', left: '33%', top: 0, width: '34%', height: '17%', borderRadius: '50%', background: '#d9a98a'}} />
    <div style={{position: 'absolute', left: '15%', top: '17%', width: '70%', height: '46%', borderRadius: '30% 30% 8% 8%', background: color}} />
    <div style={{position: 'absolute', left: '24%', top: '60%', width: '22%', height: '40%', background: '#1b1c1e'}} />
    <div style={{position: 'absolute', left: '54%', top: '60%', width: '22%', height: '40%', background: '#1b1c1e'}} />
  </div>
);

export const S8 = () => {
  const f = useCurrentFrame();
  const blue = ramp(f, 40, 52);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <div style={{position: 'absolute', inset: 0, background: '#4c78f5', opacity: blue}} />
      <Center>
        <div style={{position: 'absolute', top: -20, fontFamily: MONO, fontWeight: 700, fontSize: 150, lineHeight: 1.0, color: blue > 0.5 ? '#0a1a66' : '#111', letterSpacing: 6, textAlign: 'center', transform: `translateY(${ramp(f, 0, 14, -60, 0)}px)`}}>
          OPENAI<br />DEVDAY
        </div>
        <div style={{position: 'absolute', bottom: -10, transform: `translateY(${ramp(f, 0, 18, 200, 0)}px)`}}>
          <Photo src="sam2.jpg" w={560} h={720} mode="color" pos="50% 25%" />
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// ---- 9: ChatGPT date ----
export const S9 = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#0a1470'}}>
      <Center><Photo src="sam2.jpg" w={900} h={1080} mode="duo" tint="#1c2fd0" pos="50% 18%" /></Center>
      <div style={{position: 'absolute', left: 80, top: 80, fontFamily: AR, direction: 'rtl', color: '#fff', fontSize: 34, opacity: ramp(f, 6, 14)}}>30 نوفمبر 2022</div>
      <Center>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 340, color: '#d9d3c0', letterSpacing: -6, transform: `scale(${ramp(f, 0, 16, 1.15, 1)})`, opacity: ramp(f, 0, 6)}}>
          Chat<span style={{opacity: 0.55}}>GPT</span>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// ---- 10: tweet + 100 ألف ----
export const S10 = () => {
  const f = useCurrentFrame();
  const n = Math.floor(ramp(f, 40, 100, 0, 100, (x) => x));
  const pop = ramp(f, 42, 56);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <Grid x={380} y={120} w={1160} h={840} color="rgba(0,0,0,.15)" />
      <Center>
        <div style={{width: 700, height: 560, background: '#050505', color: '#eee', fontFamily: 'Helvetica, Arial, sans-serif', padding: 40, transform: `scale(${ramp(f, 0, 14, 0.9, 1)})`}}>
          <div style={{fontSize: 18, color: '#777'}}>December 1st, 2022</div>
          <div style={{fontSize: 30, marginTop: 14, lineHeight: 1.3}}>ChatGPT went viral. 100k people have tried this so far.</div>
          <div style={{marginTop: 40}}><Photo src="sam2.jpg" w={260} h={300} mode="bw" pos="50% 20%" /></div>
        </div>
      </Center>
      <Pop f={f} at={6} style={{position: 'absolute', right: 140, top: 130}}>
        <Text size={34} color={C.cobalt}>أعلى رهان</Text>
      </Pop>
      <div style={{position: 'absolute', left: 150, top: H / 2 - 100, opacity: pop}}>
        <Text size={170} color={C.cobalt}>ألف</Text>
      </div>
      <div style={{position: 'absolute', right: 150, top: H / 2 - 100, opacity: pop, fontFamily: SERIF, fontWeight: 700, fontSize: 170, color: C.cobalt}}>{n}</div>
    </AbsoluteFill>
  );
};

// ---- 11: 5 days / million ----
export const S11 = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.orange}}>
      <Center style={{opacity: 0.85}}><Photo src="sam2.jpg" w={760} h={1080} mode="duo" tint="#ee5a1c" pos="50% 20%" /></Center>
      <Center>
        <div style={{transform: `scale(${ramp(f, 0, 12, 1.4, 1)})`, textAlign: 'center'}}>
          <Text size={250} color="#f1ece0">مليون</Text>
          <Pop f={f} at={10}><Text size={90} color="#f1ece0" style={{marginTop: 10}}>5 أيام</Text></Pop>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// ---- 12: two months, 100 million ----
export const S12 = () => {
  const f = useCurrentFrame();
  const n = ramp(f, 10, 70, 0, 100, (x) => x);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <Pop f={f} at={0} style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center'}}>
        <Text size={50} color="#222" style={{display: 'inline-block'}}>في شهرين</Text>
      </Pop>
      <Center>
        <div style={{width: 1300, height: 360, background: 'linear-gradient(90deg, #c9b0e8, #e9d6f5)', clipPath: 'polygon(0 6%, 100% 0, 98% 94%, 2% 100%)', overflow: 'hidden', position: 'relative', transform: `scaleX(${ramp(f, 0, 14)})`}}>
          <Photo src="sam2.jpg" w={1300} h={360} mode="color" pos="50% 22%" scale={1.7} style={{mixBlendMode: 'multiply'}} />
          <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: 24, background: '#8b4a2b'}} />
        </div>
      </Center>
      <div style={{position: 'absolute', bottom: 130, width: '100%', textAlign: 'center', opacity: ramp(f, 12, 24)}}>
        <Text size={120} color={C.cobalt} style={{display: 'inline-block'}}>{fmt(n)} مليون</Text>
      </div>
      {f > 80 && (
        <div style={{position: 'absolute', left: W / 2 - 330, top: 330, width: 660, height: 200, background: '#f0ede4', border: '6px solid #b5622a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 150, color: '#333', transform: `scale(${ramp(f, 80, 92, 0.6, 1)})`}}>100M</div>
      )}
    </AbsoluteFill>
  );
};

// ---- 13: red alert ----
export const S13 = () => {
  const f = useCurrentFrame();
  const flash = ramp(f, 30, 36, 0, 0.35) * ramp(f, 36, 46, 1, 0);
  return (
    <AbsoluteFill style={{background: '#161212'}}>
      <Grid x={W / 2 - 220} y={110} w={440} h={820} color="rgba(255,255,255,.3)" />
      <div style={{position: 'absolute', left: W / 2 - 220, top: 110, width: 440, height: 820, background: '#8e8e8e', overflow: 'hidden'}}>
        <Photo src="sundar.jpg" w={440} h={820} mode="bw" pos="38% 18%" />
      </div>
      <div style={{position: 'absolute', right: 160, top: 400, opacity: ramp(f, 12, 22), transform: `translateX(${ramp(f, 12, 24, 100, 0)}px)`}}>
        <Text size={130} color={C.red}>الإنذار</Text>
      </div>
      <div style={{position: 'absolute', left: 160, top: 400, opacity: ramp(f, 22, 32), transform: `translateX(${ramp(f, 22, 34, -100, 0)}px)`}}>
        <Text size={130} color={C.red}>الأحمر</Text>
      </div>
      <div style={{position: 'absolute', inset: 0, background: C.red, opacity: flash}} />
    </AbsoluteFill>
  );
};

// ---- 14: 2024 / 2.7 billion ----
export const S14 = () => {
  const f = useCurrentFrame();
  const n = ramp(f, 20, 60, 0, 2.7, (x) => x);
  return (
    <AbsoluteFill style={{background: '#b7b5b0'}}>
      <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, #cfcdc8 0 80px, #a9a7a2 80px 160px)'}} />
      <Center style={{transform: `scale(${ramp(f, 0, 90, 1, 1.08, (x) => x)})`, right: 300}}>
        <Photo src="sundar.jpg" w={860} h={1080} mode="bw" pos="45% 12%" />
      </Center>
      <div style={{position: 'absolute', right: 260, top: 250, fontFamily: SERIF, color: '#f1ede4', fontSize: 28, letterSpacing: 3, opacity: ramp(f, 4, 12)}}>2024</div>
      <div style={{position: 'absolute', right: 210, top: 300, textAlign: 'center', opacity: ramp(f, 16, 26)}}>
        <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 150, color: '#f1ede4'}}>{n.toFixed(1)}</div>
        {f > 62 && <Text size={110} color="#f1ede4" style={{transform: `translateY(${ramp(f, 62, 72, 30, 0)}px)`, opacity: ramp(f, 62, 70)}}>مليار</Text>}
      </div>
    </AbsoluteFill>
  );
};

// ---- 15: same man — colour reveal ----
export const S15 = () => {
  const f = useCurrentFrame();
  const col = ramp(f, 36, 48);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Bricks dim={0.4} />
      <Center style={{transform: `scale(${ramp(f, 0, 90, 1, 1.05, (x) => x)})`}}>
        <Portrait size={960} cap beard tint={col > 0.5 ? '#e29a68' : '#e6e6e6'} step={16} />
      </Center>
      <Grid x={W / 2 - 150} y={60} w={300} h={960} color="rgba(255,255,255,.35)" op={ramp(f, 30, 40)} />
      <div style={{position: 'absolute', right: 260, top: 380, opacity: ramp(f, 46, 56), transform: `translateY(${ramp(f, 46, 58, 40, 0)}px)`}}>
        <Text size={110} color="#f1ece0" style={{textAlign: 'right', textShadow: '0 4px 20px rgba(0,0,0,.6)'}}>نفس<br />الرجّال</Text>
      </div>
    </AbsoluteFill>
  );
};

// ---- 16: drafts card ----
export const S16 = () => {
  const f = useCurrentFrame();
  const stage = f < 22 ? 0 : 1;
  const line = ramp(f, 40, 60);
  return (
    <AbsoluteFill style={{background: C.cobalt}}>
      <Grid x={W / 2 - 330} y={H / 2 - 220} w={660} h={440} color="rgba(255,255,255,.3)" />
      <Center>
        <div style={{transform: `scale(${ramp(f, 0, 14, 0.7, 1)})`}}>
          <Paper w={660} h={440}>
            {stage === 0 ? (
              <Text size={60} color={C.cobalt}>ك</Text>
            ) : (
              <>
                <Pop f={f} at={22} dist={20}><Text size={44} color={C.cobalt}>كم فكرة</Text></Pop>
                <Pop f={f} at={28} dist={20}><Text size={110} color={C.navy}>المسودات</Text></Pop>
                <div style={{width: 360 * line, height: 5, background: C.navy, marginTop: 8, alignSelf: 'center'}} />
              </>
            )}
          </Paper>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// ---- 17: paper plane ----
export const S17 = () => {
  const f = useCurrentFrame();
  const x = ramp(f, 0, 45, -500, 500, (t) => t);
  const y = ramp(f, 0, 45, 120, -120, (t) => t);
  return (
    <AbsoluteFill style={{background: '#6a8ef2'}}>
      <Center>
        <div style={{transform: `translate(${x}px, ${y}px) rotate(-8deg) scale(${ramp(f, 0, 45, 1, 1.3)})`}}>
          <svg width="900" height="420" viewBox="0 0 900 420">
            <polygon points="0,200 880,230 300,260" fill="#2a47e8" />
            <polygon points="0,200 880,230 380,120" fill="#3a5bf0" />
            <polygon points="300,260 880,230 420,400" fill="#1f35c0" />
            <polygon points="380,120 880,230 300,260" fill="#4a6cf6" opacity="0.7" />
          </svg>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// ---- 18: publish ----
export const S18 = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <Grid x={W / 2 - 420} y={H / 2 - 150} w={840} h={300} color="rgba(0,0,0,.2)" />
      <Center>
        <div style={{transform: `scale(${ramp(f, 0, 12, 1.3, 1)})`, opacity: ramp(f, 0, 6)}}>
          <Text size={260} color={C.cobalt}>انشر</Text>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// ---- 19: improve ----
export const S19 = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#4c78f5'}}>
      <div style={{position: 'absolute', top: -20, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 150, lineHeight: 1, color: '#0a1a66', letterSpacing: 6}}>OPENAI<br />DEVDAY</div>
      <Center><div style={{position: 'absolute', bottom: -10}}><Photo src="sam2.jpg" w={560} h={720} mode="color" pos="50% 25%" /></div></Center>
      <Center>
        <div style={{position: 'absolute', bottom: 120, transform: `scale(${ramp(f, 0, 8, 1.4, 1)})`}}>
          <Text size={180} color="#fff" style={{textShadow: '0 6px 24px rgba(0,0,0,.35)'}}>حسّن</Text>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

// ---- 20: outro ----
export const S20 = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Center><Planet size={760} rot={f * 3} /></Center>
      <Center>
        <Text size={150} color="#f1ece0" style={{textAlign: 'center', textShadow: '0 4px 30px rgba(0,0,0,.6)', opacity: ramp(f, 0, 8)}}>تابع<br />للمزيد</Text>
      </Center>
    </AbsoluteFill>
  );
};
