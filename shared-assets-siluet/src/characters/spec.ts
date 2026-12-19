/* SPEK KARAKTER TERKUNCI (aturan Paduka 2026-12-19, audit Claude).
   Satu sumber: tiap tokoh dibuat SEKALI di sini, semua scene/video/agent
   import dari library. Dilarang gambar ulang tokoh di episode.
   Ukuran px = meter x PX_PER_M, konstanta SAMA dengan prop (269).
   Skala selalu seragam x=y; jangan diregangkan agar muat frame, atur kamera.
   Ubah spek = naikkan spec.version + kabari Paduka. */

export const PX_PER_M = 269;

export interface CharacterSpec {
  id: string;
  version: number;
  /** tinggi total meter (terkunci Paduka) */
  heightM: number;
  headHeightM: number;
  neckM: number;
  /** tebal badan profil (depan-belakang) meter */
  bodyThicknessM: number;
  shoulderM: number; // lebar bahu massa torso profil
  upperArmM: number;
  forearmHandM: number;
  thighM: number;
  shinM: number;
  ankleM: number;
  /** tinggi hem kain bawah dari tanah saat berdiri, meter */
  hemHeightM: number;
  cloth: 'sinjang' | 'sarung';
  headCover: 'sanggul' | 'kopiah';
  /** ciri siluet pembeda (identitas dari siluet, bukan detail wajah) */
  traits: string[];
  postureLeanDeg: number;
}

export const LARAS_SPEC: CharacterSpec = {
  id: 'laras',
  version: 1,
  heightM: 1.55,
  headHeightM: 0.22, // ~1/7 tinggi
  neckM: 0.06,
  bodyThicknessM: 0.24,
  shoulderM: 0.30,
  upperArmM: 0.28,
  forearmHandM: 0.26,
  thighM: 0.38,
  shinM: 0.38,
  ankleM: 0.08,
  hemHeightM: 0.34,
  cloth: 'sinjang',
  headCover: 'sanggul',
  traits: ['sanggul', 'anting', 'sinjang sebetis', 'bahu sempit', 'postur tegak'],
  postureLeanDeg: 2,
};

export const PAK_DARMA_SPEC: CharacterSpec = {
  id: 'pak-darma',
  version: 1,
  heightM: 1.68,
  headHeightM: 0.235, // ~1/7.15 tinggi
  neckM: 0.065,
  bodyThicknessM: 0.30,
  shoulderM: 0.38,
  upperArmM: 0.30,
  forearmHandM: 0.28,
  thighM: 0.415,
  shinM: 0.415,
  ankleM: 0.085,
  hemHeightM: 0.38,
  cloth: 'sarung',
  headCover: 'kopiah',
  traits: ['kopiah', 'jenggot', 'sarung sebetis', 'bahu lebar', 'sedikit membungkuk'],
  postureLeanDeg: 7,
};

export const CHARACTER_SPECS: Record<string, CharacterSpec> = {
  laras: LARAS_SPEC,
  'pak-darma': PAK_DARMA_SPEC,
};
export const CHARACTER_SPEC_IDS = Object.keys(CHARACTER_SPECS);

/** Tinggi px di skala dunia (kamera 1x). Scene TIDAK boleh override tinggi
    tokoh berspek; yang boleh diubah hanya skala kamera seragam. */
export const specHeightPx = (spec: CharacterSpec, cameraScale = 1) =>
  spec.heightM * PX_PER_M * cameraScale;
