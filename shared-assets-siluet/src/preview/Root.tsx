import React from 'react';
import {Composition} from 'remotion';
import {SheetKarakter, BgStill, TesGerak, ContohEpisode, CONTOH_DURASI_FRAME, ContohSpec, CONTOH_SPEC_DURASI_FRAME, SheetRemake, BgRemakeStill, SheetVarianBg, TesKameraJauhDekatJauh, ContohVarian, CONTOH_VARIAN_DURASI_FRAME} from './Preview';
import {TurnaroundRig, DebugRig, DebugRigNoCloth, BlindRig} from './RigSpecSheet';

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
    <Composition id="TurnaroundRig" component={TurnaroundRig} durationInFrames={1}
      fps={30} width={2400} height={1600} />
    <Composition id="DebugRig" component={DebugRig} durationInFrames={1}
      fps={30} width={2400} height={1600} />
    <Composition id="DebugRigNoCloth" component={DebugRigNoCloth} durationInFrames={1}
      fps={30} width={2400} height={1600} />
    <Composition id="BlindRig" component={BlindRig} durationInFrames={1}
      fps={30} width={2400} height={1100} />
    <Composition id="ContohEpisode" component={ContohEpisode}
      durationInFrames={CONTOH_DURASI_FRAME} fps={30} width={1080} height={1920} />
    <Composition id="ContohSpec" component={ContohSpec}
      durationInFrames={CONTOH_SPEC_DURASI_FRAME} fps={30} width={1080} height={1920} />
    <Composition id="SheetVarianBg" component={SheetVarianBg} durationInFrames={1}
      fps={30} width={2160} height={2092} />
    <Composition id="TesKameraJauhDekatJauh" component={TesKameraJauhDekatJauh}
      durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="ContohVarian" component={ContohVarian}
      durationInFrames={CONTOH_VARIAN_DURASI_FRAME} fps={30} width={1080} height={1920} />
  </>
);
