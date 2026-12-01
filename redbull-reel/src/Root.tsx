import React from 'react';
import { Composition } from 'remotion';
import { Reel } from './Reel';
import { FPS, W, H, T } from './brand';
export const Root: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={T.end} fps={FPS} width={W} height={H} />
);
