import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Background} from '../backgrounds/index';
import {Character, VARIANT_HEIGHT} from '../characters/index';
import {OilLamp, Lantern, Basket, Bucket, Motor, Helmet, Phone, Money,
  Fence, Gate, Tree, House, Well, Warung, StreetLamp} from '../props/index';
import {KelirScreen, WayangPuppet, BlencongLamp, WayangBox, PendapaPillar, FloorMat,
  DoorFrame, WindowFrame, FramedPhoto, Sesaji, WallClock, Bed, TableChair, Letter, Bag,
  Curtain, InteriorLamp, AlleyHouse, AlleyWall, AnalogCamera, CameraFlash, FilmRoll,
  PhotoPrint, Safelight, PhotoLine, WaterBasin, RitualCandle, PigSilhouette, MudTracks,
  Torch, ClothBundle, Tombstone, GraveMound, FrangipaniTree, BigTree, FlowerBasket,
  CemeteryFence, GroundFog, ShadowFigure} from '../props/remake';
import {CharacterShadow, poseHandWorld, Pose} from '../rig/poses';
import {TitleBar, Subtitle} from '../ui/index';
import {EpisodeJson, EpisodeProp, EpisodeCharacter, episodeDurationSec} from './schema';
import {THEME} from '../theme';

/* Renderer episode resmi: hanya dari JSON + audio + pilihan aset library.
   Tidak ada komponen visual episode di luar library.
   Anchor prop genggam: prop.attach menempelkan prop ke tangan karakter
   (attachTo = index karakter). Offset origin per prop di ATTACH_OFFSET:
   keranjang/baskom/tas origin di bawah gagang -> digeser turun dari tangan;
   lampu/obor/kamera origin = titik genggam/tengah -> tanpa offset. */
const ATTACH_OFFSET: Record<string, {x: number; y: number}> = {
  'basket': {x: 0, y: 150}, 'keranjang-bunga': {x: 0, y: 158},
  'baskom': {x: 0, y: 58}, 'tas': {x: 0, y: 128}, 'bucket': {x: 0, y: 140},
  'wayang': {x: 0, y: 0}, 'obor': {x: 0, y: 10},
};

const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);
const str = <T extends string>(v: unknown, d: T): T => (typeof v === 'string' ? v as T : d);
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);

export const poseOf = (c: EpisodeCharacter): Pose => {
  if (c.pose) return c.pose;
  switch (c.action) {
    case 'jalan': return 'jalan';
    case 'menunjuk': return 'menunjuk';
    case 'memegang': return 'pegang-dua';
    case 'membawa': return 'bawa';
    case 'menggendong': return 'gendong';
    case 'menarik': return 'tarik';
    case 'melindungi-api': return 'duduk-bersila';
    default: return c.walk ? 'jalan' : 'berdiri';
  }
};
export const charHeight = (c: EpisodeCharacter) =>
  VARIANT_HEIGHT[c.variant] * (c.scale ?? 1);

const Prop: React.FC<{p: EpisodeProp; frame: number; chars: EpisodeCharacter[]}> =
({p, frame, chars}) => {
  const st = p.state ?? {};
  let x = p.x, y = p.y ?? THEME.groundY;
  const s = p.s ?? 1;
  if (p.attach) {
    const c = chars[p.attachTo ?? 0];
    if (c) {
      const anchor = poseHandWorld(poseOf(c),
        p.attach === 'dua-tangan' ? 'both' : p.attach === 'tangan-jauh' ? 'far' : 'near',
        {x: c.x, groundY: c.y ?? THEME.groundY, h: charHeight(c), flip: c.flip});
      const off = ATTACH_OFFSET[p.id] ?? {x: 0, y: 0};
      x = anchor.x + off.x * s * (c.flip ? -1 : 1);
      y = anchor.y + off.y * s;
    }
  }
  const flip = p.flip;
  switch (p.id) {
    case 'oil-lamp': return <OilLamp x={x} y={y} frame={frame} s={s} />;
    case 'lantern': return <Lantern x={x} y={y} frame={frame} s={s} />;
    case 'basket': return <Basket x={x} y={y} s={s} />;
    case 'bucket': return <Bucket x={x} y={y} s={s} full={num(st.full, 0.8)} />;
    case 'motor': return <Motor x={x} frame={frame} s={s} />;
    case 'helmet': return <Helmet x={x} y={y} s={s} />;
    case 'phone': return <Phone x={x} y={y} s={s} />;
    case 'money': return <Money x={x} y={y} s={s} />;
    case 'fence': return <Fence x={x} w={num(st.w, 380)} s={s} />;
    case 'gate': return <Gate x={x} s={s} open={num(st.open, 0)} />;
    case 'tree': return <Tree x={x} frame={frame} s={s} banana={bool(st.banana, false)} />;
    case 'house': return <House x={x} lit={bool(st.lit, true)} s={s} doorOpen={num(st.doorOpen, 0)} />;
    case 'well': return <Well x={x} frame={frame} s={s} />;
    case 'warung': return <Warung x={x} frame={frame} s={s} />;
    case 'street-lamp': return <StreetLamp x={x} frame={frame} s={s} flicker={num(st.flicker, 0)} />;
    case 'kelir': return <KelirScreen x={x} y={y} frame={frame} s={s}
      lit={num(st.lit, 1)} shadow={str(st.shadow, 'dua')} />;
    case 'wayang': return <WayangPuppet x={x} y={y} frame={frame} s={s}
      variant={str(st.variant, 'arjuna')} />;
    case 'blencong': return <BlencongLamp x={x} y={y} frame={frame} s={s} level={num(st.level, 1)} />;
    case 'kotak-wayang': return <WayangBox x={x} y={y} frame={frame} s={s}
      open={num(st.open, 0)} puppet={bool(st.puppet, false)} />;
    case 'tiang-pendapa': return <PendapaPillar x={x} y={y} s={s} />;
    case 'tikar': return <FloorMat x={x} y={y} s={s} w={num(st.w, 484)} />;
    case 'pintu': return <DoorFrame x={x} y={y} frame={frame} s={s}
      open={num(st.open, 0)} light={num(st.light, 0)} />;
    case 'jendela': return <WindowFrame x={x} y={y} frame={frame} s={s}
      lit={num(st.lit, 0)} figure={num(st.figure, 0)} curtain={bool(st.curtain, false)} />;
    case 'foto-bingkai': return <FramedPhoto x={x} y={y} s={s}
      variant={str(st.variant, 'perempuan')} tilt={num(st.tilt, 0)} />;
    case 'sesaji': return <Sesaji x={x} y={y} frame={frame} s={s} />;
    case 'jam-dinding': return <WallClock x={x} y={y} frame={frame} s={s}
      hour={num(st.hour, 0)} minute={num(st.minute, 0)} />;
    case 'ranjang': return <Bed x={x} y={y} s={s} blanket={bool(st.blanket, true)} />;
    case 'meja-kursi': return <TableChair x={x} y={y} frame={frame} s={s}
      variant={str(st.variant, 'meja-kursi')} />;
    case 'surat': return <Letter x={x} y={y} s={s} rot={p.rot ?? num(st.rot, -6)} />;
    case 'tas': return <Bag x={x} y={y} frame={frame} s={s} />;
    case 'tirai': return <Curtain x={x} y={y} frame={frame} s={s} open={num(st.open, 0)} />;
    case 'lampu-interior': return <InteriorLamp x={x} y={y} frame={frame} s={s}
      variant={str(st.variant, 'gantung')} level={num(st.level, 1)} />;
    case 'rumah-gang': return <AlleyHouse x={x} y={y} frame={frame} s={s}
      lit={num(st.lit, 1)} windowFigure={num(st.windowFigure, 0)} doorOpen={num(st.doorOpen, 0)} />;
    case 'dinding-gang': return <AlleyWall x={x} y={y} frame={frame} s={s}
      w={num(st.w, 420)} laundry={bool(st.laundry, true)} />;
    case 'kamera-analog': return <AnalogCamera x={x} y={y} frame={frame} s={s}
      flash={num(st.flash, 0)} strap={bool(st.strap, false)} />;
    case 'kilat': return <CameraFlash x={x} y={y} s={s} level={num(st.level, 1)} />;
    case 'rol-film': return <FilmRoll x={x} y={y} s={s} rot={p.rot ?? 0} />;
    case 'foto-cetak': return <PhotoPrint x={x} y={y} s={s}
      variant={str(st.variant, 'jendela-menyala')} rot={p.rot ?? -4} />;
    case 'safelight': return <Safelight x={x} y={y} frame={frame} s={s} level={num(st.level, 1)} />;
    case 'tali-foto': return <PhotoLine x={x} y={y} frame={frame} s={s}
      w={num(st.w, 640)} variant={str(st.variant, 'jendela-menyala')} />;
    case 'baskom': return <WaterBasin x={x} y={y} frame={frame} s={s} ripple={num(st.ripple, 0.5)} />;
    case 'lilin': return <RitualCandle x={x} y={y} frame={frame} s={s} level={num(st.level, 1)} />;
    case 'babi': return <PigSilhouette x={x} y={y} frame={frame} s={s}
      walk={num(st.walk, 0)} flip={flip} />;
    case 'jejak-lumpur': return <MudTracks x={x} y={y} s={s}
      n={num(st.n, 6)} dir={num(st.dir, 1) < 0 ? -1 : 1} />;
    case 'obor': return <Torch x={x} y={y} frame={frame} s={s}
      level={num(st.level, 1)} tilt={num(st.tilt, 8)} />;
    case 'bundel-kain': return <ClothBundle x={x} y={y} frame={frame} s={s} spread={num(st.spread, 0)} />;
    case 'nisan': return <Tombstone x={x} y={y} s={s}
      variant={str(st.variant, 'bulat')} tilt={num(st.tilt, 0)} />;
    case 'gundukan': return <GraveMound x={x} y={y} s={s}
      flowers={num(st.flowers, 0.6)} ribbon={bool(st.ribbon, false)} />;
    case 'kamboja': return <FrangipaniTree x={x} y={y} frame={frame} s={s} bloom={num(st.bloom, 0.85)} />;
    case 'pohon-besar': return <BigTree x={x} y={y} frame={frame} s={s} />;
    case 'keranjang-bunga': return <FlowerBasket x={x} y={y} s={s} full={num(st.full, 1)} />;
    case 'pagar-makam': return <CemeteryFence x={x} y={y} s={s} w={num(st.w, 760)} />;
    case 'kabut-tanah': return <GroundFog x={x} y={y} frame={frame} s={s}
      w={num(st.w, 1200)} density={num(st.density, 1)} />;
    case 'sosok-ancaman': return <ShadowFigure x={x} y={y} frame={frame} s={s}
      opacity={num(st.opacity, 0.72)} hover={num(st.hover, 26)}
      eyes={bool(st.eyes, false)} longHair={bool(st.longHair, true)} flip={flip} />;
    default: return null;
  }
};

export const EpisodeFromJson: React.FC<{episode: EpisodeJson}> = ({episode}) => {
  const frame = useCurrentFrame();
  const fps = THEME.fps;
  let start = 0;
  const sceneStarts = episode.scenes.map((s) => { const v = start; start += s.durationSec; return v; });
  const tSec = frame / fps;
  const sub = episode.subtitles.find((s) => tSec >= s.fromSec && tSec < s.fromSec + s.durationSec);
  return (
    <AbsoluteFill style={{background: '#02030a'}}>
      {episode.scenes.map((scene, i) => {
        const from = Math.round(sceneStarts[i] * fps);
        const dur = Math.round(scene.durationSec * fps);
        const local = frame - from;
        if (local < 0 || local >= dur) return null;
        const chars = scene.characters ?? [];
        return (
          <Background key={i} id={scene.background} frame={frame}
            camera={scene.camera ?? 'push-in'} progress={dur ? local / dur : 0}
            options={scene.bgOptions}>
            {(scene.props ?? []).filter((p) => !p.attach)
              .map((p, j) => <Prop key={`p${j}`} p={p} frame={frame} chars={chars} />)}
            {(scene.threats ?? []).map((th, j) => (
              <ShadowFigure key={`t${j}`} x={th.x} y={th.y ?? THEME.groundY} frame={frame}
                s={th.scale ?? 1} flip={th.flip} opacity={th.opacity ?? 0.72}
                hover={th.hover ?? 26} eyes={th.eyes} longHair={th.longHair ?? true} />
            ))}
            {chars.map((c, j) => c.shadow && c.shadow !== 'normal' ? (
              <CharacterShadow key={`s${j}`} x={c.x} groundY={c.y ?? THEME.groundY}
                h={charHeight(c)} flip={c.flip} mode={c.shadow} frame={frame} />
            ) : null)}
            {chars.map((c, j) => {
              const pose = poseOf(c);
              const walking = pose === 'jalan' || (pose === 'bawa' && c.action === 'jalan');
              return (
                <Character key={`c${j}`} variant={c.variant} x={c.x}
                  groundY={c.y ?? THEME.groundY} h={charHeight(c)} frame={frame}
                  flip={c.flip} pose={pose}
                  walkPhase={walking ? local * 0.14 : 0}
                  armNear={c.armNear ?? (c.action === 'memanggil' ? 'open' : undefined)}
                  armFar={c.armFar} headTilt={c.headTilt} look={c.look} lean={c.lean}
                  headStyle={c.headStyle} outfit={c.outfit}
                  handMode={c.handMode ?? (c.action === 'melindungi-api' ? 'protect' : undefined)}
                  blanket={c.blanket} />
              );
            })}
            {(scene.props ?? []).filter((p) => p.attach)
              .map((p, j) => <Prop key={`a${j}`} p={p} frame={frame} chars={chars} />)}
          </Background>
        );
      })}
      <TitleBar title={episode.title} handle={episode.handle} />
      {sub && <Subtitle speaker={sub.speaker} text={sub.text} />}
      {episode.audio && (
        <Sequence from={0} durationInFrames={Math.round(episodeDurationSec(episode) * fps)}>
          <Audio src={staticFile(episode.audio)} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
