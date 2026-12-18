import React from 'react';
import {Composition} from 'remotion';
import {SheetKarakter, BgStill, TesGerak, ContohEpisode, CONTOH_DURASI_FRAME, SheetRemake, BgRemakeStill} from './Preview';

export const PreviewRoot: React.FC = () => (
  <>
    <Composition id="SheetKarakter" component={SheetKarakter} durationInFrames={1}
      fps={30} width={1920} height={1440} />
    <Composition id="BgRumahJalan" component={() => <BgStill id="rumah-jalan-malam" />}
      durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="BgKampungWarung" component={() => <BgStill id="kampung-warung" />}
      durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="BgSumurKebun" component={() => <BgStill id="sumur-kebun" />}
      durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="TesGerak" component={TesGerak} durationInFrames={150}
      fps={30} width={1080} height={1920} />
    <Composition id="SheetRemake" component={SheetRemake} durationInFrames={1}
      fps={30} width={2400} height={1800} />
    {(['pendapa-kelir', 'interior-kamar', 'gang-kampung', 'kuburan-kamboja', 'kebun-pohon'] as const).map((id) => (
      <Composition key={id} id={`Bg-${id}`} component={() => <BgRemakeStill id={id} />}
        durationInFrames={1} fps={30} width={1080} height={1920} />
    ))}
    <Composition id="ContohEpisode" component={ContohEpisode}
      durationInFrames={CONTOH_DURASI_FRAME} fps={30} width={1080} height={1920} />
  </>
);
