import React from 'react';
import {Composition} from 'remotion';
import {MandiDiSendangVideo} from './Video';
import {TOTAL_FRAMES} from './timing';

export const Root: React.FC = () => {
  return (
    <>
    <Composition
      id="MandiDiSendang"
      component={MandiDiSendangVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    </>
  );
};
