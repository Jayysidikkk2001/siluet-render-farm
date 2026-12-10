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
export type Variant = 'raka' | 'mbahsari' | 'darto' | 'pakhaji' | 'pakwiryo' | 'bulastri' | 'rangga' | 'nenek' | 'bundo' | 'ranggakecil' | 'saut' | 'opung' | 'deden' | 'embahimas' | 'ojolraka' | 'ratna' | 'pakde' | 'ojoldriver';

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
  helmet?: number; // helm ojol driver dipakai (0..1) — Ojek Online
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
  basket = 0, staff = 0, earCover = 0, helmet = 0,
}) => {
  const ph = walkPhase ?? frame * 0.24;
  const slim = variant === 'raka' ? 0.94 : variant === 'pakhaji' ? 1.06 : variant === 'bundo' || variant === 'opung' || variant === 'embahimas' ? 0.97 : variant === 'ratna' ? 0.94 : variant === 'pakde' ? 1.04 : 1; // Raka ramping; Darto/Wiryo/Lastri penuh; Pak Haji torso lebih lebar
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
  // REVISI v2: kaki Ratna berdiri direnggangkan (±7°) supaya dua kaki +
  // dua sepatu terbaca terpisah (v1 dua kaki menyatu jadi satu kolom hitam).
  // REVISI v3 (R69b): renggang MEMUDAR seiring walkAmt/sitAmt — dulu
  // threshold keras (spread hilang mendadak saat jalan mulai/berhenti dan
  // saat duduk mulai) sehingga kaki SNAP 7° dalam 1 frame di transisi.
  const isRatnaEarly = variant === 'ratna';
  const ratnaSpread = isRatnaEarly ? 7 * (1 - wA) * (1 - sitA) * (1 - crouchA) * (1 - sitFloorA) : 0;
  const thigh1r = thigh1 + ratnaSpread;
  const thigh2r = thigh2 - ratnaSpread;
  const [a1x, a1y] = anklePosFixed(thigh1r, knee1, true, walking ? 356 : hipY);
  const [a2x, a2y] = anklePosFixed(thigh2r, knee2, false, walking ? 356 : hipY);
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
  const walkGate = walkAmt * (1 - Math.max(point, holdUp, offer, lantern, mirror, grip, wave, reachDown, pointUp, tray, songket, ulos, shield, holdBack, countThree, earCover));
  const frontArmSwing = Math.sin(ph) * 14 * walkGate;
  // Raka TIDAK BOLEH benar-benar menoleh: kepala hanya hampir berputar
  // lalu tertahan (almostTurn max ~0.45 dari headTurn penuh).
  const cappedTurn = Math.min(headTurn + almostTurn * 0.45, 0.5);
  const lean = headDown * 9 - headUp * 6 + walkAmt * 3 - Math.sin(ph) * 1.5 * walkAmt + Math.sin(frame * 0.055 + 0.6) * 0.8 * idleAmp + leanFwd * 14 + runLean * 18;
  const headTilt = headDown * 26 - headUp * 26 + cappedTurn * 7 + Math.sin(frame * 0.055 + 1.2) * 0.9 * idleAmp + headDrift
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
  if (grip > 0) { handX = mix(handX, 262, grip); handY = mix(handY, 336, grip); elbX = mix(elbX, 214, grip); elbY = mix(elbY, 262, grip); }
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
  const freeFront = idleAmp * (1 - Math.max(point, holdUp, offer, lantern, mirror, grip, wave, reachDown, pointUp, tray, songket, ulos, shield, holdBack, countThree, earCover));
  const armSwayX = Math.sin(frame * 0.065 + 0.5) * 3 * freeFront + Math.sin(frame * 0.06) * 1.5 * idleAmp * lantern;
  const armSwayY = Math.sin(frame * 0.065 + 2.2) * 3.5 * freeFront + Math.sin(frame * 0.06 + 1.0) * 1.5 * idleAmp * lantern;
  handX += armSwayX; handY += armSwayY; elbX += armSwayX * 0.5; elbY += armSwayY * 0.5;
  handX += 22 * freeFront; // tekuk siku istirahat (tangan maju dari paha)
  // --- lengan belakang — REVISI v2: digeser keluar (x 120->96, 104->86) supaya
  // terlihat di samping torso (v1 lengan belakang tertutup torso, Raka kebaca satu lengan)
  let backHandX = 96;
  let backHandY = 322 + armSwing * 0.4;
  let backElbX = 86;
  let backElbY = 256 + armSwing * 0.5;
  const backSwayY = Math.sin(frame * 0.07 + 1.1) * 4 * idleAmp;
  backHandY += backSwayY;
  backElbY += backSwayY * 0.5;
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
      {/* REVISI v2: jari telunjuk saat menunjuk (v1 tangan gumpalan bulat tanpa jari) */}
      {point > 0.5 && (
        <path d={`M${handX + 8} ${handY - 6} L${handX + 40} ${handY - 15}`} stroke={INK} strokeWidth="9" strokeLinecap="round" />
      )}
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
  const isOjolRaka = variant === 'ojolraka';
  const isRatna = variant === 'ratna';
  const isPakde = variant === 'pakde';
  const isOjolDriver = variant === 'ojoldriver';
  const isMale = isRaka || isDarto || isPakHaji || isRangga || isSaut || isDeden || isOjolRaka || isPakde || isOjolDriver;
  const headR = isRanggaKecil ? 48 : isMale ? 44 : 42;
  const headCY = isRanggaKecil ? 100 : isMale ? 112 : 114;
  const eyeX = isRanggaKecil ? 178 : isMale ? 180 : 178;
  const eyeY = isRanggaKecil ? 102 : isMale ? 114 : 116;
  const eyeRX = isRanggaKecil ? 4.4 : isMale ? 4.0 : 3.6;
  const eyeRY = (isRanggaKecil ? 5.6 : isMale ? 5.2 : 4.4) * blink;
  // v4: mata membesar saat panik (tremble) / membulat saat membeku (freeze)
  const eyeRYx = eyeRY * (1 + (tremble > 0.3 ? 0.15 : 0) + (freeze > 0.5 ? 0.10 : 0));
  const mouthX = isRanggaKecil ? 188 : isMale ? 190 : 189;
  const mouthY = isRanggaKecil ? 122 : isMale ? 132 : 131;
  const noseX = isRanggaKecil ? 196 : isMale ? 198 : 194;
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
      <g transform={`translate(${shake} ${bobY + bob + sb + breathe}) rotate(${swayRot} 152 548)`}>
        {/* kaki — pivot pinggul hipY, lutut kneeY, ankle hasil hitung
            (thigh1r/thigh2r = sudut kaki setelah renggang Ratna, revisi v2) */}
        <g transform={`rotate(${thigh2r} 146 ${hipY})`}>
          <path d={`M146 ${hipY} L150 ${kneeY}`} stroke={INK} strokeWidth={46 * slim} strokeLinecap="round" />
          <g transform={`rotate(${-knee2} 150 ${kneeY})`}>
            <path d={`M150 ${kneeY} L146 ${hipY + 180}`} stroke={INK} strokeWidth={36 * slim} strokeLinecap="round" />
          </g>
        </g>
        <g transform={`rotate(${thigh1r} 158 ${hipY})`}>
          <path d={`M158 ${hipY} L162 ${kneeY}`} stroke={INK} strokeWidth={46 * slim} strokeLinecap="round" />
          <g transform={`rotate(${-knee1} 162 ${kneeY})`}>
            <path d={`M162 ${kneeY} L158 ${hipY + 180}`} stroke={INK} strokeWidth={36 * slim} strokeLinecap="round" />
          </g>
        </g>
        {/* sepatu terartikulasi di ankle hasil hitung: sol di ankle+12.
            REVISI v2: sepatu Ratna diberi isi lebih terang + rim amber supaya
            terbaca di atas bodi motor hitam (v1 kaki Ratna hilang di bodi motor). */}
        <g transform={`translate(${a2x} ${a2y}) rotate(${footAng2})`}>
          {isDarto ? <path d="M-20 0 L34 0 L40 8 L34 18 L-18 18 Z" fill={INK} /> :
           isPakWiryo || isNenek || isBundo || isRanggaKecil || isSaut || isOpung || isDeden || isEmbah ? <path d="M-18 0 L32 0 L36 4 L32 8 L-16 8 Z" fill={INK} /> :
           isPakHaji ? <path d="M-16 0 L34 0 L42 6 L36 12 L-14 12 Z" fill={INK} /> :
           <path d="M-18 0 L30 0 L36 6 L32 12 L-16 12 Z" fill={isRatna ? '#14141c' : INK} stroke={isRatna ? 'rgba(255,214,130,0.65)' : 'none'} strokeWidth="2" />}
        </g>
        <g transform={`translate(${a1x} ${a1y}) rotate(${footAng1})`}>
          {isDarto ? <path d="M-20 0 L34 0 L40 8 L34 18 L-18 18 Z" fill={INK} /> :
           isPakWiryo || isNenek || isBundo || isRanggaKecil || isSaut || isOpung || isDeden || isEmbah ? <path d="M-18 0 L32 0 L36 4 L32 8 L-16 8 Z" fill={INK} /> :
           isPakHaji ? <path d="M-16 0 L34 0 L42 6 L36 12 L-14 12 Z" fill={INK} /> :
           <path d="M-18 0 L30 0 L36 6 L32 12 L-16 12 Z" fill={isRatna ? '#14141c' : INK} stroke={isRatna ? 'rgba(255,214,130,0.65)' : 'none'} strokeWidth="2" />}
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
              {isOjolRaka || isOjolDriver ? (
                /* RAKA OJOL / DRIVER LAIN: jaket ojol gelap + kerah + logo
                   aplikasi generik amber di dada + strip reflektif dada */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  <path d="M140 170 L156 196 L174 170" stroke="rgba(255,225,160,0.45)" strokeWidth="3" fill="none" />
                  <path d="M156 196 L156 368" stroke="rgba(255,214,130,0.30)" strokeWidth="3" fill="none" />
                  <path d="M96 252 L220 252 L220 268 L96 268 Z" fill="rgba(255,214,130,0.22)" />
                  <circle cx="186" cy="216" r="9" fill="rgba(255,214,130,0.65)" />
                  <path d="M182 216 L190 216 M186 212 L186 220" stroke="#04060a" strokeWidth="2.5" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                </>
              ) : isRatna ? (
                /* RATNA: kebaya gelap rapi, kerah V + 2 kancing amber,
                   selendang tipis di bahu, rok panjang sampai mata kaki */
                <>
                  <path d="M88 372 L92 300 C94 250 98 206 106 172 C136 160 178 160 208 172 C216 206 220 250 222 300 L228 452 C196 462 116 462 84 452 Z" fill={INK} />
                  <path d="M206 176 L178 164 L88 344 L106 358 Z" fill={INK} />
                  <path d="M200 180 L176 170 L96 332" stroke="rgba(255,214,130,0.45)" strokeWidth="3" fill="none" />
                  <path d="M146 168 L158 202 L170 168" stroke="rgba(255,225,160,0.4)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="232" r="4" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="262" r="4" fill="rgba(255,214,130,0.6)" />
                  <path d="M208 172 C216 206 220 250 221 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  {/* REVISI v2: rim tepi belakang Ratna diperkuat (0,30->0,55) supaya
                      siluetnya terpisah dari Raka saat berboncengan */}
                  <path d="M106 172 C100 210 96 250 94 296" stroke="rgba(255,205,110,0.55)" strokeWidth="4" fill="none" />
                  <path d="M96 442 C130 450 182 450 218 442" stroke="rgba(255,225,160,0.18)" strokeWidth="4" fill="none" />
                </>
              ) : isPakde ? (
                /* PAKDE: kemeja lengan pendek gelap + celemek warung
                   (tali celemek + saku amber kecil), badan agak lebar */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  <path d="M140 170 L156 196 L174 170" stroke="rgba(255,225,160,0.45)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="240" r="4" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="280" r="4" fill="rgba(255,214,130,0.6)" />
                  <path d="M118 172 L110 240 L118 368 L196 368 L204 240 L196 172" fill="#2a1c0e" stroke="rgba(255,214,130,0.55)" strokeWidth="2.5" />
                  {/* REVISI v2: celemek cokelat (dulu hitam kebaca jaket ojol) + lengan pendek kemeja */}
                  <path d="M94 212 L112 208 M220 212 L204 208" stroke="rgba(255,214,130,0.5)" strokeWidth="3" fill="none" />
                  <path d="M118 172 L136 150 M196 172 L178 150" stroke="rgba(255,214,130,0.5)" strokeWidth="3" fill="none" />
                  <rect x="176" y="300" width="26" height="26" rx="4" fill={INK} stroke="rgba(255,214,130,0.55)" strokeWidth="2" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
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
              ) : isDeden ? (
                /* DEDEN: kemeja gelap lengan panjang DIGULUNG sampai siku +
                   kerah + 2 kancing amber; celana digulung sampai betis
                   (kaki rig); sandal jepit. Rambut pendek — lihat kepala. */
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
              ) : isBuLastri || isNenek || isBundo || isOpung || isEmbah ? (
                /* BU LASTRI / NENEK / BUNDO / OPUNG: kebaya/daster gelap panjang +
                   SELENDANG (pita diagonal bahu kanan -> pinggul kiri) */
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
              {/* REVISI v2: rim light leher (v1 leher hilang — kepala nempel torso) */}
              <path d="M134 182 L140 146" stroke="rgba(255,214,130,0.5)" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M182 182 L176 146" stroke="rgba(255,214,130,0.5)" strokeWidth="3" strokeLinecap="round" fill="none" />
              {/* kepala (profil menghadap kanan) */}
              <g transform={`rotate(${headTilt} 156 152)`}>
                <circle cx="160" cy={headCY} r={headR} fill={INK} />
                <path d={`M${noseX} ${headCY - 6} L${noseX + 14} ${headCY + 8} L${noseX} ${headCY + 16} Z`} fill={INK} />
                {/* rim light tepi wajah (sisi lampu) */}
                <path d={`M${160 + headR * 0.72} ${headCY - headR * 0.62} A${headR} ${headR} 0 0 1 ${160 + headR * 0.86} ${headCY + headR * 0.45}`} stroke="rgba(255,214,130,0.70)" strokeWidth="4" fill="none" />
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
                ) : isBuLastri || isNenek || isOpung || isEmbah ? (
                  <>
                    {/* KERUDUNG Bu Lastri / Nenek / Opung (menutup rambut, jepit amber) —
                        bingkai kain di sekeliling wajah, wajah tetap terbaca */}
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
                ) : isRatna ? (
                  <>
                    {/* SANGGUL R66 — REVISI v2: sanggul BESAR di atas-belakang kepala
                        + semat silang amber + 3 helai rambut jatuh di punggung
                        (v1 benjolan kecil di sisi kepala, posisi berpindah, rambut tak ada) */}
                    <path d="M116 118 C110 74 132 50 160 50 C190 50 206 76 202 116 C196 94 184 82 160 82 C136 82 122 94 116 118 Z" fill={INK} />
                    <path d="M112 100 C104 150 104 190 110 220 L128 220 C122 180 122 140 128 100 Z" fill={INK} />
                    <circle cx="124" cy="62" r="20" fill={INK} />
                    <path d="M108 50 A20 20 0 0 1 140 44" stroke="rgba(255,214,130,0.7)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                    <path d="M114 56 L134 68 M134 56 L114 68" stroke="rgba(255,214,130,0.8)" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="124" cy="62" r="3" fill="rgba(255,240,200,0.95)" />
                    <path d="M118 100 C110 140 108 180 114 216 M126 102 C120 142 118 182 124 218 M134 104 C130 144 130 184 136 216" stroke="rgba(255,205,110,0.35)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
                  </>
                ) : isPakde ? (
                  <>
                    {/* REVISI v2: kopiah + uban/kumis DIPERBESAR + kerut dahi
                        (v1 detail 2,5 px tak terbaca; wajah Pakde identik Raka) */}
                    <path d="M116 118 C110 74 132 50 160 50 C190 50 206 76 202 116 C196 94 184 82 160 82 C136 82 122 94 116 118 Z" fill={INK} />
                    <path d="M114 112 A46 46 0 0 1 206 112 L206 100 A46 46 0 0 0 114 100 Z" fill="#14100a" stroke="rgba(255,214,130,0.65)" strokeWidth="2.5" />
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
                    <path d="M118 96 L132 82 M122 108 L138 96 M126 118 L140 108" stroke="rgba(230,235,240,0.85)" strokeWidth="4" strokeLinecap="round" />
                    <path d="M198 96 L184 82 M194 108 L182 98" stroke="rgba(230,235,240,0.8)" strokeWidth="4" strokeLinecap="round" />
                    <path d={`M${mouthX - 12} ${mouthY - 12} Q${mouthX} ${mouthY - 16} ${mouthX + 12} ${mouthY - 12}`} stroke="rgba(255,225,160,0.7)" strokeWidth="4.5" fill="none" />
                    <path d={`M${eyeX - 10} ${eyeY - 22} Q${eyeX + 8} ${eyeY - 26} ${eyeX + 16} ${eyeY - 20}`} stroke="rgba(255,225,160,0.35)" strokeWidth="2.5" fill="none" />
                    <path d={`M${eyeX - 8} ${eyeY - 30} Q${eyeX + 8} ${eyeY - 34} ${eyeX + 14} ${eyeY - 28}`} stroke="rgba(255,225,160,0.3)" strokeWidth="2.5" fill="none" />
                  </>
                ) : isOjolRaka || isOjolDriver ? (
                  <>
                    {/* rambut pendek R66: belahan + helai, garis amber tipis */}
                    <path d="M116 118 C110 74 132 50 160 50 C190 50 206 76 202 116 C196 94 184 82 160 82 C136 82 122 94 116 118 Z" fill={INK} />
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
                    <path d="M160 52 L156 82" stroke="rgba(255,225,160,0.55)" strokeWidth="2.5" fill="none" />
                    <path d="M138 62 C146 70 152 76 158 80" stroke="rgba(255,225,160,0.45)" strokeWidth="2" fill="none" />
                    <path d="M182 62 C174 70 168 76 162 80" stroke="rgba(255,225,160,0.45)" strokeWidth="2" fill="none" />
                    <path d="M126 88 C132 80 142 74 152 72" stroke="rgba(255,214,130,0.35)" strokeWidth="2" fill="none" />
                  </>
                ) : isRaka || isRangga || isRanggaKecil || isSaut || isDeden ? (
                  <>
                    {/* rambut pendek pemuda: massa menempel kepala */}
                    <path d="M116 118 C110 74 132 50 160 50 C190 50 206 76 202 116 C196 94 184 82 160 82 C136 82 122 94 116 118 Z" fill={INK} />
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
                    {isDeden && (
                      <>
                        {/* R66: belahan rambut + 2-3 helai terlihat, garis amber tipis */}
                        <path d="M160 52 L156 82" stroke="rgba(255,225,160,0.55)" strokeWidth="2.5" fill="none" />
                        <path d="M138 62 C146 70 152 76 158 80" stroke="rgba(255,225,160,0.45)" strokeWidth="2" fill="none" />
                        <path d="M182 62 C174 70 168 76 162 80" stroke="rgba(255,225,160,0.45)" strokeWidth="2" fill="none" />
                        <path d="M126 88 C132 80 142 74 152 72" stroke="rgba(255,214,130,0.35)" strokeWidth="2" fill="none" />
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
                {helmet > 0.05 && (
                  <g opacity={helmet}>
                    {/* HELM OJOL — REVISI v2: isi lebih terang (#232a31) + visor amber
                        supaya helm TERBEDA dari rambut hitam berkubah (v1 helm kebaca rambut) */}
                    <path d="M114 112 A46 46 0 0 1 206 112 L206 100 A46 46 0 0 0 114 100 Z" fill="#232a31" stroke="rgba(255,214,130,0.8)" strokeWidth="2.5" />
                    <rect x="150" y="96" width="56" height="15" rx="7.5" fill="rgba(255,214,130,0.4)" />
                    <path d="M118 92 A46 46 0 0 1 202 92" stroke="rgba(255,214,130,0.8)" strokeWidth="4" fill="none" />
                    <path d="M160 64 L160 100" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
                    <path d="M120 108 L138 148" stroke="#101418" strokeWidth="5" strokeLinecap="round" />
                    <path d="M120 108 L138 148" stroke="rgba(255,214,130,0.45)" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M202 104 L210 118" stroke="#101418" strokeWidth="5" strokeLinecap="round" />
                  </g>
                )}
                <rect x={eyeX - 8} y={eyeY - 10} width="16" height="3.6" rx="1.8" fill="rgba(255,240,200,0.85)" transform={`rotate(${tremble > 0.3 ? -16 : -6} ${eyeX} ${eyeY - 8})`} />
                <ellipse cx={eyeX} cy={eyeY} rx={eyeRX} ry={eyeRYx} fill="rgba(255,240,200,0.9)" />
                {whistle > 0.5 ? (
                  <circle cx={mouthX} cy={mouthY} r="4" fill="rgba(255,240,200,0.9)" />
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
  helmet?: number;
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
          basket={props.basket} staff={props.staff} earCover={props.earCover} helmet={props.helmet}
        />
      </div>
    </div>
  );
};
