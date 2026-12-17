import React from 'react';
import {Composition} from 'remotion';
import {SiluetMendongakV5Video, FINAL_FRAMES} from './SiluetMendongakV5';
export const Root: React.FC = () => (
  <Composition id="TesGayaMendongakV5" component={SiluetMendongakV5Video}
    durationInFrames={FINAL_FRAMES} fps={30} width={1080} height={1920} />
);
