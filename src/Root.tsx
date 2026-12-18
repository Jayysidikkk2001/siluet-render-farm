import React from 'react';
import {Composition} from 'remotion';
import {EpisodeFromJson, validateEpisode} from '../shared-assets-siluet/src/index';
import type {EpisodeJson} from '../shared-assets-siluet/src/index';
import wayang from '../episode-wayang.json';
import bayangan from '../episode-bayangan.json';
const W = wayang as unknown as EpisodeJson;
const B = bayangan as unknown as EpisodeJson;
for (const ep of [W, B]) { const e = validateEpisode(ep); if (e.length) throw new Error(e.join('; ')); }
const frames = (ep: EpisodeJson) => Math.round(ep.scenes.reduce((a, s) => a + s.durationSec, 0) * 30);
export const Root: React.FC = () => (<>
  <Composition id="WayangRemake" component={() => <EpisodeFromJson episode={W} />} durationInFrames={frames(W)} fps={30} width={1080} height={1920} />
  <Composition id="BayanganRemake" component={() => <EpisodeFromJson episode={B} />} durationInFrames={frames(B)} fps={30} width={1080} height={1920} />
</>);
