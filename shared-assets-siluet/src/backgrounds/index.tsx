import React from 'react';
import {Sky, Fog, Fireflies, Ground, GROUND, KelirGlow, AmberRays, Vignette} from '../fx/index';
import {House, Tree, Fence, Gate, Warung, Well, StreetLamp, Basket, Bucket} from '../props/index';
import {KelirScreen, BlencongLamp, WayangBox, PendapaPillar, FloorMat, DoorFrame,
  WindowFrame, FramedPhoto, Sesaji, WallClock, Bed, TableChair, Curtain, InteriorLamp,
  AlleyHouse, AlleyWall, Safelight, PhotoLine, Tombstone, GraveMound, FrangipaniTree,
  BigTree, CemeteryFence, GroundFog, FlowerBasket} from '../props/remake';
import {CameraRig, CameraMode} from '../camera/index';

/* Tiga background resmi gaya Mendongak. Semua siluet berlapis, kabut, benda hidup.
   Episode memilih background + mode kamera; karakter/prop tambahan dari library
   dirender sebagai children di dalam SVG dunia (koordinat 1080x1920, tanah 1580). */
export type BackgroundId = 'rumah-jalan-malam' | 'kampung-warung' | 'sumur-kebun'
  | 'pendapa-kelir' | 'interior-kamar' | 'gang-kampung' | 'kuburan-kamboja' | 'kebun-pohon';
export const BACKGROUND_IDS: BackgroundId[] = ['rumah-jalan-malam', 'kampung-warung', 'sumur-kebun',
  'pendapa-kelir', 'interior-kamar', 'gang-kampung', 'kuburan-kamboja', 'kebun-pohon'];
/* Opsi background dari JSON scene.bgOptions (semua opsional). */
export interface BgOptions {
  lit?: number;          // cahaya jendela/lampu utama 0..1
  windowFigure?: number; // sosok samar di jendela 0..1
  doorOpen?: number;     // pintu terbuka 0..1
  darkroom?: boolean;    // interior-kamar jadi kamar gelap safelight merah
  bloom?: number;        // kepadatan bunga kamboja 0..1
  shadow?: 'arjuna' | 'semar' | 'dalang' | 'dua' | 'kosong'; // bayangan kelir
}

const Hills: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <path d="M-100 1180 C220 1020 420 1120 640 1040 C860 960 1020 1060 1180 1000 L1180 1580 L-100 1580 Z" fill="#161a33" opacity="0.75" />
    <path d="M-100 1320 C260 1220 520 1300 780 1240 C960 1200 1080 1260 1180 1230 L1180 1580 L-100 1580 Z" fill="#10142c" opacity="0.9" />
    {[-40, 140, 330, 760, 940, 1100].map((x, i) => (
      <path key={i} d={`M${x} 1300 l34 -150 l34 150 Z M${x + 8} 1210 l26 -110 l26 110 Z`} fill="#0d1126" />
    ))}
    <Fog frame={frame} y={1240} n={4} />
  </g>
);

const Scene: React.FC<{
  frame: number; camera?: CameraMode; progress?: number; children?: React.ReactNode;
  world: React.ReactNode; road?: boolean;
}> = ({frame, camera = 'push-in', progress = 0, children, world, road}) => (
  <div style={{position: 'absolute', inset: 0, background: '#02030a', overflow: 'hidden'}}>
    <CameraRig mode={camera} progress={progress}>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <Sky frame={frame} />
        <Hills frame={frame} />
        {world}
        <Ground road={road} scroll={frame * 2} />
        {children}
        <Fog frame={frame} y={1460} n={5} />
        <Fireflies frame={frame} n={12} />
      </svg>
    </CameraRig>
    <AmberRays frame={frame} opacity={0.22} />
    <KelirGlow frame={frame} strength={0.45} />
    <Vignette />
  </div>
);

/* 1 — Rumah + jalan malam Mendongak: rumah joglo jendela amber, pohon besar,
   pagar, gerbang, jalan tanah. Napas komposisi patokan Mendongak. */
export const BgRumahJalanMalam: React.FC<{frame: number; camera?: CameraMode; progress?: number; doorOpen?: number; children?: React.ReactNode}> =
({frame, camera, progress, doorOpen = 0, children}) => (
  <Scene frame={frame} camera={camera} progress={progress} road world={<>
    <Tree x={120} frame={frame} s={1.15} />
    <House x={660} w={520} lit roof="joglo" doorOpen={doorOpen} />
    <Fence x={-20} w={430} />
    <Gate x={300} open={doorOpen} s={0.92} />
    <Tree x={1010} frame={frame} s={0.8} banana />
  </>}>{children}</Scene>
);

/* 2 — Kampung/warung/jalan: warung kopi menyala, rumah gelap, lampu jalan,
   pagar, pohon pisang. Untuk scene kampung malam. */
export const BgKampungWarung: React.FC<{frame: number; camera?: CameraMode; progress?: number; children?: React.ReactNode}> =
({frame, camera, progress, children}) => (
  <Scene frame={frame} camera={camera} progress={progress} road world={<>
    <House x={150} w={380} dark roof="tile" s={0.9} />
    <Warung x={640} frame={frame} s={0.98} />
    <StreetLamp x={90} frame={frame} />
    <Tree x={1120} frame={frame} s={0.9} banana />
    <Fence x={760} w={340} s={0.9} />
  </>}>{children}</Scene>
);

/* 3 — Sumur/pohon/kebun tepi hutan: sumur tua berkatrol, pohon besar, kebun
   pisang, pagar bambu, keranjang + ember. Untuk scene kebun/sumur malam. */
export const BgSumurKebun: React.FC<{frame: number; camera?: CameraMode; progress?: number; timbaY?: number; faceInWater?: number; children?: React.ReactNode}> =
({frame, camera, progress, timbaY = -260, faceInWater = 0, children}) => (
  <Scene frame={frame} camera={camera} progress={progress} world={<>
    <Tree x={90} frame={frame} s={1.25} />
    <Tree x={980} frame={frame} s={1.0} banana />
    <Tree x={860} frame={frame} s={0.75} banana />
    <Fence x={-30} w={360} s={0.95} />
    <Well x={560} frame={frame} timbaY={timbaY} faceInWater={faceInWater} />
    <Basket x={250} y={GROUND} s={1.05} />
    <Bucket x={870} y={GROUND} s={1.05} full={0.8} />
  </>}>{children}</Scene>
);


/* ===== Fase A remake: 5 background baru ===== */
type BgProps = {frame: number; camera?: CameraMode; progress?: number; options?: BgOptions; children?: React.ReactNode};

/* 4 — Pendapa kelir: atap joglo, tiang, kelir bercahaya tengah, blencong,
   kotak wayang, tikar. Dalang duduk bersila di samping kelir (children). */
export const BgPendapaKelir: React.FC<BgProps> = ({frame, camera, progress, options, children}) => (
  <Scene frame={frame} camera={camera} progress={progress} world={<>
    <path d="M-60 430 L540 250 L1140 430 L1040 500 L40 500 Z" fill="#0a0d1e" />
    <path d="M-60 430 L540 250 L1140 430" stroke="rgba(255,214,130,0.4)" strokeWidth="4" fill="none" />
    <rect x="-60" y="500" width="1200" height="26" fill="#0c0f24" />
    <PendapaPillar x={96} s={1.02} />
    <PendapaPillar x={984} s={1.02} />
    <PendapaPillar x={250} s={0.8} />
    <PendapaPillar x={830} s={0.8} />
    <KelirScreen x={440} frame={frame} s={0.94} lit={options?.lit ?? 1} shadow={options?.shadow ?? 'dua'} />
    <BlencongLamp x={752} frame={frame} level={options?.lit ?? 1} />
    <WayangBox x={940} frame={frame} s={0.78} open={options?.doorOpen ?? 0} />
    <FloorMat x={560} w={760} />
    <Sesaji x={196} frame={frame} s={0.9} />
  </>}>{children}</Scene>
);

/* Shell interior: dinding biru-abu, plafon 2,7 m (y=854), lantai dari 1580.
   Bukan langit/hills — interior Mendongak tetap siluet, warna aksen cahaya. */
const InteriorScene: React.FC<BgProps & {world: React.ReactNode}> =
({frame, camera = 'push-in', progress = 0, children, world}) => (
  <div style={{position: 'absolute', inset: 0, background: '#05060f', overflow: 'hidden'}}>
    <CameraRig mode={camera} progress={progress}>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <defs>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,190,90,0.55)" />
            <stop offset="100%" stopColor="rgba(255,190,90,0)" />
          </radialGradient>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#171b36" /><stop offset="55%" stopColor="#10142c" />
            <stop offset="100%" stopColor="#0a0d1e" />
          </linearGradient>
        </defs>
        <rect x="-400" y="-400" width="1880" height="2320" fill="url(#wall)" />
        {/* plafon 2,7 m di atas lantai 1580 -> y 854; balok + lis */}
        <rect x="-400" y="-400" width="1880" height="1254" fill="#0c0f24" />
        {/* kasau atap dari dalam mengisi ruang atas plafon */}
        {[-420, -160, 100, 360, 620, 880].map((px, i) => (
          <path key={i} d={`M${px} 854 L${px + 300} 260`} stroke="#090c1c" strokeWidth="30" opacity="0.75" />
        ))}
        {[0, 1, 2].map((i) => (
          <rect key={i} x={-100 + i * 440} y="800" width="54" height="60" fill="#090c1c" />
        ))}
        <rect x="-400" y="848" width="1880" height="12" fill="rgba(255,214,130,0.28)" />
        {/* pola dinding anyaman halus + lis bawah */}
        {Array.from({length: 9}, (_, i) => (
          <path key={i} d={`M${-60 + i * 140} 860 L${-60 + i * 140} 1580`}
            stroke="rgba(160,175,220,0.07)" strokeWidth="6" />
        ))}
        <rect x="-400" y="1546" width="1880" height="34" fill="#090c1c" />
        <rect x="-400" y="1580" width="1880" height="740" fill="#0a0c16" />
        <rect x="-400" y="1580" width="1880" height="10" fill="rgba(255,214,130,0.16)" />
        {Array.from({length: 7}, (_, i) => (
          <path key={i} d={`M${-80 + i * 190} 1590 L${-160 + i * 230} 1920`}
            stroke="rgba(160,175,220,0.10)" strokeWidth="7" />
        ))}
        {world}
        {children}
        <Fog frame={frame} y={1500} n={3} />
      </svg>
    </CameraRig>
    <KelirGlow frame={frame} strength={0.32} />
    <Vignette />
  </div>
);

/* 5 — Interior kamar: pintu 2,05 kiri, jendela ambang 0,9 kanan berambang
   sosok samar, foto, jam, ranjang, meja-kursi, tirai, lampu gantung.
   options.darkroom -> kamar gelap: safelight merah, tali foto, nampan. */
export const BgInteriorKamar: React.FC<BgProps> = ({frame, camera, progress, options, children}) => {
  const dark = options?.darkroom;
  return (
    <InteriorScene frame={frame} camera={camera} progress={progress} world={dark ? (<>
      <Safelight x={540} y={960} frame={frame} level={options?.lit ?? 1} />
      <PhotoLine x={540} y={1060} frame={frame} w={700} />
      <DoorFrame x={150} frame={frame} open={options?.doorOpen ?? 0} light={options?.doorOpen ?? 0} />
      <TableChair x={560} frame={frame} variant="nampan" s={1.15} />
      <Sesaji x={880} frame={frame} s={0.85} />
    </>) : (<>
      <InteriorLamp x={540} y={854} frame={frame} level={options?.lit ?? 1} />
      <DoorFrame x={168} frame={frame} open={options?.doorOpen ?? 0} light={options?.doorOpen ?? 0} />
      <WindowFrame x={876} frame={frame} lit={options?.lit ?? 0.85}
        figure={options?.windowFigure ?? 0} curtain />
      <FramedPhoto x={452} y={1080} variant="perempuan" />
      <WallClock x={640} y={1030} frame={frame} hour={0} minute={7} />
      <Bed x={330} s={0.94} />
      <TableChair x={820} frame={frame} variant="meja-kursi" s={0.92} />
      <Sesaji x={600} frame={frame} s={0.8} />
    </>)}>{children}</InteriorScene>
  );
};

/* 6 — Gang kampung sempit: dinding gang kiri-kanan, rumah dua lantai di
   ujung (jendela amber + sosok samar), lampu jalan, kabel/jemuran. */
export const BgGangKampung: React.FC<BgProps> = ({frame, camera, progress, options, children}) => (
  <Scene frame={frame} camera={camera} progress={progress} road world={<>
    <AlleyHouse x={560} frame={frame} s={0.66} lit={options?.lit ?? 1}
      windowFigure={options?.windowFigure ?? 0} doorOpen={options?.doorOpen ?? 0} />
    <AlleyWall x={86} frame={frame} w={300} hM={3.9} />
    <AlleyWall x={1000} frame={frame} w={300} hM={3.6} />
    <StreetLamp x={238} frame={frame} s={0.82} />
    <Basket x={880} y={GROUND} s={0.95} />
  </>}>{children}</Scene>
);

/* 7 — Kuburan kamboja: pohon kamboja berbunga, nisan/gundukan berlapis,
   pagar makam, kabut tanah, keranjang bunga. */
export const BgKuburanKamboja: React.FC<BgProps> = ({frame, camera, progress, options, children}) => (
  <Scene frame={frame} camera={camera} progress={progress} world={<>
    <BigTree x={92} frame={frame} s={0.82} />
    <CemeteryFence x={-30} w={1140} s={0.9} />
    <Tombstone x={196} s={0.82} variant="lancip" tilt={-3} />
    <Tombstone x={330} s={0.68} variant="patah" tilt={4} />
    <GraveMound x={300} s={0.8} flowers={0.5} />
    <FrangipaniTree x={760} frame={frame} s={1.06} bloom={options?.bloom ?? 0.85} />
    <GraveMound x={760} flowers={0.85} ribbon />
    <Tombstone x={560} variant="bulat" />
    <FlowerBasket x={470} full={0.9} />
    <GroundFog frame={frame} density={1.1} />
  </>}>{children}</Scene>
);

/* 8 — Kebun pohon: pohon besar, pisang, pagar bambu, semak, jalan tanah.
   Untuk beat kebun/lilin/babi di luar rumah. */
export const BgKebunPohon: React.FC<BgProps> = ({frame, camera, progress, options, children}) => (
  <Scene frame={frame} camera={camera} progress={progress} world={<>
    <BigTree x={150} frame={frame} s={0.95} />
    <Tree x={960} frame={frame} s={1.05} banana />
    <Tree x={800} frame={frame} s={0.78} banana />
    <Fence x={-30} w={520} s={0.95} />
    <Fence x={700} w={420} s={0.9} />
    {[-40, 300, 620, 1020].map((px, i) => (
      <path key={i} d={`M${px} 1580 C${px + 30} 1480 ${px + 90} 1460 ${px + 130} 1500 C${px + 170} 1466 ${px + 220} 1500 ${px + 226} 1580 Z`}
        fill="#0d1126" />
    ))}
    <GroundFog frame={frame} y={GROUND - 56} density={0.7} />
  </>}>{children}</Scene>
);

export const Background: React.FC<{id: BackgroundId; frame: number; camera?: CameraMode; progress?: number; options?: BgOptions; children?: React.ReactNode}> =
({id, ...rest}) => {
  switch (id) {
    case 'kampung-warung': return <BgKampungWarung {...rest} />;
    case 'sumur-kebun': return <BgSumurKebun {...rest} />;
    case 'pendapa-kelir': return <BgPendapaKelir {...rest} />;
    case 'interior-kamar': return <BgInteriorKamar {...rest} />;
    case 'gang-kampung': return <BgGangKampung {...rest} />;
    case 'kuburan-kamboja': return <BgKuburanKamboja {...rest} />;
    case 'kebun-pohon': return <BgKebunPohon {...rest} />;
    default: return <BgRumahJalanMalam {...rest} />;
  }
};
