import React from 'react';
import {Composition} from 'remotion';
import {MemotretRemake, LilinRemake} from './Video';
import {MEMOTRET_FRAMES, LILIN_FRAMES} from './data';
import {KuburanRemake, KambojaRemake} from './kk/Video';
import {KUBURAN_FRAMES, KAMBOJA_FRAMES} from './kk/data';
export const Root: React.FC = () => (
  <>
    <Composition id="MemotretRemake" component={MemotretRemake} durationInFrames={MEMOTRET_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LilinRemake" component={LilinRemake} durationInFrames={LILIN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="KuburanRemake" component={KuburanRemake} durationInFrames={KUBURAN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="KambojaRemake" component={KambojaRemake} durationInFrames={KAMBOJA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
