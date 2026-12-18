import {BackgroundId, BACKGROUND_IDS, BgOptions} from '../backgrounds/index';
import {CharacterVariant} from '../characters/index';
import {CameraMode} from '../camera/index';
import {ArmMode, HeadStyle, Outfit} from '../rig/rig';
import {Pose, POSES} from '../rig/poses';

/* Skema naskah episode JSON. Episode HANYA mengganti JSON ini, audio, dan
   pilihan aset library (Paduka, 2026-12-18). Fase A remake: pose/headStyle/
   outfit/aksi/skala/bayangan karakter, state+attach prop, sosok ancaman,
   bgOptions — semua dinyatakan di JSON, visual tetap dari library. */
export type PropId = 'oil-lamp' | 'lantern' | 'basket' | 'bucket' | 'motor' | 'helmet'
  | 'phone' | 'money' | 'fence' | 'gate' | 'tree' | 'house' | 'well' | 'warung' | 'street-lamp'
  | 'kelir' | 'wayang' | 'blencong' | 'kotak-wayang' | 'tiang-pendapa' | 'tikar'
  | 'pintu' | 'jendela' | 'foto-bingkai' | 'sesaji' | 'jam-dinding' | 'ranjang'
  | 'meja-kursi' | 'surat' | 'tas' | 'tirai' | 'lampu-interior'
  | 'rumah-gang' | 'dinding-gang'
  | 'kamera-analog' | 'kilat' | 'rol-film' | 'foto-cetak' | 'safelight' | 'tali-foto'
  | 'baskom' | 'lilin' | 'babi' | 'jejak-lumpur' | 'obor' | 'bundel-kain'
  | 'nisan' | 'gundukan' | 'kamboja' | 'pohon-besar' | 'keranjang-bunga'
  | 'pagar-makam' | 'kabut-tanah' | 'sosok-ancaman';
export const PROP_IDS: PropId[] = ['oil-lamp', 'lantern', 'basket', 'bucket', 'motor',
  'helmet', 'phone', 'money', 'fence', 'gate', 'tree', 'house', 'well', 'warung', 'street-lamp',
  'kelir', 'wayang', 'blencong', 'kotak-wayang', 'tiang-pendapa', 'tikar',
  'pintu', 'jendela', 'foto-bingkai', 'sesaji', 'jam-dinding', 'ranjang',
  'meja-kursi', 'surat', 'tas', 'tirai', 'lampu-interior',
  'rumah-gang', 'dinding-gang',
  'kamera-analog', 'kilat', 'rol-film', 'foto-cetak', 'safelight', 'tali-foto',
  'baskom', 'lilin', 'babi', 'jejak-lumpur', 'obor', 'bundel-kain',
  'nisan', 'gundukan', 'kamboja', 'pohon-besar', 'keranjang-bunga',
  'pagar-makam', 'kabut-tanah', 'sosok-ancaman'];

export type CharacterAction = 'diam' | 'jalan' | 'menunjuk' | 'memanggil'
  | 'melindungi-api' | 'memegang' | 'membawa' | 'menggendong' | 'menarik';

export interface EpisodeCharacter {
  variant: CharacterVariant; x: number; flip?: boolean;
  /** y = garis tanah karakter px (default 1580); scale = pengali tinggi varian */
  y?: number; scale?: number;
  pose?: Pose; action?: CharacterAction;
  headStyle?: HeadStyle; outfit?: Outfit;
  /** bayangan tokoh: normal | hilang | berbeda */
  shadow?: 'normal' | 'hilang' | 'berbeda';
  handMode?: 'grip' | 'open' | 'free' | 'point' | 'protect';
  blanket?: boolean;
  walk?: boolean; armNear?: ArmMode; armFar?: ArmMode; headTilt?: number; look?: number;
  lean?: number;
}
export interface EpisodeProp {
  id: PropId; x: number; y?: number; s?: number; flip?: boolean; rot?: number;
  /** state berparameter per prop: level/open/lit/figure/variant/bloom/dll.
      Nilai number|string|boolean; kunci tak dikenal diabaikan renderer. */
  state?: Record<string, number | string | boolean>;
  /** tempel ke tangan karakter attachTo (index di scene.characters):
      posisi x/y diabaikan, anchor dihitung dari pose karakter. */
  attach?: 'tangan-dekat' | 'tangan-jauh' | 'dua-tangan';
  attachTo?: number;
}
export interface EpisodeThreat {
  x: number; y?: number; scale?: number; flip?: boolean;
  opacity?: number; hover?: number; eyes?: boolean; longHair?: boolean;
}
export interface EpisodeScene {
  background: BackgroundId; camera?: CameraMode; durationSec: number;
  bgOptions?: BgOptions;
  characters?: EpisodeCharacter[]; props?: EpisodeProp[]; threats?: EpisodeThreat[];
}
export interface EpisodeSubtitle {speaker?: string; text: string; fromSec: number; durationSec: number}
export interface EpisodeJson {
  title: string; region?: string; handle?: string; hook: string;
  audio?: string; scenes: EpisodeScene[]; subtitles: EpisodeSubtitle[];
}

const VARIANTS = ['laki', 'perempuan', 'pakde', 'pemuda', 'mbah', 'anak'];
const CAMERAS = ['diam', 'push-in', 'kamera-masuk', 'kamera-keluar', 'pan', 'tracking'];
const ARMS = ['swing', 'grip', 'open', 'free', 'phone', 'point', 'carry', 'rope', 'lap', 'offer'];
const HEAD_STYLES = ['standar', 'blangkon', 'sanggul', 'kerudung', 'kopiah', 'topi',
  'rambut-panjang', 'rambut-pendek', 'spiky'];
const OUTFITS = ['celana', 'sinjang', 'rok-panjang', 'sarung'];
const ACTIONS = ['diam', 'jalan', 'menunjuk', 'memanggil', 'melindungi-api',
  'memegang', 'membawa', 'menggendong', 'menarik'];
const SHADOWS = ['normal', 'hilang', 'berbeda'];
const HAND_MODES = ['grip', 'open', 'free', 'point', 'protect'];
const ATTACHES = ['tangan-dekat', 'tangan-jauh', 'dua-tangan'];

/** Validasi JSON episode; mengembalikan daftar error (kosong = valid). */
export const validateEpisode = (ep: unknown): string[] => {
  const errs: string[] = [];
  const e = ep as Partial<EpisodeJson>;
  if (!e || typeof e !== 'object') return ['episode bukan objek'];
  if (!e.title) errs.push('title wajib');
  if (!e.hook) errs.push('hook wajib (larangan pamali <=12 kata)');
  else if (e.hook.split(/\s+/).length > 12) errs.push(`hook ${e.hook.split(/\s+/).length} kata > 12`);
  if (!Array.isArray(e.scenes) || e.scenes.length === 0) errs.push('scenes wajib >=1');
  let total = 0;
  (e.scenes ?? []).forEach((s, i) => {
    if (!BACKGROUND_IDS.includes(s.background)) errs.push(`scene ${i}: background tidak dikenal "${s.background}"`);
    if (s.camera && !CAMERAS.includes(s.camera)) errs.push(`scene ${i}: camera tidak dikenal "${s.camera}"`);
    if (!(s.durationSec > 0)) errs.push(`scene ${i}: durationSec harus > 0`);
    total += s.durationSec || 0;
    (s.characters ?? []).forEach((c, j) => {
      if (!VARIANTS.includes(c.variant)) errs.push(`scene ${i} karakter ${j}: variant tidak dikenal "${c.variant}"`);
      if (typeof c.x !== 'number') errs.push(`scene ${i} karakter ${j}: x wajib angka`);
      if (c.pose && !POSES.includes(c.pose)) errs.push(`scene ${i} karakter ${j}: pose tidak dikenal "${c.pose}"`);
      if (c.action && !ACTIONS.includes(c.action)) errs.push(`scene ${i} karakter ${j}: action tidak dikenal "${c.action}"`);
      if (c.headStyle && !HEAD_STYLES.includes(c.headStyle)) errs.push(`scene ${i} karakter ${j}: headStyle tidak dikenal "${c.headStyle}"`);
      if (c.outfit && !OUTFITS.includes(c.outfit)) errs.push(`scene ${i} karakter ${j}: outfit tidak dikenal "${c.outfit}"`);
      if (c.shadow && !SHADOWS.includes(c.shadow)) errs.push(`scene ${i} karakter ${j}: shadow tidak dikenal "${c.shadow}"`);
      if (c.handMode && !HAND_MODES.includes(c.handMode)) errs.push(`scene ${i} karakter ${j}: handMode tidak dikenal "${c.handMode}"`);
      if (c.scale !== undefined && !(c.scale >= 0.3 && c.scale <= 2.2)) errs.push(`scene ${i} karakter ${j}: scale di luar 0,3–2,2`);
      if (c.armNear && !ARMS.includes(c.armNear)) errs.push(`scene ${i} karakter ${j}: armNear tidak dikenal`);
      if (c.armFar && !ARMS.includes(c.armFar)) errs.push(`scene ${i} karakter ${j}: armFar tidak dikenal`);
    });
    (s.props ?? []).forEach((p, j) => {
      if (!PROP_IDS.includes(p.id)) errs.push(`scene ${i} prop ${j}: id tidak dikenal "${p.id}" (usulkan ke Paduka dulu)`);
      if (typeof p.x !== 'number' && !p.attach) errs.push(`scene ${i} prop ${j}: x wajib angka bila tanpa attach`);
      if (p.attach && !ATTACHES.includes(p.attach)) errs.push(`scene ${i} prop ${j}: attach tidak dikenal "${p.attach}"`);
      if (p.attach && (p.attachTo === undefined || !(s.characters ?? [])[p.attachTo]))
        errs.push(`scene ${i} prop ${j}: attachTo harus index karakter yang ada`);
      if (p.state && Object.values(p.state).some((v) => !['number', 'string', 'boolean'].includes(typeof v)))
        errs.push(`scene ${i} prop ${j}: state hanya number|string|boolean`);
    });
    (s.threats ?? []).forEach((th, j) => {
      if (typeof th.x !== 'number') errs.push(`scene ${i} ancaman ${j}: x wajib angka`);
      if (th.opacity !== undefined && !(th.opacity >= 0 && th.opacity <= 1))
        errs.push(`scene ${i} ancaman ${j}: opacity di luar 0–1`);
    });
  });
  if (total > 175) errs.push(`durasi total ${total} dtk > cap 175`);
  if (!Array.isArray(e.subtitles)) errs.push('subtitles wajib array');
  (e.subtitles ?? []).forEach((s, i) => {
    if (!s.text) errs.push(`subtitle ${i}: text kosong`);
    if (s.fromSec < 0 || s.durationSec <= 0) errs.push(`subtitle ${i}: timing tidak valid`);
    if (s.fromSec + s.durationSec > total + 0.01) errs.push(`subtitle ${i}: melewati durasi episode`);
  });
  return errs;
};

export const episodeDurationSec = (ep: EpisodeJson) =>
  ep.scenes.reduce((a, s) => a + s.durationSec, 0);
