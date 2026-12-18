import React from 'react';
import {Composition} from 'remotion';
import {BersiulRemake, PasarRemake, BERSIUL_FRAMES, PASAR_FRAMES} from './episodes';
export const Root: React.FC = () => (
  <>
    <Composition id="BersiulRemake" component={BersiulRemake} durationInFrames={BERSIUL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PasarRemake" component={PasarRemake} durationInFrames={PASAR_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
