import React from 'react';
import {Composition} from 'remotion';
import {BersiulKebunTehVideo} from './Video';
import {TOTAL_FRAMES} from './timing';

export const Root: React.FC = () => {
  return (
    <>
    <Composition
      id="BersiulKebunTeh"
      component={BersiulKebunTehVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    </>
  );
};
