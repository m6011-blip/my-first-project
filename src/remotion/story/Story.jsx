import {Series} from 'remotion';
import './fonts.js';
import * as S from './scenes.jsx';

export const timeline = [
  [S.S0, 135], [S.S1, 45], [S.S2, 45], [S.S3, 90], [S.S4, 90], [S.S5, 45], [S.S6, 90],
  [S.S7, 90], [S.S8, 90], [S.S9, 45], [S.S10, 135], [S.S11, 45], [S.S12, 135], [S.S13, 90],
  [S.S14, 90], [S.S15, 90], [S.S16, 75], [S.S17, 45], [S.S18, 45], [S.S19, 30], [S.S20, 30],
];
export const TOTAL = timeline.reduce((a, [, d]) => a + d, 0);

export const Story = () => (
  <Series>
    {timeline.map(([Comp, d], i) => (
      <Series.Sequence key={i} durationInFrames={d}>
        <Comp />
      </Series.Sequence>
    ))}
  </Series>
);
