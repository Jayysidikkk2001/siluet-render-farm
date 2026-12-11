import React from 'react';
import {Composition} from 'remotion';
import {KambojaVideo} from './Video';
import {TOTAL_FRAMES} from './timing';

export const Root: React.FC = () => {
  return (
    <>
    <Composition
      id="Kamboja"
      component={KambojaVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    </>
  );
};
