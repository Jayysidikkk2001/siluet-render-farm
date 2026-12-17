import React from 'react';
import {Composition} from 'remotion';
import {SiluetMendongakV6Video, FINAL_FRAMES_V6} from './SiluetMendongakV6';
export const Root: React.FC = () => (
  <Composition id="TesGayaMendongakV6" component={SiluetMendongakV6Video}
    durationInFrames={FINAL_FRAMES_V6} fps={30} width={1080} height={1920} />
);
