import React from 'react';
import {Composition} from 'remotion';
import {SumurTuaVideo} from './Video';
import {TOTAL_FRAMES} from './timing';

export const Root: React.FC = () => {
  return (
    <>
    <Composition
      id="SumurTua"
      component={SumurTuaVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    </>
  );
};
