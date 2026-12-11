import React from 'react';
import {Composition} from 'remotion';
import {PayungVideo} from './Video';
import {TOTAL_FRAMES} from './timing';
export const Root: React.FC = () => (
  <Composition id="Payung" component={PayungVideo} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
);
