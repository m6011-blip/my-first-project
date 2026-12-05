import React, {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';

export const StoryCtx = createContext<{slug: string; rtl: boolean}>({slug: 'example', rtl: false});
export const CameraCtx = createContext<{x: number; y: number}>({x: 0, y: 0});

/** Parallax layer: moves against the camera drift by `depth` (0 = far/background, >1 = close/foreground). */
export const Layer: React.FC<{depth: number; children: React.ReactNode}> = ({depth, children}) => {
  const c = useContext(CameraCtx);
  return <AbsoluteFill style={{transform: `translate(${-c.x * depth}px, ${-c.y * depth}px)`}}>{children}</AbsoluteFill>;
};
