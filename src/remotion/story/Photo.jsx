import {Img, staticFile} from 'remotion';

// mode: 'color' | 'bw' | 'halftone' | 'duo' (duotone with `tint`)
export const Photo = ({src, w, h, mode = 'bw', pos = '50% 20%', tint = '#2a3cf5', dot = 11, style, scale = 1}) => {
  const img = (extra) => (
    <Img
      src={staticFile('people/' + src)}
      style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${scale})`, ...extra}}
    />
  );
  if (mode === 'halftone') {
    return (
      <div style={{width: w, height: h, position: 'relative', overflow: 'hidden', background: '#f2efe7', filter: 'contrast(5)', ...style}}>
        {img({filter: 'grayscale(1) contrast(1.05) brightness(1.0) blur(1.5px)'})}
        <div
          style={{
            position: 'absolute', inset: 0, mixBlendMode: 'screen',
            background: `radial-gradient(circle at center, #000 0, #000 ${dot * 0.18}px, #fff ${dot * 0.62}px) 0 0 / ${dot}px ${dot}px`,
          }}
        />
      </div>
    );
  }
  if (mode === 'duo') {
    return (
      <div style={{width: w, height: h, position: 'relative', overflow: 'hidden', background: tint, ...style}}>
        {img({filter: 'grayscale(1) contrast(1.2) brightness(1.55)', mixBlendMode: 'screen', opacity: 1})}
        <div style={{position: 'absolute', inset: 0, background: tint, mixBlendMode: 'multiply'}} />
      </div>
    );
  }
  return (
    <div style={{width: w, height: h, position: 'relative', overflow: 'hidden', ...style}}>
      {img(mode === 'bw' ? {filter: 'grayscale(1) contrast(1.25) brightness(0.95)'} : {})}
    </div>
  );
};
