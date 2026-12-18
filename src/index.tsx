/* Entry episode remake — HANYA JSON + audio + import shared-assets.
   Daftar import: EpisodeFromJson, validateEpisode, EpisodeJson (tipe)
   dari ../shared-assets-siluet/src/index (library tunggal). */
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {EpisodeFromJson, validateEpisode} from '../shared-assets-siluet/src/index';
import type {EpisodeJson} from '../shared-assets-siluet/src/index';
import episode from './episode.json';

const ep = episode as EpisodeJson;
const errors = validateEpisode(ep);
if (errors.length) throw new Error(`JSON episode tidak valid: ${errors.join('; ')}`);
const frames = Math.round(ep.scenes.reduce((a, s) => a + s.durationSec, 0) * 30);
const Episode: React.FC = () => <EpisodeFromJson episode={ep} />;
const Root: React.FC = () => (
  <Composition id="Episode" component={Episode} durationInFrames={frames}
    fps={30} width={1080} height={1920} />
);
registerRoot(Root);
