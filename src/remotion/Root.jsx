import {Composition} from 'remotion';
import {HelloWorld} from './HelloWorld.jsx';
import {Story, TOTAL} from './story/Story.jsx';

export const RemotionRoot = () => {
  return (
    <>
      <Composition id="Story" component={Story} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
      <Composition
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{title: 'Maison Aura'}}
      />
    </>
  );
};
