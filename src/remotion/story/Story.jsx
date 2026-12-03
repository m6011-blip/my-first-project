import {Series, Audio, AbsoluteFill, staticFile} from 'remotion';
import './fonts.js';
import * as S from './scenes.jsx';
import {Overlay, Cut} from './FX.jsx';

const FPS = 30;
const INTRO = 3.0; // seconds of title card before the voice starts
// scene start times in *voice* seconds (cut on the narrator's phrases, see public/audio/voice.mp3)
const plan = [
  [S.S1, 0], [S.S2, 1.1], [S.S3, 3.17], [S.S6, 5.66], [S.S7, 7.59], [S.S8, 9.84], [S.S9, 11.9],
  [S.S10, 15.68], [S.S11, 18.69], [S.S12, 20.76], [S.S13, 23.09], [S.S14, 25.49], [S.S15, 29.3],
  [S.S16, 31.95], [S.S17, 33.9], [S.S18, 34.6], [S.S19, 35.6], [S.S20, 37.2],
];
const END = 38.7;

export const sceneStarts = plan.map(([, t]) => Math.round((t + INTRO) * FPS));
const introFrames = Math.round(INTRO * FPS);
export const timeline = [
  [S.S0, introFrames],
  ...plan.map(([C], i) => [C, (i + 1 < plan.length ? sceneStarts[i + 1] : Math.round((END + INTRO) * FPS)) - sceneStarts[i]]),
];
export const TOTAL = timeline.reduce((a, [, d]) => a + d, 0);

export const Story = () => (
  <AbsoluteFill>
    <Series>
      {timeline.map(([Comp, d], i) => (
        <Series.Sequence key={i} durationInFrames={d}>
          <Cut glitch={Comp === S.S6 || Comp === S.S13}>
            <Comp />
          </Cut>
        </Series.Sequence>
      ))}
    </Series>
    <Overlay />
    <Audio src={staticFile('audio/mix.mp3')} />
  </AbsoluteFill>
);
