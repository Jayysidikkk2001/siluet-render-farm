import React from 'react';
import {INK, anklePos, anklePosFixed, footAngle, legAngles, walkBob, type PoseName} from './rig';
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
export type Variant = 'raka' | 'mbahsari' | 'darto' | 'pakhaji' | 'pakwiryo' | 'bulastri';

export const Figure: React.FC<{
  frame: number;
  variant: Variant;
  subs?: Sub[]; // B2 meneruskan SUBS2; default = SUBS B1 (perilaku B1 tidak berubah)
  pose?: PoseName;
  sitAmt?: number;
  crouchAmt?: number;
  bobY?: number;
  walkAmt?: number;
  walkPhase?: number;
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
}> = ({
  frame, variant, subs, pose = 'stand', sitAmt, crouchAmt, bobY = 0,
  walkAmt = 0, walkPhase, speaking = false, speakBob: sb = 0,
  headDown = 0, headTurn = 0, tremble = 0, point = 0, reachDown = 0,
  holdUp = 0, offer = 0, grip = 0, wave = 0, lantern = 0, lampDim = 0,
  mirror = 0, mirrorRaise = 0, almostTurn = 0, freeze = 0, smile = 0,
  handsBehind = 0, leanFwd = 0, pointUp = 0, tray = 0, runLean = 0,
}) => {
  const ph = walkPhase ?? frame * 0.24;
  const slim = variant === 'raka' ? 0.94 : variant === 'pakhaji' ? 1.06 : 1; // Raka ramping; Darto/Wiryo/Lastri penuh; Pak Haji torso lebih lebar
  const sitA = pose === 'sit' ? (sitAmt ?? 1) : 0;
  const crouchA = pose === 'crouch' ? (crouchAmt ?? 1) : 0;
  const hipDrop = 80 * sitA + 70 * crouchA;
  const hipY = 356 + hipDrop;
  const kneeY = hipY + 92;
  const walking = walkAmt > 0.01;
  const la1 = legAngles(ph, true);
  const la2 = legAngles(ph, false);
  const thigh1 = walking ? la1.swing : -80 * sitA - 70 * crouchA;
  const thigh2 = walking ? la2.swing : -80 * sitA - 70 * crouchA;
  const knee1 = walking ? la1.knee : 4 - 84 * sitA - 59 * crouchA;
  const knee2 = walking ? la2.knee : 4 - 84 * sitA - 59 * crouchA;
  const [a1x, a1y] = walking ? anklePos(ph, true, 356) : anklePosFixed(thigh1, knee1, true, hipY);
  const [a2x, a2y] = walking ? anklePos(ph, false, 356) : anklePosFixed(thigh2, knee2, false, hipY);
  const bob = walking ? walkBob(ph) : 0;
  const footAng1 = walking ? footAngle(ph, true) : 0;
  const footAng2 = walking ? footAngle(ph, false) : 0;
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
  // Raka TIDAK BOLEH benar-benar menoleh: kepala hanya hampir berputar
  // lalu tertahan (almostTurn max ~0.45 dari headTurn penuh).
  const cappedTurn = Math.min(headTurn + almostTurn * 0.45, 0.5);
  const lean = headDown * 9 + walkAmt * 3 - Math.sin(ph) * 1.5 * walkAmt + Math.sin(frame * 0.055 + 0.6) * 0.8 * idleAmp + leanFwd * 14 + runLean * 18;
  const headTilt = headDown * 26 + cappedTurn * 7 + Math.sin(frame * 0.055 + 1.2) * 0.9 * idleAmp + headDrift;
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
  if (grip > 0) { handX = mix(handX, 262, grip); handY = mix(handY, 336, grip); elbX = mix(elbX, 214, grip); elbY = mix(elbY, 262, grip); }
  if (wave > 0) {
    const wv = Math.sin(frame * 0.55) * 14 * wave;
    handX = mix(handX, 250, wave); handY = mix(handY, 118 + wv * 0.4, wave);
    elbX = mix(elbX, 216, wave); elbY = mix(elbY, 206, wave);
  }
  if (lantern > 0.05) { handX = 224; handY = 312; elbX = 196; elbY = 258; }
  if (mirror > 0.05) {
    // cermin diangkat ke samping bahu (bukan ke depan wajah)
    const raise = mirrorRaise > 0 ? mirrorRaise : mirror;
    handX = mix(handX, 218, mirror); handY = mix(handY, 210 - raise * 30, mirror);
    elbX = mix(elbX, 196, mirror); elbY = mix(elbY, 256, mirror);
  }
  const freeFront = idleAmp * (1 - Math.max(point, holdUp, offer, lantern, mirror, grip, wave, reachDown, pointUp, tray));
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
  const headR = isRaka || isDarto || isPakHaji ? 44 : 42;
  const headCY = isRaka || isDarto || isPakHaji ? 112 : 114;
  const eyeX = isRaka || isDarto || isPakHaji ? 180 : 178;
  const eyeY = isRaka || isDarto || isPakHaji ? 114 : 116;
  const eyeRX = isRaka || isDarto || isPakHaji ? 4.0 : 3.6;
  const eyeRY = (isRaka || isDarto || isPakHaji ? 5.2 : 4.4) * blink;
  // v4: mata membesar saat panik (tremble) / membulat saat membeku (freeze)
  const eyeRYx = eyeRY * (1 + (tremble > 0.3 ? 0.15 : 0) + (freeze > 0.5 ? 0.10 : 0));
  const mouthX = isRaka || isDarto || isPakHaji ? 190 : 189;
  const mouthY = isRaka || isDarto || isPakHaji ? 132 : 131;
  const noseX = isRaka || isDarto || isPakHaji ? 198 : 194;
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
           isPakWiryo ? <path d="M-18 0 L32 0 L36 4 L32 8 L-16 8 Z" fill={INK} /> :
           isPakHaji ? <path d="M-16 0 L34 0 L42 6 L36 12 L-14 12 Z" fill={INK} /> :
           <path d="M-18 0 L30 0 L36 6 L32 12 L-16 12 Z" fill={INK} />}
        </g>
        <g transform={`translate(${a1x} ${a1y}) rotate(${footAng1})`}>
          {isDarto ? <path d="M-20 0 L34 0 L40 8 L34 18 L-18 18 Z" fill={INK} /> :
           isPakWiryo ? <path d="M-18 0 L32 0 L36 4 L32 8 L-16 8 Z" fill={INK} /> :
           isPakHaji ? <path d="M-16 0 L34 0 L42 6 L36 12 L-14 12 Z" fill={INK} /> :
           <path d="M-18 0 L30 0 L36 6 L32 12 L-16 12 Z" fill={INK} />}
        </g>
        {/* torso + kepala + lengan: turun mengikuti hipDrop, lean di pinggul */}
        <g transform={`translate(0 ${hipDrop})`}>
          <g transform={`rotate(${lean} 152 356)`}>
            <g transform={`translate(0 ${chestLift})`}>
              {handsBehind > 0.5 && frontArm}
              {backArm}
              {/* badan */}
              {isRaka ? (
                /* Raka: baju gelap lengan panjang, sarung diselempang di bahu
                   (pita diagonal), celana gelap di bawah (kaki rig) */
                <>
                  <path d="M94 300 C96 250 100 206 108 172 C138 160 176 160 206 172 C214 206 218 250 220 300 L222 372 L92 372 Z" fill={INK} />
                  {/* sarung diselempang: pita diagonal bahu kiri -> pinggul kanan */}
                  <path d="M104 176 L132 164 L226 340 L206 356 Z" fill={INK} />
                  <path d="M112 178 L136 168 L222 330" stroke="rgba(255,214,130,0.5)" strokeWidth="3" fill="none" />
                  <path d="M124 186 L146 176 L210 322" stroke="rgba(255,214,130,0.28)" strokeWidth="3" fill="none" />
                  <path d="M206 172 C214 206 218 250 220 300" stroke="rgba(255,205,110,0.45)" strokeWidth="4" fill="none" />
                  <path d="M108 172 C102 210 98 250 96 296" stroke="rgba(255,205,110,0.30)" strokeWidth="4" fill="none" />
                  {/* kerah baju */}
                  <path d="M140 170 L156 196 L174 170" stroke="rgba(255,225,160,0.4)" strokeWidth="3" fill="none" />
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
              ) : isBuLastri ? (
                /* BU LASTRI: kebaya/daster gelap panjang + SELENDANG
                   (pita diagonal bahu kanan -> pinggul kiri) */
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
                ) : isBuLastri ? (
                  <>
                    {/* KERUDUNG Bu Lastri (menutup rambut, jepit amber) —
                        bingkai kain di sekeliling wajah, wajah tetap terbaca */}
                    <path d="M108 222 C100 140 106 78 134 54 C148 42 172 42 186 54 C214 78 220 140 212 222 L196 222 C204 170 202 130 194 108 C186 88 174 80 160 80 C146 80 134 88 126 108 C118 130 116 170 124 222 Z" fill={INK} />
                    <circle cx="196" cy="118" r="5" fill="rgba(255,214,130,0.7)" />
                  </>
                ) : isRaka ? (
                  <>
                    {/* rambut pendek pemuda: massa menempel kepala */}
                    <path d="M116 118 C110 74 132 50 160 50 C190 50 206 76 202 116 C196 94 184 82 160 82 C136 82 122 94 116 118 Z" fill={INK} />
                    <path d="M118 96 C140 74 180 74 200 96" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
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
                <rect x={eyeX - 8} y={eyeY - 10} width="16" height="3.6" rx="1.8" fill="rgba(255,240,200,0.85)" transform={`rotate(${tremble > 0.3 ? -16 : -6} ${eyeX} ${eyeY - 8})`} />
                <ellipse cx={eyeX} cy={eyeY} rx={eyeRX} ry={eyeRYx} fill="rgba(255,240,200,0.9)" />
                {smile > 0.5 && !speaking ? (
                  <path d={`M${mouthX - 7} ${mouthY - 2} Q${mouthX + 1} ${mouthY + 9} ${mouthX + 10} ${mouthY - 1}`} stroke="rgba(255,240,200,0.85)" strokeWidth="2.6" fill="none" />
                ) : (
                  <ellipse cx={mouthX} cy={mouthY} rx="5" ry={mouthRy} fill="rgba(255,240,200,0.8)" />
                )}
              </g>
              {handsBehind < 0.5 && frontArm}
              {lantern > 0.05 && (
                <g opacity={lantern} transform={`translate(${handX} ${handY})`}>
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
  pose?: PoseName; sitAmt?: number; crouchAmt?: number;
  walkAmt?: number; walkPhase?: number; headDown?: number; headTurn?: number;
  tremble?: number; point?: number; reachDown?: number; holdUp?: number;
  offer?: number; grip?: number; wave?: number; lantern?: number;
  lampDim?: number; mirror?: number; mirrorRaise?: number;
  almostTurn?: number; freeze?: number; smile?: number;
  handsBehind?: number; leanFwd?: number;
  pointUp?: number; tray?: number; runLean?: number;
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
          pose={props.pose} sitAmt={props.sitAmt} crouchAmt={props.crouchAmt}
          walkAmt={props.walkAmt} walkPhase={props.walkPhase}
          headDown={props.headDown} headTurn={props.headTurn} tremble={props.tremble}
          point={props.point} reachDown={props.reachDown} holdUp={props.holdUp}
          offer={props.offer} grip={props.grip} wave={props.wave}
          lantern={props.lantern} lampDim={props.lampDim}
          mirror={props.mirror} mirrorRaise={props.mirrorRaise}
          almostTurn={props.almostTurn} freeze={props.freeze} smile={props.smile}
          handsBehind={props.handsBehind} leanFwd={props.leanFwd}
          pointUp={props.pointUp} tray={props.tray} runLean={props.runLean}
        />
      </div>
    </div>
  );
};
