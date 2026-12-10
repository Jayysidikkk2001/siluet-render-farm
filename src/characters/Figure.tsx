import React from 'react';
import {INK, anklePosFixed, footAngle, legAngles, type PoseName} from './rig';
import {CharGlow, LampG} from '../atmosphere';
import {SUBS, type Sub} from '../subs';

const isSpeaking = (subs: Sub[], speaker: string, g: number) =>
  subs.some((s) => s.speaker === speaker && g >= s.from && g < s.from + s.duration);
const speakBobOf = (subs: Sub[], speaker: string, g: number) =>
  subs.some((s) => s.speaker === speaker && g >= s.from && g < s.from + s.duration) ? Math.sin(g * 0.55) * 2.2 : 0;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------------- Figure: satu rig, tiga karakter Pasar ----------------
   viewBox 300x560, kaki di y=540. Rig jalan = v2 Tiga Aturan
   (walkPhase dari jarak, ayunan ±27°, lutut sin(ph-85°)^2*44+4,
   bob eksak, sepatu IK analitik — DIADOPSI APA ADANYA, tidak diubah).
   Lengan dua segmen, siku terlihat di SEMUA pose. Idle hidup wajib:
   napas, kedip (tiap ~115 frame), gerak kepala, goyang lengan.
   Prop baru cerita ini: writeName (menulis nama di buku), tearPage
   (merobek halaman, dua tangan), flipBasket (membalikkan keranjang). */
export type Variant = 'bagas' | 'mboksarmi' | 'ibu';

export const Figure: React.FC<{
  frame: number;
  variant: Variant;
  subs?: Sub[];
  pose?: PoseName;
  sitAmt?: number;
  crouchAmt?: number;
  sitFloorAmt?: number;
  bobY?: number;
  walkAmt?: number;
  walkPhase?: number;
  walkSwing?: number;
  walkKnee?: number;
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
  freeze?: number;
  smile?: number;
  handsBehind?: number;
  leanFwd?: number;
  runLean?: number;
  headUp?: number;
  countThree?: number;
  headShake?: number;
  headNod?: number;
  basket?: number;
  basketFull?: number;
  staff?: number;
  writeName?: number;
  tearPage?: number;
  flipBasket?: number;
}> = ({
  frame, variant, subs, pose = 'stand', sitAmt, crouchAmt, sitFloorAmt, bobY = 0,
  walkAmt = 0, walkPhase, walkSwing = 27, walkKnee = 44, speaking = false, speakBob: sb = 0,
  headDown = 0, headTurn = 0, tremble = 0, point = 0, reachDown = 0,
  holdUp = 0, offer = 0, grip = 0, wave = 0, lantern = 0, lampDim = 0,
  freeze = 0, smile = 0,
  handsBehind = 0, leanFwd = 0, runLean = 0,
  headUp = 0,
  countThree = 0, headShake = 0, headNod = 0,
  basket = 0, basketFull = 0, staff = 0,
  writeName = 0, tearPage = 0, flipBasket = 0,
}) => {
  const ph = walkPhase ?? frame * 0.24;
  const slim = variant === 'mboksarmi' || variant === 'ibu' ? 0.97 : 1;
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
     berakhir (revisi Loteng — sebelumnya kaki SNAP 13-27 derajat
     dalam 1 frame saat walkAmt menyentuh 0). Ankle dihitung dari sudut
     HASIL BLEND supaya sepatu tetap nempel di ujung kaki. */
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
  const blink = frame % 115 < 5 ? 0.15 : 1;
  const mouthRy = speaking ? 2 + 1.6 * Math.abs(Math.sin(frame * 0.9)) : 1;
  const armSwing = Math.sin(ph + Math.PI) * 16 * walkAmt;
  // --- ayunan LENGAN DEPAN saat jalan (revisi Loteng): ayun berlawanan
  // fase dengan lengan belakang, hanya saat tangan bebas. ---
  const walkGate = walkAmt * (1 - Math.max(point, holdUp, offer, lantern, grip, wave, reachDown, countThree, writeName, tearPage, flipBasket));
  const frontArmSwing = Math.sin(ph) * 14 * walkGate;
  const cappedTurn = Math.min(headTurn, 0.5);
  const lean = headDown * 9 - headUp * 6 + walkAmt * 3 - Math.sin(ph) * 1.5 * walkAmt + Math.sin(frame * 0.055 + 0.6) * 0.8 * idleAmp + leanFwd * 14 + runLean * 18;
  const headTilt = headDown * 26 - headUp * 26 + cappedTurn * 7 + Math.sin(frame * 0.055 + 1.2) * 0.9 * idleAmp + headDrift
    + (headShake > 0 ? Math.sin(frame * 0.55) * 7 * headShake : 0)
    + (headNod > 0 ? Math.sin(frame * 0.45) * 4 * headNod : 0);
  // --- lengan depan: target tangan + siku (dua segmen) ---
  let handX = 158 + point * 104 + reachDown * 88 + holdUp * 40 + offer * 92;
  let handY = 330 - point * 98 + reachDown * 70 - holdUp * 150 - offer * 40;
  let elbX = 166 + point * 52 + reachDown * 42 + holdUp * 20 + offer * 46;
  let elbY = 262 - point * 22 + reachDown * 38 - holdUp * 60 - offer * 18;
  if (countThree > 0) { // menghitung tiga perkara dengan jari: tangan terangkat ke dada
    handX = mix(handX, 232, countThree); handY = mix(handY, 238, countThree);
    elbX = mix(elbX, 198, countThree); elbY = mix(elbY, 262, countThree);
  }
  if (grip > 0) { handX = mix(handX, 262, grip); handY = mix(handY, 336, grip); elbX = mix(elbX, 214, grip); elbY = mix(elbY, 262, grip); }
  if (wave > 0) {
    const wv = Math.sin(frame * 0.55) * 14 * wave;
    handX = mix(handX, 250, wave); handY = mix(handY, 118 + wv * 0.4, wave);
    elbX = mix(elbX, 216, wave); elbY = mix(elbY, 206, wave);
  }
  if (writeName > 0) { // menulis nama di buku: tangan turun ke depan, siku bertekuk, memegang pensil
    handX = mix(handX, 244, writeName); handY = mix(handY, 402, writeName);
    elbX = mix(elbX, 212, writeName); elbY = mix(elbY, 306, writeName);
  }
  if (flipBasket > 0) { // membalikkan keranjang: tangan meraih ke bawah sampai tanah
    handX = mix(handX, 238, flipBasket); handY = mix(handY, 470, flipBasket);
    elbX = mix(elbX, 208, flipBasket); elbY = mix(elbY, 330, flipBasket);
  }
  if (tearPage > 0) { // merobek halaman: tangan depan menarik kertas ke kanan
    handX = mix(handX, 252, tearPage); handY = mix(handY, 330, tearPage);
    elbX = mix(elbX, 212, tearPage); elbY = mix(elbY, 264, tearPage);
  }
  // Lentera: tangan depan memegang lentera — KECUALI saat tangan depan
  // sibuk (menunjuk / menghitung): lentera pindah ke tangan belakang.
  const frontBusy = Math.max(point, countThree) > 0.3;
  if (lantern > 0.05 && !frontBusy) {
    handX = mix(224, 206, holdUp); handY = mix(312, 148, holdUp);
    elbX = mix(196, 186, holdUp); elbY = mix(258, 178, holdUp);
  }
  // ayunan lengan depan saat jalan
  handX += frontArmSwing * 0.6; handY += frontArmSwing * 0.4;
  elbX += frontArmSwing * 0.3; elbY += frontArmSwing * 0.4;
  const freeFront = idleAmp * (1 - Math.max(point, holdUp, offer, lantern, grip, wave, reachDown, countThree, writeName, tearPage, flipBasket));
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
  if (tearPage > 0) { // tangan belakang menarik kertas ke kiri (merobek dua tangan)
    backHandX = mix(backHandX, 108, tearPage); backHandY = mix(backHandY, 330, tearPage);
    backElbX = mix(backElbX, 116, tearPage); backElbY = mix(backElbY, 262, tearPage);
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
      <circle cx={backHandX} cy={backHandY} r="13" fill={INK} />
    </>
  );
  const isBagas = variant === 'bagas';
  const isMbok = variant === 'mboksarmi';
  const isIbu = variant === 'ibu';
  const isMale = isBagas;
  const headR = isMale ? 44 : 42;
  const headCY = isMale ? 112 : 114;
  const eyeX = isMale ? 180 : 178;
  const eyeY = isMale ? 114 : 116;
  const eyeRX = isMale ? 4.0 : isIbu ? 3.8 : 3.6;
  const eyeRY = (isMale ? 5.2 : isIbu ? 4.8 : 4.4) * blink;
  // mata membesar saat panik (tremble) / membulat saat membeku (freeze)
  const eyeRYx = eyeRY * (1 + (tremble > 0.3 ? 0.15 : 0) + (freeze > 0.5 ? 0.10 : 0));
  const mouthX = isMale ? 190 : 189;
  const mouthY = isMale ? 132 : 131;
  const noseX = isMale ? 198 : 194;
  return (
    <svg viewBox="0 0 300 560" style={{width: '100%', height: '100%', overflow: 'visible'}}>
      <defs>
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
            Bagas = sepatu kerja (sol tebal); Mbok/Ibu = sandal (sol tipis). */}
        <g transform={`translate(${a2x} ${a2y}) rotate(${footAng2})`}>
          {isBagas ? <path d="M-20 0 L34 0 L40 8 L34 18 L-18 18 Z" fill={INK} /> :
           <path d="M-18 0 L32 0 L36 4 L32 8 L-16 8 Z" fill={INK} />}
        </g>
        <g transform={`translate(${a1x} ${a1y}) rotate(${footAng1})`}>
          {isBagas ? <path d="M-20 0 L34 0 L40 8 L34 18 L-18 18 Z" fill={INK} /> :
           <path d="M-18 0 L32 0 L36 4 L32 8 L-16 8 Z" fill={INK} />}
        </g>
        {/* torso + kepala + lengan: turun mengikuti hipDrop, lean di pinggul */}
        <g transform={`translate(0 ${hipDrop})`}>
          <g transform={`rotate(${lean} 152 356)`}>
            <g transform={`translate(0 ${chestLift})`}>
              {handsBehind > 0.5 && frontArm}
              {backArm}
              {staff > 0 && (
                <g opacity={staff}>
                  {/* TONGKAT KAYU Mbok di tangan belakang, ujung menapak tanah */}
                  <path d={`M${backHandX - 2} ${backHandY - 6} L${backHandX - 14} 540`} stroke="#0d0805" strokeWidth="9" strokeLinecap="round" />
                  <path d={`M${backHandX - 2} ${backHandY - 6} L${backHandX - 14} 540`} stroke="rgba(255,214,130,0.35)" strokeWidth="2" strokeLinecap="round" />
                  <circle cx={backHandX - 2} cy={backHandY - 8} r="7" fill={INK} stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                </g>
              )}
              {/* badan */}
              {isBagas ? (
                /* BAGAS: kemeja kerja gelap lengan panjang digulung sampai
                   siku + kerah + 2 kancing amber; celana panjang gelap. */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  <path d="M140 170 L156 196 L174 170" stroke="rgba(255,225,160,0.45)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="240" r="4" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="280" r="4" fill="rgba(255,214,130,0.6)" />
                  <path d="M120 210 L118 360 M192 210 L194 360" stroke="rgba(255,214,130,0.18)" strokeWidth="2" fill="none" />
                  {/* lipatan gulungan lengan di bahu */}
                  <path d="M104 208 L128 200 M208 208 L184 200" stroke="rgba(255,214,130,0.30)" strokeWidth="3" fill="none" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                </>
              ) : isMbok ? (
                /* MBOK SARMI: baju kurung gelap panjang + SELENDANG
                   (pita diagonal bahu kanan -> pinggul kiri) + kain sarung. */
                <>
                  <path d="M88 372 L92 300 C94 250 98 206 106 172 C136 160 178 160 208 172 C216 206 220 250 222 300 L228 452 C196 462 116 462 84 452 Z" fill={INK} />
                  <path d="M206 176 L178 164 L88 344 L106 358 Z" fill={INK} />
                  <path d="M200 180 L176 170 L96 332" stroke="rgba(255,214,130,0.45)" strokeWidth="3" fill="none" />
                  <path d="M206 188 L182 178 L104 340" stroke="rgba(255,214,130,0.22)" strokeWidth="3" fill="none" />
                  <path d="M146 168 L158 202 L170 168" stroke="rgba(255,225,160,0.35)" strokeWidth="3" fill="none" />
                  <circle cx="156" cy="232" r="4" fill="rgba(255,214,130,0.55)" />
                  <circle cx="156" cy="262" r="4" fill="rgba(255,214,130,0.55)" />
                  <path d="M100 400 L214 396" stroke="rgba(0,0,0,0.25)" strokeWidth="2" fill="none" />
                  <path d="M208 172 C216 206 220 250 221 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M106 172 C100 210 96 250 94 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  <path d="M96 442 C130 450 182 450 218 442" stroke="rgba(255,225,160,0.18)" strokeWidth="4" fill="none" />
                </>
              ) : (
                /* IBU (BU WENING): baju rumah gelap panjang, kerah bulat +
                   1 kancing amber; selendang kecil di bahu. */
                <>
                  <path d="M88 372 L92 300 C94 250 98 206 106 172 C136 160 178 160 208 172 C216 206 220 250 222 300 L228 452 C196 462 116 462 84 452 Z" fill={INK} />
                  <path d="M138 172 L156 158 L174 172 L168 196 L156 188 L144 196 Z" fill={INK} />
                  <path d="M144 186 L142 300 L156 300 L152 188 Z" fill={INK} />
                  <path d="M146 190 L144 292 M152 190 L154 292" stroke="rgba(255,214,130,0.35)" strokeWidth="2" fill="none" />
                  <circle cx="156" cy="180" r="4.5" fill="rgba(255,214,130,0.6)" />
                  <circle cx="156" cy="240" r="4" fill="rgba(255,214,130,0.55)" />
                  <path d="M100 400 L214 396" stroke="rgba(0,0,0,0.25)" strokeWidth="2" fill="none" />
                  <path d="M208 172 C216 206 220 250 221 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M106 172 C100 210 96 250 94 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  <path d="M96 442 C130 450 182 450 218 442" stroke="rgba(255,225,160,0.18)" strokeWidth="4" fill="none" />
                </>
              )}
              {/* leher (massa lebar, tanpa celah terang) */}
              <path d="M130 184 L138 142 L178 142 L186 184 Z" fill={INK} />
              {/* kepala (profil menghadap kanan) */}
              <g transform={`rotate(${headTilt} 156 152)`}>
                <circle cx="160" cy={headCY} r={headR} fill={INK} />
                <path d={`M${noseX} ${headCY - 6} L${noseX + 14} ${headCY + 8} L${noseX} ${headCY + 16} Z`} fill={INK} />
                {/* rim light tepi wajah (sisi lampu) */}
                <path d={`M${160 + headR * 0.72} ${headCY - headR * 0.62} A${headR} ${headR} 0 0 1 ${160 + headR * 0.86} ${headCY + headR * 0.45}`} stroke="rgba(255,214,130,0.70)" strokeWidth="4" fill="none" />
                {isBagas ? (
                  <>
                    {/* R66: rambut pendek — belahan + 2-3 helai terlihat, garis amber tipis */}
                    <path d="M116 118 C110 74 132 50 160 50 C190 50 206 76 202 116 C196 94 184 82 160 82 C136 82 122 94 116 118 Z" fill={INK} />
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
                    <path d="M160 52 L156 82" stroke="rgba(255,225,160,0.55)" strokeWidth="2.5" fill="none" />
                    <path d="M138 62 C146 70 152 76 158 80" stroke="rgba(255,225,160,0.45)" strokeWidth="2" fill="none" />
                    <path d="M182 62 C174 70 168 76 162 80" stroke="rgba(255,225,160,0.45)" strokeWidth="2" fill="none" />
                    <path d="M126 88 C132 80 142 74 152 72" stroke="rgba(255,214,130,0.35)" strokeWidth="2" fill="none" />
                  </>
                ) : (
                  <>
                    {/* R66: KERUDUNG Mbok Sarmi / Ibu — bingkai kain di
                        sekeliling wajah, wajah tetap terbaca; lipatan drape
                        + bros wajik amber + rim light tepi kerudung. */}
                    <path d="M108 222 C100 140 106 78 134 54 C148 42 172 42 186 54 C214 78 220 140 212 222 L196 222 C204 170 202 130 194 108 C186 88 174 80 160 80 C146 80 134 88 126 108 C118 130 116 170 124 222 Z" fill={INK} />
                    <path d="M196 108 L204 118 L196 128 L188 118 Z" fill="#FFD666" stroke="rgba(120,70,0,0.6)" strokeWidth="1.5" />
                    <circle cx="196" cy="118" r="2.5" fill="rgba(255,244,200,0.9)" />
                    <path d="M108 222 C100 140 106 78 134 54 C148 42 172 42 186 54 C214 78 220 140 212 222" stroke="rgba(255,214,130,0.5)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                    <path d="M124 222 C116 170 118 130 126 108 C134 88 146 80 160 80 C174 80 186 88 194 108 C202 130 204 170 196 222" stroke="rgba(255,225,160,0.35)" strokeWidth="2.5" fill="none" />
                    <path d="M130 66 C148 52 172 52 190 66" stroke="rgba(255,225,160,0.35)" strokeWidth="3" fill="none" strokeLinecap="round" />
                    <path d="M112 130 C108 160 108 185 112 205" stroke="rgba(255,205,110,0.30)" strokeWidth="3" fill="none" strokeLinecap="round" />
                    <path d="M208 130 C212 160 212 185 208 205" stroke="rgba(255,205,110,0.30)" strokeWidth="3" fill="none" strokeLinecap="round" />
                    {isMbok && (
                      <>
                        {/* sanggul Mbok di belakang kerudung */}
                        <circle cx="128" cy="84" r="14" fill={INK} />
                        <path d="M118 80 L140 88" stroke="rgba(255,214,130,0.6)" strokeWidth="3" />
                      </>
                    )}
                  </>
                )}
                <rect x={eyeX - 8} y={eyeY - 10} width="16" height="3.6" rx="1.8" fill="rgba(255,240,200,0.85)" transform={`rotate(${tremble > 0.3 ? -16 : -6} ${eyeX} ${eyeY - 8})`} />
                <ellipse cx={eyeX} cy={eyeY} rx={eyeRX} ry={eyeRYx} fill="rgba(255,240,200,0.9)" />
                {smile > 0.5 && !speaking ? (
                  <path d={`M${mouthX - 7} ${mouthY - 2} Q${mouthX + 1} ${mouthY + 9} ${mouthX + 10} ${mouthY - 1}`} stroke="rgba(255,240,200,0.85)" strokeWidth="2.6" fill="none" />
                ) : freeze > 0.5 ? (
                  <ellipse cx={mouthX} cy={mouthY + 2} rx="6" ry="7" fill="rgba(255,240,200,0.85)" />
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
                  <LampG frame={frame} dim={lampDim} ground={540 - handY} />
                </g>
              )}
              {writeName > 0.05 && (
                <g opacity={writeName}>
                  {/* pensil di genggaman tangan depan */}
                  <g transform={`translate(${handX} ${handY}) rotate(28)`}>
                    <rect x="-4" y="-34" width="8" height="30" fill="#d8a94e" />
                    <path d="M-4 -34 L0 -44 L4 -34 Z" fill="#e8ddc0" />
                    <rect x="-4" y="-8" width="8" height="6" fill={INK} />
                  </g>
                </g>
              )}
              {tearPage > 0.05 && (
                <g opacity={tearPage}>
                  {/* robekan halaman di antara dua tangan */}
                  <path d={`M${backHandX + 8} ${backHandY - 6} L${handX - 8} ${handY - 6} L${handX - 4} ${handY + 22} L${backHandX + 4} ${handY + 22} Z`} fill="#e8ddc0" stroke="rgba(120,90,40,0.6)" strokeWidth="1.5" />
                  <path d={`M${(backHandX + handX) / 2} ${backHandY - 6} L${(backHandX + handX) / 2 + 4} ${handY + 22}`} stroke="rgba(120,90,40,0.5)" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                </g>
              )}
              {basket > 0.05 && (
                <g opacity={basket}>
                  {/* KERANJANG BELANJA ANYAMAN di tangan depan — gagang
                      menempel di genggaman (dihitung dari handX/handY,
                      bukan perkiraan visual). */}
                  <path d={`M${handX - 52} ${handY + 66} Q${handX} ${handY - 14} ${handX + 52} ${handY + 66}`} stroke="#2a1c08" strokeWidth="7" fill="none" />
                  <path d={`M${handX - 52} ${handY + 66} Q${handX} ${handY - 14} ${handX + 52} ${handY + 66}`} stroke="rgba(255,214,130,0.5)" strokeWidth="2" fill="none" />
                  <path d={`M${handX - 56} ${handY + 66} L${handX - 68} ${handY + 150} L${handX + 68} ${handY + 150} L${handX + 56} ${handY + 66} Z`} fill="#2a1c08" stroke="rgba(255,214,130,0.6)" strokeWidth="3" />
                  <g stroke="rgba(255,214,130,0.35)" strokeWidth="2.5" fill="none">
                    <path d={`M${handX - 60} ${handY + 94} L${handX + 60} ${handY + 94} M${handX - 63} ${handY + 122} L${handX + 63} ${handY + 122}`} />
                    <path d={`M${handX - 28} ${handY + 66} L${handX - 34} ${handY + 150} M${handX} ${handY + 66} L${handX} ${handY + 150} M${handX + 28} ${handY + 66} L${handX + 34} ${handY + 150}`} />
                  </g>
                  <ellipse cx={handX} cy={handY + 66} rx="57" ry="10" fill="#0a0805" stroke="rgba(255,214,130,0.65)" strokeWidth="3" />
                  {basketFull > 0.05 && (
                    <g opacity={basketFull}>
                      <ellipse cx={handX - 24} cy={handY + 56} rx="22" ry="13" fill="#c94f2e" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                      <ellipse cx={handX + 12} cy={handY + 50} rx="24" ry="14" fill="#d8a94e" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                      <ellipse cx={handX + 36} cy={handY + 58} rx="18" ry="11" fill="#7a9a3a" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                    </g>
                  )}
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
  lampDim?: number;
  freeze?: number; smile?: number;
  handsBehind?: number; leanFwd?: number;
  runLean?: number;
  headUp?: number;
  countThree?: number; headShake?: number; headNod?: number;
  basket?: number; basketFull?: number; staff?: number;
  writeName?: number; tearPage?: number; flipBasket?: number;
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
          freeze={props.freeze} smile={props.smile}
          handsBehind={props.handsBehind} leanFwd={props.leanFwd}
          runLean={props.runLean}
          headUp={props.headUp}
          countThree={props.countThree} headShake={props.headShake} headNod={props.headNod}
          basket={props.basket} basketFull={props.basketFull} staff={props.staff}
          writeName={props.writeName} tearPage={props.tearPage} flipBasket={props.flipBasket}
        />
      </div>
    </div>
  );
};
