import React from 'react';
/* Rig Mendongak v6 (kaki manusia IK lutut depan, tangan berjari grip) dipakai ulang
 * untuk remake Bersiul + Pasar 2026-12-18. MaleSiluet/FemaleSiluet tinggi lokal 560. */
const FPS = 30;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const INK = '#000000';
type Pt = {x: number; y: number};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeIO = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };
const easeOutBack = (v: number) => { const t = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
/* sendi dua-segmen: dir=+1 lutut KE DEPAN arah jalan (+x untuk tungkai turun:
 * tegak lurus (uy,-ux)); v4 memakai (-uy,ux) sehingga lutut ke BELAKANG =
 * hock binatang (Paduka 09.17 WIB). Siku dir=-1 ke belakang. */
const ikJoint = (a: Pt, b: Pt, l1: number, l2: number, dir: 1 | -1): Pt => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.max(8, Math.min(l1 + l2 - 2, Math.hypot(dx, dy)));
  const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  return {x: a.x + ux * along + dir * uy * h, y: a.y + uy * along + dir * -ux * h};
};
/* anggota badan berisi: satu path tebal membulat, sendi tidak terlihat */
const Limb: React.FC<{pts: Pt[]; w: number; far?: boolean}> = ({pts, w, far}) => (
  <path d={`M${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')}`}
    stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none"
    opacity={far ? 0.88 : 1} />
);
/* TANGAN MANUSIA (Paduka 09.18 WIB: tangan v4 cacat — gumpalan ellipse
 * tanpa jari, pergelangan tidak menyatu, genggaman lampu/tali tidak terbaca).
 * Tangan digambar searah lengan bawah (angle dari siku ke tangan), pergelangan
 * menyatu massa lengan, telapak padat + jari terbaca:
 * grip = jari melingkari gagang/tali + ibu jari lawan; open = jari terulur
 * memanggil; free = jari rileks menekuk. */
export const Hand: React.FC<{p: Pt; angle: number; mode: 'grip' | 'open' | 'free'; far?: boolean}> =
({p, angle, mode, far}) => (
  <g transform={`translate(${p.x} ${p.y}) rotate(${angle})`} opacity={far ? 0.88 : 1}>
    {/* pergelangan menyatu lengan + telapak padat */}
    <path d="M-16 -11 L6 -12 C16 -12 22 -6 22 0 C22 7 15 12 5 12 L-16 11 Z" fill={INK} />
    {mode === 'grip' && (<g>
      {/* titik genggam = origin (gagang lampu/tali tepat di sini):
       * telapak di belakang benda, tiga jari melingkari melewati benda,
       * ibu jari mengunci dari sisi bawah-lawan */}
      <path d="M-38 -12 L-10 -13 C-2 -13 3 -7 3 0 C3 8 -3 13 -11 13 L-38 12 Z" fill={INK} />
      <g stroke={INK} strokeLinecap="round" fill="none">
        <path d="M-8 -14 C3 -17 11 -12 10 -4" strokeWidth="8.5" />
        <path d="M-7 -5 C4 -8 12 -3 10 4" strokeWidth="8.5" />
        <path d="M-8 4 C2 2 9 7 6 14" strokeWidth="8" />
        <path d="M-16 12 C-6 17 4 15 8 8" strokeWidth="8" />
      </g>
    </g>)}
    {mode === 'open' && (<g stroke={INK} strokeLinecap="round" fill="none">
      <path d="M18 -10 L38 -16" strokeWidth="7.5" />
      <path d="M20 -4 L42 -6" strokeWidth="7.5" />
      <path d="M20 3 L40 4" strokeWidth="7.5" />
      <path d="M18 9 L34 14" strokeWidth="7" />
      <path d="M10 11 L24 22" strokeWidth="8" />{/* ibu jari */}
    </g>)}
    {mode === 'free' && (<g stroke={INK} strokeLinecap="round" fill="none">
      <path d="M18 -9 C28 -8 33 -3 32 3" strokeWidth="7.5" />
      <path d="M20 -2 C30 -1 34 4 32 10" strokeWidth="7.5" />
      <path d="M18 5 C26 7 29 12 26 17" strokeWidth="7" />
      <path d="M9 11 C16 15 22 14 25 9" strokeWidth="7.5" />{/* ibu jari */}
    </g>)}
    <path d="M-8 -11 C2 -13 12 -11 19 -6" stroke="rgba(255,225,160,0.45)" strokeWidth="2.5" fill="none" />
  </g>
);
const handAngle = (elbow: Pt, hand: Pt) => Math.atan2(hand.y - elbow.y, hand.x - elbow.x) * 180 / Math.PI;
/* target telapak satu kaki: stance menapak diam (bergerak mundur relatif
 * badan secepat badan maju), swing terangkat melengkung ke depan.
 * phase = pi per langkah (dari jarak tempuh), leg 0/1 bergantian. */
const footTarget = (phase: number, leg: 0 | 1, walkAmt: number, stride: number, lift: number, runAmt = 0) => {
  const s = (((phase / (2 * Math.PI) + leg * 0.5) % 1) + 1) % 1;
  const stanceR = lerp(0.58, 0.36, runAmt); // lari: kontak singkat + fase melayang
  let fx: number, fy = 0, roll = 0;
  if (s < stanceR) { // stance: tumit mendarat -> datar -> mendorong jari
    const q = s / stanceR;
    fx = lerp(stride / 2, -stride / 2, q);
    roll = q < 0.18 ? lerp(-9, 0, q / 0.18) : q > 0.78 ? lerp(0, 13, (q - 0.78) / 0.22) : 0;
    fy = q > 0.85 ? -(q - 0.85) / 0.15 * 7 : 0;
  } else { // swing: terangkat, lutut menekuk, mendarat tumit dulu
    const q = (s - stanceR) / (1 - stanceR);
    fx = lerp(-stride / 2, stride / 2, easeIO(q));
    fy = -Math.sin(Math.PI * Math.pow(q, 0.85)) * lift;
    roll = lerp(13, -9, easeIO(q));
  }
  const standX = leg === 0 ? 30 : -26;
  return {x: lerp(standX, fx, walkAmt), y: fy * walkAmt, roll: roll * walkAmt, stance: s < stanceR};
};
const Foot: React.FC<{ankle: Pt; roll: number; far?: boolean}> = ({ankle, roll, far}) => (
  <g transform={`rotate(${roll} ${ankle.x} ${ankle.y})`} opacity={far ? 0.88 : 1}>
    <path d={`M${ankle.x - 17} ${ankle.y + 12} L${ankle.x + 40} ${ankle.y + 12}`}
      stroke={INK} strokeWidth="19" strokeLinecap="round" />
  </g>
);

/* kepala Raka: massa bulat besar + totopong, leher lebar menyatu torso */
const HeadRaka4: React.FC<{tilt: number; lag: number; look: number}> = ({tilt, lag, look}) => (
  <g transform={`rotate(${tilt} 4 158)`}>
    <path d="M-30 196 L-22 128 L34 128 L40 196 Z" fill={INK} />{/* leher lebar */}
    <path d="M-42 104 C-44 66 -22 40 8 38 C38 36 58 58 58 88 C58 104 52 118 42 128
      C30 140 12 144 -4 140 C-26 134 -40 124 -42 104 Z" fill={INK} />
    <path d="M50 84 L68 100 L50 110 Z" fill={INK} />{/* hidung profil */}
    {/* totopong: lilitan kain padat + simpul + ujung menjuntai follow-through */}
    <path d="M-46 78 C-40 38 2 18 36 30 C54 36 62 52 58 68 C34 50 -16 50 -40 68 Z" fill={INK} />
    <path d="M-42 64 C-14 46 26 44 54 60" stroke="rgba(255,214,130,0.35)" strokeWidth="4" fill="none" />
    <circle cx="-42" cy="66" r="13" fill={INK} />
    <g transform={`rotate(${lag} -46 76)`}>
      <path d="M-52 72 C-60 98 -58 124 -48 142 C-41 116 -40 94 -44 74 Z" fill={INK} />
    </g>
    <path d="M-40 62 C-44 92 -40 120 -26 138" stroke="rgba(255,214,130,0.45)" strokeWidth="3.5" fill="none" />
    <rect x="24" y="80" width="16" height="4" rx="2" fill="rgba(255,240,200,0.9)"
      transform={`rotate(${-8 - look * 8} 32 82)`} />
    <ellipse cx={34 + look * 3} cy="94" rx="4" ry="5" fill="rgba(255,240,200,0.95)" />
    <ellipse cx="46" cy="112" rx="5" ry="2.6" fill="rgba(255,240,200,0.8)" />
  </g>
);
const HeadIbu4: React.FC<{tilt: number; look: number}> = ({tilt, look}) => (
  <g transform={`rotate(${tilt} 2 160)`}>
    <path d="M-28 198 L-20 132 L32 132 L38 198 Z" fill={INK} />
    <path d="M-40 106 C-42 70 -20 44 8 42 C36 40 54 60 54 88 C54 104 48 118 38 128
      C27 140 10 144 -5 140 C-25 134 -38 124 -40 106 Z" fill={INK} />
    <path d="M46 86 L62 101 L46 111 Z" fill={INK} />
    {/* rambut + sanggul besar menyatu massa kepala */}
    <circle cx="-38" cy="58" r="24" fill={INK} />
    <path d="M-44 84 C-42 48 -8 30 26 38 C44 42 54 56 52 70 C28 54 -20 56 -38 72 Z" fill={INK} />
    <path d="M-54 44 A24 24 0 0 1 -24 40" stroke="rgba(255,214,130,0.45)" strokeWidth="3.5" fill="none" />
    <path d="M-38 66 C-42 96 -38 122 -24 140" stroke="rgba(255,214,130,0.45)" strokeWidth="3.5" fill="none" />
    <rect x="22" y="82" width="15" height="4" rx="2" fill="rgba(255,240,200,0.9)"
      transform={`rotate(${-6 - look * 6} 30 84)`} />
    <ellipse cx={32 + look * 3} cy="96" rx="3.8" ry="4.8" fill="rgba(255,240,200,0.95)" />
    <ellipse cx="43" cy="114" rx="4.8" ry="2.6" fill="rgba(255,240,200,0.8)" />
    <circle cx="-4" cy="128" r="4.5" fill="rgba(255,205,130,0.85)" />
  </g>
);

export const MaleSiluet: React.FC<{frame: number; walkAmt: number; walkPhase: number; headTilt: number;
  armUp: number; look: number; leanExtra: number; runAmt?: number; tugAmt?: number; recoil?: number; hold?: number; point?: number}> =
({frame, walkAmt, walkPhase, headTilt, armUp, look, leanExtra, runAmt = 0, tugAmt = 0, recoil = 0, hold = 0, point = 0}) => {
  const t = frame / FPS;
  const ph = walkPhase;
  /* berat: pinggul terendah saat kaki terbelah (double support), tertinggi
   * saat kaki melewati badan; napas kecil saat diam */
  const tugCycle = tugAmt * (Math.sin(t * 2.6) * 0.5 + Math.sin(t * 2.6 - 1.2) * 0.5); // tarik-ulur berbobot
  const hipY = 332 + runAmt * 16 + walkAmt * (8 + runAmt * 13) * (0.5 + 0.5 * Math.cos(2 * ph))
    + Math.sin(t * 1.7) * 1.6 * (1 - walkAmt) + tugAmt * 7 + recoil * 9;
  const hipX = walkAmt * 7 * Math.sin(ph) + leanExtra * 10 - tugCycle * 13 - recoil * 17;
  const lean = 3.5 * walkAmt + runAmt * 11 + leanExtra * 7 + walkAmt * (1.8 + runAmt * 2.4) * Math.sin(ph - 0.6)
    - tugAmt * 10 - tugCycle * 6 - recoil * 9;
  const shoulderSway = walkAmt * 3.2 * Math.sin(ph + Math.PI - 0.45); // counter-rotation bahu, lag
  const headBob = walkAmt * 3 * Math.sin(2 * ph - 0.9); // kepala stabil, lag dari pinggul
  const stride = lerp(138, 178, runAmt) - tugAmt * 52, lift = lerp(38, 78, runAmt) - tugAmt * 16;
  const feet = [footTarget(ph, 0, walkAmt, stride, lift, runAmt), footTarget(ph, 1, walkAmt, stride, lift, runAmt)];
  const hips: Pt[] = [{x: hipX + 12, y: hipY}, {x: hipX - 12, y: hipY + 3}];
  const ankles: Pt[] = feet.map((f) => ({x: f.x, y: 534 + f.y}));
  const knees = hips.map((h, i) => ikJoint(h, ankles[i], 104, 104, 1));
  const hemLag = walkAmt * (9 + runAmt * 17) * Math.sin(ph - 1.05) - runAmt * 15 + Math.sin(t * 1.3) * 2;
  const tailLag = walkAmt * (13 + runAmt * 19) * Math.sin(ph - 1.25) - runAmt * 22 + Math.sin(t * 1.1) * 3;
  /* lengan bebas: ayun berlawanan kaki dekat, siku menekuk berubah, lag */
  const shFar: Pt = {x: hipX - 30, y: 196 + headBob * 0.4};
  const armAmp = 52 + runAmt * 46;
  const handFarSwing: Pt = {x: shFar.x + walkAmt * armAmp * Math.sin(ph - 0.55) - 6 - runAmt * 8,
    y: 338 - runAmt * 26 + walkAmt * (7 + runAmt * 12) * Math.abs(Math.cos(ph - 0.55)) + Math.sin(t * 1.7 + 1) * 2};
  const handFarTug: Pt = {x: shFar.x + 88 + tugCycle * 15, y: 176 + tugCycle * 9};
  const handFar: Pt = {x: lerp(handFarSwing.x, handFarTug.x, tugAmt), y: lerp(handFarSwing.y, handFarTug.y, tugAmt)};
  const elbFar = ikJoint(shFar, handFar, 84, 82, -1);
  /* lengan tali layangan: naik dengan lag + tarikan layangan, badan menahan */
  const shNear: Pt = {x: hipX + 34, y: 192 + headBob * 0.4};
  const handSwing: Pt = {x: shNear.x + walkAmt * armAmp * Math.sin(ph + Math.PI - 0.55) + 8 + runAmt * 10,
    y: 340 - runAmt * 28 + walkAmt * (7 + runAmt * 12) * Math.abs(Math.cos(ph + Math.PI - 0.55))};
  const handKite: Pt = {x: shNear.x + 96 + Math.sin(t * 0.9) * 7 + tugCycle * 17,
    y: 148 + Math.cos(t * 1.15) * 9 + tugCycle * 10};
  const handHold: Pt = {x: shNear.x + 88, y: 336 + Math.sin(t * 1.7) * 2};
  const handPoint: Pt = {x: shNear.x + 128, y: 214};
  let handNear: Pt = {x: lerp(handSwing.x, handKite.x, armUp), y: lerp(handSwing.y, handKite.y, armUp)};
  handNear = {x: lerp(handNear.x, handHold.x, hold), y: lerp(handNear.y, handHold.y, hold)};
  handNear = {x: lerp(handNear.x, handPoint.x, point), y: lerp(handNear.y, handPoint.y, point)};
  const elbNear = ikJoint(shNear, handNear, 84, 82, -1); // siku selalu di bawah/belakang garis bahu-tangan
  return (
    <g>
      {/* kaki jauh + lengan jauh di belakang massa torso */}
      <Limb pts={[hips[1], knees[1], ankles[1]]} w={40} far />
      <Foot ankle={ankles[1]} roll={feet[1].roll} far />
      <Limb pts={[shFar, elbFar, handFar]} w={27} far />
      <Hand p={handFar} angle={handAngle(elbFar, handFar)} mode={tugAmt > 0.45 ? 'grip' : 'free'} far />
      {/* kaki dekat (paha tertutup hem kampret sesudahnya) */}
      <Limb pts={[hips[0], knees[0], ankles[0]]} w={44} />
      <Foot ankle={ankles[0]} roll={feet[0].roll} />
      {/* torso kampret: massa lebar bahu-dada-perut, hem di bawah pinggul
       * menutup pangkal kaki; condong dari pinggul, bahu counter-sway */}
      <g transform={`rotate(${lean + shoulderSway * 0.35} ${hipX} ${hipY})`}>
        <path d={`M${hipX - 66} 372 C${hipX - 70} 300 ${hipX - 62} 234 ${hipX - 52} 186
          C${hipX - 32} 162 ${hipX + 38} 160 ${hipX + 56} 184
          C${hipX + 66} 234 ${hipX + 68} 306 ${hipX + 60 + hemLag} 372
          C${hipX + 30} ${384 + hemLag * 0.4} ${hipX - 28} ${384 - hemLag * 0.4} ${hipX - 62} 372 Z`}
          fill={INK} />
        <circle cx={shNear.x} cy={shNear.y + 6} r="30" fill={INK} />{/* massa bahu/lengan baju */}
        <circle cx={shFar.x} cy={shFar.y + 6} r="28" fill={INK} />
        <path d={`M${hipX + 50} 196 C${hipX + 62} 250 ${hipX + 64} 312 ${hipX + 58 + hemLag} 366`}
          stroke="rgba(255,214,130,0.5)" strokeWidth="3.5" fill="none" />
        <path d={`M${hipX - 58} 352 C${hipX - 20} ${364 + hemLag * 0.5} ${hipX + 26} ${364 - hemLag * 0.5} ${hipX + 58 + hemLag} 352`}
          stroke="rgba(255,225,160,0.22)" strokeWidth="5" fill="none" />
        <path d={`M${hipX - 6} 182 C${hipX} 244 ${hipX - 2} 306 ${hipX - 4} 360`}
          stroke="rgba(255,214,130,0.14)" strokeWidth="3" fill="none" />
        <g transform={`translate(${hipX} ${headBob})`}>
          <HeadRaka4 tilt={headTilt - lean * 0.55} lag={tailLag} look={look} />
        </g>
      </g>
      {/* lengan dekat di depan torso */}
      <Limb pts={[shNear, elbNear, handNear]} w={30} />
      <Hand p={handNear} angle={handAngle(elbNear, handNear)} mode={armUp > 0.45 || hold > 0.45 ? 'grip' : point > 0.45 ? 'open' : 'free'} />
    </g>
  );
};

/* tangan lampu Ibu dalam koordinat lokal (untuk menempelkan lampu) */
export const LAMP_HAND: Pt = {x: 122, y: 296};
export const FemaleSiluet: React.FC<{frame: number; call: number; holdDoor?: number; stepAmt?: number; stepPhase?: number}> =
({frame, call, holdDoor = 0, stepAmt = 0, stepPhase = 0}) => {
  const t = frame / FPS;
  /* urutan memanggil: mata/kepala dulu, bahu menyusul, lengan terakhir
   * dengan antisipasi turun sedikit lalu naik overshoot dan settle */
  const headCall = easeIO(clamp01(call / 0.55));
  const torsoCall = easeIO(clamp01((call - 0.18) / 0.62));
  const armCall = easeOutBack(clamp01((call - 0.3) / 0.7));
  const anticip = Math.sin(clamp01(call / 0.3) * Math.PI) * (call < 0.3 ? 1 : 0);
  const breath = Math.sin(t * 1.45) * 2.2;
  const weightX = torsoCall * 13 + Math.sin(t * 0.55) * 2.5; // berat pindah ke kaki depan
  const lean = torsoCall * 5.5;
  const hemLag = Math.sin(t * 0.9 - 0.8) * 4 + torsoCall * 7 * Math.sin(t * 1.6) + stepAmt * 13 * Math.sin(stepPhase - 1.1);
  const shFar: Pt = {x: weightX - 32, y: 198 + breath * 0.5};
  const handCall0: Pt = {x: lerp(shFar.x - 16, weightX - 104, armCall),
    y: lerp(342 + anticip * 14, 158, armCall)}; // terulur keluar siluet, terbaca memanggil
  const handDoor: Pt = {x: weightX - 128, y: 212}; // menahan kusen pintu di belakangnya
  const handCall: Pt = {x: lerp(handCall0.x, handDoor.x, holdDoor), y: lerp(handCall0.y, handDoor.y, holdDoor)};
  const elbFar = ikJoint(shFar, handCall, 86, 84, handCall.y < shFar.y - 10 ? 1 : -1);
  const shNear: Pt = {x: weightX + 36, y: 194 + breath * 0.5};
  /* tangan lampu STABIL: mengimbangi goyang badan, lampu tidak ikut menari */
  const handLamp: Pt = {x: LAMP_HAND.x, y: LAMP_HAND.y + Math.sin(t * 1.45 + 0.6) * 1.6};
  const elbNear = ikJoint(shNear, handLamp, 86, 84, -1);
  return (
    <g>
      <Limb pts={[shFar, elbFar, handCall]} w={28} far />
      <Hand p={handCall} angle={handAngle(elbFar, handCall)} mode={holdDoor > 0.5 ? 'grip' : 'open'} far />
      {/* kaki menapak di bawah sinjang: satu di depan (berat), satu di belakang */}
      {/* melangkah turun: kaki bergantian terangkat, berat berpindah, sinjang bergoyang */}
      <Foot ankle={{x: 34 + stepAmt * 26 * Math.sin(stepPhase), y: 534 - stepAmt * Math.max(0, Math.sin(stepPhase)) * 34}}
        roll={stepAmt * 8 * Math.cos(stepPhase)} />
      <Foot ankle={{x: -38 + stepAmt * 26 * Math.sin(stepPhase + Math.PI), y: 534 - stepAmt * Math.max(0, Math.sin(stepPhase + Math.PI)) * 34}}
        roll={stepAmt * 8 * Math.cos(stepPhase + Math.PI)} far />
      {/* sinjang: massa A-line pinggang ke mata kaki, hem follow-through */}
      <path d={`M${weightX - 58} 306 C${weightX - 74} 392 ${weightX - 72 + hemLag} 472 ${weightX - 70 + hemLag} 540
        L${weightX + 84 + hemLag} 540 C${weightX + 80 + hemLag} 466 ${weightX + 68} 388 ${weightX + 56} 306 Z`}
        fill={INK} />
      <path d={`M${weightX - 68 + hemLag} 512 L${weightX + 74 + hemLag} 512`}
        stroke="rgba(255,225,160,0.22)" strokeWidth="6" />
      {[-34, -8, 20].map((x, i) => (
        <path key={i} d={`M${weightX + x} 322 C${weightX + x - 4 + hemLag * 0.5} 402 ${weightX + x - 6 + hemLag} 478 ${weightX + x - 6 + hemLag} 534`}
          stroke="rgba(255,214,130,0.13)" strokeWidth="3" fill="none" />
      ))}
      {/* kebaya: massa torso berpinggang, condong dari pinggul saat memanggil */}
      <g transform={`rotate(${lean} ${weightX} 312)`}>
        <path d={`M${weightX - 60} 318 C${weightX - 66} 262 ${weightX - 62} 218 ${weightX - 46} 188
          C${weightX - 26} 164 ${weightX + 36} 162 ${weightX + 54} 186
          C${weightX + 66} 222 ${weightX + 68} 268 ${weightX + 60} 318 Z`} fill={INK} />
        <circle cx={shNear.x} cy={shNear.y + 6} r="29" fill={INK} />
        <circle cx={shFar.x} cy={shFar.y + 6} r="27" fill={INK} />
        <path d={`M${weightX + 46} 198 C${weightX + 58} 240 ${weightX + 60} 282 ${weightX + 52} 312`}
          stroke="rgba(255,214,130,0.5)" strokeWidth="3.5" fill="none" />
        <path d={`M${weightX - 14} 184 L${weightX + 2} 214 L${weightX + 18} 184`}
          stroke="rgba(255,214,130,0.5)" strokeWidth="3.5" fill="none" />
        <circle cx={weightX + 2} cy="238" r="5" fill="rgba(255,205,130,0.8)" />
        <g transform={`translate(${weightX} ${breath * 0.6})`}>
          <HeadIbu4 tilt={-8 * headCall - lean * 0.5} look={headCall} />
        </g>
      </g>
      <Limb pts={[shNear, elbNear, handLamp]} w={30} />
      <Hand p={handLamp} angle={handAngle(elbNear, handLamp)} mode="grip" />
    </g>
  );
};

