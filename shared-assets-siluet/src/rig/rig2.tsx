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

/* Target kaki jalan meter: stance menapak mundur relatif badan (telapak
   tidak meluncur), swing terangkat. Fase dari jarak tempuh. */
export const walkPhaseFromDistance = (distM: number, strideM = 0.62) =>
  (distM / strideM) * Math.PI; // satu langkah penuh (2 kaki) = 2 stride

const footTargetM = (phase: number, leg: 0 | 1, strideM: number) => {
  const s = (((phase / (2 * Math.PI) + leg * 0.5) % 1) + 1) % 1;
  const lift = 0.09, stanceR = 0.58;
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
}

export const computeSkeleton = (
  spec: CharacterSpec, pose: SpecPose, walkPhase = 0, frame = 0,
): Skeleton => {
  const t = frame / 30;
  const hipY0 = spec.ankleM + spec.shinM + spec.thighM;
  const walking = pose === 'jalan';
  const bob = walking ? 0.018 * (0.5 + 0.5 * Math.cos(2 * walkPhase)) : Math.sin(t * 1.7) * 0.004;
  const hip: V = {x: walking ? 0.02 * Math.sin(walkPhase) : 0, y: hipY0 - 0.02 + bob};
  let angles: PoseAngles;
  if (walking) {
    const sw = 26 * Math.sin(walkPhase);
    angles = {
      leanDeg: 4, nearUpper: -sw, nearFore: -sw + 12,
      farUpper: sw, farFore: sw + 12,
      nearHand: 'free', farHand: 'free', headTiltDeg: 0,
    };
  } else {
    angles = POSE_ANGLES[pose];
  }
  const lean = (spec.postureLeanDeg + angles.leanDeg) * D;
  const torsoLen = spec.heightM - spec.headHeightM - spec.neckM - hipY0 + 0.02;
  const shoulder: V = add(hip, {x: Math.sin(lean) * torsoLen, y: Math.cos(lean) * torsoLen});
  const neckTop: V = add(shoulder, {x: Math.sin(lean) * spec.neckM, y: Math.cos(lean) * spec.neckM});
  const nearSh: V = add(shoulder, {x: 0.065, y: -0.02});
  const farSh: V = add(shoulder, {x: -0.045, y: -0.03});
  const nearElb = seg(nearSh, spec.upperArmM, angles.nearUpper);
  const nearHandPt = seg(nearElb, spec.forearmHandM, angles.nearFore);
  const farElb = seg(farSh, spec.upperArmM, angles.farUpper);
  const farHandPt = seg(farElb, spec.forearmHandM, angles.farFore);
  const nearHip: V = add(hip, {x: 0.035, y: 0});
  const farHip: V = add(hip, {x: -0.045, y: -0.01});
  let nearAnkle: V, farAnkle: V, nearRoll = 0, farRoll = 0;
  if (walking) {
    const stride = 0.62 * (spec.heightM / 1.6);
    const fn = footTargetM(walkPhase, 0, stride);
    const ff = footTargetM(walkPhase, 1, stride);
    nearAnkle = {x: fn.x, y: spec.ankleM + fn.y};
    farAnkle = {x: ff.x, y: spec.ankleM + ff.y};
    nearRoll = fn.roll; farRoll = ff.roll;
  } else if (pose === 'menunjuk') {
    nearAnkle = {x: 0.13, y: spec.ankleM}; farAnkle = {x: -0.15, y: spec.ankleM};
  } else {
    nearAnkle = {x: 0.07, y: spec.ankleM}; farAnkle = {x: -0.09, y: spec.ankleM};
  }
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
  };
};

/* Profil wajah PER TOKOH — path beda, dilarang salin-balik.
   Koordinat kepala lokal: origin leher atas, y ke atas, satuan = headHeight.
   Laras: dahi landai, hidung kecil, bibir halus, dagu bulat, sanggul.
   Pak Darma: dahi datar, hidung besar, jenggot, rahang tegas, kopiah. */
const HeadSpec: React.FC<{spec: CharacterSpec; debug?: boolean}> = ({spec, debug}) => {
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
          <ellipse cx={0.24} cy={0.62} rx={0.032} ry={0.045} fill="rgba(255,240,200,0.95)" />
          <path d="M0.14 0.74 L0.30 0.72" stroke="rgba(255,240,200,0.9)" strokeWidth={0.035} strokeLinecap="round" />
        </>)}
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
        <ellipse cx={0.26} cy={0.60} rx={0.032} ry={0.045} fill="rgba(255,240,200,0.95)" />
        <path d="M0.14 0.72 L0.34 0.68" stroke="rgba(255,240,200,0.9)" strokeWidth={0.04} strokeLinecap="round" />
      </>)}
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
      <path d="M-0.055 -0.026 L0.02 -0.028 C0.05 -0.026 0.06 -0.012 0.06 0 C0.06 0.014 0.045 0.026 0.015 0.028 L-0.055 0.024 Z" fill={fill} />
      <path d={fingers} stroke={fill} strokeWidth={0.017} strokeLinecap="round" fill="none" />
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
    <path d={`M${ankle.x - 0.045} ${ankle.y - 0.045} L${ankle.x + 0.13} ${ankle.y - 0.045}`}
      stroke={color} strokeWidth={0.055} strokeLinecap="round" />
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
  debug?: boolean;
  debugHideCloth?: boolean;
}> = ({spec, x, groundY, cameraScale = 1, flip, pose = 'berdiri', walkPhase = 0, frame = 0, debug, debugHideCloth}) => {
  const s = PX_PER_M * cameraScale;
  const sk = computeSkeleton(spec, pose, walkPhase, frame);
  const c = debug
    ? {torso: '#1e88e5', upper: '#43a047', fore: '#fdd835', thigh: '#d81b60', shin: '#00acc1', cloth: '#fb8c00', neck: '#eeeeee'}
    : {torso: INK, upper: INK, fore: INK, thigh: INK, shin: INK, cloth: INK, neck: INK};
  const t = spec.bodyThicknessM;
  const hip = sk.hip, sh = sk.shoulder;
  // torso massa: pinggang -> dada -> bahu, profil beda per tokoh
  const belly = spec.id === 'pak-darma' ? 0.045 : 0.012;
  const waistY = hip.y + 0.05;
  const torsoPath = [
    `M${hip.x - t * 0.52} ${waistY - 0.10}`,
    `C${hip.x - t * 0.58} ${lerp(waistY, sh.y, 0.45)} ${sh.x - t * 0.55} ${lerp(waistY, sh.y, 0.8)} ${sh.x - t * 0.42} ${sh.y + 0.015}`,
    `C${sh.x - t * 0.1} ${sh.y + 0.055} ${sh.x + t * 0.34} ${sh.y + 0.05} ${sh.x + t * 0.48} ${sh.y - 0.01}`,
    `C${sh.x + t * 0.56 + belly} ${lerp(sh.y, waistY, 0.55)} ${hip.x + t * 0.54 + belly} ${lerp(sh.y, waistY, 0.85)} ${hip.x + t * 0.50} ${waistY - 0.10}`,
    'Z',
  ].join(' ');
  // kain bawah: ikut paha/lutut — hem dari titik lutut->pergelangan kedua kaki
  const hemFrac = clamp01((spec.ankleM + spec.shinM - (spec.hemHeightM + 0.03)) / spec.shinM);
  const hemPt = (knee: V, ankle: V, dx: number): V =>
    ({x: lerp(knee.x, ankle.x, hemFrac) + dx, y: lerp(knee.y, ankle.y, hemFrac)});
  const backHem = hemPt(sk.farKnee, sk.farAnkle, -0.075);
  const frontHem = hemPt(sk.nearKnee, sk.nearAnkle, 0.075);
  const midHem: V = {x: (backHem.x + frontHem.x) / 2, y: Math.min(backHem.y, frontHem.y) - 0.012};
  const backSide: V = {x: lerp(sk.farHip.x, sk.farKnee.x, 0.55) - 0.085, y: lerp(sk.farHip.y, sk.farKnee.y, 0.55)};
  const frontSide: V = {x: lerp(sk.nearHip.x, sk.nearKnee.x, 0.55) + 0.085, y: lerp(sk.nearHip.y, sk.nearKnee.y, 0.55)};
  const clothPath = [
    `M${hip.x - t * 0.54} ${waistY + 0.02}`,
    `C${backSide.x - 0.01} ${backSide.y + 0.08} ${backSide.x} ${backSide.y} ${backHem.x} ${backHem.y}`,
    `Q${midHem.x} ${midHem.y - 0.02} ${frontHem.x} ${frontHem.y}`,
    `C${frontSide.x} ${frontSide.y} ${frontSide.x + 0.01} ${frontSide.y + 0.08} ${hip.x + t * 0.52} ${waistY + 0.02}`,
    'Z',
  ].join(' ');
  const armW = spec.id === 'pak-darma' ? 0.085 : 0.072;
  const thighW = spec.id === 'pak-darma' ? 0.135 : 0.115;
  const shinW = spec.id === 'pak-darma' ? 0.095 : 0.082;
  return (
    <g transform={`translate(${x} ${groundY}) scale(${flip ? -s : s} ${-s})`}>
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
      {/* kain bawah mengikuti lutut */}
      {!debugHideCloth && <path d={clothPath} fill={c.cloth} />}
      {!debug && (<>
        <path d={`M${backHem.x} ${backHem.y + 0.045} Q${midHem.x} ${midHem.y + 0.025} ${frontHem.x} ${frontHem.y + 0.045}`}
          stroke="rgba(255,225,160,0.30)" strokeWidth={0.014} fill="none" />
        <path d={`M${hip.x - 0.05} ${waistY} C${backSide.x + 0.05} ${backSide.y} ${backHem.x + 0.06} ${backHem.y + 0.06} ${backHem.x + 0.07} ${backHem.y + 0.01}
          M${hip.x + 0.06} ${waistY} C${frontSide.x - 0.05} ${frontSide.y} ${frontHem.x - 0.06} ${frontHem.y + 0.06} ${frontHem.x - 0.07} ${frontHem.y + 0.01}`}
          stroke="rgba(255,214,130,0.16)" strokeWidth={0.008} fill="none" />
      </>)}
      {/* torso */}
      <path d={torsoPath} fill={c.torso} />
      <circle cx={sk.nearSh.x} cy={sk.nearSh.y} r={spec.shoulderM * 0.30} fill={c.torso} />
      <circle cx={sk.farSh.x} cy={sk.farSh.y} r={spec.shoulderM * 0.27} fill={c.torso} />
      {!debug && (
        <path d={`M${sh.x + t * 0.48} ${sh.y - 0.01} C${sh.x + t * 0.56 + belly} ${lerp(sh.y, waistY, 0.55)} ${hip.x + t * 0.54 + belly} ${lerp(sh.y, waistY, 0.85)} ${hip.x + t * 0.50} ${waistY - 0.06}`}
          stroke={RIM} strokeWidth={0.009} fill="none" />
      )}
      {spec.id === 'laras' && !debug && (
        <path d={`M${sh.x - 0.045} ${sh.y + 0.03} L${sh.x + 0.005} ${sh.y - 0.055} L${sh.x + 0.055} ${sh.y + 0.03}`}
          stroke={RIM} strokeWidth={0.009} fill="none" />
      )}
      {/* leher + kepala */}
      <path d={`M${sh.x - 0.045} ${sh.y} L${sk.neckTop.x - 0.04} ${sk.neckTop.y + 0.02}
        L${sk.neckTop.x + 0.05} ${sk.neckTop.y + 0.02} L${sh.x + 0.055} ${sh.y} Z`} fill={c.neck} />
      {(() => {
        // mahkota tepat di heightM, tinggi kepala render = headHeightM
        const topU = spec.id === 'laras' ? 1.06 : 1.10;
        const totalU = spec.id === 'laras' ? 1.06 : 1.34;
        const hs = spec.headHeightM / totalU;
        return (
          <g transform={`translate(${sk.neckTop.x} ${spec.heightM - topU * hs}) rotate(${-sk.angles.headTiltDeg}) scale(${hs})`}>
            <HeadSpec spec={spec} debug={debug} />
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
export const specHandWorld = (
  spec: CharacterSpec, pose: SpecPose, which: 'near' | 'far' | 'both',
  o: {x: number; groundY: number; cameraScale?: number; flip?: boolean;
    walkPhase?: number; frame?: number},
): {x: number; y: number} => {
  const sk = computeSkeleton(spec, pose, o.walkPhase ?? 0, o.frame ?? 0);
  const p = which === 'far' ? sk.farHandPt
    : which === 'both'
      ? {x: (sk.nearHandPt.x + sk.farHandPt.x) / 2, y: (sk.nearHandPt.y + sk.farHandPt.y) / 2}
      : sk.nearHandPt;
  const s = PX_PER_M * (o.cameraScale ?? 1);
  return {x: o.x + (o.flip ? -p.x : p.x) * s, y: o.groundY - p.y * s};
};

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
