import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background} from './components/Background';
import {Grain, ShadowOverlay, Vignette} from './components/Overlays';
import {CameraCtx, Layer, StoryCtx} from './ctx';
import {BG} from './constants';
import {loadAllFonts} from './fonts';
import {setRtl} from './util';
import {SceneShell} from './SceneShell';
import type {StoryProps} from './types';
import {BigLetter} from './layouts/BigLetter';
import {CURL_OUT, PageCurl} from './layouts/PageCurl';
import {Pinned} from './layouts/Pinned';
import {Polaroid} from './layouts/Polaroid';
import {Quote} from './layouts/Quote';
import {Stat} from './layouts/Stat';

const LAYOUTS = {quote: Quote, polaroid: Polaroid, pinned: Pinned, bigLetter: BigLetter, stat: Stat, pageCurl: PageCurl} as const;

export const Story: React.FC<StoryProps> = ({slug, story, timings, hasVoice}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => { loadAllFonts().then(() => continueRender(handle)).catch(() => continueRender(handle)); }, [handle]);
  if (!story || !timings) return <AbsoluteFill style={{background: BG}} />;

  setRtl(story.direction === 'rtl');
  const t = frame / fps;
  // slow 3D camera drift
  const cam = {x: Math.sin(t * 0.5) * 16, y: Math.cos(t * 0.4) * 12};
  const rx = Math.cos(t * 0.33) * 1.5, ry = Math.sin(t * 0.27) * 2.1;

  return (
    <StoryCtx.Provider value={{slug, rtl: story.direction === 'rtl'}}>
      <CameraCtx.Provider value={cam}>
        <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
          {hasVoice && <Audio src={staticFile(`stories/${slug}/voice.mp3`)} />}
          <AbsoluteFill style={{perspective: 1900}}>
            <AbsoluteFill style={{transform: `rotateX(${rx}deg) rotateY(${ry}deg)`, transformOrigin: '50% 50%'}}>
              <Layer depth={0.25}><Background /></Layer>
              {story.scenes.map((scene, i) => {
                const tm = timings[i];
                const duration = tm.end - tm.start;
                const isCurl = scene.layout === 'pageCurl';
                const hook = scene.hook ?? i === 0;
                const Comp = LAYOUTS[scene.layout] ?? Quote;
                const body = <Comp scene={scene} tokens={tm.tokens} hook={hook} duration={duration} />;
                return (
                  <Sequence key={i} from={tm.start} durationInFrames={duration + (isCurl ? CURL_OUT + 2 : 0)} style={{zIndex: isCurl ? 10 : 1}}>
                    {isCurl ? body : <SceneShell duration={duration} hook={hook}>{body}</SceneShell>}
                  </Sequence>
                );
              })}
            </AbsoluteFill>
          </AbsoluteFill>
          <ShadowOverlay />
          <Grain />
          <Vignette />
        </AbsoluteFill>
      </CameraCtx.Provider>
    </StoryCtx.Provider>
  );
};
