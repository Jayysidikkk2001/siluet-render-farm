import React from 'react';
import {Composition} from 'remotion';
import {BecakVideo} from './Video';
import {TOTAL_FRAMES} from './timing';
export const Root: React.FC = () => (
  <Composition id="Becak" component={BecakVideo} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
);
