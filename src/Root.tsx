import React from 'react';
import {Composition} from 'remotion';
import {SiluetMendongakV4Video, FINAL_FRAMES} from './SiluetMendongakV4';
export const Root: React.FC = () => (
  <Composition id="TesGayaMendongakV4" component={SiluetMendongakV4Video}
    durationInFrames={FINAL_FRAMES} fps={30} width={1080} height={1920} />
);
