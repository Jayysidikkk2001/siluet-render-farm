import React from 'react';
import {Composition} from 'remotion';
import {RumahTanpaBayanganVideo} from './Video';
import {TOTAL_FRAMES} from './timing';

export const Root: React.FC = () => {
  return (
    <>
    <Composition
      id="RumahTanpaBayangan"
      component={RumahTanpaBayanganVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    </>
  );
};
