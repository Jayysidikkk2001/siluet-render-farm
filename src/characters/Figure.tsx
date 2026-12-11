import React from 'react';
import {INK, anklePosFixed, footAngle, legAngles, type PoseName} from './rig';
import {CharGlow, LampG} from '../atmosphere';
import {SUBS, type Sub} from '../subs';

const isSpeaking = (subs: Sub[], speaker: string, g: number) =>
  subs.some((s) => s.speaker === speaker && g >= s.from && g < s.from + s.duration);
const speakBobOf = (subs: Sub[], speaker: string, g: number) =>
  subs.some((s) => s.speaker === speaker && g >= s.from && g < s.from + s.duration) ? Math.sin(g * 0.55) * 2.2 : 0;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------------- Figure: satu rig, dua karakter ----------------
   viewBox 300x560, kaki di y=540. Rig jalan = v2 Tiga Aturan
   (walkPhase dari jarak, ayunan ±27°, lutut sin(ph-85°)^2*44+4,
   bob eksak, sepatu IK analitik — terverifikasi verify_walk.py).
   Pose duduk = blend numerik (sitAmt 0..1) dari POSE_LEGS.
   Lengan dua segmen, siku terlihat di SEMUA pose. Idle hidup wajib:
   napas, kedip (tiap ~115 frame), gerak kepala, goyang lengan. */
export type Variant = 'raka' | 'mbahsari' | 'darto' | 'pakhaji' | 'pakwiryo' | 'bulastri' | 'rangga' | 'nenek' | 'bundo' | 'ranggakecil' | 'saut' | 'opung' | 'deden' | 'embahimas' | 'bagas' | 'mbahwiryo' | 'sastro' | 'fajar' | 'edo' | 'tata' | 'rakam' | 'buminah';

export const Figure: React.FC<{
  frame: number;
  variant: Variant;
  subs?: Sub[]; // B2 meneruskan SUBS2; default = SUBS B1 (perilaku B1 tidak berubah)
  pose?: PoseName;
  sitAmt?: number;
  crouchAmt?: number;
  sitFloorAmt?: number; // duduk bersila di lantai (revisi Loteng 2026-12-10)
  bobY?: number;
  walkAmt?: number;
  walkPhase?: number;
  walkSwing?: number; // ayunan kaki jalan (default 27; tangga = kecil, 3-7)
  walkKnee?: number; // tekuk lutut jalan (default 44; tangga = besar, 50-55)
  speaking?: boolean;
  speakBob?: number;
  headDown?: number;
  headTurn?: number;
  tremble?: number;
  point?: number;
  reachDown?: number;
  holdUp?: number;
  offer?: number;
  grip?: number;
  wave?: number;
  lantern?: number;
  lampDim?: number;
  mirror?: number;
  mirrorRaise?: number;
  almostTurn?: number;
  freeze?: number;
  smile?: number;
  handsBehind?: number;
  leanFwd?: number;
  pointUp?: number; tray?: number; runLean?: number;
  songket?: number; headUp?: number; sleep?: number;
  ulos?: number; shield?: number; holdBack?: number;
  countThree?: number; whistle?: number; headShake?: number; headNod?: number;
  basket?: number; staff?: number; earCover?: number;
  pullRope?: number; pullBoth?: number; tieRope?: number; pour?: number;
  stepBack?: number; jawSet?: number; rope?: number; bucket?: number; pail?: number;
  gapit?: number;
  leanIn?: number; holdLetter?: number; hugChild?: number; coverMouth?: number; doll?: number;
  holdCamera?: number; holdRoll?: number; holdPhoto?: number;
  chestCam?: number; // R77: 0 = kamera dada disembunyikan (kamera ada di meja/di tangan lain) — default 1
  headFlip?: number; // M4: 0..1 kepala menoleh ke kiri (flip cermin di sumbu kepala) — menoleh ke orang di belakang
  holdPhotoKind?: 'jendela' | 'dariDalam' | 'kosong'; // isi foto di genggaman (R73: Shot 13 = dariDalam, Shot 23 = kosong)
}> = ({
  frame, variant, subs, pose = 'stand', sitAmt, crouchAmt, sitFloorAmt, bobY = 0,
  walkAmt = 0, walkPhase, walkSwing = 27, walkKnee = 44, speaking = false, speakBob: sb = 0,
  headDown = 0, headTurn = 0, tremble = 0, point = 0, reachDown = 0,
  holdUp = 0, offer = 0, grip = 0, wave = 0, lantern = 0, lampDim = 0,
  mirror = 0, mirrorRaise = 0, almostTurn = 0, freeze = 0, smile = 0,
  handsBehind = 0, leanFwd = 0, pointUp = 0, tray = 0, runLean = 0,
  songket = 0, headUp = 0, sleep = 0,
  ulos = 0, shield = 0, holdBack = 0,
  countThree = 0, whistle = 0, headShake = 0, headNod = 0,
  basket = 0, staff = 0, earCover = 0,
  pullRope = 0, pullBoth = 0, tieRope = 0, pour = 0,
  stepBack = 0, jawSet = 0, rope = 0, bucket = 0, pail = 0, gapit = 0,
  leanIn = 0, holdLetter = 0, hugChild = 0, coverMouth = 0, doll = 0,
  holdCamera = 0, holdRoll = 0, holdPhoto = 0, chestCam = 1, headFlip = 0, holdPhotoKind = 'jendela',
}) => {
  const ph = walkPhase ?? frame * 0.24;
  const slim = variant === 'raka' ? 0.94 : variant === 'pakhaji' ? 1.06 : variant === 'edo' ? 1.07 : variant === 'fajar' ? 0.97 : variant === 'tata' ? 0.62 : variant === 'bundo' || variant === 'opung' || variant === 'embahimas' || variant === 'sastro' || variant === 'buminah' ? 0.97 : 1;
  const sitA = pose === 'sit' ? (sitAmt ?? 1) : 0;
  const crouchA = pose === 'crouch' ? (crouchAmt ?? 1) : 0;
  const sitFloorA = pose === 'sitFloor' ? (sitFloorAmt ?? 1) : 0;
  const hipDrop = 80 * sitA + 70 * crouchA + 138 * sitFloorA;
  const hipY = 356 + hipDrop;
  const kneeY = hipY + 92;
  const walking = walkAmt > 0.01;
  const la1 = legAngles(ph, true, walkSwing, walkKnee);
  const la2 = legAngles(ph, false, walkSwing, walkKnee);
  /* Blend sudut kaki dengan walkAmt: kaki melunak ke netral saat jalan
     berakhir (revisi Loteng 2026-12-10 — sebelumnya kaki SNAP 13-27 derajat
     dalam 1 frame saat walkAmt menyentuh 0 karena fase berhenti di tengah
     siklus). Ankle dihitung dari sudut HASIL BLEND (anklePosFixed) supaya
     sepatu tetap nempel di ujung kaki. */
  const wA = walking ? walkAmt : 0;
  const thigh1 = walking ? la1.swing * wA : -80 * sitA - 70 * crouchA - 85 * sitFloorA;
  const thigh2 = walking ? la2.swing * wA : -80 * sitA - 70 * crouchA - 85 * sitFloorA;
  const knee1 = walking ? 4 + (la1.knee - 4) * wA : 4 - 84 * sitA - 59 * crouchA - 151 * sitFloorA;
  const knee2 = walking ? 4 + (la2.knee - 4) * wA : 4 - 84 * sitA - 59 * crouchA - 151 * sitFloorA;
  const [a1x, a1y] = anklePosFixed(thigh1, knee1, true, walking ? 356 : hipY);
  const [a2x, a2y] = anklePosFixed(thigh2, knee2, false, walking ? 356 : hipY);
  const bob = walking ? Math.max(0, Math.min(356 + 180 - a1y, 356 + 180 - a2y)) : 0;
  const footAng1 = walking ? footAngle(ph, true) * wA : 0;
  const footAng2 = walking ? footAngle(ph, false) * wA : 0;
  // --- idle hidup (napas, menoleh, geser berat, goyang lengan) ---
  const frozen = freeze > 0.5;
  const idleAmp = frozen ? 0.15 : 1 - walkAmt;
  const breathe = Math.sin(frame * 0.055) * 2.0 * idleAmp;
  const chestLift = (-3 - 3 * Math.sin(frame * 0.055 + 0.3)) * idleAmp;
  const headDrift = (Math.sin(frame * 0.021 + 2.0) * 2.5 + Math.sin(frame * 0.013 + 1.0) * 2.0) * idleAmp;
  const swayRot = Math.sin(frame * 0.033 + 0.8) * 0.7 * idleAmp;
  const shake = tremble > 0 ? Math.sin(frame * 7.7) * 2.6 * tremble : 0;
  const sleeping = sleep > 0.5;
  const blink = sleeping ? 0.15 : frame % 115 < 5 ? 0.15 : 1;
  const mouthRy = sleeping ? 1 : speaking ? 2 + 1.6 * Math.abs(Math.sin(frame * 0.9)) : 1;
  const armSwing = Math.sin(ph + Math.PI) * 16 * walkAmt;
  // --- ayunan LENGAN DEPAN saat jalan (revisi Loteng 2026-12-10): sebelumnya
  // lengan depan DIAM total saat jalan (hanya lengan belakang yang mengayun)
  // -> jalan terbaca robotik/manekin. Ayun berlawanan fase dengan lengan
  // belakang, hanya saat tangan bebas (tidak menunjuk/meraih/memegang/
  // melambai). Gerak elips: tangan maju-mundur + naik-turun.
  const walkGate = walkAmt * (1 - Math.max(point, holdUp, offer, lantern, mirror, grip, wave, reachDown, pointUp, tray, songket, ulos, shield, holdBack, countThree, earCover, pullRope, pullBoth, tieRope, pour, pail, holdLetter, hugChild, coverMouth, doll, holdCamera, holdRoll, holdPhoto));
  const frontArmSwing = Math.sin(ph) * 14 * walkGate;
  // Raka TIDAK BOLEH benar-benar menoleh: kepala hanya hampir berputar
  // lalu tertahan (almostTurn max ~0.45 dari headTurn penuh).
  const cappedTurn = Math.min(headTurn + almostTurn * 0.45, 0.5);
  const lean = headDown * 9 - headUp * 6 + leanIn * 12 + walkAmt * 3 - Math.sin(ph) * 1.5 * walkAmt + Math.sin(frame * 0.055 + 0.6) * 0.8 * idleAmp + leanFwd * 14 + runLean * 18;
  const headTilt = headDown * 26 - headUp * 26 + leanIn * 10 + cappedTurn * 7 + Math.sin(frame * 0.055 + 1.2) * 0.9 * idleAmp + headDrift
    + (headShake > 0 ? Math.sin(frame * 0.55) * 7 * headShake : 0)
    + (headNod > 0 ? Math.sin(frame * 0.45) * 4 * headNod : 0)
    - whistle * 7; // bersiul: dagu sedikit mendongak
  // --- lengan depan: target tangan + siku (dua segmen) ---
  let handX = 158 + point * 104 + reachDown * 88 + holdUp * 40 + offer * 92;
  let handY = 330 - point * 98 + reachDown * 70 - holdUp * 150 - offer * 40;
  let elbX = 166 + point * 52 + reachDown * 42 + holdUp * 20 + offer * 46;
  let elbY = 262 - point * 22 + reachDown * 38 - holdUp * 60 - offer * 18;
  if (pointUp > 0) { // menunjuk ke atas, ke crane
    handX = mix(handX, 216, pointUp); handY = mix(handY, 58, pointUp);
    elbX = mix(elbX, 200, pointUp); elbY = mix(elbY, 150, pointUp);
  }
  if (tray > 0) { // nampan sesaji dipegang dua tangan di depan dada
    handX = mix(handX, 232, tray); handY = mix(handY, 330, tray);
    elbX = mix(elbX, 200, tray); elbY = mix(elbY, 268, tray);
  }
  if (songket > 0) { // kain songket dipegang di depan dada, terlipat
    handX = mix(handX, 236, songket); handY = mix(handY, 316, songket);
    elbX = mix(elbX, 202, songket); elbY = mix(elbY, 264, songket);
  }
  if (ulos > 0) { // kain ulos dipegang di depan dada, terlipat
    handX = mix(handX, 236, ulos); handY = mix(handY, 316, ulos);
    elbX = mix(elbX, 202, ulos); elbY = mix(elbY, 264, ulos);
  }
  if (holdBack > 0) { // tangan tertahan setengah jalan — hampir menjawab lalu menahan diri
    handX = mix(handX, 204, holdBack); handY = mix(handY, 246, holdBack);
    elbX = mix(elbX, 192, holdBack); elbY = mix(elbY, 252, holdBack);
  }
  if (countThree > 0) { // menghitung tiga perkara dengan jari: tangan terangkat ke dada
    handX = mix(handX, 232, countThree); handY = mix(handY, 238, countThree);
    elbX = mix(elbX, 198, countThree); elbY = mix(elbY, 262, countThree);
  }
  if (earCover > 0) { // menutup telinga sebelah (mendengarkan siulan berputar)
    handX = mix(handX, 206, earCover); handY = mix(handY, 118, earCover);
    elbX = mix(elbX, 192, earCover); elbY = mix(elbY, 200, earCover);
  }
  // --- pose baru Sumur Tua (menimba): tangan menggenggam tali/timba ---
  if (pullRope > 0) { // menarik tali bergantian: tangan depan tinggi menggenggam tali
    handX = mix(handX, 214, pullRope); handY = mix(handY, 196, pullRope);
    elbX = mix(elbX, 196, pullRope); elbY = mix(elbY, 258, pullRope);
  }
  if (pullBoth > 0) { // menarik timba dua tangan: kedua tangan di tali, depan lebih tinggi
    handX = mix(handX, 228, pullBoth); handY = mix(handY, 214, pullBoth);
    elbX = mix(elbX, 204, pullBoth); elbY = mix(elbY, 266, pullBoth);
  }
  if (tieRope > 0) { // mengikat tali ke tiang: kedua tangan rendah, melilit tali
    handX = mix(handX, 236, tieRope); handY = mix(handY, 386, tieRope);
    elbX = mix(elbX, 206, tieRope); elbY = mix(elbY, 306, tieRope);
  }
  if (pour > 0) { // menuang air: timba dimiringkan di atas ember
    handX = mix(handX, 248, pour); handY = mix(handY, 296, pour);
    elbX = mix(elbX, 208, pour); elbY = mix(elbY, 268, pour);
  }
  if (grip > 0) { handX = mix(handX, 262, grip); handY = mix(handY, 336, grip); elbX = mix(elbX, 214, grip); elbY = mix(elbY, 262, grip); }
  if (holdLetter > 0) { // surat dipegang dua tangan di depan dada (dibaca)
    handX = mix(handX, 236, holdLetter); handY = mix(handY, 330, holdLetter);
    elbX = mix(elbX, 200, holdLetter); elbY = mix(elbY, 262, holdLetter);
  }
  if (hugChild > 0) { // memeluk anak di samping: lengan melingkar ke samping-bawah
    handX = mix(handX, 252, hugChild); handY = mix(handY, 330, hugChild);
    elbX = mix(elbX, 214, hugChild); elbY = mix(elbY, 266, hugChild);
  }
  if (coverMouth > 0) { // tangan menutup mulut
    handX = mix(handX, 198, coverMouth); handY = mix(handY, 132, coverMouth);
    elbX = mix(elbX, 192, coverMouth); elbY = mix(elbY, 210, coverMouth);
  }
  if (doll > 0) { // boneka/kain kecil digenggam di tangan depan, rendah
    handX = mix(handX, 176, doll); handY = mix(handY, 356, doll);
    elbX = mix(elbX, 176, doll); elbY = mix(elbY, 268, doll);
  }
  if (holdCamera > 0) { // kamera analog diangkat ke mata (memotret)
    handX = mix(handX, 206, holdCamera); handY = mix(handY, 122, holdCamera);
    elbX = mix(elbX, 192, holdCamera); elbY = mix(elbY, 204, holdCamera);
  }
  if (holdRoll > 0) { // rol film dipegang di depan dada; reachDown = celup ke nampan (M2 Shot 21: tangan turun ke cairan)
    handX = mix(handX, 220, holdRoll); handY = mix(handY, 300 + reachDown * 90, holdRoll);
    elbX = mix(elbX, 196, holdRoll); elbY = mix(elbY, 262, holdRoll);
  }
  if (holdPhoto > 0) { // foto cetak dipegang dua tangan di depan dada (dibaca)
    handX = mix(handX, 236, holdPhoto); handY = mix(handY, 330, holdPhoto);
    elbX = mix(elbX, 200, holdPhoto); elbY = mix(elbY, 262, holdPhoto);
  }
  if (wave > 0) {
    const wv = Math.sin(frame * 0.55) * 14 * wave;
    handX = mix(handX, 250, wave); handY = mix(handY, 118 + wv * 0.4, wave);
    elbX = mix(elbX, 216, wave); elbY = mix(elbY, 206, wave);
  }
  // Lentera: tangan depan memegang lentera — KECUALI saat tangan depan
  // sibuk (menunjuk / menghitung / menutup telinga): lentera pindah ke
  // tangan belakang (pola ulos Toba) supaya gestur tetap terbaca.
  // holdUp (angkat tinggi) tetap berlaku: tangan naik bersama lentera.
  const frontBusy = Math.max(point, countThree, earCover) > 0.3;
  if (lantern > 0.05 && !frontBusy) {
    handX = mix(224, 206, holdUp); handY = mix(312, 148, holdUp);
    elbX = mix(196, 186, holdUp); elbY = mix(258, 178, holdUp);
  }
  if (mirror > 0.05) {
    // cermin diangkat ke samping bahu (bukan ke depan wajah)
    const raise = mirrorRaise > 0 ? mirrorRaise : mirror;
    handX = mix(handX, 218, mirror); handY = mix(handY, 210 - raise * 30, mirror);
    elbX = mix(elbX, 196, mirror); elbY = mix(elbY, 256, mirror);
  }
  // ayunan lengan depan saat jalan (lihat frontArmSwing di atas)
  handX += frontArmSwing * 0.6; handY += frontArmSwing * 0.4;
  elbX += frontArmSwing * 0.3; elbY += frontArmSwing * 0.4;
  const freeFront = idleAmp * (1 - Math.max(point, holdUp, offer, lantern, mirror, grip, wave, reachDown, pointUp, tray, songket, ulos, shield, holdBack, countThree, earCover, pullRope, pullBoth, tieRope, pour, pail, holdLetter, hugChild, coverMouth, doll, holdCamera, holdRoll, holdPhoto));
  const armSwayX = Math.sin(frame * 0.065 + 0.5) * 3 * freeFront + Math.sin(frame * 0.06) * 1.5 * idleAmp * lantern;
  const armSwayY = Math.sin(frame * 0.065 + 2.2) * 3.5 * freeFront + Math.sin(frame * 0.06 + 1.0) * 1.5 * idleAmp * lantern;
  handX += armSwayX; handY += armSwayY; elbX += armSwayX * 0.5; elbY += armSwayY * 0.5;
  handX += 22 * freeFront; // tekuk siku istirahat (tangan maju dari paha)
  // --- lengan belakang ---
  let backHandX = 120;
  let backHandY = 322 + armSwing * 0.4;
  let backElbX = 104;
  let backElbY = 256 + armSwing * 0.5;
  const backSwayY = Math.sin(frame * 0.07 + 1.1) * 4 * idleAmp;
  backHandY += backSwayY;
  backElbY += backSwayY * 0.5;
  if (pullRope > 0) { // tangan belakang ikut memegang tali, lebih rendah
    backHandX = mix(backHandX, 168, pullRope); backHandY = mix(backHandY, 306, pullRope);
    backElbX = mix(backElbX, 140, pullRope); backElbY = mix(backElbY, 262, pullRope);
  }
  if (pullBoth > 0) { // tangan belakang di tali, di bawah tangan depan
    backHandX = mix(backHandX, 200, pullBoth); backHandY = mix(backHandY, 252, pullBoth);
    backElbX = mix(backElbX, 168, pullBoth); backElbY = mix(backElbY, 262, pullBoth);
  }
  if (tieRope > 0) { // tangan belakang melilit tali di tiang
    backHandX = mix(backHandX, 204, tieRope); backHandY = mix(backHandY, 398, tieRope);
    backElbX = mix(backElbX, 172, tieRope); backElbY = mix(backElbY, 310, tieRope);
  }
  if (pour > 0) { // tangan belakang menahan timba dari bawah
    backHandX = mix(backHandX, 214, pour); backHandY = mix(backHandY, 336, pour);
    backElbX = mix(backElbX, 176, pour); backElbY = mix(backElbY, 282, pour);
  }
  if (shield > 0) { // tangan belakang ikut melindungi lentera (dua tangan menguping api)
    backHandX = mix(backHandX, handX - 34, shield); backHandY = mix(backHandY, handY - 44, shield);
    backElbX = mix(backElbX, 150, shield); backElbY = mix(backElbY, 250, shield);
  }
  const frontArm = (
    <>
      <path d={`M176 200 L${elbX} ${elbY}`} stroke={INK} strokeWidth={38 * slim} strokeLinecap="round" />
      <path d={`M${elbX} ${elbY} L${handX} ${handY}`} stroke={INK} strokeWidth={30 * slim} strokeLinecap="round" />
      <path d={`M180 204 L${elbX + 3} ${elbY}`} stroke="rgba(255,205,110,0.28)" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d={`M${elbX + 3} ${elbY} L${handX + 2} ${handY - 2}`} stroke="rgba(255,205,110,0.30)" strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx={handX} cy={handY} r="14" fill={INK} />
      <path d={`M${handX - 9} ${handY - 7} A12 12 0 0 1 ${handX + 10} ${handY - 5}`} stroke="rgba(255,225,160,0.4)" strokeWidth="2.5" fill="none" />
    </>
  );
  const backArm = (
    <>
      <path d={`M128 200 L${backElbX} ${backElbY}`} stroke={INK} strokeWidth={38 * slim} strokeLinecap="round" />
      <path d={`M${backElbX} ${backElbY} L${backHandX} ${backHandY}`} stroke={INK} strokeWidth={30 * slim} strokeLinecap="round" />
      <path d={`M124 204 L${backElbX - 3} ${backElbY}`} stroke="rgba(255,205,110,0.18)" strokeWidth="6" strokeLinecap="round" fill="none" />
    </>
  );
  const isRaka = variant === 'raka';
  const isDarto = variant === 'darto';
  const isPakHaji = variant === 'pakhaji';
  const isPakWiryo = variant === 'pakwiryo';
  const isBuLastri = variant === 'bulastri';
  const isRangga = variant === 'rangga';
  const isNenek = variant === 'nenek';
  const isBundo = variant === 'bundo';
  const isRanggaKecil = variant === 'ranggakecil';
  const isSaut = variant === 'saut';
  const isOpung = variant === 'opung';
  const isDeden = variant === 'deden';
  const isEmbah = variant === 'embahimas';
  const isBagas = variant === 'bagas';
  const isMbahWiryo = variant === 'mbahwiryo';
  const isSastro = variant === 'sastro';
  const isFajar = variant === 'fajar';
  const isEdo = variant === 'edo';
  const isTata = variant === 'tata';
  const isRakaM = variant === 'rakam';
  const isBuMinah = variant === 'buminah';
  const isMale = isRaka || isDarto || isPakHaji || isRangga || isSaut || isDeden || isBagas || isMbahWiryo || isSastro || isFajar || isEdo || isRakaM;
  // R74 (Paduka 2026-12-11 05.25 WIB): muka WAJIB beda antar episode —
  // face template yang sama dipakai ulang = CACAT. Raka Memotret dan Bu
  // Minah punya geometri muka SENDIRI (bukan cuma baju/rambut beda):
  // RakaM = kepala lebih besar + rahang lebar, mata lebih tajam/panjang,
  // hidung lebih panjang; BuMinah = muka lebih bulat/penuh, mata lebih
  // kecil/bulat, mulut lebih rendah. Pembanding: Fajar (belahan rapi,
  // kepala r44), Edo (berantakan, r44), Raka Menoleh (belahan rapi, r44).
  const headR = isRakaM ? 46 : isBuMinah ? 44 : isTata ? 46 : isRanggaKecil ? 48 : isMale ? 44 : 42;
  const headCY = isRakaM ? 116 : isBuMinah ? 116 : isTata ? 102 : isRanggaKecil ? 100 : isMale ? 112 : 114;
  const eyeX = isRakaM ? 182 : isBuMinah ? 176 : isTata ? 178 : isRanggaKecil ? 178 : isMale ? 180 : 178;
  const eyeY = isRakaM ? 116 : isBuMinah ? 118 : isTata ? 104 : isRanggaKecil ? 102 : isMale ? 114 : 116;
  const eyeRX = isRakaM ? 5.0 : isBuMinah ? 3.2 : isTata ? 4.5 : isRanggaKecil ? 4.4 : isMale ? 4.0 : 3.6;
  const eyeRY = (isRakaM ? 4.6 : isBuMinah ? 4.0 : isTata ? 6.0 : isRanggaKecil ? 5.6 : isMale ? 5.2 : 4.4) * blink;
  // v4: mata membesar saat panik (tremble) / membulat saat membeku (freeze)
  const eyeRYx = eyeRY * (1 + (tremble > 0.3 ? 0.15 : 0) + (freeze > 0.5 ? 0.10 : 0));
  const mouthX = isRakaM ? 192 : isBuMinah ? 188 : isTata ? 188 : isRanggaKecil ? 188 : isMale ? 190 : 189;
  const mouthY = isRakaM ? 136 : isBuMinah ? 134 : isTata ? 124 : isRanggaKecil ? 122 : isMale ? 132 : 131;
  const noseX = isRakaM ? 200 : isBuMinah ? 192 : isRanggaKecil ? 196 : isMale ? 198 : 194;
  const noseLen = isRakaM ? 18 : 14; // panjang hidung (segitiga profil) — RakaM lebih panjang
  return (
    <svg viewBox="0 0 300 560" style={{width: '100%', height: '100%', overflow: 'visible'}}>
      <defs>
        {/* v3: glow radial lampu minyak (ganti lampbeam linear — beam senter
            dihapus). lampglow = halo di sekitar api; lampglow-ground =
            genangan cahaya di tanah, meredup seiring jarak. */}
        <radialGradient id="lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.55)" />
          <stop offset="45%" stopColor="rgba(255,180,70,0.20)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <radialGradient id="lampglow-ground" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,200,100,0.30)" />
          <stop offset="60%" stopColor="rgba(255,180,70,0.10)" />
          <stop offset="100%" stopColor="rgba(255,180,70,0)" />
        </radialGradient>
      </defs>
      <g transform={`translate(${shake - 22 * stepBack} ${bobY + bob + sb + breathe}) rotate(${swayRot} 152 548)`}>
        {/* kaki — pivot pinggul hipY, lutut kneeY, ankle hasil hitung */}
        <g transform={`rotate(${thigh2} 146 ${hipY})`}>
          <path d={`M146 ${hipY} L150 ${kneeY}`} stroke={INK} strokeWidth={46 * slim} strokeLinecap="round" />
          <g transform={`rotate(${-knee2} 150 ${kneeY})`}>
            <path d={`M150 ${kneeY} L146 ${hipY + 180}`} stroke={INK} strokeWidth={36 * slim} strokeLinecap="round" />
          </g>
        </g>
        <g transform={`rotate(${thigh1} 158 ${hipY})`}>
          <path d={`M158 ${hipY} L162 ${kneeY}`} stroke={INK} strokeWidth={46 * slim} strokeLinecap="round" />
          <g transform={`rotate(${-knee1} 162 ${kneeY})`}>
            <path d={`M162 ${kneeY} L158 ${hipY + 180}`} stroke={INK} strokeWidth={36 * slim} strokeLinecap="round" />
          </g>
        </g>
        {/* sepatu terartikulasi di ankle hasil hitung: sol di ankle+12.
            Darto = boot kerja (sol tebal +6 px); Pak Wiryo = sandal (sol
            tipis); Pak Haji = pantofel ramping; sisanya sepatu biasa. */}
        <g transform={`translate(${a2x} ${a2y}) rotate(${footAng2})`}>
          {isDarto ? <path d="M-20 0 L34 0 L40 8 L34 18 L-18 18 Z" fill={INK} /> :
           isPakWiryo || isNenek || isBundo || isRanggaKecil || isSaut || isOpung || isDeden || isEmbah || isBagas || isMbahWiryo ? <path d="M-18 0 L32 0 L36 4 L32 8 L-16 8 Z" fill={INK} /> :
           isPakHaji ? <path d="M-16 0 L34 0 L42 6 L36 12 L-14 12 Z" fill={INK} /> :
           <path d="M-18 0 L30 0 L36 6 L32 12 L-16 12 Z" fill={INK} />}
        </g>
        <g transform={`translate(${a1x} ${a1y}) rotate(${footAng1})`}>
          {isDarto ? <path d="M-20 0 L34 0 L40 8 L34 18 L-18 18 Z" fill={INK} /> :
           isPakWiryo || isNenek || isBundo || isRanggaKecil || isSaut || isOpung || isDeden || isEmbah || isBagas || isMbahWiryo ? <path d="M-18 0 L32 0 L36 4 L32 8 L-16 8 Z" fill={INK} /> :
           isPakHaji ? <path d="M-16 0 L34 0 L42 6 L36 12 L-14 12 Z" fill={INK} /> :
           <path d="M-18 0 L30 0 L36 6 L32 12 L-16 12 Z" fill={INK} />}
        </g>
        {/* torso + kepala + lengan: turun mengikuti hipDrop, lean di pinggul */}
        <g transform={`translate(0 ${hipDrop})`}>
          <g transform={`rotate(${lean} 152 356)`}>
            <g transform={`translate(0 ${chestLift})`}>
              {handsBehind > 0.5 && frontArm}
              {backArm}
              {basket > 0 && (
                <g opacity={basket}>
                  {/* KERANJANG ANYAMAN di punggung Deden (tali selempang diagonal) */}
                  <path d="M64 250 L104 242 L112 330 L70 336 Z" fill={INK} stroke="rgba(255,214,130,0.45)" strokeWidth="2.5" />
                  <path d="M66 268 L106 262 M68 288 L108 282 M70 308 L110 302" stroke="rgba(255,214,130,0.35)" strokeWidth="2" fill="none" />
                  <path d="M82 246 L86 334 M96 244 L100 332" stroke="rgba(255,214,130,0.25)" strokeWidth="2" fill="none" />
                  <ellipse cx="84" cy="244" rx="22" ry="7" fill="#0a0805" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                  <path d="M104 242 L132 176 L146 182 L118 246" fill={INK} />
                  <path d="M108 240 L134 178" stroke="rgba(255,214,130,0.5)" strokeWidth="2.5" fill="none" />
                </g>
              )}
              {staff > 0 && (
                <g opacity={staff}>
                  {/* TONGKAT KAYU Embah di tangan belakang, ujung menapak tanah */}
                  <path d={`M${backHandX - 2} ${backHandY - 6} L${backHandX - 14} 540`} stroke="#0d0805" strokeWidth="9" strokeLinecap="round" />
                  <path d={`M${backHandX - 2} ${backHandY - 6} L${backHandX - 14} 540`} stroke="rgba(255,214,130,0.35)" strokeWidth="2" strokeLinecap="round" />
                  <circle cx={backHandX - 2} cy={backHandY - 8} r="7" fill={INK} stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                </g>
              )}
              {/* badan */}
              {isFajar ? (
                /* FAJAR: kemeja gelap lengan panjang (kerah + 2 kancing amber),
                   lebih ramping dari Edo; celana panjang gelap (kaki rig). */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  <path d="M140 170 L156 196 L174 170" stroke="rgba(255,225,160,0.45)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="240" r="4" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="280" r="4" fill="rgba(255,214,130,0.6)" />
                  <path d="M120 210 L118 360 M192 210 L194 360" stroke="rgba(255,214,130,0.18)" strokeWidth="2" fill="none" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                </>
              ) : isEdo ? (
                /* EDO: kaos gelap lengan pendek + CELANA RUMAH longgar sampai
                   mata kaki (pakaian rumah, pembeda dari kemeja Fajar);
                   torso lebih berisi (slim 1,07), bahu lebih lebar. */
                <>
                  <path d="M88 300 C90 250 94 206 102 172 C134 158 180 158 212 172 C220 206 224 250 226 300 L228 372 L86 372 Z" fill={INK} />
                  <path d="M102 172 C94 210 90 250 88 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  <path d="M212 172 C220 206 224 250 226 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M100 300 L214 300" stroke="rgba(0,0,0,0.25)" strokeWidth="2" fill="none" />
                  {/* celana rumah longgar menutupi pangkal paha */}
                  <path d="M86 360 L228 360 L232 420 L82 420 Z" fill={INK} />
                </>
              ) : isTata ? (
                /* TATA: gaun/daster anak gelap selutut + lengan pendek;
                   gaun menutupi pangkal paha (overlap >=20). */
                <>
                  <path d="M92 300 C94 250 98 206 106 172 C134 160 178 160 206 172 C214 206 218 250 220 300 L226 452 C196 462 116 462 86 452 Z" fill={INK} />
                  <path d="M146 168 L158 200 L170 168" stroke="rgba(255,225,160,0.35)" strokeWidth="3" fill="none" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M106 172 C100 210 96 250 94 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  <path d="M96 442 C130 450 182 450 218 442" stroke="rgba(255,225,160,0.18)" strokeWidth="4" fill="none" />
                  {/* lengan pendek: lengan rig tetap dua segmen, gaun menutup bahu */}
                  <path d="M106 172 L92 220 L112 228 L124 184 Z" fill={INK} />
                  <path d="M208 172 L222 220 L202 228 L190 184 Z" fill={INK} />
                </>
              ) : isRakaM ? (
                /* RAKA MEMOTRET: kemeja gelap lengan panjang (kerah + 2 kancing
                   amber) + STRAP KAMERA diagonal bahu kiri -> pinggul kanan
                   + kamera analog kecil menggantung di dada (strap). Pembeda
                   dari Raka Menoleh: strap + kamera di dada.
                   R77: kamera dada HANYA saat holdCamera=0 — disembunyikan
                   (opacity 1-holdCamera) saat kamera dipegang/di mata. */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  <path d="M140 170 L156 196 L174 170" stroke="rgba(255,225,160,0.45)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="240" r="4" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="280" r="4" fill="rgba(255,214,130,0.6)" />
                  <path d="M120 210 L118 360 M192 210 L194 360" stroke="rgba(255,214,130,0.18)" strokeWidth="2" fill="none" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.60)" strokeWidth="5" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  {/* R73: lipatan kemeja (2 garis vertikal) supaya torso tidak
                      polos — tetap siluet hitam, detail terbaca sekali lirik */}
                  <path d="M132 220 L130 350 M182 220 L184 350" stroke="rgba(255,214,130,0.22)" strokeWidth="2.5" fill="none" />
                  <path d="M156 210 L156 360" stroke="rgba(0,0,0,0.3)" strokeWidth="2" fill="none" />
                  {/* strap kamera diagonal bahu kiri -> pinggul kanan */}
                  <path d="M104 176 L132 164 L226 340 L206 356 Z" fill={INK} />
                  <path d="M112 178 L136 168 L222 330" stroke="rgba(255,214,130,0.6)" strokeWidth="3.5" fill="none" />
                  <path d="M124 186 L146 176 L210 322" stroke="rgba(255,214,130,0.30)" strokeWidth="3" fill="none" />
                  {/* R77-v2 (audit ulang v1, 2026-12-11): kamera dada DIHAPUS
                      dari grup torso — crossfade dada<->tangan DIGANTI SATU
                      kamera yang berpindah (grup "KAMERA ANALOG" di bawah):
                      crossfade lama meninggalkan DUA kamera semi-transparan
                      di tiap frame transisi angkat/turun (S01 f23-63, S08
                      f1086-1136, S20 f2887-2927) + hantu kamera ~7% di f60.
                      Strap tetap terlihat karena strap bukan kamera. */}
                </>
              ) : isRaka || isRanggaKecil ? (
                /* Raka: baju gelap lengan panjang, sarung diselempang di bahu
                   (pita diagonal), celana gelap di bawah (kaki rig).
                   Rangga Kecil: baju sama TANPA sarung (anak). */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  {!isRanggaKecil && (
                    <>
                      {/* sarung diselempang: pita diagonal bahu kiri -> pinggul kanan */}
                      <path d="M104 176 L132 164 L226 340 L206 356 Z" fill={INK} />
                      <path d="M112 178 L136 168 L222 330" stroke="rgba(255,214,130,0.5)" strokeWidth="3" fill="none" />
                      <path d="M124 186 L146 176 L210 322" stroke="rgba(255,214,130,0.28)" strokeWidth="3" fill="none" />
                    </>
                  )}
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  {/* kerah baju */}
                  <path d="M140 170 L156 196 L174 170" stroke="rgba(255,225,160,0.4)" strokeWidth="3" fill="none" />
                </>
              ) : isRangga ? (
                /* RANGGA: kemeja gelap lengan panjang + TAS SELEMPANG
                   (pita diagonal bahu kanan -> pinggul kiri + tas kecil) */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  <path d="M206 176 L178 164 L88 344 L106 358 Z" fill={INK} />
                  <path d="M200 180 L176 170 L96 332" stroke="rgba(255,214,130,0.45)" strokeWidth="3" fill="none" />
                  <rect x="82" y="330" width="52" height="44" rx="8" fill={INK} stroke="rgba(255,214,130,0.55)" strokeWidth="3" />
                  <path d="M88 340 L128 340" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
                  <path d="M140 170 L156 196 L174 170" stroke="rgba(255,225,160,0.4)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="240" r="4" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="280" r="4" fill="rgba(255,214,130,0.6)" />
                  <path d="M120 210 L118 360 M192 210 L194 360" stroke="rgba(255,214,130,0.18)" strokeWidth="2" fill="none" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                </>
              ) : isDeden || isBagas ? (
                /* DEDEN / BAGAS: kemeja gelap lengan panjang DIGULUNG sampai
                   siku + kerah + 2 kancing amber; celana digulung sampai
                   betis (kaki rig); sandal jepit. Rambut pendek — lihat
                   kepala (R66: belahan + helai, garis amber tipis). */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  <path d="M140 170 L156 196 L174 170" stroke="rgba(255,225,160,0.45)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="240" r="4" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="280" r="4" fill="rgba(255,214,130,0.6)" />
                  <path d="M120 210 L118 360 M192 210 L194 360" stroke="rgba(255,214,130,0.18)" strokeWidth="2" fill="none" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                </>
              ) : isSaut ? (
                /* SAUT: kemeja nelayan gelap lengan panjang + SELENDANG LEHER
                   (kain di leher, ujung jatuh ke dada) + SABUK KAIN di
                   pinggang (nelayan Danau Toba) */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  {/* selendang leher: pita melingkar di leher + ujung ke dada */}
                  <path d="M132 172 L156 158 L182 172 L176 196 L156 186 L138 196 Z" fill={INK} />
                  <path d="M146 186 L140 300 L158 300 L152 188 Z" fill={INK} />
                  <path d="M142 190 L138 292 M152 190 L156 292" stroke="rgba(255,214,130,0.45)" strokeWidth="2.5" fill="none" />
                  {/* sabuk kain di pinggang */}
                  <path d="M92 330 L222 330 L222 348 L92 348 Z" fill={INK} stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                  <path d="M140 170 L156 196 L174 170" stroke="rgba(255,225,160,0.4)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="240" r="4" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="280" r="4" fill="rgba(255,214,130,0.6)" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                </>
              ) : isDarto ? (
                /* DARTO: kaos gelap lengan panjang + ROMPI ORANYE/AMBER
                   (dua strip vertikal + satu strip horizontal di dada) */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  <path d="M116 174 L136 168 L140 368 L120 368 Z" fill="#8a4d12" />
                  <path d="M180 168 L200 174 L196 368 L176 368 Z" fill="#8a4d12" />
                  <path d="M96 246 L220 246 L220 262 L96 262 Z" fill="#8a4d12" />
                  <path d="M124 178 L134 174 L138 360" stroke="rgba(255,214,130,0.55)" strokeWidth="3" fill="none" />
                  <path d="M192 178 L182 174 L178 360" stroke="rgba(255,214,130,0.55)" strokeWidth="3" fill="none" />
                  {/* v4: serat kain rompi + lipatan dada */}
                  <path d="M126 180 L130 360 M186 180 L182 360" stroke="rgba(255,214,130,0.18)" strokeWidth="2" fill="none" />
                  <path d="M118 300 L198 300" stroke="rgba(0,0,0,0.25)" strokeWidth="2" fill="none" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  <path d="M140 170 L156 196 L174 170" stroke="rgba(255,225,160,0.4)" strokeWidth="3" fill="none" />
                </>
              ) : isPakHaji ? (
                /* PAK HAJI: kemeja rapi lengan panjang (kerah + 2 kancing
                   amber), torso LEBIH LEBAR (slim 1,06) */
                <>
                  <path d="M86 300 C88 250 92 206 100 172 C132 158 182 158 214 172 C222 206 226 250 228 300 L230 372 L84 372 Z" fill={INK} />
                  <path d="M136 170 L156 196 L176 170" stroke="rgba(255,225,160,0.5)" strokeWidth="3" fill="none" />
                  <path d="M156 196 L156 368" stroke="rgba(255,214,130,0.25)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="240" r="4" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="280" r="4" fill="rgba(255,214,130,0.6)" />
                  {/* v4: lipatan kemeja */}
                  <path d="M120 210 L118 360 M192 210 L194 360" stroke="rgba(255,214,130,0.18)" strokeWidth="2" fill="none" />
                  <path d="M214 172 C222 206 226 250 228 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M100 172 C94 210 90 250 88 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                </>
              ) : isPakWiryo ? (
                /* PAK WIRYO: baju lusuh lengan panjang (kerah V) */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  <path d="M140 170 L156 198 L172 170" stroke="rgba(255,225,160,0.35)" strokeWidth="3" fill="none" />
                  <path d="M104 246 L120 242 M196 242 L212 246" stroke="rgba(255,214,130,0.25)" strokeWidth="3" fill="none" />
                  {/* v4: garis lusuh baju */}
                  <path d="M100 300 L216 296 M102 330 L214 326" stroke="rgba(0,0,0,0.28)" strokeWidth="2" fill="none" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                </>
              ) : isMbahWiryo ? (
                /* MBAH WIRYO: baju lurik gelap lengan panjang (kerah V +
                   2 kancing amber) + SARUNG kotak gelap sampai mata kaki
                   (menutup kaki rig — Mbah tidak pernah berjalan, hanya
                   berdiri di pagar). Sedikit membungkuk via leanFwd. */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  <path d="M140 170 L156 198 L172 170" stroke="rgba(255,225,160,0.4)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="240" r="4" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="280" r="4" fill="rgba(255,214,130,0.6)" />
                  {/* lurik: garis-garis halus vertikal */}
                  <path d="M120 210 L118 360 M140 206 L140 360 M172 206 L174 360 M192 210 L194 360" stroke="rgba(255,214,130,0.16)" strokeWidth="2" fill="none" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  {/* sarung kotak gelap sampai mata kaki */}
                  <path d="M92 360 L222 360 L226 528 L88 528 Z" fill={INK} />
                  <path d="M92 400 L222 400 M92 440 L224 440 M92 480 L226 480" stroke="rgba(255,214,130,0.22)" strokeWidth="3" fill="none" />
                  <path d="M140 360 L138 528 M172 360 L174 528" stroke="rgba(255,214,130,0.16)" strokeWidth="2" fill="none" />
                  <path d="M88 528 L226 528" stroke="rgba(255,225,160,0.35)" strokeWidth="3" fill="none" />
                </>
              ) : isSastro ? (
                /* SASTRO: beskap Jawa gelap lengan panjang (kerah tegak +
                   2 kancing amber + lurik halus vertikal) + sabuk kain di
                   pinggang. Sarung batik HANYA saat duduk bersila
                   (opacity = sitFloorA) — saat berdiri/berjalan kaki rig
                   terlihat sebagai celana gelap, bukan sarung menutupi
                   kaki (beda dari Mbah Wiryo yang tidak pernah jalan). */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  {/* kerah tegak beskap */}
                  <path d="M138 168 L156 158 L176 168 L172 186 L156 178 L142 186 Z" fill={INK} stroke="rgba(255,225,160,0.45)" strokeWidth="2.5" />
                  <circle cx="156" cy="240" r="4" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="280" r="4" fill="rgba(255,214,130,0.6)" />
                  {/* lurik halus vertikal */}
                  <path d="M120 210 L118 360 M140 206 L140 360 M172 206 L174 360 M192 210 L194 360" stroke="rgba(255,214,130,0.16)" strokeWidth="2" fill="none" />
                  {/* sabuk kain di pinggang */}
                  <path d="M92 330 L222 330 L222 348 L92 348 Z" fill={INK} stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  {/* sarung batik menutupi pangkal paha saat duduk bersila */}
                  <g opacity={sitFloorA}>
                    <path d="M92 360 L222 360 L234 500 L80 500 Z" fill={INK} />
                    <path d="M92 400 L224 400 M88 440 L230 440 M84 480 L232 480" stroke="rgba(255,214,130,0.22)" strokeWidth="3" fill="none" />
                    <path d="M140 360 L138 500 M172 360 L174 500" stroke="rgba(255,214,130,0.16)" strokeWidth="2" fill="none" />
                    <path d="M80 500 L234 500" stroke="rgba(255,225,160,0.35)" strokeWidth="3" fill="none" />
                  </g>
                </>
              ) : isBuLastri || isNenek || isBundo || isOpung || isEmbah || isBuMinah ? (
                /* BU LASTRI / NENEK / BUNDO / OPUNG / BU MINAH: kebaya/daster
                   gelap panjang + SELENDANG (pita diagonal bahu kanan ->
                   pinggul kiri) */
                <>
                  <path d="M88 372 L92 300 C94 250 98 206 106 172 C136 160 178 160 208 172 C216 206 220 250 222 300 L228 452 C196 462 116 462 84 452 Z" fill={INK} />
                  <path d="M206 176 L178 164 L88 344 L106 358 Z" fill={INK} />
                  <path d="M200 180 L176 170 L96 332" stroke="rgba(255,214,130,0.45)" strokeWidth="3" fill="none" />
                  <path d="M206 188 L182 178 L104 340" stroke="rgba(255,214,130,0.22)" strokeWidth="3" fill="none" />
                  <path d="M146 168 L158 202 L170 168" stroke="rgba(255,225,160,0.35)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="232" r="4" fill="rgba(255,214,130,0.55)" />
                  <circle cx="156" cy="262" r="4" fill="rgba(255,214,130,0.55)" />
                  {/* v4: lipatan daster bawah */}
                  <path d="M100 400 L214 396" stroke="rgba(0,0,0,0.25)" strokeWidth="2" fill="none" />
                  <path d="M208 172 C216 206 220 250 221 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M106 172 C100 210 96 250 94 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  <path d="M96 442 C130 450 182 450 218 442" stroke="rgba(255,225,160,0.18)" strokeWidth="4" fill="none" />
                </>
              ) : (
                /* Mbah Sari: kebaya gelap panjang + selendang */
                <>
                  <path d="M88 372 L92 300 C94 250 98 206 106 172 C136 160 178 160 208 172 C216 206 220 250 222 300 L228 452 C196 462 116 462 84 452 Z" fill={INK} />
                  {/* selendang: pita diagonal bahu kanan -> pinggul kiri */}
                  <path d="M206 176 L178 164 L88 344 L106 358 Z" fill={INK} />
                  <path d="M200 180 L176 170 L96 332" stroke="rgba(255,214,130,0.45)" strokeWidth="3" fill="none" />
                  <path d="M146 168 L158 202 L170 168" stroke="rgba(255,225,160,0.35)" strokeWidth="3" fill="none" />
                  <path d="M208 172 C216 206 220 250 221 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M106 172 C100 210 96 250 94 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  <circle cx="156" cy="232" r="4" fill="rgba(255,214,130,0.55)" />
                  <circle cx="156" cy="262" r="4" fill="rgba(255,214,130,0.55)" />
                  <path d="M96 442 C130 450 182 450 218 442" stroke="rgba(255,225,160,0.18)" strokeWidth="4" fill="none" />
                </>
              )}
              {/* leher (massa lebar, tanpa celah terang) */}
              <path d="M130 184 L138 142 L178 142 L186 184 Z" fill={INK} />
              {/* kepala (profil menghadap kanan). M4 (Shot 16): headFlip 0..1
                  = kepala menoleh ke KIRI (cermin di sumbu x=156) — ramp
                  0→1 menganimasikan kepala berputar ke orang di belakang;
                  headFlip=0 sama persis dengan rotate lama (tidak berubah). */}
              <g transform={`translate(156 152) scale(${1 - 2 * Math.max(0, Math.min(1, headFlip))} 1) rotate(${headTilt}) translate(-156 -152)`}>
                <circle cx="160" cy={headCY} r={headR} fill={INK} />
                <path d={`M${noseX} ${headCY - 6} L${noseX + noseLen} ${headCY + 8} L${noseX} ${headCY + noseLen + 2} Z`} fill={INK} />
                {/* rim light tepi wajah (sisi lampu) — R73: diperkuat untuk
                    Raka Memotret + Bu Minah supaya wajah tidak menyatu
                    dengan background gelap */}
                <path d={`M${160 + headR * 0.72} ${headCY - headR * 0.62} A${headR} ${headR} 0 0 1 ${160 + headR * 0.86} ${headCY + headR * 0.45}`} stroke={isRakaM || isBuMinah ? 'rgba(255,214,130,0.88)' : 'rgba(255,214,130,0.70)'} strokeWidth={isRakaM || isBuMinah ? 5 : 4} fill="none" />
                {isDarto ? (
                  <>
                    {/* HELM PROYEK KUNING Darto (kubah + pinggir helm + trim amber) */}
                    <path d="M116 110 A44 44 0 0 1 204 110 Z" fill="#F2B705" />
                    <rect x="104" y="102" width="112" height="9" rx="4.5" fill="#F2B705" />
                    <path d="M122 96 A44 44 0 0 1 198 96" stroke="rgba(255,240,200,0.8)" strokeWidth="3" fill="none" />
                    <path d="M160 66 L160 100" stroke="rgba(180,120,0,0.6)" strokeWidth="3" />
                    {/* v4: gloss helm */}
                    <path d="M128 84 A44 44 0 0 1 158 68" stroke="rgba(255,244,200,0.55)" strokeWidth="4" fill="none" strokeLinecap="round" />
                  </>
                ) : isPakHaji ? (
                  <>
                    {/* HELM PUTIH Pak Haji (beda warna dari helm kuning Darto) */}
                    <path d="M116 110 A44 44 0 0 1 204 110 Z" fill="#EDEBE2" />
                    <rect x="104" y="102" width="112" height="9" rx="4.5" fill="#EDEBE2" />
                    <path d="M122 96 A44 44 0 0 1 198 96" stroke="rgba(255,214,130,0.8)" strokeWidth="3" fill="none" />
                    <path d="M160 66 L160 100" stroke="rgba(150,130,60,0.6)" strokeWidth="3" />
                  </>
                ) : isPakWiryo ? (
                  <>
                    {/* TOPI CAPING Pak Wiryo (kerucut lebar, trim amber) */}
                    <path d="M96 122 L160 52 L224 122 Z" fill="#1a1408" stroke="rgba(255,214,130,0.55)" strokeWidth="3" />
                    <path d="M116 104 L160 66 L204 104" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
                    <circle cx="160" cy="52" r="4" fill="rgba(255,214,130,0.6)" />
                  </>
                ) : isMbahWiryo ? (
                  <>
                    {/* BLANGKON Mbah Wiryo (R66): lipatan kain di depan +
                        simpul di belakang + garis amber tipis di tepi —
                        WAJIB terbaca sekali lirik, bukan massa hitam halus */}
                    <path d="M116 118 C110 74 132 50 160 50 C190 50 206 76 202 116 C196 94 184 82 160 82 C136 82 122 94 116 118 Z" fill={INK} />
                    {/* lipatan kain depan */}
                    <path d="M124 84 C140 70 180 70 196 84" stroke="rgba(255,225,160,0.55)" strokeWidth="3" fill="none" />
                    <path d="M132 68 C146 58 174 58 188 68" stroke="rgba(255,225,160,0.4)" strokeWidth="2.5" fill="none" />
                    {/* simpul belakang */}
                    <circle cx="112" cy="92" r="9" fill={INK} stroke="rgba(255,214,130,0.55)" strokeWidth="2" />
                    {/* rambut putih tipis di tepi */}
                    <path d="M118 112 C124 104 132 100 140 98" stroke="rgba(240,240,230,0.7)" strokeWidth="2.5" fill="none" />
                    <path d="M202 112 C196 104 188 100 180 98" stroke="rgba(240,240,230,0.7)" strokeWidth="2.5" fill="none" />
                    {/* rim light tepi blangkon */}
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.45)" strokeWidth="3" fill="none" />
                  </>
                ) : isSastro ? (
                  <>
                    {/* BLANGKON Sastro (R66): lipatan kain depan TINGGI +
                        runcing + simpul belakang KECIL + garis amber tipis
                        — TANPA rambut putih (lebih muda dari Mbah Wiryo),
                        WAJIB terbaca sekali lirik sebagai blangkon dalang */}
                    <path d="M114 120 C106 70 130 44 160 44 C192 44 208 72 204 118 C198 92 184 76 160 76 C136 76 120 92 114 120 Z" fill={INK} />
                    {/* lipatan kain depan tinggi */}
                    <path d="M122 78 C140 60 180 60 198 78" stroke="rgba(255,225,160,0.55)" strokeWidth="3" fill="none" />
                    <path d="M132 62 C146 50 174 50 188 62" stroke="rgba(255,225,160,0.4)" strokeWidth="2.5" fill="none" />
                    {/* puncak runcing blangkon dalang */}
                    <path d="M160 44 L166 58 L154 58 Z" fill={INK} stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                    {/* simpul belakang kecil */}
                    <circle cx="110" cy="88" r="7" fill={INK} stroke="rgba(255,214,130,0.55)" strokeWidth="2" />
                    {/* rim light tepi blangkon */}
                    <path d="M116 92 C138 68 182 68 202 92" stroke="rgba(255,214,130,0.45)" strokeWidth="3" fill="none" />
                  </>
                ) : isBuMinah ? (
                  <>
                    {/* BU MINAH (R74): kerudung BULAT + LEBAR, drape pendek
                        melebar ke bahu — BEDA dari kerudung panjang-sempit
                        Bu Lastri/Nenek/Opung/Embah Imas. Bros BULAT (bukan
                        wajik), simpul dagu, muka lebih bulat (headR 44).
                        Wajah tetap terbaca. */}
                    <path d="M104 220 C96 140 104 72 132 48 C146 36 174 36 188 48 C216 72 224 140 216 220 L200 220 C208 168 206 128 196 104 C186 82 174 74 160 74 C146 74 134 82 124 104 C114 128 112 168 120 220 Z" fill={INK} />
                    {/* rim light tepi luar kerudung + bingkai wajah */}
                    <path d="M104 220 C96 140 104 72 132 48 C146 36 174 36 188 48 C216 72 224 140 216 220" stroke="rgba(255,214,130,0.55)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                    <path d="M120 220 C112 168 114 128 124 104 C134 82 146 74 160 74 C174 74 186 82 196 104 C206 128 208 168 200 220" stroke="rgba(255,225,160,0.35)" strokeWidth="2.5" fill="none" />
                    {/* lipatan drape bulat */}
                    <path d="M118 90 C136 74 184 74 202 90" stroke="rgba(255,225,160,0.4)" strokeWidth="3" fill="none" strokeLinecap="round" />
                    <path d="M110 140 C106 165 106 185 110 205" stroke="rgba(255,205,110,0.35)" strokeWidth="3" fill="none" strokeLinecap="round" />
                    <path d="M210 140 C214 165 214 185 210 205" stroke="rgba(255,205,110,0.35)" strokeWidth="3" fill="none" strokeLinecap="round" />
                    {/* simpul dagu */}
                    <path d="M140 152 Q160 164 180 152" stroke="rgba(255,225,160,0.45)" strokeWidth="2.5" fill="none" />
                    {/* bros BULAT di pelipis (bukan wajik seperti Opung/dll) */}
                    <circle cx="198" cy="112" r="7" fill="#FFD666" stroke="rgba(120,70,0,0.6)" strokeWidth="1.5" />
                    <circle cx="198" cy="112" r="2.5" fill="rgba(255,244,200,0.9)" />
                  </>
                ) : isBuLastri || isNenek || isOpung || isEmbah ? (
                  <>
                    {/* KERUDUNG Bu Lastri / Nenek / Opung (menutup rambut,
                        jepit amber) — bingkai kain di sekeliling wajah, wajah
                        tetap terbaca */}
                    <path d="M108 222 C100 140 106 78 134 54 C148 42 172 42 186 54 C214 78 220 140 212 222 L196 222 C204 170 202 130 194 108 C186 88 174 80 160 80 C146 80 134 88 126 108 C118 130 116 170 124 222 Z" fill={INK} />
                    {/* v2 (revisi R66, 10 Des 2026 — kerudung Opung kebaca gumpalan
                        hitam): jepit amber diganti bros wajik yang jelas + (khusus
                        Opung) rim light tepi kerudung + lipatan drape, supaya sekali
                        lirik kebaca kerudung, bukan hood/rambut. Bentuk kerudung
                        tidak diubah, tetap kerudung sesuai bible. */}
                    <path d="M196 108 L204 118 L196 128 L188 118 Z" fill="#FFD666" stroke="rgba(120,70,0,0.6)" strokeWidth="1.5" />
                    <circle cx="196" cy="118" r="2.5" fill="rgba(255,244,200,0.9)" />
                    {(isOpung || isEmbah) && (
                      <>
                        {/* rim light tepi luar kerudung + bingkai wajah */}
                        <path d="M108 222 C100 140 106 78 134 54 C148 42 172 42 186 54 C214 78 220 140 212 222" stroke="rgba(255,214,130,0.5)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                        <path d="M124 222 C116 170 118 130 126 108 C134 88 146 80 160 80 C174 80 186 88 194 108 C202 130 204 170 196 222" stroke="rgba(255,225,160,0.35)" strokeWidth="2.5" fill="none" />
                        {/* lipatan drape kain */}
                        <path d="M130 66 C148 52 172 52 190 66" stroke="rgba(255,225,160,0.35)" strokeWidth="3" fill="none" strokeLinecap="round" />
                        <path d="M112 130 C108 160 108 185 112 205" stroke="rgba(255,205,110,0.30)" strokeWidth="3" fill="none" strokeLinecap="round" />
                        <path d="M208 130 C212 160 212 185 208 205" stroke="rgba(255,205,110,0.30)" strokeWidth="3" fill="none" strokeLinecap="round" />
                        {/* R74: lipatan drape Bu Minah PINDAH ke branch kerudung
                            barunya sendiri (di atas) */}
                      </>
                    )}
                  </>
                ) : isBundo ? (
                  <>
                    {/* rambut panjang sebahu Bundo (muda): bingkai rambut di
                        sekeliling wajah, wajah tetap terbaca */}
                    <path d="M112 210 C106 130 112 70 140 52 C152 44 168 44 180 52 C208 70 214 130 208 210 L192 208 C198 160 196 110 184 92 C174 78 146 78 136 92 C124 110 122 160 128 208 Z" fill={INK} />
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
                    <path d="M126 130 C122 160 122 180 126 200" stroke="rgba(255,205,110,0.3)" strokeWidth="3" fill="none" />
                    <path d="M194 130 C198 160 198 180 194 200" stroke="rgba(255,205,110,0.3)" strokeWidth="3" fill="none" />
                  </>
                ) : isFajar ? (
                  <>
                    {/* FAJAR (R66): rambut pendek RAPI menempel kepala — belahan
                        rambut + 2-3 helai terlihat, garis amber tipis. */}
                    <path d="M116 118 C110 74 132 50 160 50 C190 50 206 76 202 116 C196 94 184 82 160 82 C136 82 122 94 116 118 Z" fill={INK} />
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
                    <path d="M160 52 L156 82" stroke="rgba(255,225,160,0.55)" strokeWidth="2.5" fill="none" />
                    <path d="M138 62 C146 70 152 76 158 80" stroke="rgba(255,225,160,0.45)" strokeWidth="2" fill="none" />
                    <path d="M182 62 C174 70 168 76 162 80" stroke="rgba(255,225,160,0.45)" strokeWidth="2" fill="none" />
                  </>
                ) : isEdo ? (
                  <>
                    {/* EDO (R66): rambut pendek BERANTAKAN — helai acak ke
                        berbagai arah + garis amber tipis (pembeda Fajar). */}
                    <path d="M114 120 C106 72 132 48 160 48 C190 48 208 74 204 118 C198 92 184 80 160 80 C134 80 120 94 114 120 Z" fill={INK} />
                    <path d="M118 96 C140 72 182 72 202 96" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
                    <path d="M132 56 L142 78" stroke="rgba(255,225,160,0.5)" strokeWidth="2.5" fill="none" />
                    <path d="M160 48 L164 74" stroke="rgba(255,225,160,0.5)" strokeWidth="2.5" fill="none" />
                    <path d="M188 56 L176 78" stroke="rgba(255,225,160,0.5)" strokeWidth="2.5" fill="none" />
                    <path d="M146 52 L140 70 M176 52 L182 70" stroke="rgba(255,214,130,0.4)" strokeWidth="2" fill="none" />
                  </>
                ) : isTata ? (
                  <>
                    {/* TATA (R66): rambut panjang SEBAHU + JEPIT/PITA KECIL amber
                        di sisi kanan kepala — penanda gender + usia. */}
                    <path d="M112 210 C106 130 112 70 140 52 C152 44 168 44 180 52 C208 70 214 130 208 210 L192 208 C198 160 196 110 184 92 C174 78 146 78 136 92 C124 110 122 160 128 208 Z" fill={INK} />
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
                    <path d="M126 130 C122 160 122 180 126 200" stroke="rgba(255,205,110,0.3)" strokeWidth="3" fill="none" />
                    <path d="M194 130 C198 160 198 180 194 200" stroke="rgba(255,205,110,0.3)" strokeWidth="3" fill="none" />
                    {/* jepit/pita kecil amber di sisi kanan kepala */}
                    <path d="M196 108 L204 118 L196 128 L188 118 Z" fill="#FFD666" stroke="rgba(120,70,0,0.6)" strokeWidth="1.5" />
                    <circle cx="196" cy="118" r="2.5" fill="rgba(255,244,200,0.9)" />
                  </>
                ) : isRakaM ? (
                  <>
                    {/* RAKA MEMOTRET (R74): rambut BERANTAKAN SPIKY anak konten
                        Jakarta — BEDA dari Fajar (belahan tengah rapi) + Edo
                        (acak halus) + Raka Menoleh (belahan rapi). Mahkota
                        bergerigi + poni zigzag + jambul samping — terbaca
                        sekali lirik sebagai rambut, bukan belahan. */}
                    <path d="M116 118 C110 74 132 50 160 50 C190 50 206 76 202 116 C196 96 184 86 160 86 C136 86 122 96 116 118 Z" fill={INK} />
                    {/* mahkota bergerigi: 3 duri menonjol di atas dome */}
                    <path d="M138 56 L146 38 L154 54 Z" fill={INK} />
                    <path d="M158 52 L166 32 L174 52 Z" fill={INK} />
                    <path d="M180 56 L188 40 L194 58 Z" fill={INK} />
                    <path d="M138 56 L146 38 L154 54" stroke="rgba(255,214,130,0.55)" strokeWidth="2" fill="none" />
                    <path d="M158 52 L166 32 L174 52" stroke="rgba(255,214,130,0.55)" strokeWidth="2" fill="none" />
                    <path d="M180 56 L188 40 L194 58" stroke="rgba(255,214,130,0.55)" strokeWidth="2" fill="none" />
                    {/* poni zigzag di dahi (bukan belahan lurus) */}
                    <path d="M126 92 L140 80 L152 92 L164 80 L176 92 L188 82" stroke="rgba(255,225,160,0.6)" strokeWidth="2.5" fill="none" />
                    {/* jambul samping kanan (arah hadap) */}
                    <path d="M200 84 L212 74 L206 92 Z" fill={INK} stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                    {/* rim tepi rambut */}
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.5)" strokeWidth="3" fill="none" />
                  </>
                ) : isRaka || isRangga || isRanggaKecil || isSaut || isDeden ? (
                  <>
                    {/* rambut pendek pemuda: massa menempel kepala */}
                    <path d="M116 118 C110 74 132 50 160 50 C190 50 206 76 202 116 C196 94 184 82 160 82 C136 82 122 94 116 118 Z" fill={INK} />
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
                    {(isDeden || isBagas || isRakaM) && (
                      <>
                        {/* R66: belahan rambut + 2-3 helai terlihat, garis amber tipis */}
                        <path d="M160 52 L156 82" stroke="rgba(255,225,160,0.55)" strokeWidth="2.5" fill="none" />
                        <path d="M138 62 C146 70 152 76 158 80" stroke="rgba(255,225,160,0.45)" strokeWidth="2" fill="none" />
                        <path d="M182 62 C174 70 168 76 162 80" stroke="rgba(255,225,160,0.45)" strokeWidth="2" fill="none" />
                        <path d="M126 88 C132 80 142 74 152 72" stroke="rgba(255,214,130,0.35)" strokeWidth="2" fill="none" />
                        {/* R73: helai tambahan + garis tepi rambut supaya rambut
                            Raka Memotret makin terbaca sekali lirik */}
                        {isRakaM && (
                          <>
                            <path d="M148 54 C152 64 154 72 156 80" stroke="rgba(255,225,160,0.5)" strokeWidth="2" fill="none" />
                            <path d="M172 54 C168 64 166 72 164 80" stroke="rgba(255,225,160,0.5)" strokeWidth="2" fill="none" />
                            <path d="M116 96 C140 74 180 74 202 96" stroke="rgba(255,214,130,0.5)" strokeWidth="3" fill="none" />
                          </>
                        )}
                      </>
                    )}
                    {isSaut && (
                      <>
                        {/* ikat kepala nelayan (bandana gelap + simpul bulat di samping) */}
                        <path d="M116 102 C140 86 182 86 204 102 L200 116 C180 100 140 100 120 116 Z" fill={INK} stroke="rgba(255,214,130,0.55)" strokeWidth="2.5" />
                        <circle cx="206" cy="108" r="8" fill={INK} stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                      </>
                    )}
                  </>
                ) : (
                  <>
                    {/* sanggul + selendang menutup ubun-ubun */}
                    <path d="M116 118 C110 74 132 50 160 50 C190 50 206 76 202 116 C196 94 184 82 160 82 C136 82 122 94 116 118 Z" fill={INK} />
                    <circle cx="130" cy="82" r="15" fill={INK} />
                    <path d="M118 78 L142 86" stroke="rgba(255,214,130,0.6)" strokeWidth="3" />
                    <path d="M122 108 C112 140 110 170 116 196" stroke="rgba(255,205,110,0.3)" strokeWidth="3" fill="none" />
                  </>
                )}
                {/* R74: alis RakaM TEBAL + LURUS (bukan alis tipis miring
                    seperti karakter lain) */}
                <rect x={eyeX - 8} y={eyeY - 10} width={isRakaM ? 20 : 16} height={isRakaM ? 4.5 : 3.6} rx="1.8" fill="rgba(255,240,200,0.85)" transform={`rotate(${isRakaM ? -2 : tremble > 0.3 ? -16 : -6} ${eyeX} ${eyeY - 8})`} />
                <ellipse cx={eyeX} cy={eyeY} rx={eyeRX} ry={eyeRYx} fill="rgba(255,240,200,0.9)" />
                {/* R74: tahi lalat penanda khas — RakaM di pipi kiri bawah
                    mata; BuMinah di dagu (posisi beda = orang beda) */}
                {isRakaM && <circle cx={eyeX - 14} cy={eyeY + 18} r="2.2" fill="rgba(255,240,200,0.9)" />}
                {isBuMinah && <circle cx={mouthX} cy={mouthY + 14} r="2" fill="rgba(255,240,200,0.9)" />}
                {whistle > 0.5 ? (
                  <circle cx={mouthX} cy={mouthY} r="4" fill="rgba(255,240,200,0.9)" />
                ) : jawSet > 0.5 ? (
                  <path d={`M${mouthX - 7} ${mouthY} L${mouthX + 8} ${mouthY - 1}`} stroke="rgba(255,240,200,0.85)" strokeWidth="2.6" fill="none" />
                ) : smile > 0.5 && !speaking ? (
                  <path d={`M${mouthX - 7} ${mouthY - 2} Q${mouthX + 1} ${mouthY + 9} ${mouthX + 10} ${mouthY - 1}`} stroke="rgba(255,240,200,0.85)" strokeWidth="2.6" fill="none" />
                ) : (
                  <ellipse cx={mouthX} cy={mouthY} rx="5" ry={mouthRy} fill="rgba(255,240,200,0.8)" />
                )}
              </g>
              {handsBehind < 0.5 && frontArm}
              {countThree > 0 && (
                <g opacity={Math.min(1, countThree * 2)}>
                  <path d={`M${handX - 4} ${handY - 12} L${handX - 6} ${handY - 30}`} stroke={INK} strokeWidth="7" strokeLinecap="round" opacity={countThree > 0.1 ? 1 : 0} />
                  <path d={`M${handX + 6} ${handY - 12} L${handX + 6} ${handY - 32}`} stroke={INK} strokeWidth="7" strokeLinecap="round" opacity={countThree > 0.4 ? 1 : 0} />
                  <path d={`M${handX + 16} ${handY - 10} L${handX + 20} ${handY - 28}`} stroke={INK} strokeWidth="7" strokeLinecap="round" opacity={countThree > 0.7 ? 1 : 0} />
                </g>
              )}
              {lantern > 0.05 && (
                <g opacity={lantern} transform={`translate(${frontBusy ? backHandX : handX} ${frontBusy ? backHandY : handY})`}>
                  {/* ground = jarak genggaman ke tanah (y=540) supaya genangan
                      cahaya selalu jatuh di tanah, bukan melayang */}
                  <LampG frame={frame} dim={lampDim} ground={540 - handY} />
                </g>
              )}
              {/* tali tambang di genggaman (Sumur Tua): tali vertikal lewat
                  tangan depan — digambar dari koordinat tangan HASIL HITUNG
                  (R64: tali WAJIB nempel di genggaman di semua frame,
                  termasuk saat ganti tangan dan saat gestur). */}
              {rope > 0.05 && (
                <g opacity={rope}>
                  <path d={`M${handX} -60 L${handX} 575`} stroke="#6b4a22" strokeWidth="7" strokeLinecap="round" />
                  <path d={`M${handX} -60 L${handX} 575`} stroke="rgba(255,225,160,0.35)" strokeWidth="2" strokeDasharray="6 8" />
                </g>
              )}
              {/* gapit kayu wayang di genggaman (Wayang Dalang): batang kayu
                  turun dari tangan ke tikar — digambar dari koordinat
                  tangan HASIL HITUNG (R64: gapit WAJIB nempel di
                  genggaman di semua frame, termasuk saat bergetar dan
                  saat ditarik dari layar). */}
              {gapit > 0.05 && (
                <g opacity={gapit} transform={`translate(${handX} ${handY})`}>
                  <path d="M0 0 L14 210" stroke="#6b4a22" strokeWidth="9" strokeLinecap="round" />
                  <path d="M0 0 L14 210" stroke="rgba(255,225,160,0.35)" strokeWidth="2" strokeDasharray="8 10" />
                  <circle cx="0" cy="0" r="10" fill={INK} stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
                </g>
              )}
              {/* SURAT di genggaman (Rumah Tanpa Bayangan): kertas putih
                  terbuka di tangan depan — jangkar = koordinat tangan HASIL
                  HITUNG (R64: surat WAJIB nempel di genggaman di semua
                  frame). Tremble = gemetar halus saat membaca. */}
              {holdLetter > 0.05 && (
                <g opacity={holdLetter} transform={`translate(${handX} ${handY}) rotate(${-6 + (tremble > 0 ? Math.sin(frame * 7.7) * 2 * tremble : 0)})`}>
                  <rect x="-8" y="-150" width="96" height="128" rx="4" fill="#efe8d2" stroke="rgba(255,214,130,0.7)" strokeWidth="2.5" />
                  <path d="M0 -150 L0 -22" stroke="rgba(120,90,40,0.35)" strokeWidth="1.5" />
                  <g stroke="rgba(60,45,20,0.55)" strokeWidth="2" fill="none">
                    <path d="M6 -132 L76 -132 M6 -118 L76 -118 M6 -104 L76 -104 M6 -90 L60 -90 M6 -76 L76 -76 M6 -62 L66 -62 M6 -48 L76 -48" />
                  </g>
                  <path d="M-8 -86 L88 -86" stroke="rgba(120,90,40,0.3)" strokeWidth="1" />
                  {/* jari menahan tepi bawah surat */}
                  <circle cx="6" cy="-24" r="9" fill={INK} />
                  <circle cx="30" cy="-22" r="9" fill={INK} />
                </g>
              )}
              {/* boneka/kain kecil di genggaman Tata (Shot 07) */}
              {doll > 0.05 && (
                <g opacity={doll} transform={`translate(${handX} ${handY + 18})`}>
                  <circle cx="0" cy="-26" r="12" fill={INK} stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                  <path d="M-10 -14 L10 -14 L6 16 L-6 16 Z" fill={INK} stroke="rgba(255,214,130,0.45)" strokeWidth="2" />
                  <path d="M-10 -8 L-20 6 M10 -8 L20 6" stroke={INK} strokeWidth="7" strokeLinecap="round" />
                </g>
              )}
              {/* KAMERA ANALOG — SATU kamera (R77-v2, audit ulang v1):
                  crossfade DUA kamera (dada + tangan) DIGANTI satu kamera
                  yang BERPINDAH: jangkar = mix posisi dada (194,314) <->
                  genggaman (handX,handY) oleh holdCamera; skala mix 0,68
                  (gantung di dada) <-> 1,0 (di mata). Opacity SELALU 1 —
                  tidak pernah dua kamera, tidak pernah kamera hantu.
                  chestCam=0 (kamar gelap S09/S11/S21: kamera ada DI MEJA)
                  menyembunyikan kamera di figur. Strap tetap terlihat.
                  R64: kamera nempel di genggaman saat dipegang; saat
                  menggantung, tangan istirahat di samping kamera.
                  Lensa menghadap kanan (ke arah subjek yang dipotret). */}
              {isRakaM ? (
                chestCam > 0 && (
                  <g transform={`translate(${mix(194, handX, holdCamera)} ${mix(314, handY, holdCamera)}) scale(${mix(0.68, 1, holdCamera)})`}>
                    {/* R73: kamera DIPERBESAR (+12%) + rim diperkuat supaya
                        objek kunci terbaca sekali lirik */}
                    <rect x="-42" y="-22" width="76" height="44" rx="6" fill="#0d0a06" stroke="rgba(255,214,130,0.85)" strokeWidth="3" />
                    <rect x="-32" y="-30" width="18" height="10" rx="2" fill="#0d0a06" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
                    <circle cx="16" cy="0" r="14" fill="#1a2436" stroke="rgba(255,214,130,0.85)" strokeWidth="3" />
                    <circle cx="16" cy="0" r="6.5" fill="#3a5a7a" />
                    <circle cx="16" cy="0" r="2.5" fill="rgba(255,240,200,0.85)" />
                    <circle cx="26" cy="-22" r="4.5" fill="#FFD666" stroke="rgba(120,70,0,0.6)" strokeWidth="1.5" />
                    {/* jari menahan bodi kamera — hanya saat dipegang */}
                    <g opacity={holdCamera}>
                      <circle cx="-32" cy="24" r="8" fill={INK} />
                      <circle cx="-8" cy="26" r="8" fill={INK} />
                    </g>
                  </g>
                )
              ) : (
                holdCamera > 0.05 && (
                  <g opacity={holdCamera} transform={`translate(${handX} ${handY})`}>
                    <rect x="-42" y="-22" width="76" height="44" rx="6" fill="#0d0a06" stroke="rgba(255,214,130,0.85)" strokeWidth="3" />
                    <rect x="-32" y="-30" width="18" height="10" rx="2" fill="#0d0a06" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
                    <circle cx="16" cy="0" r="14" fill="#1a2436" stroke="rgba(255,214,130,0.85)" strokeWidth="3" />
                    <circle cx="16" cy="0" r="6.5" fill="#3a5a7a" />
                    <circle cx="16" cy="0" r="2.5" fill="rgba(255,240,200,0.85)" />
                    <circle cx="26" cy="-22" r="4.5" fill="#FFD666" stroke="rgba(120,70,0,0.6)" strokeWidth="1.5" />
                    {/* jari menahan bodi kamera */}
                    <circle cx="-32" cy="24" r="8" fill={INK} />
                    <circle cx="-8" cy="26" r="8" fill={INK} />
                  </g>
                )
              )}
              {/* ROL FILM di genggaman (Raka Memotret): SILINDER + lidah film
                  berlubang — jangkar = tangan HASIL HITUNG (R64).
                  C2 (audit ulang v1): DIGAMBAR ULANG — versi lama (kotak +
                  lingkaran mirip lensa) sekali lirik terbaca sebagai KAMERA
                  KEDUA. Sekarang: badan silinder (tutup atas ELIPS = bukti
                  silinder, bukan kotak datar) + pita label kuningan +
                  lidah film strip dengan lubang sprocket di kedua tepi.
                  TANPA lingkaran lensa/viewfinder — bentuk beda tegas dari
                  kamera. */}
              {holdRoll > 0.05 && (
                <g opacity={holdRoll} transform={`translate(${handX} ${handY})`}>
                  {/* R73: rol film DIPERBESAR (+25%) + rim diperkuat supaya
                      objek kunci terbaca sekali lirik */}
                  <rect x="-20" y="-40" width="40" height="54" rx="6" fill="#2a2a2e" stroke="rgba(255,214,130,0.85)" strokeWidth="3" />
                  <ellipse cx="0" cy="-40" rx="20" ry="6" fill="#4a4a52" stroke="rgba(255,214,130,0.7)" strokeWidth="2" />
                  <ellipse cx="0" cy="14" rx="20" ry="5" fill="#1a1a1e" stroke="rgba(255,214,130,0.5)" strokeWidth="1.5" />
                  <rect x="-20" y="-14" width="40" height="10" fill="#8a7a4a" stroke="rgba(255,214,130,0.5)" strokeWidth="1" />
                  <rect x="-10" y="14" width="20" height="40" fill="#c9b896" stroke="rgba(255,214,130,0.6)" strokeWidth="1.5" />
                  <g fill="rgba(60,45,20,0.7)">
                    <rect x="-8" y="20" width="3.5" height="4" /><rect x="4.5" y="20" width="3.5" height="4" />
                    <rect x="-8" y="30" width="3.5" height="4" /><rect x="4.5" y="30" width="3.5" height="4" />
                    <rect x="-8" y="40" width="3.5" height="4" /><rect x="4.5" y="40" width="3.5" height="4" />
                  </g>
                  <path d="M-10 28 L10 28" stroke="rgba(60,45,20,0.5)" strokeWidth="1.5" />
                </g>
              )}
              {/* FOTO CETAK di genggaman (Raka Memotret): kertas foto +
                  gambar rumah + jendela menyala di dalam — jangkar = tangan
                  HASIL HITUNG (R64). Gambar detail (foto ke-37 / jendela
                  kosong) digambar sebagai set terpisah di close-up. */}
              {holdPhoto > 0.05 && (
                <g opacity={holdPhoto} transform={`translate(${handX} ${handY}) rotate(${-6 + (tremble > 0 ? Math.sin(frame * 7.7) * 2 * tremble : 0)})`}>
                  <rect x="-8" y="-150" width="96" height="128" rx="4" fill="#efe8d2" stroke="rgba(255,214,130,0.7)" strokeWidth="2.5" />
                  {/* gambar di dalam foto — ikut jenis foto (R73 frame-check
                      f1880/f3360: Shot 13 pegang foto ke-37, Shot 23 pegang
                      foto jendela kosong — bukan foto rumah biasa) */}
                  {holdPhotoKind === 'jendela' && (
                    <g>
                      <rect x="2" y="-140" width="76" height="88" fill="#1a1208" />
                      <path d="M14 -96 L40 -118 L66 -96 Z" fill="#0d0805" />
                      <rect x="18" y="-96" width="44" height="30" fill="#0d0805" />
                      <rect x="42" y="-88" width="12" height="16" fill="#f5a623" />
                      <path d="M42 -88 L54 -88" stroke="rgba(255,240,200,0.9)" strokeWidth="1.5" />
                    </g>
                  )}
                  {holdPhotoKind === 'dariDalam' && (
                    <g>
                      <rect x="2" y="-140" width="76" height="88" fill="#0d0f1e" />
                      <path d="M2 -96 L78 -96 M40 -140 L40 -52" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                      <circle cx="40" cy="-112" r="10" fill="#04060a" />
                      <path d="M32 -102 L48 -102 L46 -78 L34 -78 Z" fill="#04060a" />
                      <rect x="50" y="-100" width="14" height="10" rx="2" fill="#0d0a06" stroke="rgba(255,214,130,0.7)" strokeWidth="1.5" />
                    </g>
                  )}
                  {holdPhotoKind === 'kosong' && (
                    <g>
                      <rect x="2" y="-140" width="76" height="88" fill="#241708" />
                      <rect x="24" y="-124" width="32" height="44" fill="#101a2a" stroke="rgba(255,214,130,0.7)" strokeWidth="2" />
                      <path d="M40 -124 L40 -80 M24 -102 L56 -102" stroke="rgba(255,214,130,0.55)" strokeWidth="2" />
                    </g>
                  )}
                  {/* jari menahan tepi bawah foto */}
                  <circle cx="6" cy="-24" r="9" fill={INK} />
                  <circle cx="30" cy="-22" r="9" fill={INK} />
                </g>
              )}
              {/* timba kayu di genggaman (Sumur Tua): tergantung di tali
                  pendek dari tangan depan; pour = dimiringkan saat menuang.
                  HARUS terbaca sebagai timba sumur (kayu + tali), bukan
                  ember seng. */}
              {bucket > 0.05 && (
                <g opacity={bucket} transform={`translate(${handX} ${handY + 66}) rotate(${-30 * pour})`}>
                  <path d="M0 -66 L0 -18" stroke="#6b4a22" strokeWidth="6" strokeLinecap="round" />
                  <path d="M-30 -18 L30 -18 L24 34 L-24 34 Z" fill="#2a1c08" stroke="rgba(255,214,130,0.65)" strokeWidth="3" />
                  <g stroke="rgba(255,214,130,0.35)" strokeWidth="2" fill="none">
                    <path d="M-28 -4 L28 -4 M-26 12 L26 12" />
                    <path d="M-10 -18 L-12 34 M10 -18 L12 34" />
                  </g>
                  <ellipse cx="0" cy="-18" rx="30" ry="7" fill="#0a0805" stroke="rgba(255,214,130,0.65)" strokeWidth="2.5" />
                  <ellipse cx="0" cy="-18" rx="22" ry="4.5" fill="#1d2f45" opacity="0.9" />
                </g>
              )}
              {/* ember seng di genggaman (Sumur Tua): silinder logam +
                  pegangan kawat ke tangan depan; air di dalam saat penuh.
                  Beda jelas dari timba kayu (logam, bukan kayu). */}
              {pail > 0.05 && (
                <g opacity={pail} transform={`translate(${handX} ${handY + 58})`}>
                  <path d="M0 -58 L-14 -16 M0 -58 L14 -16" stroke="rgba(220,225,235,0.8)" strokeWidth="3" fill="none" />
                  <path d="M-30 -16 L30 -16 L26 34 L-26 34 Z" fill="#3a4048" stroke="rgba(255,214,130,0.6)" strokeWidth="2.5" />
                  <ellipse cx="0" cy="-16" rx="30" ry="8" fill="#565e68" stroke="rgba(255,214,130,0.6)" strokeWidth="2.5" />
                  <ellipse cx="0" cy="-16" rx="22" ry="5" fill="#7fa8c9" opacity="0.85" />
                  <path d="M-28 6 L28 6" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
                </g>
              )}
              {/* nampan sesaji di tangan depan (Darto / Bu Lastri) */}
              {tray > 0.05 && (
                <g opacity={tray} transform={`translate(${handX} ${handY - 14})`}>
                  <ellipse cx="0" cy="0" rx="56" ry="14" fill="#14260f" stroke="rgba(255,214,130,0.75)" strokeWidth="2.5" />
                  <ellipse cx="-16" cy="-7" rx="15" ry="10" fill="#e8ddc0" opacity="0.85" />
                  <circle cx="14" cy="-9" r="9" fill="#c98a2e" />
                  <circle cx="30" cy="-4" r="5" fill="#d94f4f" />
                  <circle cx="0" cy="-11" r="5" fill="#e8b4d0" />
                </g>
              )}
              {/* kain ulos di tangan depan (Opung -> Saut -> haluan perahu).
                  Kalau lentera sedang dipegang tangan depan, ulos pindah ke
                  tangan belakang (kain terlipat di tangan kiri) supaya dua
                  properti tidak bertumpuk di satu genggaman. */}
              {ulos > 0.05 && (
                <g opacity={ulos} transform={`translate(${lantern > 0.05 ? backHandX : handX} ${(lantern > 0.05 ? backHandY : handY) - 10})`}>
                  <rect x="-52" y="-18" width="104" height="40" rx="6" fill="#8a1f1f" stroke="rgba(255,235,200,0.85)" strokeWidth="2.5" />
                  <path d="M-52 -6 L52 -6 M-52 6 L52 6" stroke="rgba(255,235,200,0.7)" strokeWidth="2.5" />
                  <path d="M-52 -12 L52 -12" stroke="#111" strokeWidth="4" />
                  <path d="M-52 12 L52 12" stroke="#111" strokeWidth="4" />
                  <circle cx="-16" cy="0" r="5" fill="#FFD600" opacity="0.8" />
                  <circle cx="16" cy="0" r="5" fill="#FFD600" opacity="0.8" />
                </g>
              )}
              {/* kain songket di tangan depan (Rangga, klimaks) */}
              {songket > 0.05 && (
                <g opacity={songket} transform={`translate(${handX} ${handY - 10})`}>
                  <rect x="-52" y="-18" width="104" height="40" rx="6" fill="#7a1f1f" stroke="rgba(255,214,130,0.8)" strokeWidth="2.5" />
                  <path d="M-52 -6 L52 -6 M-52 6 L52 6" stroke="rgba(255,214,130,0.65)" strokeWidth="2.5" />
                  <path d="M-30 -18 L-30 22 M0 -18 L0 22 M30 -18 L30 22" stroke="rgba(255,214,130,0.45)" strokeWidth="2" />
                  <circle cx="-16" cy="0" r="5" fill="#FFD600" opacity="0.8" />
                  <circle cx="16" cy="0" r="5" fill="#FFD600" opacity="0.8" />
                </g>
              )}
              {/* cermin kecil di tangan depan (diangkat ke samping bahu) */}
              {mirror > 0.05 && (
                <g opacity={mirror} transform={`translate(${handX} ${handY}) rotate(-18)`}>
                  <circle cx="0" cy="0" r="30" fill="#0a0a12" stroke="#d8a94e" strokeWidth="5" />
                  <circle cx="0" cy="0" r="22" fill="rgba(255,240,200,0.28)" />
                  <path d="M-14 -8 A18 18 0 0 1 10 -16" stroke="rgba(255,255,255,0.75)" strokeWidth="3" fill="none" />
                  <path d="M-6 30 L6 30 L4 52 L-4 52 Z" fill="#d8a94e" />
                </g>
              )}
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};

/* ---------------- staging: figur + bayangan + glow ---------------- */
export const CharacterStage: React.FC<{
  frame: number; g: number; x: number; variant: Variant; speaker: string;
  subs?: Sub[];
  width?: number; ground?: number; flip?: boolean; shadow?: boolean;
  pose?: PoseName; sitAmt?: number; crouchAmt?: number; sitFloorAmt?: number;
  walkAmt?: number; walkPhase?: number; walkSwing?: number; walkKnee?: number; headDown?: number; headTurn?: number;
  tremble?: number; point?: number; reachDown?: number; holdUp?: number;
  offer?: number; grip?: number; wave?: number; lantern?: number;
  lampDim?: number; mirror?: number; mirrorRaise?: number;
  almostTurn?: number; freeze?: number; smile?: number;
  handsBehind?: number; leanFwd?: number;
  pointUp?: number; tray?: number; runLean?: number;
  songket?: number; headUp?: number; sleep?: number;
  ulos?: number; shield?: number; holdBack?: number;
  countThree?: number; whistle?: number; headShake?: number; headNod?: number;
  basket?: number; staff?: number; earCover?: number;
  pullRope?: number; pullBoth?: number; tieRope?: number; pour?: number;
  stepBack?: number; jawSet?: number; rope?: number; bucket?: number; pail?: number;
  gapit?: number;
  leanIn?: number; holdLetter?: number; hugChild?: number; coverMouth?: number; doll?: number;
  holdCamera?: number; holdRoll?: number; holdPhoto?: number;
  chestCam?: number; headFlip?: number;
  holdPhotoKind?: 'jendela' | 'dariDalam' | 'kosong';
}> = (props) => {
  const {frame, g, x, variant, speaker, width = 300, ground = 1460, flip = false, shadow = true} = props;
  const height = (width * 560) / 300;
  const top = ground - height;
  const idleBob = Math.sin(frame * 0.08) * 2.2;
  return (
    <div style={{position: 'absolute', left: x, top, width, height, transform: flip ? 'scaleX(-1)' : undefined}}>
      <div style={{position: 'absolute', left: -60 * (width / 300), top: height - 66, width: 420 * (width / 300), height: 120, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,196,92,0.16) 0%, rgba(255,196,92,0) 70%)', filter: 'blur(10px)'}} />
      {shadow && <div style={{position: 'absolute', left: -40 * (width / 300), top: height - 34, width: 340 * (width / 300), height: 34, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', filter: 'blur(6px)'}} />}
      <div style={{position: 'absolute', left: 0, top: 0, width, height, ...CharGlow}}>
        <Figure
          frame={frame} variant={variant} bobY={idleBob} subs={props.subs}
          speaking={isSpeaking(props.subs ?? SUBS, speaker, g)} speakBob={speakBobOf(props.subs ?? SUBS, speaker, g)}
          pose={props.pose} sitAmt={props.sitAmt} crouchAmt={props.crouchAmt} sitFloorAmt={props.sitFloorAmt}
          walkAmt={props.walkAmt} walkPhase={props.walkPhase} walkSwing={props.walkSwing} walkKnee={props.walkKnee}
          headDown={props.headDown} headTurn={props.headTurn} tremble={props.tremble}
          point={props.point} reachDown={props.reachDown} holdUp={props.holdUp}
          offer={props.offer} grip={props.grip} wave={props.wave}
          lantern={props.lantern} lampDim={props.lampDim}
          mirror={props.mirror} mirrorRaise={props.mirrorRaise}
          almostTurn={props.almostTurn} freeze={props.freeze} smile={props.smile}
          handsBehind={props.handsBehind} leanFwd={props.leanFwd}
          pointUp={props.pointUp} tray={props.tray} runLean={props.runLean}
          songket={props.songket} headUp={props.headUp} sleep={props.sleep}
          ulos={props.ulos} shield={props.shield} holdBack={props.holdBack}
          countThree={props.countThree} whistle={props.whistle} headShake={props.headShake} headNod={props.headNod}
          basket={props.basket} staff={props.staff} earCover={props.earCover}
          pullRope={props.pullRope} pullBoth={props.pullBoth} tieRope={props.tieRope} pour={props.pour}
          stepBack={props.stepBack} jawSet={props.jawSet} rope={props.rope} bucket={props.bucket} pail={props.pail} gapit={props.gapit}
          leanIn={props.leanIn} holdLetter={props.holdLetter} hugChild={props.hugChild} coverMouth={props.coverMouth} doll={props.doll}
          holdCamera={props.holdCamera} holdRoll={props.holdRoll} holdPhoto={props.holdPhoto} holdPhotoKind={props.holdPhotoKind}
          chestCam={props.chestCam} headFlip={props.headFlip}
        />
      </div>
    </div>
  );
};
