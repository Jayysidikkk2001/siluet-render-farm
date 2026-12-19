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

## Tokoh berspek (verdict 0 Paduka 2026-12-19 — "pakai rig ini")
Aturan karakter+QC audit Claude diadopsi Paduka 19 Des; teks lengkap di `BRIEF.md`
bagian "Karakter berspek + gerbang QC". Inti: satu sumber spek meter
(`src/characters/spec.ts`, `PX_PER_M=269` sama dengan prop), rig berbagian
pivot+panjang tetap (`src/rig/rig2.tsx`), pose = preset sudut, kain bawah
mengikuti lutut, profil wajah beda per tokoh, tes buta, QC ukur dari hasil
render maks beda 3%, bukti screenshot wajib — dilarang "lolos QC" tanpa bukti.

Spek v1 terkunci: **Laras 1,55 m**, **Pak Darma 1,68 m**. Di JSON episode:
```json
{"background":"kampung-warung","camera":"push-in","durationSec":6,
 "characters":[
   {"spec":"laras","x":170,"xEnd":520,"pose":"jalan","cameraScale":1.6},
   {"spec":"pak-darma","x":830,"pose":"menunjuk","flip":true,"cameraScale":1.6}],
 "props":[{"id":"lantern","x":0,"attach":"tangan-dekat","attachTo":0,"s":0.9}]}
```
- `spec`: id tokoh berspek. Tinggi dari spek; `scale`/`variant`/`headStyle`/
  `outfit` bersama spec = error validasi. `cameraScale` (0,5–2,5) skala kamera
  seragam x=y, bukan override tinggi.
- `pose`: `berdiri` `jalan` `menunjuk` `bawa` `memanggil` `pegang-dua`
  (atau `action`: diam/jalan/menunjuk/memanggil/membawa/memegang).
  Pose duduk/berbaring/gendong/tarik belum ada di rig berspek.
- `x`→`xEnd`: jalan benar-benar berpindah, fase langkah dari jarak tempuh
  meter, telapak menapak. `flip` eksplisit menang; tanpa flip arah jalan
  menentukan hadap. Prop `attach` menempel ke tangan dari skeleton spek.
- Tokoh lain belum berspek: tokoh bernama baru wajib dibuatkan spek dulu
  (usulkan ke Paduka), jangan diam-diam pakai variant lama.
- Contoh valid: `src/episode/contoh-spec.json` (komposisi preview `ContohSpec`);
  contoh lama `contoh-episode.json`/`contoh-remake.json` tetap valid.
- Ekspor: `SpecFigure`, `SpecWalk`, `SPEC_POSES`, `computeSkeleton`,
  `walkPhaseFromDistance`, `specHandWorld`, `CHARACTER_SPECS`,
  `CHARACTER_SPEC_IDS`, `LARAS_SPEC`, `PAK_DARMA_SPEC`, `specHeightPx`.

## Parameterisasi tempat/set (Paduka 2026-12-19 — "tempat aset studio jangan template")
Background bukan lagi set jadi berkomposisi terkunci: tiap scene merakit
tempatnya dari `scene.bgOptions` (tanpa field baru = komposisi lama persis,
JSON lama tetap valid). Nilai/kunci tak dikenal dan field yang tidak
berlaku di background itu **ditolak** `validateEpisode` dengan pesan jelas.
Contoh set unik enam episode: `src/episode/contoh-varian.json`; bukti visual
komposisi preview `SheetVarianBg` + `TesKameraJauhDekatJauh`; uji otomatis
`scripts/uji-bg-options.ts`. Dokumentasi lengkap untuk tim episode:
`~/workspace/your_files/parameterisasi-library-2026-12-19/catatan.md`.

Field baru (semua opsional):
- `waktu`: `malam|magrib|fajar|siang-mendung`.
- `arsitektur`: `{atap: joglo|limasan|genteng|ijuk|datar, dinding:
  papan|anyaman|bata|batu, lantai: papan|tanah|semen|tikar}`.
- `layout`: `{flip, geserX -420..420, skala 0,65-1,35}` bangunan/pohon utama.
- `vegetasi`: `pisang|beringin|kamboja|bambu|aren|semak|campur|tanpa`;
  `pohonUtama`: `beringin|kamboja|pisang|aren|bambu|tanpa` (rumah/sumur/kebun/kuburan).
- `pagar`: `kayu|bambu|bata|besi|tanpa` (rumah/warung/sumur/kebun).
- `papanNama` (maks 28 huruf) + `papanNamaPosisi: kiri|tengah|kanan`
  (posisi akhir layar; di warung jadi teks papan warung, di interior/
  pendapa plakat dinding).
- `interior` (interior-kamar): `{ranjang: bool|kayu|besi|tikar-lantai,
  meja: bool|meja-kursi|meja|nampan|dapur, foto: perempuan|keluarga|
  kosong|rumah|tanpa, fotoBesar, fotoX, jam, sesaji, pintu/jendela:
  kiri|kanan|tanpa, tirai, lampu: gantung|duduk|tanpa, taliFoto}`.
- `pendapa` (pendapa-kelir): `{eksterior, kelir: kiri|tengah|kanan,
  gamelan, tiang: 2|4}`.
- `gang` (gang-kampung): `{lebar: sempit|lebar, jemuran, etalaseFoto}`.
- `makam` (kuburan-kamboja/kebun-pohon): `{nisan: bulat|lancip|patah|
  campur, gerbang, pagar, pohon: kamboja|beringin|tanpa (kuburan),
  gundukan: 0-6}`.
Komponen library baru: `PapanNama`, `BambuRumpun`, `ArenTree`,
`GamelanSet`, `EtalaseFoto`, `WallPattern`; `House`/`Warung`/`AlleyHouse`
atap+dinding+flip, `Fence` variant, `Bed` variant besi/tikar-lantai,
`TableChair` variant dapur (tungku). Kamera interior kini menghormati
`cameraOptions` (fromScale/toScale/trackX/rackFocus) seperti eksterior.
