# shared-assets-siluet — library visual tunggal Siluet Malam Stories

Perintah Paduka 2026-12-18 20.08 WIB. Brief sumber tunggal: `BRIEF.md` di folder ini
(sama dengan `~/workspace/your_files/brief-mendongak.md`).

## Aturan keras
1. Episode **wajib import** rig/karakter/background/prop/fx/ui/kamera dari library ini.
2. **Dilarang bikin rig/komponen visual baru di dalam episode.** Butuh komponen baru →
   usulkan dulu ke Paduka.
3. Episode berikutnya hanya mengganti **naskah JSON, audio, pilihan aset**.

## Cara import episode baru
```tsx
import {EpisodeFromJson, validateEpisode} from '../../shared-assets-siluet/src/index';
import episode from './episode.json';

const errors = validateEpisode(episode);
if (errors.length) throw new Error(errors.join('; '));
export const Episode = () => <EpisodeFromJson episode={episode} />;
```
Audio: taruh file di `public/` proyek episode, isi field `"audio": "narasi.wav"` di JSON.
Contoh JSON valid: `src/episode/contoh-episode.json`. Contoh import dari luar `src/`:
`examples/import-contoh.tsx`.

## Isi
- `src/theme.ts` — palet/font/framing/skala terkunci Mendongak.
- `src/rig/rig.tsx` — Figure, Head, Limb, Hand, Foot, Seated; IK lutut ke depan `(uy,-ux)`,
  tangan grip/open/free berjari (dari rig Ojek/Sumur).
- `src/characters/` — varian laki, perempuan, pakde, pemuda, mbah, anak (parameter).
- `src/backgrounds/` — `rumah-jalan-malam`, `kampung-warung`, `sumur-kebun`.
- `src/props/` — rumah, pohon, pagar, gerbang, warung, sumur, ember, keranjang, lentera,
  lampu minyak, motor, helm, ponsel, uang, lampu jalan (skala meter, 269 px/m).
- `src/fx/` — Sky, Fog, Fireflies, Ground, KelirGlow, AmberRays, Vignette, ForegroundLeaves.
- `src/camera/` — diam, push-in, kamera-masuk, kamera-keluar, pan, tracking.
- `src/ui/` — TitleBar, TitleCard, Subtitle (Arial terkunci).
- `src/episode/` — skema + validasi JSON episode + `EpisodeFromJson`.
- `src/preview/` — komposisi bukti library (sheet karakter, 3 background, tes gerak).

## Fase A remake 23–28 Des (2026-12-18)
Library dilengkapi terpusat untuk enam remake (Wayang, Rumah Tanpa Bayangan,
Memotret, Lilin Babi, Kuburan, Kamboja). Episode tetap hanya JSON/audio/aset;
audio/subtitle/timing/naskah lama persis, visual hanya dari library ini.

### Pose & karakter (`src/rig/poses.tsx`, parameter di JSON karakter)
- `pose`: `berdiri` `jalan` `duduk-bersila` `berbaring` `menunjuk`
  `pegang-dua` `bawa` `gendong` `tarik` (atau `action`: diam/jalan/menunjuk/
  memanggil/melindungi-api/memegang/membawa/menggendong/menarik).
- `headStyle`: `standar` `blangkon` `sanggul` `kerudung` `kopiah` `topi`
  `rambut-panjang` `rambut-pendek` `spiky`.
- `outfit`: `celana` `sinjang` (sebetis, kaki terbaca — default perempuan)
  `rok-panjang` `sarung`. `y` garis tanah, `scale` pengali tinggi, `flip` hadap.
- `shadow`: `normal` `hilang` `berbeda` (bayangan tokoh di lantai).
- `handMode` duduk bersila: `protect` (melindungi api) `grip` `open` `free` `point`.
- Ekspor: `PoseFigure`, `DudukBersila`, `Berbaring`, `CharacterShadow`,
  `POSES`, `POSE_HAND_LOCAL`, `poseHandWorld`. Tangan `point` = telunjuk
  lurus tegas, jari lain terlipat.

### Background baru (pilih lewat `scene.background` + `scene.bgOptions`)
`pendapa-kelir`, `interior-kamar` (`bgOptions.darkroom:true` = kamar gelap
safelight merah + tali foto + nampan), `gang-kampung`, `kuburan-kamboja`,
`kebun-pohon`. bgOptions: `lit`, `windowFigure` (sosok samar jendela),
`doorOpen`, `darkroom`, `bloom`, `shadow` (bayangan kelir).
Ekspor: `BgPendapaKelir`, `BgInteriorKamar`, `BgGangKampung`,
`BgKuburanKamboja`, `BgKebunPohon`, tipe `BgOptions`.

### Prop baru (`src/props/remake.tsx`, id JSON di `PROP_IDS`)
Wayang: `kelir` `wayang` (state.variant arjuna/semar/dalang) `blencong`
(state.level) `kotak-wayang` (open/puppet) `tiang-pendapa` `tikar`.
Interior: `pintu` (2,05×0,9; open/light) `jendela` (1,2×0,95 ambang 0,9;
lit/figure/curtain) `foto-bingkai` `sesaji` `jam-dinding` (hour/minute)
`ranjang` `meja-kursi` (variant meja/meja-kursi/nampan) `surat` `tas`
`tirai` `lampu-interior` (variant gantung/duduk, level).
Gang: `rumah-gang` (dua lantai, lit/windowFigure/doorOpen) `dinding-gang`.
Memotret: `kamera-analog` (flash/strap) `kilat` `rol-film` `foto-cetak`
(variant jendela-menyala/jendela-kosong/sosok-di-jendela/dari-dalam/keluarga)
`safelight` `tali-foto`.
Lilin: `baskom` (ripple) `lilin` (level 1 nyala → 0 padam+asap) `babi`
(walk, flip) `jejak-lumpur` (n/dir) `obor` (level) `bundel-kain` (spread).
Kuburan: `nisan` (variant bulat/lancip/patah) `gundukan` (flowers/ribbon)
`kamboja` (bloom) `pohon-besar` `keranjang-bunga` (full) `pagar-makam`
`kabut-tanah` `sosok-ancaman` (opacity/hover/eyes/longHair).
Ekspor komponen: WayangPuppet, KelirScreen, BlencongLamp, WayangBox,
PendapaPillar, FloorMat, DoorFrame, WindowFrame, FramedPhoto, Sesaji,
WallClock, Bed, TableChair, Letter, Bag, Curtain, InteriorLamp, AlleyHouse,
AlleyWall, AnalogCamera, CameraFlash, FilmRoll, PhotoPrint, Safelight,
PhotoLine, WaterBasin, RitualCandle, PigSilhouette, MudTracks, Torch,
ClothBundle, Tombstone, GraveMound, FrangipaniTree, BigTree, FlowerBasket,
CemeteryFence, GroundFog, ShadowFigure.

### Schema JSON diperluas
Karakter: `pose/action/headStyle/outfit/y/scale/flip/shadow/handMode/blanket`.
Prop: `state` (number|string|boolean), `flip`, `rot`, dan anchor genggam
`attach: "tangan-dekat"|"tangan-jauh"|"dua-tangan"` + `attachTo` (index
karakter) — posisi prop dihitung dari pose karakter, x/y diabaikan.
Scene: `bgOptions`, `threats: [{x,y,scale,flip,opacity,hover,eyes,longHair}]`.
Contoh uji lengkap: `src/episode/contoh-remake.json` (validasi `[]`);
contoh lama `contoh-episode.json` tetap valid.

Contoh potongan scene:
```json
{"background":"gang-kampung","camera":"tracking","durationSec":6,
 "bgOptions":{"lit":1,"windowFigure":0.9},
 "characters":[{"variant":"pemuda","x":430,"pose":"pegang-dua","headStyle":"spiky"}],
 "props":[{"id":"kamera-analog","x":0,"attach":"dua-tangan","attachTo":0,"s":0.85,
           "state":{"strap":true}}],
 "threats":[{"x":860,"opacity":0.6,"eyes":true}]}
```
Pola grip manual (bila tidak pakai attach): anchor tangan dunia =
`poseHandWorld(pose, 'near'|'far'|'both', {x, groundY, h, flip})`;
keranjang/baskom/tas origin di bawah gagang, geser turun ±150/58/128 px × s
dari tangan; kamera/foto origin tengah; lampu/obor origin titik genggam.
Berbaring di ranjang: `y` karakter = 1432 (permukaan kasur ranjang s=1).
Gendong: anak ditaruh manual di x karakter +±90, y lebih tinggi ±180.
Bawa sambil jalan: `pose:"bawa"` + `action:"jalan"`.
