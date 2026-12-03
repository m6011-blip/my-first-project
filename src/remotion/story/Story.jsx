import {Series, Audio, AbsoluteFill, staticFile} from 'remotion';
import './fonts.js';
import * as S from './scenes.jsx';
import {Overlay, Cut} from './FX.jsx';

// durations follow the Arabic voice-over (see public/audio/mix.mp3)
export const timeline = [
  [S.S0, 135], [S.S1, 45], [S.S2, 80], [S.S3, 110], [S.S4, 90], [S.S5, 45], [S.S6, 100],
  [S.S7, 135], [S.S8, 100], [S.S9, 85], [S.S10, 125], [S.S11, 90], [S.S12, 120], [S.S13, 115],
  [S.S14, 190], [S.S15, 100], [S.S16, 70], [S.S17, 30], [S.S18, 30], [S.S19, 30], [S.S20, 45],
];
export const TOTAL = timeline.reduce((a, [, d]) => a + d, 0);

export const Story = () => (
  <AbsoluteFill>
    <Series>
      {timeline.map(([Comp, d], i) => (
        <Series.Sequence key={i} durationInFrames={d}>
          <Cut glitch={i === 6 || i === 13}>
            <Comp />
          </Cut>
        </Series.Sequence>
      ))}
    </Series>
    <Overlay />
    <Audio src={staticFile('audio/mix.mp3')} />
  </AbsoluteFill>
);
