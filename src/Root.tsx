import React from 'react';
import {Composition} from 'remotion';
import {EpisodeFromJson, validateEpisode} from '../shared-assets-siluet/src/index';
import type {EpisodeJson} from '../shared-assets-siluet/src/index';
import wayang from '../episode-wayang.json';
import bayangan from '../episode-bayangan.json';
import wayangV2 from '../episode-wayang-v2-sinkron.json';
import bayanganV2 from '../episode-bayangan-v2-sinkron.json';
import wayangV3 from '../episode-wayang-v3.json';
import bayanganV3 from '../episode-bayangan-v3.json';
const W = wayang as unknown as EpisodeJson;
const B = bayangan as unknown as EpisodeJson;
const W2 = wayangV2 as unknown as EpisodeJson;
const B2 = bayanganV2 as unknown as EpisodeJson;
const W3 = wayangV3 as unknown as EpisodeJson;
const B3 = bayanganV3 as unknown as EpisodeJson;
for (const ep of [W, B, W2, B2, W3, B3]) { const e = validateEpisode(ep); if (e.length) throw new Error(e.join('; ')); }
const frames = (ep: EpisodeJson) => Math.round(ep.scenes.reduce((a, s) => a + s.durationSec, 0) * 30);
export const Root: React.FC = () => (<>
  <Composition id="WayangRemake" component={() => <EpisodeFromJson episode={W} />} durationInFrames={frames(W)} fps={30} width={1080} height={1920} />
  <Composition id="BayanganRemake" component={() => <EpisodeFromJson episode={B} />} durationInFrames={frames(B)} fps={30} width={1080} height={1920} />
  <Composition id="WayangV2Sinkron" component={() => <EpisodeFromJson episode={W2} />} durationInFrames={frames(W2)} fps={30} width={1080} height={1920} />
  <Composition id="BayanganV2Sinkron" component={() => <EpisodeFromJson episode={B2} />} durationInFrames={frames(B2)} fps={30} width={1080} height={1920} />
  <Composition id="WayangV3" component={() => <EpisodeFromJson episode={W3} />} durationInFrames={frames(W3)} fps={30} width={1080} height={1920} />
  <Composition id="BayanganV3" component={() => <EpisodeFromJson episode={B3} />} durationInFrames={frames(B3)} fps={30} width={1080} height={1920} />
</>);
