import React from 'react';
import {Img, staticFile} from 'remotion';
import type {Scene, Token} from '../types';
import {SAFE} from '../constants';
import {useContext} from 'react';
import {StoryCtx} from '../ctx';

export interface LayoutProps {
  scene: Scene;
  tokens: Token[];
  hook: boolean;
  /** frames the scene stays on screen */
  duration: number;
}

/** A box that matches the TikTok safe area; children are centred in it. */
export const SafeBox: React.FC<{top?: number; height?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({top = SAFE.top, height = SAFE.height, children, style}) => (
  <div style={{position: 'absolute', left: SAFE.left, top, width: SAFE.width, height, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>{children}</div>
);

export const useImage = (name?: string) => {
  const {slug} = useContext(StoryCtx);
  return name ? staticFile(`stories/${slug}/images/${name}`) : undefined;
};

export const Pic: React.FC<{name?: string; style?: React.CSSProperties}> = ({name, style}) => {
  const src = useImage(name);
  if (!src) return <div style={{...style, background: 'linear-gradient(160deg,#c9c3b8,#9d968a)'}} />;
  return <Img src={src} style={style} />;
};
