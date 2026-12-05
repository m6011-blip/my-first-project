import React from 'react';
import {Composition, staticFile} from 'remotion';
import {FPS, H, W} from './constants';
import {Story} from './Story';
import {computeTimings, fakeWords} from './timing';
import type {Story as StoryT, StoryProps, Word} from './types';
import {AssetBill, AssetCard, AssetCutout, AssetPhoto, AssetShadow} from './assets-gen/Assets';

const exists = async (url: string, type: string) => {
  try { const r = await fetch(url); return r.ok && (r.headers.get('content-type') ?? '').includes(type); } catch { return false; }
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="Story"
      component={Story}
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={FPS * 36}
      defaultProps={{slug: 'example'} as StoryProps}
      calculateMetadata={async ({props}) => {
        const slug = props.slug;
        const story: StoryT = await (await fetch(staticFile(`stories/${slug}/story.json`))).json();
        let words: Word[] = [];
        const wUrl = staticFile(`stories/${slug}/words.json`);
        if (await exists(wUrl, 'json')) words = await (await fetch(wUrl)).json();
        const usingFake = words.length === 0;
        if (usingFake) { words = fakeWords(story); console.warn(`[${slug}] no words.json — using evenly spaced placeholder timing. Run: npm run transcribe ${slug}`); }
        const {timings, durationInFrames} = computeTimings(story, words, FPS);
        const hasVoice = await exists(staticFile(`stories/${slug}/voice.mp3`), 'audio');
        return {durationInFrames, props: {...props, story, words, timings, hasVoice}};
      }}
    />
    {/* One-off still compositions used by `npm run assets` to make placeholder art */}
    <Composition id="AssetShadow" component={AssetShadow} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="AssetPhoto" component={AssetPhoto} width={800} height={800} fps={30} durationInFrames={1} defaultProps={{variant: 0}} />
    <Composition id="AssetCard" component={AssetCard} width={1080} height={680} fps={30} durationInFrames={1} defaultProps={{variant: 0}} />
    <Composition id="AssetBill" component={AssetBill} width={1080} height={680} fps={30} durationInFrames={1} />
    <Composition id="AssetCutout" component={AssetCutout} width={900} height={1000} fps={30} durationInFrames={1} defaultProps={{variant: 0}} />
  </>
);
