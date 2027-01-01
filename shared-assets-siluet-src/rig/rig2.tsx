import React from 'react';
import {INK, RIM, lerp, clamp01, easeIO, Pt} from './rig';
import {CharacterSpec, PX_PER_M} from '../characters/spec';

/* RIG BERSPEK v1 (aturan Paduka 2026-12-19): tokoh = komponen berbagian
   pivot+panjang tetap di SEMUA pose; pose = preset sudut rotasi, bukan
   gambar ulang. Koordinat lokal METER, x ke depan, y ke atas dari tanah.
   Kain bawah (sinjang/sarung) bagian sendiri mengikuti paha/lutut.
   Menghadap kiri = flip komponen yang sama.
   API lama (Figure/PoseFigure/Character) tetap utuh untuk episode terjadwal;
   tokoh berspek aditif; verdict 0 Paduka 2026-12-19 ("pakai rig ini"),
   terintegrasi ke EpisodeFromJson lewat field JSON spec/cameraScale. */

export type SpecPose = 'berdiri' | 'jalan' | 'menunjuk' | 'bawa' | 'memanggil' | 'pegang-dua';
export const SPEC_POSES: SpecPose[] = ['berdiri', 'jalan', 'menunjuk', 'bawa', 'memanggil', 'pegang-dua'];

const D = Math.PI / 180;
type V = {x: number; y: number};
const add = (a: V, b: V): V => ({x: a.x + b.x, y: a.y + b.y});
const seg = (from: V, len: number, angDeg: number): V =>
  add(from, {x: len * Math.sin(angDeg * D), y: -len * Math.cos(angDeg * D)});

interface PoseAngles {
  leanDeg: number;
  nearUpper: number; nearFore: number; // sudut dari vertikal, + ke depan
  farUpper: number; farFore: number;
  nearHand: 'grip' | 'open' | 'free' | 'point';
  farHand: 'grip' | 'open' | 'free' | 'point';
  headTiltDeg: number;
}

const POSE_ANGLES: Record<Exclude<SpecPose, 'jalan'>, PoseAngles> = {
  'berdiri': {leanDeg: 0, nearUpper: 17, nearFore: 22, farUpper: -7, farFore: -2, nearHand: 'free', farHand: 'free', headTiltDeg: 0},
  'menunjuk': {leanDeg: 5, nearUpper: 82, nearFore: 88, farUpper: -10, farFore: -4, nearHand: 'point', farHand: 'free', headTiltDeg: -3},
  'bawa': {leanDeg: 3, nearUpper: 24, nearFore: 30, farUpper: -14, farFore: -6, nearHand: 'grip', farHand: 'free', headTiltDeg: 2},
  'memanggil': {leanDeg: -2, nearUpper: 128, nearFore: 142, farUpper: -8, farFore: -2, nearHand: 'open', farHand: 'free', headTiltDeg: -5},
  'pegang-dua': {leanDeg: 4, nearUpper: 52, nearFore: 66, farUpper: 38, farFore: 58, nearHand: 'grip', farHand: 'grip', headTiltDeg: 3},
};


/* ===== LIBRARY ACTION 2026-12-20 (perintah Paduka "library action juga") =====
   Pose+gerakan parameterized di rig berspek: pivot/panjang tetap, kaki
   manusia, cloth ikut lutut. progress 0..1 = awal->akhir action satu kali;
   phase = fase siklus (radian, dari jarak tempuh untuk jalan/lari);
   amplitude = pengali besar gerakan. Transisi: actionFrom+actionBlend. */
export type SpecAction =
  | 'jalan' | 'lari' | 'berhenti-mendadak' | 'duduk' | 'berdiri-dari-duduk'
  | 'jongkok' | 'berdiri-dari-jongkok' | 'menoleh-kiri' | 'menoleh-kanan' | 'menoleh-belakang'
  | 'mendongak' | 'menunduk' | 'meraih' | 'menggenggam' | 'melepas'
  | 'menunjuk' | 'melambai' | 'angkat-lampu' | 'diam-bernapas' | 'berdoa' | 'membungkuk-hormat' | 'jatuh'
  | 'merangkak' | 'naik-tangga' | 'membuka-pintu' | 'menutup-pintu'
  | 'menggendong' | 'mengendarai-motor' | 'mengayuh-sepeda' | 'mendayung-perahu'
  | 'memotret' | 'menelepon' | 'menangis' | 'terkejut-mundur' | 'jinjit'
  | 'menyeret-kaki' | 'sosok-diam-menatap' | 'melayang'
  | 'merayap-dinding' | 'merayap-langit-langit';
export const SPEC_ACTIONS: SpecAction[] = [
  'jalan', 'lari', 'berhenti-mendadak', 'duduk', 'berdiri-dari-duduk',
  'jongkok', 'berdiri-dari-jongkok', 'menoleh-kiri', 'menoleh-kanan', 'menoleh-belakang',
  'mendongak', 'menunduk', 'meraih', 'menggenggam', 'melepas',
  'menunjuk', 'melambai', 'angkat-lampu', 'diam-bernapas', 'berdoa', 'membungkuk-hormat', 'jatuh',
  'merangkak', 'naik-tangga', 'membuka-pintu', 'menutup-pintu',
  'menggendong', 'mengendarai-motor', 'mengayuh-sepeda', 'mendayung-perahu',
  'memotret', 'menelepon', 'menangis', 'terkejut-mundur', 'jinjit',
  'menyeret-kaki', 'sosok-diam-menatap', 'melayang',
  'merayap-dinding', 'merayap-langit-langit'];
export interface ActionState {
  action: SpecAction;
  /** 0..1 progres action satu kali (jatuh, buka pintu, berdiri, dll) */
  progress?: number;
  /** fase siklus radian; jalan/lari dari walkPhaseFromDistance */
  phase?: number;
  /** pengali amplitudo gerakan (default 1) */
  amplitude?: number;
}
interface ActionResolved {
  angles: Partial<PoseAngles>;
  hipDy: number; hipDx: number;
  nearAnkle?: V; farAnkle?: V; nearRoll: number; farRoll: number;
  rootRot: number; rootDy: number; headScaleX: number;
  walkStrideScale: number; walkLiftScale: number; armSwing: number;
  elbowBase: number; armNearBase: number; armFarBase: number; gait: string;
  /** 0..1 kain bawah terangkat mengikuti lutut (jongkok: betis+kaki terbaca) */
  clothLift: number;
}
const actBase = (): ActionResolved => ({
  angles: {}, hipDy: 0, hipDx: 0, nearRoll: 0, farRoll: 0,
  rootRot: 0, rootDy: 0, headScaleX: 1, walkStrideScale: 0, walkLiftScale: 1, armSwing: 0, clothLift: 0,
  elbowBase: 24, armNearBase: 0, armFarBase: 0, gait: 'jalan',
});

/* ===== GERAK HIDUP v5 (kritik Paduka 2026-12-28 "gerakannya haduhh") =====
   Akar kaku v4: lokomosi 0,12-0,33 m/s, telapak meluncur, ayun lengan
   seperempat siklus meleset, gestur pose ditahan beku, easing dobel,
   snap antar-beat. Perbaikan di rig: kurva gestur antisipasi ->
   overshoot halus -> settle, micro-life semua pose, gait per action
   dengan ekskursi kaki = 2*stance*step (telapak menapak diam). */
const easeOutCubic = (p: number) => 1 - Math.pow(1 - clamp01(p), 3);
const easeOutBack = (p: number, c1 = 0.9) => {
  const q = clamp01(p) - 1;
  return 1 + (c1 + 1) * q * q * q + c1 * q * q;
};
/** kurva gestur manusia: antisipasi mundur kecil, lalu overshoot+settle */
const gest = (p: number, over = 0.9) => {
  const q = clamp01(p);
  return q < 0.16 ? -0.07 * Math.sin(Math.PI * q / 0.16)
    : easeOutBack((q - 0.16) / 0.84, over);
};
const holdK = (p: number) => { // 0 sebelum tiba, 1 saat pose ditahan
  const q = clamp01((p - 0.72) / 0.28);
  return q * q * (3 - 2 * q);
};
/** gait lokomosi: stepM = panjang langkah, stance = fraksi siklus menapak */
export const GAIT: Record<string, {stepM: number; stance: number; liftM: number}> = {
  'jalan': {stepM: 0.62, stance: 0.58, liftM: 0.09},
  'lari': {stepM: 1.05, stance: 0.34, liftM: 0.20},
  'jinjit': {stepM: 0.36, stance: 0.62, liftM: 0.035},
  'menyeret-kaki': {stepM: 0.42, stance: 0.66, liftM: 0.02},
  'naik-tangga': {stepM: 0.45, stance: 0.60, liftM: 0.22},
  'merangkak': {stepM: 0.40, stance: 0.62, liftM: 0.05},
};

const resolveAction = (spec: CharacterSpec, st: ActionState, frame: number): ActionResolved => {
  const r = actBase();
  const p = clamp01(st.progress ?? 1);
  const e = easeIO(p);
  const ph = st.phase ?? 0;
  const amp = st.amplitude ?? 1;
  const t = frame / 30;
  const A = r.angles;
  const ank = spec.ankleM;
  switch (st.action) {
    case 'jalan':
      r.walkStrideScale = 1; r.gait = 'jalan'; r.armSwing = 24 * amp;
      r.elbowBase = 24; A.leanDeg = 5; break;
    case 'lari':
      r.walkStrideScale = 1; r.gait = 'lari'; r.armSwing = 40 * amp;
      r.elbowBase = 58; A.leanDeg = 14; A.headTiltDeg = -5;
      r.hipDy = 0.035 + 0.045 * Math.abs(Math.sin(ph)); break;
    case 'berhenti-mendadak': {
      // rem mendadak: badan terlempar ke belakang, lengan mengerem,
      // lalu pulih sebagian (tidak menahan pose rem selamanya)
      const k = p < 0.42 ? easeOutCubic(p / 0.42)
        : lerp(1, 0.42, easeIO((p - 0.42) / 0.58));
      const step = Math.sin(Math.PI * clamp01(p / 0.5));
      A.leanDeg = -14 * k * amp; A.nearUpper = 17 + 44 * k; A.nearFore = 22 + 48 * k;
      A.farUpper = -7 - 46 * k; A.farFore = -2 - 40 * k;
      A.nearHand = 'open'; A.farHand = 'open'; A.headTiltDeg = 8 * k;
      r.hipDy = -0.075 * k; r.hipDx = -0.07 * k;
      r.nearAnkle = {x: lerp(0.07, 0.32, easeOutCubic(p)), y: ank + step * 0.05};
      r.farAnkle = {x: lerp(-0.09, -0.26, easeOutCubic(p)), y: ank};
      r.nearRoll = -9 * k; break;
    }
    case 'duduk':
      r.hipDy = -0.38; A.leanDeg = 6;
      A.nearUpper = 34; A.nearFore = 48; A.farUpper = 26; A.farFore = 44;
      A.nearHand = 'free'; A.farHand = 'free';
      r.nearAnkle = {x: 0.34, y: ank}; r.farAnkle = {x: 0.26, y: ank}; break;
    case 'berdiri-dari-duduk': {
      const d = resolveAction(spec, {action: 'duduk'}, frame);
      r.hipDy = d.hipDy * (1 - e); A.leanDeg = lerp(26, 0, e);
      A.nearUpper = lerp(48, 17, e); A.nearFore = lerp(30, 22, e);
      A.farUpper = lerp(40, -7, e); A.farFore = lerp(26, -2, e);
      r.hipDx = lerp(0.1, 0, e) * Math.sin(Math.PI * Math.min(1, p * 1.2));
      r.nearAnkle = {x: lerp(0.34, 0.07, e), y: ank};
      r.farAnkle = {x: lerp(0.26, -0.09, e), y: ank}; break;
    }
    case 'jongkok': {
      // JONGKOK MANUSIAWI (kritik Paduka 2026-12-20 "jongkok kok gitu"):
      // kedua kaki rapat di bawah pinggul (bukan selangkah depan-belakang
      // yang bikin satu lutut naik satu lutut menyentuh tanah), pinggul
      // turun KE BELAKANG dekat tumit, lutut menekuk ke depan searah jari
      // kaki, tumit menapak, punggung condong, lengan tersampir di lutut
      // (lengan atas miring turun ke depan, lengan bawah jatuh ke lutut).
      // Napas hidup kecil supaya jongkok lama tidak membeku.
      const breath = Math.sin(t * 1.9) * 0.008;
      const depth = p >= 1 ? 1 : gest(p, 0.55);
      r.hipDy = -0.46 * amp * depth + breath; r.hipDx = -0.09 * depth;
      A.leanDeg = 19 * depth + Math.sin(t * 1.9) * 1.4;
      A.nearUpper = lerp(17, 60, depth) + Math.sin(t * 1.9 + 0.6) * 2;
      A.nearFore = lerp(22, -10, depth);
      A.nearHand = 'open';
      A.farUpper = lerp(-7, 54, depth) + Math.sin(t * 1.9 + 2.2) * 2;
      A.farFore = lerp(-2, -4, depth);
      A.farHand = 'open';
      A.headTiltDeg = -13 * depth + Math.sin(t * 0.7) * 2;
      r.nearAnkle = {x: 0.05, y: ank}; r.farAnkle = {x: -0.03, y: ank};
      r.nearRoll = 2; r.farRoll = 2; r.clothLift = 1; break;
    }
    case 'berdiri-dari-jongkok': {
      // bangkit dari jongkok dalam satu action ber-progress (jendela waktu
      // diatur episode, jangan direntangkan sepanjang scene = slow motion)
      const j = resolveAction(spec, {action: 'jongkok', progress: 1}, frame);
      // antisipasi condong ke depan dulu, bangkit, settle di atas
      const rise = gest(clamp01((p - 0.14) / 0.86), 0.65);
      const antiLean = Math.sin(Math.PI * clamp01(p / 0.3)) * 9 * (1 - clamp01(p / 0.5));
      r.hipDy = j.hipDy * (1 - rise); r.hipDx = j.hipDx * (1 - rise) + 0.05 * antiLean / 9;
      r.clothLift = 1 - clamp01(rise);
      A.leanDeg = lerp(19, 0, clamp01(rise)) + antiLean;
      const e2 = clamp01(rise);
      A.nearUpper = lerp(60, 17, e2); A.nearFore = lerp(-10, 22, e2);
      A.farUpper = lerp(54, -7, e2); A.farFore = lerp(-4, -2, e2);
      A.nearHand = 'open'; A.farHand = 'free';
      A.headTiltDeg = lerp(-13, 0, e2);
      r.nearAnkle = {x: lerp(0.05, 0.07, e2), y: ank};
      r.farAnkle = {x: lerp(-0.03, -0.09, e2), y: ank};
      r.nearRoll = lerp(2, 0, e2); r.farRoll = lerp(2, 0, e2); break;
    }
    case 'menoleh-kiri': {
      // kepala memimpin, bahu/badan menyusul terlambat (bukan serempak)
      const hk = gest(Math.min(1, p * 1.3), 0.7);
      const bk = easeIO(clamp01((p - 0.2) / 0.8));
      A.headTiltDeg = 5 * hk; r.headScaleX = lerp(1, 0.45, hk); A.leanDeg = -4 * bk;
      A.nearUpper = lerp(17, 6, bk); A.farUpper = lerp(-7, -16, bk); break;
    }
    case 'menoleh-kanan': {
      const hk = gest(Math.min(1, p * 1.3), 0.7);
      const bk = easeIO(clamp01((p - 0.2) / 0.8));
      A.headTiltDeg = -5 * hk; r.headScaleX = lerp(1, 1.12, hk); A.leanDeg = 5 * bk;
      A.nearUpper = lerp(17, 32, bk); A.nearFore = lerp(22, 34, bk); break;
    }
    case 'menoleh-belakang': {
      const hk = gest(Math.min(1, p * 1.3), 0.8);
      const bk = easeIO(clamp01((p - 0.22) / 0.78));
      A.headTiltDeg = 7 * hk; r.headScaleX = lerp(1, -0.88, hk); A.leanDeg = -7 * bk;
      A.nearUpper = lerp(17, -28, bk); A.nearFore = lerp(22, -18, bk);
      A.farUpper = lerp(-7, 24, bk); A.farFore = lerp(-2, 28, bk);
      r.hipDx = -0.03 * bk; break;
    }
    case 'mendongak': {
      const k = gest(p, 0.7);
      A.headTiltDeg = -27 * k * amp; A.leanDeg = -6 * k;
      A.nearUpper = lerp(17, 26, k); A.farUpper = lerp(-7, 14, k);
      r.hipDy = 0.012 * k; break;
    }
    case 'menunduk': {
      // tunduk + angguk kecil settle, lengan menggantung lemas
      const k = gest(p, 0.8);
      const nod = Math.sin(clamp01((p - 0.55) / 0.45) * Math.PI * 2) * 3.5 * holdK(p);
      A.headTiltDeg = 30 * k * amp + nod; A.leanDeg = 13 * k;
      A.nearUpper = lerp(17, 7, k); A.nearFore = lerp(22, 14, k);
      A.farUpper = lerp(-7, -5, k); A.farFore = lerp(-2, 4, k);
      r.hipDy = -0.025 * k; break;
    }
    case 'meraih': {
      // antisipasi tarik mundur -> raih overshoot -> tahan bergetar halus;
      // kaki dekat melangkah kecil, lengan jauh counter-balance
      const k = gest(p, 1.0);
      const tremor = Math.sin(t * 7.1) * 1.3 * holdK(p);
      A.leanDeg = 10 * k; A.nearUpper = lerp(17, 78, k) + tremor;
      A.nearFore = lerp(22, 90, k) + tremor * 1.4;
      A.nearHand = p > 0.8 ? 'grip' : 'open'; A.headTiltDeg = -7 * k;
      A.farUpper = lerp(-7, -24, k); A.farFore = lerp(-2, -14, k);
      r.hipDx = 0.075 * k; r.hipDy = -0.02 * Math.abs(k);
      r.nearAnkle = {x: lerp(0.07, 0.22, easeOutCubic(p)),
        y: ank + Math.sin(Math.PI * clamp01(p)) * 0.035};
      r.farAnkle = {x: lerp(-0.09, -0.17, easeOutCubic(p)), y: ank}; break;
    }
    case 'menggenggam': {
      const k = gest(p, 0.8);
      A.nearUpper = lerp(17, 56, k); A.nearFore = lerp(22, 74, k);
      A.nearHand = p > 0.5 ? 'grip' : 'open';
      A.farUpper = lerp(-7, 40, k); A.farFore = lerp(-2, 62, k);
      A.farHand = p > 0.5 ? 'grip' : 'open';
      A.leanDeg = 7 * k; A.headTiltDeg = 9 * k; r.hipDy = -0.02 * k; break;
    }
    case 'melepas': {
      // lepas dengan flick pergelangan lalu lengan jatuh lemas berayun
      const k = easeOutCubic(p);
      const flick = Math.sin(Math.PI * clamp01((p - 0.3) / 0.4)) * 14;
      const sway = Math.sin(t * 3.4) * 3 * holdK(p);
      A.nearUpper = lerp(56, 16, k) + sway; A.nearFore = lerp(74, 24, k) + flick;
      A.nearHand = p < 0.38 ? 'grip' : 'open';
      A.farUpper = lerp(40, -8, k) - sway; A.farFore = lerp(62, -2, k) + flick * 0.6;
      A.farHand = p < 0.38 ? 'grip' : 'open';
      A.leanDeg = lerp(7, 1, k); A.headTiltDeg = lerp(9, 0, k); break;
    }
    case 'menunjuk': {
      // tunjuk: antisipasi -> tusuk overshoot -> jab penekanan kecil,
      // bukan lengan lurus ditahan beku; kaki melangkah, badan ikut
      const k = gest(p, 1.15);
      const jab = Math.sin(clamp01((p - 0.7) / 0.3) * Math.PI * 2.2) * 3.2 * holdK(p);
      A.leanDeg = 6 * k; A.nearUpper = lerp(17, 74, k) + jab;
      A.nearFore = lerp(22, 84, k) + jab * 1.3; A.nearHand = 'point';
      A.farUpper = lerp(-7, -18, k); A.farFore = lerp(-2, -8, k);
      A.headTiltDeg = -4 * k; r.hipDx = 0.045 * k;
      r.nearAnkle = {x: lerp(0.07, 0.17, easeOutCubic(p)),
        y: ank + Math.sin(Math.PI * clamp01(p)) * 0.03};
      r.farAnkle = {x: lerp(-0.09, -0.16, easeOutCubic(p)), y: ank}; break;
    }
    case 'melambai': {
      // lambaian hidup: envelope naik-turun, bahu+siku lag, badan ikut
      // bergoyang, tumit memantul kecil — bukan wiper robot
      const env = Math.pow(Math.sin(Math.PI * clamp01(p)), 0.65);
      const w = Math.sin(t * 6.1) * 25 * amp * env;
      A.nearUpper = lerp(17, 132, env) + Math.sin(t * 6.1 - 0.75) * 10 * amp * env;
      A.nearFore = lerp(22, 149, env) + w; A.nearHand = 'open';
      A.farUpper = lerp(-7, -20, env); A.farFore = lerp(-2, -10, env);
      A.headTiltDeg = -6 * env + Math.sin(t * 6.1 - 0.4) * 2.4 * env;
      A.leanDeg = -3.5 * env + Math.sin(t * 6.1 - 0.5) * 2.6 * env;
      r.hipDy = Math.abs(Math.sin(t * 6.1)) * 0.014 * env;
      r.hipDx = Math.sin(t * 3.05) * 0.02 * env; break;
    }
    case 'angkat-lampu': {
      // angkat obor/lampu: antisipasi turun -> angkat overshoot -> tahan
      // dengan goyang obor + tremor tangan (api hidup, bukan tiang beku).
      // progress negatif arah (turun) juga didukung via lerp yang sama.
      const k = gest(p, 0.75);
      const sway = (Math.sin(t * 2.3) * 2.2 + Math.sin(t * 6.7) * 0.9) * holdK(p);
      A.nearUpper = lerp(24, 122, k) + sway; A.nearFore = lerp(30, 138, k) + sway * 1.5;
      A.nearHand = 'grip'; A.farUpper = lerp(-14, -22, k); A.farFore = lerp(-6, -12, k);
      A.leanDeg = lerp(3, -3, k); A.headTiltDeg = lerp(2, -10, k);
      r.hipDx = lerp(0, -0.035, k); r.hipDy = 0.014 * Math.abs(k);
      r.nearAnkle = {x: lerp(0.07, 0.17, easeOutCubic(p)),
        y: ank + Math.sin(Math.PI * clamp01(p)) * 0.025};
      r.farAnkle = {x: lerp(-0.09, -0.19, easeOutCubic(p)), y: ank}; break;
    }
    case 'diam-bernapas': {
      // diam hidup penuh: napas dada, goyang berat badan antar kaki,
      // kepala sesekali menoleh mikro, lengan berayun lag napas.
      // Fase per tokoh ditambah overlay di computeSkeleton (seed spek).
      const br = Math.sin(t * 1.85);
      A.leanDeg = br * 1.5;
      A.nearUpper = 17 + Math.sin(t * 1.85 + 0.55) * 2.8;
      A.nearFore = 22 + Math.sin(t * 1.85 + 1.0) * 3.4;
      A.farUpper = -7 + Math.sin(t * 1.85 + 2.4) * 2.8;
      A.farFore = -2 + Math.sin(t * 1.85 + 2.9) * 3.4;
      A.headTiltDeg = Math.sin(t * 0.62) * 3.2 + br * 0.8;
      r.hipDy = br * 0.007; r.hipDx = Math.sin(t * 0.5) * 0.016; break;
    }
    case 'berdoa':
      A.nearUpper = 30; A.nearFore = 126; A.farUpper = 22; A.farFore = 120;
      A.nearHand = 'open'; A.farHand = 'open';
      A.headTiltDeg = 16 * e; A.leanDeg = 7 * e; break;
    case 'membungkuk-hormat':
      A.leanDeg = 42 * e * amp; A.headTiltDeg = 18 * e;
      A.nearUpper = 6; A.nearFore = 10; A.farUpper = -2; A.farFore = 2;
      r.hipDx = -0.09 * e; break;
    case 'jatuh': {
      const k = Math.pow(e, 1.6);
      r.rootRot = -82 * k; r.rootDy = 0.02 * k;
      A.nearUpper = lerp(17, 118, Math.sin(Math.PI * Math.min(1, p * 1.3)));
      A.farUpper = lerp(-7, -64, k); A.nearFore = 96; A.farFore = -40;
      A.nearHand = 'open'; A.farHand = 'open'; A.headTiltDeg = -14 * k;
      r.nearAnkle = {x: lerp(0.07, 0.24, k), y: ank};
      r.farAnkle = {x: lerp(-0.09, -0.2, k), y: ank}; break;
    }
    case 'merangkak': {
      const c = Math.sin(ph || t * 4.4);
      r.rootRot = -68; r.rootDy = 0.34;
      A.leanDeg = 8; A.headTiltDeg = -22;
      A.nearUpper = 62 + c * 34 * amp; A.nearFore = 58 + c * 30 * amp;
      A.farUpper = 62 - c * 34 * amp; A.farFore = 58 - c * 30 * amp;
      A.nearHand = 'open'; A.farHand = 'open';
      r.hipDy = -0.06 + Math.abs(c) * 0.03;
      r.nearAnkle = {x: -0.34 + c * 0.16, y: ank + Math.max(0, c) * 0.07};
      r.farAnkle = {x: -0.34 - c * 0.16, y: ank + Math.max(0, -c) * 0.07}; break;
    }
    case 'naik-tangga': {
      const c = Math.sin(ph);
      r.walkStrideScale = 1; r.gait = 'naik-tangga'; r.armSwing = 18 * amp;
      A.leanDeg = 11; A.headTiltDeg = 6;
      r.hipDy = 0.05 + 0.045 * Math.abs(c); break;
    }
    case 'membuka-pintu':
    case 'menutup-pintu': {
      const open = st.action === 'membuka-pintu' ? e : 1 - e;
      A.nearUpper = lerp(72, 34, open); A.nearFore = lerp(78, 30, open);
      A.nearHand = 'grip'; A.leanDeg = lerp(4, 9, open);
      A.headTiltDeg = lerp(0, -7, open); r.hipDx = lerp(0, 0.1, open);
      r.nearAnkle = {x: lerp(0.1, 0.26, open), y: ank};
      r.farAnkle = {x: -0.14, y: ank}; break;
    }
    case 'menggendong':
      A.nearUpper = 46; A.nearFore = 96; A.farUpper = 38; A.farFore = 92;
      A.nearHand = 'grip'; A.farHand = 'grip';
      A.leanDeg = -4 + Math.sin(t * 1.9) * 2.2 * amp; A.headTiltDeg = 12;
      r.hipDy = Math.sin(t * 1.9) * 0.012; break;
    case 'mengendarai-motor':
      r.hipDy = -0.3; A.leanDeg = 12;
      A.nearUpper = 58; A.nearFore = 66; A.farUpper = 50; A.farFore = 60;
      A.nearHand = 'grip'; A.farHand = 'grip'; A.headTiltDeg = -4;
      r.nearAnkle = {x: 0.3, y: ank + 0.16}; r.farAnkle = {x: 0.22, y: ank + 0.16};
      r.nearRoll = -6; r.farRoll = -6; break;
    case 'mengayuh-sepeda': {
      r.hipDy = -0.26; A.leanDeg = 18;
      A.nearUpper = 62; A.nearFore = 70; A.farUpper = 54; A.farFore = 64;
      A.nearHand = 'grip'; A.farHand = 'grip';
      const c = ph || t * 5.2;
      r.nearAnkle = {x: 0.18 + Math.cos(c) * 0.17, y: ank + 0.2 + Math.sin(c) * 0.17};
      r.farAnkle = {x: 0.18 - Math.cos(c) * 0.17, y: ank + 0.2 - Math.sin(c) * 0.17};
      r.nearRoll = Math.cos(c) * 12; r.farRoll = -Math.cos(c) * 12; break;
    }
    case 'mendayung-perahu': {
      const c = Math.sin(ph || t * 2.6);
      r.hipDy = -0.34; A.leanDeg = 8 + c * 13 * amp;
      A.nearUpper = 66 + c * 26; A.nearFore = 74 + c * 22;
      A.farUpper = 58 + c * 26; A.farFore = 68 + c * 22;
      A.nearHand = 'grip'; A.farHand = 'grip'; A.headTiltDeg = 4;
      r.nearAnkle = {x: 0.42, y: ank + 0.05}; r.farAnkle = {x: 0.34, y: ank + 0.05}; break;
    }
    case 'memotret':
      A.nearUpper = 58; A.nearFore = 148; A.farUpper = 50; A.farFore = 142;
      A.nearHand = 'grip'; A.farHand = 'grip';
      A.headTiltDeg = -3; A.leanDeg = 3;
      r.nearAnkle = {x: 0.16, y: ank}; r.farAnkle = {x: -0.16, y: ank}; break;
    case 'menelepon':
      A.nearUpper = 24; A.nearFore = 164; A.nearHand = 'grip';
      A.headTiltDeg = 9; A.leanDeg = 3 + Math.sin(t * 1.4) * 1.6;
      A.farUpper = -8; A.farFore = -2; break;
    case 'menangis': {
      const shake = Math.sin(t * 13) * 2.4 * amp;
      A.nearUpper = 44; A.nearFore = 152; A.farUpper = 36; A.farFore = 146;
      A.nearHand = 'open'; A.farHand = 'open';
      A.headTiltDeg = 26 + shake; A.leanDeg = 14;
      r.hipDy = -0.03 + Math.abs(Math.sin(t * 6.5)) * 0.014; break;
    }
    case 'terkejut-mundur': {
      // kaget manusia: jongkok antisipasi sepersekian -> terlempar
      // mundur dengan LANGKAH kaki jauh terangkat -> settle bergetar.
      const crouch = Math.sin(Math.PI * clamp01(p / 0.22)) * (1 - clamp01((p - 0.1) / 0.3));
      const k = gest(clamp01((p - 0.1) / 0.9), 1.25);
      const tremor = Math.sin(t * 9.3) * 1.1 * holdK(p);
      A.leanDeg = 7 * crouch - 17 * k;
      A.nearUpper = lerp(17, 82, k) + tremor; A.nearFore = lerp(22, 104, k) + tremor;
      A.farUpper = lerp(-7, 72, k) - tremor; A.farFore = lerp(-2, 96, k);
      A.nearHand = 'open'; A.farHand = 'open'; A.headTiltDeg = -13 * k + 4 * crouch;
      r.hipDx = -0.17 * k; r.hipDy = -0.055 * Math.abs(k) - 0.035 * crouch;
      r.nearAnkle = {x: lerp(0.07, -0.04, easeOutCubic(p)),
        y: ank + Math.sin(Math.PI * clamp01((p - 0.35) / 0.6)) * 0.03};
      r.farAnkle = {x: lerp(-0.09, -0.40, easeOutCubic(p)),
        y: ank + Math.sin(Math.PI * clamp01((p - 0.08) / 0.62)) * 0.075}; break;
    }
    case 'jinjit':
      // jinjit hati-hati: langkah pendek, lengan terangkat menyeimbang
      // (base offset, tetap berayun berlawanan kaki), badan condong
      r.walkStrideScale = 1; r.gait = 'jinjit'; r.armSwing = 15 * amp;
      r.elbowBase = 34; r.armNearBase = 26; r.armFarBase = -24;
      A.leanDeg = 8; A.headTiltDeg = 7; r.hipDy = 0.07; break;
    case 'menyeret-kaki':
      r.walkStrideScale = 1; r.gait = 'menyeret-kaki'; r.armSwing = 11 * amp;
      r.elbowBase = 18; A.leanDeg = 10; A.headTiltDeg = 15; r.hipDy = -0.035; break;
    case 'sosok-diam-menatap':
      A.nearUpper = 4; A.nearFore = 6; A.farUpper = -3; A.farFore = 0;
      A.nearHand = 'free'; A.farHand = 'free';
      A.headTiltDeg = -6 + Math.sin(t * 0.5) * 1.6; A.leanDeg = 1;
      r.nearAnkle = {x: 0.05, y: ank}; r.farAnkle = {x: -0.06, y: ank}; break;
    case 'melayang': {
      r.rootDy = 0.34 * amp + Math.sin(t * 1.25) * 0.05;
      A.nearUpper = 26 + Math.sin(t * 1.25) * 7; A.nearFore = 34;
      A.farUpper = -18 - Math.sin(t * 1.25) * 7; A.farFore = -10;
      A.headTiltDeg = 10; A.leanDeg = 3;
      r.nearAnkle = {x: 0.1, y: ank + 0.06 + Math.sin(t * 1.7) * 0.03};
      r.farAnkle = {x: -0.12, y: ank + 0.1 + Math.cos(t * 1.5) * 0.03};
      r.nearRoll = 26; r.farRoll = 30; break;
    }
    case 'merayap-dinding': {
      const c = Math.sin(ph || t * 3.4);
      r.rootRot = 16; r.rootDy = 0.85;
      A.nearUpper = 132 + c * 36 * amp; A.nearFore = 126 + c * 30 * amp;
      A.farUpper = 132 - c * 36 * amp; A.farFore = 126 - c * 30 * amp;
      A.nearHand = 'open'; A.farHand = 'open'; A.headTiltDeg = -18;
      r.nearAnkle = {x: -0.3 + c * 0.18, y: ank + 0.12};
      r.farAnkle = {x: -0.3 - c * 0.18, y: ank + 0.12}; break;
    }
    case 'merayap-langit-langit': {
      const c = Math.sin(ph || t * 3.1);
      r.rootRot = 178; r.rootDy = 1.62;
      A.nearUpper = 128 + c * 38 * amp; A.nearFore = 120 + c * 32 * amp;
      A.farUpper = 128 - c * 38 * amp; A.farFore = 120 - c * 32 * amp;
      A.nearHand = 'open'; A.farHand = 'open'; A.headTiltDeg = 22;
      r.nearAnkle = {x: -0.32 + c * 0.2, y: ank + 0.14};
      r.farAnkle = {x: -0.32 - c * 0.2, y: ank + 0.14}; break;
    }
  }
  return r;
};

/* Target kaki jalan meter: stance menapak mundur relatif badan (telapak
   tidak meluncur), swing terangkat. Fase dari jarak tempuh. */
export const walkPhaseFromDistance = (distM: number, stepM = 0.62) =>
  (distM / stepM) * Math.PI; // satu siklus penuh (2 langkah) = 2*stepM

/* Ekskursi kaki stance = 2*stance*stepM persis jarak tempuh badan
   selama stance -> telapak menapak DIAM di dunia (v4 meluncur 0,10-
   0,38 m/langkah karena ekskursi tidak sama tempuh stance). */
const footTargetM = (phase: number, leg: 0 | 1, excursionM: number,
  liftM = 0.09, stanceR = 0.58) => {
  const s = (((phase / (2 * Math.PI) + leg * 0.5) % 1) + 1) % 1;
  const lift = liftM, strideM = excursionM;
  let fx: number, fy = 0, roll = 0;
  if (s < stanceR) {
    const q = s / stanceR;
    fx = lerp(strideM / 2, -strideM / 2, q);
    roll = q < 0.18 ? lerp(-9, 0, q / 0.18) : q > 0.78 ? lerp(0, 13, (q - 0.78) / 0.22) : 0;
    fy = q > 0.85 ? -(q - 0.85) / 0.15 * 0.025 : 0;
  } else {
    const q = (s - stanceR) / (1 - stanceR);
    fx = lerp(-strideM / 2, strideM / 2, easeIO(q));
    fy = Math.sin(Math.PI * Math.pow(q, 0.85)) * lift;
    roll = lerp(13, -9, easeIO(q));
  }
  return {x: fx, y: fy, roll};
};

export interface Skeleton {
  hip: V; shoulder: V; neckTop: V;
  nearSh: V; farSh: V;
  nearElb: V; nearHandPt: V; farElb: V; farHandPt: V;
  nearHip: V; farHip: V; nearKnee: V; farKnee: V; nearAnkle: V; farAnkle: V;
  nearRoll: number; farRoll: number;
  angles: PoseAngles;
  rootRot: number; rootDy: number; headScaleX: number; clothLift: number;
}

export const computeSkeleton = (
  spec: CharacterSpec, pose: SpecPose, walkPhase = 0, frame = 0,
  action?: ActionState,
): Skeleton => {
  const act = action ? resolveAction(spec, action, frame) : null;
  const t = frame / 30;
  const hipY0 = spec.ankleM + spec.shinM + spec.thighM;
  const walking = pose === 'jalan' || (act !== null && act.walkStrideScale > 0);
  const seed = [...spec.id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 17;
  // bob: terendah saat kaki menapak (phase 0/pi), tertinggi tengah stance
  const bob = walking ? -0.02 * Math.cos(2 * walkPhase)
    : Math.sin(t * 1.85 + seed) * 0.005;
  const hip: V = {x: (walking ? 0.022 * Math.sin(walkPhase)
      : Math.sin(t * 0.5 + seed * 1.3) * 0.011) + (act?.hipDx ?? 0),
    y: hipY0 - 0.02 + bob + (act?.hipDy ?? 0)};
  let angles: PoseAngles;
  if (walking) {
    // lengan BERLAWANAN kaki se sisi: kaki near depan (phase 0) ->
    // lengan near belakang penuh (-cos), siku menekuk lebih saat
    // lengan ke depan; bahu counter-rotation, kepala menstabilkan.
    const ampSw = act && act.armSwing > 0 ? act.armSwing : 24;
    const elbow = act?.elbowBase ?? 24;
    const cph = Math.cos(walkPhase);
    const nearUp = (act?.armNearBase ?? 0) - ampSw * cph;
    const farUp = (act?.armFarBase ?? 0) + ampSw * cph;
    angles = {
      leanDeg: 5 + 1.6 * Math.sin(2 * walkPhase),
      nearUpper: nearUp, nearFore: nearUp + elbow - 11 * cph,
      farUpper: farUp, farFore: farUp + elbow + 11 * cph,
      nearHand: 'free', farHand: 'free',
      headTiltDeg: -1.8 * Math.sin(2 * walkPhase + 0.6),
    };
  } else {
    angles = {...POSE_ANGLES[pose]};
  }
  if (act) angles = {...angles, ...act.angles};
  // MICRO-LIFE overlay: tidak ada pose beku. Napas, goyang berat,
  // kepala mikro — fase beda per tokoh supaya tidak serempak.
  // Sosok hantu disengaja nyaris diam (ancaman), lokomosi cukup kecil.
  const ghost = action?.action === 'sosok-diam-menatap';
  if (!ghost) {
    const k = walking ? 0.35 : 1;
    const br = Math.sin(t * 1.85 + seed);
    angles.leanDeg += br * 0.85 * k;
    angles.headTiltDeg += (Math.sin(t * 0.66 + seed * 1.7) * 1.7 + br * 0.5) * k;
    angles.nearUpper += Math.sin(t * 1.85 + seed + 0.55) * 1.7 * k;
    angles.nearFore += Math.sin(t * 1.85 + seed + 1.05) * 2.1 * k;
    angles.farUpper += Math.sin(t * 1.85 + seed + 2.5) * 1.7 * k;
    angles.farFore += Math.sin(t * 1.85 + seed + 3.0) * 2.1 * k;
  }
  const lean = (spec.postureLeanDeg + angles.leanDeg) * D;
  const torsoLen = spec.heightM - spec.headHeightM - spec.neckM - hipY0 + 0.02;
  const shoulder: V = add(hip, {x: Math.sin(lean) * torsoLen, y: Math.cos(lean) * torsoLen});
  const neckTop: V = add(shoulder, {x: Math.sin(lean) * spec.neckM, y: Math.cos(lean) * spec.neckM});
  const shSway = walking ? 0.02 * Math.sin(walkPhase) : Math.sin(t * 0.5 + seed) * 0.006;
  const nearSh: V = add(shoulder, {x: 0.065 - shSway, y: -0.02});
  const farSh: V = add(shoulder, {x: -0.045 + shSway, y: -0.03});
  const nearElb = seg(nearSh, spec.upperArmM, angles.nearUpper);
  const nearHandPt = seg(nearElb, spec.forearmHandM, angles.nearFore);
  const farElb = seg(farSh, spec.upperArmM, angles.farUpper);
  const farHandPt = seg(farElb, spec.forearmHandM, angles.farFore);
  const nearHip: V = add(hip, {x: 0.035, y: 0});
  const farHip: V = add(hip, {x: -0.045, y: -0.01});
  let nearAnkle: V, farAnkle: V, nearRoll = 0, farRoll = 0;
  if (walking) {
    const gait = GAIT[act?.gait ?? 'jalan'] ?? GAIT['jalan'];
    const step = gait.stepM * (spec.heightM / 1.6);
    const excursion = 2 * gait.stance * step;
    const lift = gait.liftM * (spec.heightM / 1.6);
    const fn = footTargetM(walkPhase, 0, excursion, lift, gait.stance);
    const ff = footTargetM(walkPhase, 1, excursion, lift, gait.stance);
    nearAnkle = {x: fn.x, y: spec.ankleM + fn.y};
    farAnkle = {x: ff.x, y: spec.ankleM + ff.y};
    nearRoll = fn.roll; farRoll = ff.roll;
  } else if (pose === 'menunjuk') {
    nearAnkle = {x: 0.13, y: spec.ankleM}; farAnkle = {x: -0.15, y: spec.ankleM};
  } else {
    nearAnkle = {x: 0.07, y: spec.ankleM}; farAnkle = {x: -0.09, y: spec.ankleM};
  }
  if (act?.nearAnkle) { nearAnkle = act.nearAnkle; nearRoll = act.nearRoll; }
  if (act?.farAnkle) { farAnkle = act.farAnkle; farRoll = act.farRoll; }
  if (action?.action === 'jinjit') { nearRoll = 34; farRoll = 34; }
  // IK lutut ke depan satuan METER (ik() rig lama satuan px, clamp-nya
  // merusak skala meter — jangan dipakai di sini)
  const kneeOf = (hp: V, an: V): V => {
    const dx = an.x - hp.x, dy = an.y - hp.y;
    const raw = Math.hypot(dx, dy) || 0.001;
    const d = Math.max(0.02, Math.min(spec.thighM + spec.shinM - 0.004, raw));
    const ux = dx / raw, uy = dy / raw;
    const along = (spec.thighM ** 2 - spec.shinM ** 2 + d ** 2) / (2 * d);
    const h = Math.sqrt(Math.max(0, spec.thighM ** 2 - along ** 2));
    // tegak lurus arah lutut ke depan (+x) untuk tungkai turun y-atas: (-uy, ux)
    return {x: hp.x + ux * along - uy * h, y: hp.y + uy * along + ux * h};
  };
  return {
    hip, shoulder, neckTop, nearSh, farSh, nearElb, nearHandPt, farElb, farHandPt,
    nearHip, farHip, nearKnee: kneeOf(nearHip, nearAnkle), farKnee: kneeOf(farHip, farAnkle),
    nearAnkle, farAnkle, nearRoll, farRoll, angles,
    rootRot: act?.rootRot ?? 0, rootDy: act?.rootDy ?? 0,
    headScaleX: act?.headScaleX ?? 1, clothLift: act?.clothLift ?? 0,
  };
};

/** Blend dua skeleton (transisi antar-action/pose halus, t 0..1). */
export const blendSkeleton = (a: Skeleton, b: Skeleton, t: number): Skeleton => {
  const k = easeIO(clamp01(t));
  const lv = (u: V, v: V): V => ({x: lerp(u.x, v.x, k), y: lerp(u.y, v.y, k)});
  const la = (x: number, y: number) => lerp(x, y, k);
  return {
    hip: lv(a.hip, b.hip), shoulder: lv(a.shoulder, b.shoulder), neckTop: lv(a.neckTop, b.neckTop),
    nearSh: lv(a.nearSh, b.nearSh), farSh: lv(a.farSh, b.farSh),
    nearElb: lv(a.nearElb, b.nearElb), nearHandPt: lv(a.nearHandPt, b.nearHandPt),
    farElb: lv(a.farElb, b.farElb), farHandPt: lv(a.farHandPt, b.farHandPt),
    nearHip: lv(a.nearHip, b.nearHip), farHip: lv(a.farHip, b.farHip),
    nearKnee: lv(a.nearKnee, b.nearKnee), farKnee: lv(a.farKnee, b.farKnee),
    nearAnkle: lv(a.nearAnkle, b.nearAnkle), farAnkle: lv(a.farAnkle, b.farAnkle),
    nearRoll: la(a.nearRoll, b.nearRoll), farRoll: la(a.farRoll, b.farRoll),
    angles: {
      leanDeg: la(a.angles.leanDeg, b.angles.leanDeg),
      nearUpper: la(a.angles.nearUpper, b.angles.nearUpper),
      nearFore: la(a.angles.nearFore, b.angles.nearFore),
      farUpper: la(a.angles.farUpper, b.angles.farUpper),
      farFore: la(a.angles.farFore, b.angles.farFore),
      nearHand: k < 0.5 ? a.angles.nearHand : b.angles.nearHand,
      farHand: k < 0.5 ? a.angles.farHand : b.angles.farHand,
      headTiltDeg: la(a.angles.headTiltDeg, b.angles.headTiltDeg),
    },
    rootRot: la(a.rootRot, b.rootRot), rootDy: la(a.rootDy, b.rootDy),
    headScaleX: la(a.headScaleX, b.headScaleX), clothLift: la(a.clothLift, b.clothLift),
  };
};

/* Profil wajah PER TOKOH — path beda, dilarang salin-balik.
   Koordinat kepala lokal: origin leher atas, y ke atas, satuan = headHeight.
   Laras: dahi landai, hidung kecil, bibir halus, dagu bulat, sanggul.
   Pak Darma: dahi datar, hidung besar, jenggot, rahang tegas, kopiah. */
const HeadSpec: React.FC<{spec: CharacterSpec; debug?: boolean; mouthOpen?: number}> = ({spec, debug, mouthOpen = 0}) => {
  const mouthPos: Record<string, {x: number; y: number}> = {
    laras: {x: 0.40, y: 0.30}, damar: {x: 0.40, y: 0.28},
    'pak-wiryo': {x: 0.33, y: 0.29}, suster: {x: 0.37, y: 0.29},
    'pak-darma': {x: 0.44, y: 0.31}};
  const mp = mouthPos[spec.id] ?? mouthPos['pak-darma'];
  const mouth = !debug && mouthOpen > 0.03 ? (<g>
    <ellipse cx={mp.x} cy={mp.y} rx={0.055 + mouthOpen * 0.035}
      ry={0.016 + mouthOpen * 0.052} fill="rgba(255,226,170,0.95)"
      transform={`rotate(-8 ${mp.x} ${mp.y})`} />
    <path d={`M${mp.x - 0.055} ${mp.y - 0.045 - mouthOpen * 0.035}
      Q${mp.x + 0.01} ${mp.y - 0.075 - mouthOpen * 0.055} ${mp.x + 0.055} ${mp.y - 0.035 - mouthOpen * 0.03}`}
      stroke="rgba(255,214,130,0.7)" strokeWidth={0.04} fill="none" strokeLinecap="round" />
  </g>) : null;
  const fill = debug ? '#e53935' : INK;
  if (spec.id === 'laras') {
    return (
      <g>
        {/* sanggul */}
        <circle cx={-0.34} cy={0.78} r={0.21} fill={fill} />
        {/* kepala profil */}
        <path d="M-0.30 0.02 C-0.38 0.34 -0.34 0.72 -0.14 0.92 C0.02 1.06 0.26 1.04 0.36 0.88
          C0.42 0.78 0.42 0.70 0.40 0.64 L0.52 0.52 L0.40 0.46
          C0.44 0.40 0.44 0.36 0.40 0.32 C0.44 0.26 0.42 0.18 0.34 0.12
          C0.22 0.02 0.02 -0.02 -0.12 0.0 C-0.20 0.0 -0.26 0.0 -0.30 0.02 Z" fill={fill} />
        {!debug && (<>
          <path d="M-0.50 0.90 A0.21 0.21 0 0 1 -0.20 0.96" stroke={RIM} strokeWidth={0.035} fill="none" />
          <path d="M-0.34 0.60 C-0.38 0.34 -0.34 0.14 -0.24 0.04" stroke={RIM} strokeWidth={0.032} fill="none" />
          <circle cx={0.02} cy={0.10} r={0.035} fill="rgba(255,205,130,0.95)" />
          <ellipse cx={0.24} cy={0.62} rx={0.032} ry={0.045} fill="rgba(255,240,200,0.72)" />
          <path d="M0.14 0.74 L0.30 0.72" stroke="rgba(255,240,200,0.62)" strokeWidth={0.035} strokeLinecap="round" />
        </>)}
        {mouth}
      </g>
    );
  }
  if (spec.id === 'damar') {
    // Damar: rambut pendek bergelombang (puncak y=1,04), hidung mancung
    // (ujung x=0,58), rahang tegas, janggut tipis menonjol di dagu (bawah y=-0,05).
    return (
      <g>
        <path d="M-0.30 -0.02 C-0.40 0.28 -0.41 0.60 -0.30 0.82
          C-0.24 0.94 -0.12 1.00 -0.02 0.97 C0.06 1.04 0.18 1.04 0.26 0.96
          C0.34 0.90 0.38 0.82 0.37 0.74 C0.37 0.68 0.36 0.64 0.34 0.60
          L0.58 0.46 L0.38 0.40
          C0.42 0.35 0.42 0.31 0.39 0.27 C0.44 0.20 0.44 0.10 0.36 0.04
          C0.24 -0.04 0.08 -0.05 -0.05 -0.03
          C-0.16 -0.03 -0.25 -0.03 -0.30 -0.02 Z" fill={fill} />
        {!debug && (<>
          {/* garis rambut bergelombang */}
          <path d="M-0.30 0.80 C-0.18 0.90 -0.06 0.86 0.02 0.90 C0.12 0.94 0.24 0.90 0.32 0.80"
            stroke={RIM} strokeWidth={0.03} fill="none" />
          <path d="M-0.36 0.58 C-0.38 0.32 -0.34 0.12 -0.25 0.02" stroke={RIM} strokeWidth={0.03} fill="none" />
          {/* janggut tipis: goresan pendek di dagu/rahang */}
          <path d="M0.40 0.16 L0.35 0.06 M0.34 0.10 L0.28 0.01 M0.26 0.05 L0.20 -0.02"
            stroke="rgba(255,214,130,0.45)" strokeWidth={0.028} strokeLinecap="round" />
          <ellipse cx={0.22} cy={0.62} rx={0.03} ry={0.042} fill="rgba(255,240,200,0.72)" />
          <path d="M0.12 0.72 L0.32 0.70" stroke="rgba(255,240,200,0.62)" strokeWidth={0.038} strokeLinecap="round" />
        </>)}
        {mouth}
      </g>
    );
  }
  if (spec.id === 'pak-wiryo') {
    // Pak Wiryo: topi satpam berpet (puncak y=1,06, pet menjorok ke x=0,64),
    // hidung pesek (ujung x=0,46), dagu lemah mundur, rambut putih tipis
    // berupa goresan terang di bawah topi (bawah kepala y=-0,03).
    return (
      <g>
        <path d="M-0.28 -0.02 C-0.38 0.26 -0.38 0.52 -0.30 0.72 L0.34 0.72
          C0.38 0.66 0.38 0.62 0.35 0.58 L0.46 0.47 L0.34 0.42
          C0.37 0.36 0.36 0.32 0.32 0.28 C0.30 0.18 0.28 0.10 0.24 0.04
          C0.10 -0.02 -0.12 -0.03 -0.28 -0.02 Z" fill={fill} />
        {/* mahkota topi */}
        <path d="M-0.38 0.70 C-0.40 0.92 -0.24 1.04 0.0 1.06 C0.24 1.06 0.40 0.96 0.42 0.78
          L0.42 0.70 C0.14 0.62 -0.16 0.62 -0.38 0.70 Z" fill={fill} />
        {/* pet topi menjorok ke depan */}
        <path d="M0.28 0.74 C0.46 0.77 0.62 0.73 0.64 0.66 C0.50 0.59 0.36 0.59 0.26 0.64 Z" fill={fill} />
        {!debug && (<>
          <path d="M-0.36 0.74 C-0.10 0.67 0.18 0.67 0.42 0.74" stroke={RIM} strokeWidth={0.03} fill="none" />
          <path d="M0.30 0.71 C0.46 0.72 0.58 0.70 0.63 0.66" stroke={RIM} strokeWidth={0.026} fill="none" />
          <circle cx={0.28} cy={0.88} r={0.045} fill="rgba(255,205,130,0.85)" />
          {/* rambut putih tipis di bawah topi */}
          <path d="M-0.33 0.64 L-0.31 0.50 M-0.25 0.61 L-0.24 0.49 M-0.16 0.60 L-0.16 0.50"
            stroke="rgba(242,240,228,0.8)" strokeWidth={0.032} strokeLinecap="round" />
          <ellipse cx={0.20} cy={0.56} rx={0.028} ry={0.04} fill="rgba(255,240,200,0.72)" />
          <path d="M0.10 0.65 L0.28 0.62" stroke="rgba(255,240,200,0.58)" strokeWidth={0.034} strokeLinecap="round" />
        </>)}
        {mouth}
      </g>
    );
  }
  if (spec.id === 'suster') {
    // Suster: kap perawat model lama bersayap (puncak y=1,08), sanggul kecil
    // di bawah kap, profil halus TANPA detail mata/alismu (bawah y=-0,03).
    return (
      <g>
        <circle cx={-0.34} cy={0.50} r={0.15} fill={fill} />
        <path d="M-0.28 -0.02 C-0.37 0.30 -0.36 0.62 -0.22 0.84
          C-0.08 0.98 0.16 0.99 0.28 0.88 C0.36 0.80 0.38 0.70 0.36 0.62
          L0.50 0.50 L0.37 0.44
          C0.40 0.38 0.40 0.34 0.37 0.30 C0.39 0.22 0.36 0.12 0.28 0.06
          C0.14 -0.02 -0.14 -0.03 -0.28 -0.02 Z" fill={fill} />
        {/* sayap kap ke belakang */}
        <path d="M-0.26 0.82 C-0.44 0.90 -0.52 1.00 -0.48 1.08
          C-0.36 1.07 -0.23 0.98 -0.18 0.86 Z" fill={fill} />
        {/* kap perawat */}
        <path d="M-0.30 0.78 C-0.34 0.98 -0.16 1.08 0.06 1.08 C0.26 1.08 0.40 0.98 0.42 0.84
          C0.30 0.76 0.10 0.72 -0.08 0.72 C-0.18 0.72 -0.26 0.74 -0.30 0.78 Z" fill={fill} />
        {!debug && (<>
          {/* tepi kap + sanggul diberi rim supaya terbaca hitam-di-hitam */}
          <path d="M-0.28 0.80 C-0.10 0.74 0.22 0.74 0.41 0.85" stroke={RIM} strokeWidth={0.032} fill="none" />
          <path d="M-0.46 1.05 C-0.36 1.04 -0.26 0.96 -0.21 0.88" stroke={RIM} strokeWidth={0.026} fill="none" />
          <path d="M-0.47 0.56 A0.15 0.15 0 0 1 -0.28 0.63" stroke={RIM} strokeWidth={0.028} fill="none" />
          <path d="M-0.34 0.44 C-0.36 0.24 -0.32 0.08 -0.24 0.0" stroke={RIM} strokeWidth={0.028} fill="none" />
        </>)}
        {mouth}
      </g>
    );
  }
  return (
    <g>
      {/* kopiah */}
      <path d="M-0.36 0.74 L-0.30 1.02 C-0.05 1.10 0.28 1.08 0.42 0.98 L0.44 0.72
        C0.16 0.64 -0.14 0.64 -0.36 0.74 Z" fill={fill} />
      {/* kepala profil + jenggot */}
      <path d="M-0.32 0.0 C-0.40 0.30 -0.38 0.58 -0.28 0.76 L0.40 0.76
        C0.46 0.68 0.46 0.62 0.44 0.58 L0.60 0.46 L0.44 0.40
        C0.50 0.30 0.52 0.14 0.44 0.0 C0.36 -0.16 0.18 -0.24 0.02 -0.20
        C-0.10 -0.16 -0.24 -0.08 -0.32 0.0 Z" fill={fill} />
      {!debug && (<>
        <path d="M-0.30 0.90 C-0.02 0.98 0.28 0.96 0.42 0.88" stroke={RIM} strokeWidth={0.03} fill="none" />
        <path d="M-0.36 0.56 C-0.38 0.30 -0.34 0.10 -0.24 0.0" stroke={RIM} strokeWidth={0.032} fill="none" />
        <ellipse cx={0.26} cy={0.60} rx={0.032} ry={0.045} fill="rgba(255,240,200,0.72)" />
        <path d="M0.14 0.72 L0.34 0.68" stroke="rgba(255,240,200,0.62)" strokeWidth={0.04} strokeLinecap="round" />
      </>)}
      {mouth}
    </g>
  );
};

const HandSpec: React.FC<{p: V; angDeg: number; mode: string; debug?: boolean; far?: boolean}> =
({p, angDeg, mode, debug, far}) => {
  const fill = debug ? '#fdd835' : INK;
  // tangan lokal: pergelangan origin, jari ke +x (searah lengan bawah)
  const fingers = mode === 'point'
    ? 'M0.02 -0.012 L0.11 -0.02 M0.02 0.004 L0.055 0.01 M0.0 0.018 L0.04 0.028'
    : mode === 'open'
      ? 'M0.02 -0.02 L0.085 -0.045 M0.03 -0.006 L0.095 -0.014 M0.03 0.008 L0.09 0.012 M0.02 0.02 L0.075 0.038'
      : mode === 'grip'
        ? 'M0.03 -0.026 C0.07 -0.03 0.085 -0.01 0.07 0.008 M0.03 -0.008 C0.065 -0.01 0.08 0.008 0.06 0.022 M0.02 0.012 C0.05 0.01 0.065 0.026 0.045 0.036'
        : 'M0.02 -0.018 L0.07 -0.028 M0.03 -0.004 L0.08 -0.006 M0.03 0.01 L0.07 0.02';
  const back = 0.075;
  const px = p.x - back * Math.sin(angDeg * Math.PI / 180);
  const py = p.y + back * Math.cos(angDeg * Math.PI / 180);
  return (
    <g transform={`translate(${px} ${py}) rotate(${angDeg - 90})`} opacity={far && !debug ? 0.85 : 1}>
      <path d="M-0.062 -0.031 L0.024 -0.034 C0.06 -0.031 0.072 -0.014 0.072 0 C0.072 0.017 0.054 0.031 0.018 0.034 L-0.062 0.029 Z" fill={fill} />
      <path d={fingers} stroke={fill} strokeWidth={0.021} strokeLinecap="round" fill="none" />
      {!debug && <path d="M-0.02 -0.026 C0.01 -0.03 0.035 -0.02 0.05 -0.008" stroke={RIM} strokeWidth={0.006} fill="none" />}
    </g>
  );
};

const LimbM: React.FC<{pts: V[]; w: number; color: string; far?: boolean; rimSide?: 1 | -1}> =
({pts, w, color, far, rimSide}) => (
  <g opacity={far ? 0.85 : 1}>
    <path d={`M${pts.map((p) => `${p.x.toFixed(3)} ${p.y.toFixed(3)}`).join(' L')}`}
      stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    {rimSide && (
      <path d={`M${pts.map((p) => `${(p.x + rimSide * w * 0.42).toFixed(3)} ${p.y.toFixed(3)}`).join(' L')}`}
        stroke={RIM} strokeWidth={0.008} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    )}
  </g>
);

const FootM: React.FC<{ankle: V; roll: number; color: string; far?: boolean}> = ({ankle, roll, color, far}) => (
  <g transform={`rotate(${-roll} ${ankle.x} ${ankle.y})`} opacity={far ? 0.85 : 1}>
    <path d={`M${ankle.x - 0.055} ${ankle.y - 0.045} L${ankle.x + 0.16} ${ankle.y - 0.045}`}
      stroke={color} strokeWidth={0.068} strokeLinecap="round" />
  </g>
);

export const SpecFigure: React.FC<{
  spec: CharacterSpec;
  x: number; groundY: number;
  /** skala kamera seragam (1 = PX_PER_M). Tinggi tokoh TIDAK bisa dioverride. */
  cameraScale?: number;
  flip?: boolean;
  pose?: SpecPose;
  walkPhase?: number;
  frame?: number;
  /** library action: gerakan parameterized (lihat SPEC_ACTIONS) */
  action?: SpecAction;
  actionProgress?: number;
  actionPhase?: number;
  amplitude?: number;
  /** transisi halus: action asal + blend 0..1 menuju action */
  actionFrom?: SpecAction;
  actionBlend?: number;
  /** progres action asal saat blend mulai (kontinuitas antar-beat) */
  actionFromProgress?: number;
  /** 0..1 bukaan mulut/rahang saat bicara (dihitung renderer per jendela dialog) */
  speaking?: number;
  debug?: boolean;
  debugHideCloth?: boolean;
}> = ({spec, x, groundY, cameraScale = 1, flip, pose = 'berdiri', walkPhase = 0, frame = 0,
  action, actionProgress, actionPhase, amplitude, actionFrom, actionBlend, actionFromProgress, speaking = 0, debug, debugHideCloth}) => {
  const s = PX_PER_M * cameraScale;
  const actState: ActionState | undefined = action
    ? {action, progress: actionProgress, phase: actionPhase ?? walkPhase, amplitude}
    : undefined;
  const skBase = computeSkeleton(spec, pose, walkPhase, frame, actState);
  const sk = actionFrom && actionBlend !== undefined && actionBlend < 1
    ? blendSkeleton(
        computeSkeleton(spec, pose, walkPhase, frame,
          {action: actionFrom, progress: actionFromProgress ?? 1, phase: actionPhase ?? walkPhase, amplitude}),
        skBase, actionBlend)
    : skBase;
  const c = debug
    ? {torso: '#1e88e5', upper: '#43a047', fore: '#fdd835', thigh: '#d81b60', shin: '#00acc1', cloth: '#fb8c00', neck: '#eeeeee'}
    : {torso: INK, upper: INK, fore: INK, thigh: INK, shin: INK, cloth: INK, neck: INK};
  const t = spec.bodyThicknessM * 1.14;
  const hip = sk.hip, sh = sk.shoulder;
  // torso massa: pinggang -> dada -> bahu, profil beda per tokoh
  const belly = spec.id === 'pak-darma' ? 0.045 : spec.id === 'pak-wiryo' ? 0.028 : 0.012;
  const waistY = hip.y + 0.05;
  const torsoPath = [
    `M${hip.x - t * 0.52} ${waistY - 0.10}`,
    `C${hip.x - t * 0.58} ${lerp(waistY, sh.y, 0.45)} ${sh.x - t * 0.55} ${lerp(waistY, sh.y, 0.8)} ${sh.x - t * 0.42} ${sh.y + 0.015}`,
    `C${sh.x - t * 0.1} ${sh.y + 0.055} ${sh.x + t * 0.34} ${sh.y + 0.05} ${sh.x + t * 0.48} ${sh.y - 0.01}`,
    `C${sh.x + t * 0.56 + belly} ${lerp(sh.y, waistY, 0.55)} ${hip.x + t * 0.54 + belly} ${lerp(sh.y, waistY, 0.85)} ${hip.x + t * 0.50} ${waistY - 0.10}`,
    'Z',
  ].join(' ');
  // kain bawah: ikut paha/lutut — hem dari titik lutut->pergelangan kedua kaki
  const hemFracBase = clamp01((spec.ankleM + spec.shinM - (spec.hemHeightM + 0.03)) / spec.shinM);
  const hemFrac = lerp(hemFracBase, 0.12, sk.clothLift);
  const hemPt = (knee: V, ankle: V, dx: number): V =>
    ({x: lerp(knee.x, ankle.x, hemFrac) + dx, y: lerp(knee.y, ankle.y, hemFrac)});
  // gaun-panjang: hem rendah (hemHeightM spek) + melebar; celana: kain
  // bawah tidak digambar sama sekali (kaki = celana)
  const gaun = spec.cloth === 'gaun-panjang';
  const hemDx = gaun ? 0.09 : 0.045;
  const sideDx = gaun ? 0.085 : 0.055;
  const backHem = hemPt(sk.farKnee, sk.farAnkle, lerp(-hemDx, -0.03, sk.clothLift));
  const frontHem = hemPt(sk.nearKnee, sk.nearAnkle, lerp(hemDx, 0.03, sk.clothLift));
  const midHem: V = {x: (backHem.x + frontHem.x) / 2, y: Math.min(backHem.y, frontHem.y) - 0.012};
  const backSide: V = {x: lerp(sk.farHip.x, sk.farKnee.x, 0.55) - sideDx, y: lerp(sk.farHip.y, sk.farKnee.y, 0.55)};
  const frontSide: V = {x: lerp(sk.nearHip.x, sk.nearKnee.x, 0.55) + sideDx, y: lerp(sk.nearHip.y, sk.nearKnee.y, 0.55)};
  const clothPath = [
    `M${hip.x - t * 0.54} ${waistY + 0.02}`,
    `C${backSide.x - 0.01} ${backSide.y + 0.08} ${backSide.x} ${backSide.y} ${backHem.x} ${backHem.y}`,
    `Q${midHem.x} ${midHem.y - 0.02} ${frontHem.x} ${frontHem.y}`,
    `C${frontSide.x} ${frontSide.y} ${frontSide.x + 0.01} ${frontSide.y + 0.08} ${hip.x + t * 0.52} ${waistY + 0.02}`,
    'Z',
  ].join(' ');
  // lebar segmen per tokoh: darma paling berisi, suster paling ramping
  // memanjang, wiryo tua kurus, damar sedang, laras seperti semula
  const limbW: Record<string, {arm: number; thigh: number; shin: number}> = {
    'pak-darma': {arm: 0.102, thigh: 0.155, shin: 0.112},
    laras: {arm: 0.086, thigh: 0.132, shin: 0.096},
    damar: {arm: 0.094, thigh: 0.145, shin: 0.106},
    'pak-wiryo': {arm: 0.082, thigh: 0.124, shin: 0.094},
    suster: {arm: 0.074, thigh: 0.116, shin: 0.086},
  };
  const lw = limbW[spec.id] ?? limbW.laras;
  const armW = lw.arm;
  const thighW = lw.thigh;
  const shinW = lw.shin;
  return (
    <g transform={`translate(${x} ${groundY - sk.rootDy * s}) rotate(${flip ? sk.rootRot : -sk.rootRot}) scale(${flip ? -s : s} ${-s})`}>
      {!debug && <ellipse cx={0.02} cy={0.012} rx={0.30} ry={0.035} fill="rgba(0,0,0,0.45)" />}
      {/* kaki jauh + dekat (paha di bawah kain, betis terbaca) */}
      <LimbM pts={[sk.farHip, sk.farKnee]} w={thighW} color={c.thigh} far />
      <LimbM pts={[sk.farKnee, sk.farAnkle]} w={shinW} color={c.shin} far />
      <FootM ankle={sk.farAnkle} roll={sk.farRoll} color={c.shin} far />
      <LimbM pts={[sk.nearHip, sk.nearKnee]} w={thighW} color={c.thigh} />
      <LimbM pts={[sk.nearKnee, sk.nearAnkle]} w={shinW} color={c.shin} rimSide={debug ? undefined : 1} />
      <FootM ankle={sk.nearAnkle} roll={sk.nearRoll} color={c.shin} />
      {/* lengan jauh */}
      <LimbM pts={[sk.farSh, sk.farElb]} w={armW} color={c.upper} far />
      <LimbM pts={[sk.farElb, sk.farHandPt]} w={armW * 0.88} color={c.fore} far />
      <HandSpec p={sk.farHandPt} angDeg={sk.angles.farFore} mode={sk.angles.farHand} debug={debug} far />
      {/* kain bawah mengikuti lutut; cloth celana = tidak digambar */}
      {!debugHideCloth && spec.cloth !== 'celana' && <path d={clothPath} fill={c.cloth} />}
      {!debug && spec.cloth !== 'celana' && (<>
        <path d={`M${backHem.x} ${backHem.y + 0.045} Q${midHem.x} ${midHem.y + 0.025} ${frontHem.x} ${frontHem.y + 0.045}`}
          stroke="rgba(255,225,160,0.30)" strokeWidth={0.014} fill="none" />
        <path d={`M${hip.x - 0.05} ${waistY} C${backSide.x + 0.05} ${backSide.y} ${backHem.x + 0.06} ${backHem.y + 0.06} ${backHem.x + 0.07} ${backHem.y + 0.01}
          M${hip.x + 0.06} ${waistY} C${frontSide.x - 0.05} ${frontSide.y} ${frontHem.x - 0.06} ${frontHem.y + 0.06} ${frontHem.x - 0.07} ${frontHem.y + 0.01}`}
          stroke="rgba(255,214,130,0.16)" strokeWidth={0.008} fill="none" />
      </>)}
      {/* torso */}
      <path d={torsoPath} fill={c.torso} />
      <circle cx={sk.nearSh.x} cy={sk.nearSh.y} r={spec.shoulderM * 0.36} fill={c.torso} />
      <circle cx={sk.farSh.x} cy={sk.farSh.y} r={spec.shoulderM * 0.32} fill={c.torso} />
      {!debug && (
        <path d={`M${sh.x + t * 0.48} ${sh.y - 0.01} C${sh.x + t * 0.56 + belly} ${lerp(sh.y, waistY, 0.55)} ${hip.x + t * 0.54 + belly} ${lerp(sh.y, waistY, 0.85)} ${hip.x + t * 0.50} ${waistY - 0.06}`}
          stroke={RIM} strokeWidth={0.009} fill="none" />
      )}
      {spec.id === 'laras' && !debug && (
        <path d={`M${sh.x - 0.045} ${sh.y + 0.03} L${sh.x + 0.005} ${sh.y - 0.055} L${sh.x + 0.055} ${sh.y + 0.03}`}
          stroke={RIM} strokeWidth={0.009} fill="none" />
      )}
      {/* leher + kepala */}
      <path d={`M${sh.x - 0.06} ${sh.y} L${sk.neckTop.x - 0.055} ${sk.neckTop.y + 0.02}
        L${sk.neckTop.x + 0.065} ${sk.neckTop.y + 0.02} L${sh.x + 0.07} ${sh.y} Z`} fill={c.neck} />
      {(() => {
        // mahkota tepat di heightM, tinggi kepala render = headHeightM.
        // topU = y puncak gambar kepala, totalU = puncak-dasar gambar kepala
        // (satuan headHeight, lihat path HeadSpec per tokoh).
        const headU: Record<string, {top: number; total: number}> = {
          laras: {top: 1.06, total: 1.06},
          'pak-darma': {top: 1.10, total: 1.34},
          damar: {top: 1.04, total: 1.09},
          'pak-wiryo': {top: 1.06, total: 1.09},
          suster: {top: 1.08, total: 1.11},
        };
        const hu = headU[spec.id] ?? headU['pak-darma'];
        const topU = hu.top;
        const totalU = hu.total;
        const hs = spec.headHeightM / totalU;
        // kepala ikut leher (duduk/jongkok/bungkuk tidak lepas); saat berdiri
        // mahkota tepat di heightM.
        const hipY0 = spec.ankleM + spec.shinM + spec.thighM;
        const torsoLen = spec.heightM - spec.headHeightM - spec.neckM - hipY0 + 0.02;
        const neckStandY = hipY0 - 0.02 + torsoLen + spec.neckM;
        // kompensasi turun leher karena postur bungkuk bawaan spek, supaya
        // mahkota tokoh baru tepat heightM saat berdiri (wiryo bungkuk 11
        // derajat = leher turun ~1 cm). Laras/pak-darma verdict 0 tidak
        // diubah tampilannya, jadi tanpa kompensasi.
        const leanComp = (spec.id === 'laras' || spec.id === 'pak-darma') ? 0
          : (torsoLen + spec.neckM) * (1 - Math.cos(spec.postureLeanDeg * D));
        const headY = sk.neckTop.y + (spec.heightM - topU * hs - neckStandY) + leanComp;
        return (
          <g transform={`translate(${sk.neckTop.x} ${headY}) rotate(${-sk.angles.headTiltDeg}) scale(${hs * sk.headScaleX} ${hs})`}>
            <HeadSpec spec={spec} debug={debug} mouthOpen={speaking} />
          </g>
        );
      })()}
      {/* lengan dekat di atas torso, rim pemisah supaya terbaca hitam-di-hitam */}
      <LimbM pts={[sk.nearSh, sk.nearElb]} w={armW} color={c.upper} rimSide={debug ? undefined : 1} />
      <LimbM pts={[sk.nearElb, sk.nearHandPt]} w={armW * 0.88} color={c.fore} rimSide={debug ? undefined : 1} />
      <HandSpec p={sk.nearHandPt} angDeg={sk.angles.nearFore} mode={sk.angles.nearHand} debug={debug} />
    </g>
  );
};

/** Anchor tangan dunia (px) tokoh berspek — untuk prop attach di JSON.
    Dihitung dari skeleton pose yang sama dengan render, skala PX_PER_M. */
export type SpecAnchor = 'near' | 'far' | 'both' | 'hip' | 'shoulder';
/** Anchor dunia (px) tokoh berspek: tangan dekat/jauh/dua, pinggang
    (parang terselip, sedikit ke belakang hip), pundak (bundel dipikul).
    Dihitung dari skeleton pose yang sama dengan render, skala PX_PER_M,
    jadi prop attach mengikuti gerak jalan/lari/jongkok tokoh. */
export const specAnchorWorld = (
  spec: CharacterSpec, pose: SpecPose, which: SpecAnchor,
  o: {x: number; groundY: number; cameraScale?: number; flip?: boolean;
    walkPhase?: number; frame?: number; action?: ActionState;
    actionFrom?: ActionState; actionBlend?: number},
): {x: number; y: number} => {
  // anchor mengikuti blend skeleton yang SAMA dengan figur render,
  // supaya prop genggam tidak melompat/tertinggal saat transisi
  const skBase = computeSkeleton(spec, pose, o.walkPhase ?? 0, o.frame ?? 0, o.action);
  const sk = o.actionFrom && o.actionBlend !== undefined && o.actionBlend < 1
    ? blendSkeleton(computeSkeleton(spec, pose, o.walkPhase ?? 0, o.frame ?? 0, o.actionFrom),
        skBase, o.actionBlend)
    : skBase;
  const p = which === 'far' ? sk.farHandPt
    : which === 'both'
      ? {x: (sk.nearHandPt.x + sk.farHandPt.x) / 2, y: (sk.nearHandPt.y + sk.farHandPt.y) / 2}
      : which === 'hip' ? {x: sk.hip.x - 0.13, y: sk.hip.y + 0.055}
      : which === 'shoulder' ? {x: sk.shoulder.x - 0.05, y: sk.shoulder.y + 0.015}
      : sk.nearHandPt;
  const s = PX_PER_M * (o.cameraScale ?? 1);
  return {x: o.x + (o.flip ? -p.x : p.x) * s, y: o.groundY - p.y * s};
};
export const specHandWorld = (
  spec: CharacterSpec, pose: SpecPose, which: 'near' | 'far' | 'both',
  o: {x: number; groundY: number; cameraScale?: number; flip?: boolean;
    walkPhase?: number; frame?: number; action?: ActionState},
): {x: number; y: number} => specAnchorWorld(spec, pose, which, o);

/** Jalan x->xEnd: fase dari jarak tempuh, telapak menapak tidak meluncur. */
export const SpecWalk: React.FC<{
  spec: CharacterSpec; x0: number; x1: number; groundY: number;
  progress: number; cameraScale?: number; frame?: number;
}> = ({spec, x0, x1, groundY, progress, cameraScale = 1, frame = 0}) => {
  const x = lerp(x0, x1, clamp01(progress));
  const distM = Math.abs(x - x0) / (PX_PER_M * cameraScale);
  return (
    <SpecFigure spec={spec} x={x} groundY={groundY} cameraScale={cameraScale}
      flip={x1 < x0} pose="jalan" walkPhase={walkPhaseFromDistance(distM)} frame={frame} />
  );
};
