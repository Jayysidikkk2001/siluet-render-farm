import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {RumahSunda, TanggaKayu, BaleDesa, ArenPalm, BananaPlant, Kendi, Layangan,
  LampuMinyak, LampDefs, Gunung, TreeLine, GroundDetail, Jemuran, KayuBakar,
  KandangAyam, RumpunBambu, KunangKunang, AsapDapur, Lesung, Gentong,
  TextureWash, pal} from './assets';
import {PaintDefs} from './paint';

/*
 * TES GAYA MENDONGAK V5 — 2026-12-17 (Paduka 08.05 WIB:
 * "ciri khas kita gaya/konsep kaya yg mendongak").
 * Konsep PERSIS Jangan Mendongak yang tayang: scene layar penuh 9:16
 * (BUKAN 65/35), langit radial cokelat hangat gelap di tengah ke
 * biru-hitam di tepi, siluet biru-abu, karakter hitam rim emas,
 * judul kecil putih Arial di atas, handle kecil kiri atas, bulan sabit,
 * subtitle Arial tebal putih di bawah di atas scene + label NARATOR emas.
 * Upgrade 17 Des di dalam konsep itu: kamera keluar-masuk, benda hidup,
 * skala sinkron, kaki manusia, footage ganti tiap scene, aset detail siluet.
 * Scene digeser turun 520px agar tanah/kaki di ~85% frame seperti Mendongak.
 */
const FPS = 30;
export const FINAL_FRAMES_V6 = 819; // 27,3 dtk
const SCENE_H = 1920;
const SHIFT = 520;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixC = (c1: number[], c2: number[], t: number) =>
  `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(',')})`;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ease = (t: number) => t * t * (3 - 2 * t);
const INK = '#000000';
const RIM = 'rgba(255,196,110,0.55)';
const RIM2 = 'rgba(255,214,160,0.32)';

/* ---------- KARAKTER V4: massa padat hitam legam gaya Mendongak ----------
 * Perbaikan "boneka tali" (Paduka 08.49-08.50 WIB): BENTUK dan GERAK.
 * Bentuk: satu massa hitam pekat berisi seperti Parulian/Inang Mendongak —
 * torso pakaian lebar menutup pangkal lengan/kaki, leher lebar menyatu,
 * kepala besar, lengan/kaki tebal membulat (stroke round cap/join) TANPA
 * garis rim di tiap segmen sendi (garis itulah yang membuat v3 terbaca
 * boneka tali). Rim emas tipis hanya di tepi luar massa menghadap cahaya.
 * Gerak: kaki IK menapak (telapak diam di tanah saat stance, terangkat
 * saat swing, roll tumit->jari), berat badan berpindah (pinggul turun di
 * double-support, naik saat kaki melewati, condong + counter-rotation bahu),
 * lengan berayun berlawanan kaki dengan siku menekuk + lag, kepala stabil
 * counter-bob, kain/ujung ikat kepala follow-through terlambat, aksi
 * (memanggil/menoleh) berurutan mata-kepala-bahu dengan antisipasi+settle.
 */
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
const Hand: React.FC<{p: Pt; angle: number; mode: 'grip' | 'open' | 'free'; far?: boolean}> =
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

const RakaSiluet: React.FC<{frame: number; walkAmt: number; walkPhase: number; headTilt: number;
  armUp: number; look: number; leanExtra: number; runAmt?: number; tugAmt?: number; recoil?: number}> =
({frame, walkAmt, walkPhase, headTilt, armUp, look, leanExtra, runAmt = 0, tugAmt = 0, recoil = 0}) => {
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
  const handNear: Pt = {x: lerp(handSwing.x, handKite.x, armUp), y: lerp(handSwing.y, handKite.y, armUp)};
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
      <Hand p={handNear} angle={handAngle(elbNear, handNear)} mode={armUp > 0.45 ? 'grip' : 'free'} />
    </g>
  );
};

/* tangan lampu Ibu dalam koordinat lokal (untuk menempelkan lampu) */
const IBU_LAMP_HAND: Pt = {x: 122, y: 296};
const IbuSiluet: React.FC<{frame: number; call: number; holdDoor?: number; stepAmt?: number; stepPhase?: number}> =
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
  const handLamp: Pt = {x: IBU_LAMP_HAND.x, y: IBU_LAMP_HAND.y + Math.sin(t * 1.45 + 0.6) * 1.6};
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

/* rumput angin */
const Rumput: React.FC<{t: number; y: number; seed: number}> = ({t, y, seed}) => (
  <g stroke="rgba(16,24,30,0.9)" strokeWidth="4" strokeLinecap="round" fill="none">
    {Array.from({length: 46}).map((_, i) => {
      const x = rnd(seed + i * 7) * 1120 - 20;
      const h = 34 + rnd(seed + i * 3) * 52;
      const bend = Math.sin(t * 1.7 + i * 0.9) * 12 + 8;
      return <path key={i} d={`M${x} ${y + rnd(seed + i) * 60} q ${bend} ${-h * 0.6}, ${bend * 1.7} ${-h}`} />;
    })}
  </g>
);

const LINES = [
  {at: 0.15, text: 'Raka masih mengejar layang-layangnya di lapangan dekat bale desa.'},
  {at: 4.4, text: 'Dari beranda, ibunya memanggil, “Geura balik, geus sareupna!”'},
  {at: 10.15, text: 'Raka menoleh. Suara ibunya terdengar lagi, kali ini dari kebun pisang.'},
  {at: 16.9, text: 'Padahal ibunya masih berdiri di pintu, memegang lampu minyak.'},
  {at: 21.65, text: 'Raka berlari pulang, mencuci kakinya, lalu ibunya menutup pintu.'},
];

export const SiluetMendongakV6Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const BOUNDS = [0, 4.25, 9.98, 16.68, 21.44, 27.3];
  const shot = t < BOUNDS[1] ? 0 : t < BOUNDS[2] ? 1 : t < BOUNDS[3] ? 2 : t < BOUNDS[4] ? 3 : 4;
  const shotT = (t - BOUNDS[shot]) / (BOUNDS[shot + 1] - BOUNDS[shot]);
  const dusk = [0.9, 0.95, 1, 1, 1][shot];
  const p = pal(dusk);
  const sway = Math.sin(t * 0.9) * 6;
  const fogX = ((t * 30) % 1700) - 500;

  /* KAMERA V6 — berani keluar-masuk (kritik Paduka atas v5: aksi+kamera kurang):
   * A masuk melewati foreground daun ke Raka tarik-ulur tali
   * B match masuk ke pintu -> rack focus daun pisang -> push ke Ibu memanggil
   * C masuk cepat saat panggilan kedua + scale rotation halus, tahan di recoil
   * D close lampu/tangan Ibu -> KELUAR pull-back reveal rumah+kebun+bayangan
   * E tracking mengikuti lari (parallax) -> push ke pintu yang menutup */
  const seg = (a: number, b: number, x0: number, x1: number) =>
    lerp(x0, x1, ease(clamp01((shotT - a) / (b - a))));
  const cam = shot === 0 ? seg(0, 0.92, 0.76, 1.3)
    : shot === 1 ? (shotT < 0.3 ? seg(0, 0.3, 1.52, 1.06) : seg(0.3, 1, 1.06, 1.34))
    : shot === 2 ? (shotT < 0.36 ? seg(0, 0.36, 0.94, 1.08) : seg(0.36, 0.58, 1.08, 1.52))
    : shot === 3 ? seg(0.08, 0.94, 1.95, 0.8)
    : seg(0, 1, 1.1, 1.28);
  const camRot = shot === 2 ? seg(0.36, 0.62, 0, -1.4) + seg(0.8, 1, 0, 0.5)
    : shot === 4 ? Math.sin(t * 7.2) * 0.35 * (shotT < 0.62 ? 1 : 0) : 0;
  const origin = shot === 0 ? '540px 1420px' : shot === 1 ? '620px 1330px'
    : shot === 2 ? '500px 1400px' : shot === 3 ? '660px 1300px' : '520px 1380px';
  /* foreground: membesar+lewat saat kamera masuk; rack focus = blur berubah */
  const fgScale = shot === 0 ? seg(0, 0.92, 1, 3.1) : shot === 1 ? seg(0, 0.5, 2.2, 1.15) : 1.15;
  const fgBlur = shot === 0 ? seg(0, 0.92, 5, 20) : shot === 1 ? seg(0.08, 0.42, 2, 17)
    : shot === 3 ? seg(0.08, 0.94, 18, 6) : 12;
  const fgOp = shot === 0 ? seg(0.55, 0.95, 0.62, 0.1) : shot === 3 ? seg(0.08, 0.94, 0.08, 0.5) : 0.5;

  const raka = (x: number, groundY: number, h: number, walkAmt: number, phase: number,
    headTilt: number, armUp: number, look = 0, leanExtra = 0,
    opts: {runAmt?: number; tugAmt?: number; recoil?: number; flip?: number} = {}) => (
    <g>
      <ellipse cx={x + walkAmt * Math.sin(phase) * h * 0.02} cy={groundY + 7}
        rx={h * (0.3 - walkAmt * 0.03 * Math.abs(Math.cos(phase)))} ry="10" fill="rgba(2,4,8,0.55)" />
      <g transform={`translate(${x} ${groundY - h}) scale(${(opts.flip ?? 1) * h / 560} ${h / 560})`}>
        <RakaSiluet frame={frame} walkAmt={walkAmt} walkPhase={phase} headTilt={headTilt}
          armUp={armUp} look={look} leanExtra={leanExtra}
          runAmt={opts.runAmt ?? 0} tugAmt={opts.tugAmt ?? 0} recoil={opts.recoil ?? 0} />
      </g>
    </g>
  );
  const ibu = (x: number, groundY: number, h: number, call: number,
    opts: {holdDoor?: number; stepAmt?: number; stepPhase?: number} = {}) => (
    <g>
      <ellipse cx={x} cy={groundY + 7} rx={h * 0.28} ry="10" fill="rgba(2,4,8,0.55)" />
      <g transform={`translate(${x} ${groundY - h}) scale(${h / 560})`}>
        <IbuSiluet frame={frame} call={call} holdDoor={opts.holdDoor ?? 0}
          stepAmt={opts.stepAmt ?? 0} stepPhase={opts.stepPhase ?? 0} />
      </g>
      {(() => { const sc = h / 560; const hx = x + IBU_LAMP_HAND.x * sc;
        const hy = groundY - h + IBU_LAMP_HAND.y * sc;
        return (<g transform={`rotate(${Math.sin(t * 1.25 - 0.7) * 2.6 + (opts.stepAmt ?? 0) * Math.sin((opts.stepPhase ?? 0) - 0.9) * 4} ${hx} ${hy})`}>
          <LampuMinyak x={hx} y={hy + 112 * sc * 0.88} s={sc * 0.88} frame={frame} lit={1} />
        </g>); })()}
    </g>
  );
  const fog = (y: number, op: number) => (
    <ellipse cx={fogX + 400} cy={y} rx="620" ry="42" fill="rgba(228,232,242,0.5)" opacity={op} filter="url(#softS)" />
  );

  /* A: establishing luas -> kamera MASUK lewat daun foreground ke Raka
   * tarik-ulur tali layangan (condong belakang, langkah kecil menahan) */
  const sceneA = (
    <g>
      <Gunung dusk={dusk} fogX={fogX} />
      <TreeLine y={918} dusk={dusk} seed={14} h={128} />
      <path d="M-80 952 L1160 912 L1160 1248 L-80 1248 Z" fill={p.ground} />
      <path d="M-80 1046 C 340 1002, 760 1024, 1160 992 L1160 1248 L-80 1248 Z" fill={p.groundDark} opacity={0.42} />
      <BaleDesa x={-128} y={1012} w={724} lit={0.9} dusk={dusk} seed={3} />
      <ArenPalm x={1006} y={982} h={660} dusk={dusk} sway={sway} seed={15} />
      <BananaPlant x={884} y={1016} h={450} dusk={dusk} sway={-sway * 0.8} seed={16} fruit />
      {(() => {
        const tug = seg(0.12, 0.4, 0, 1);
        const rx = 452 + seg(0, 1, 0, 56) - tug * Math.sin(t * 2.6) * 9;
        const kx = 796 + Math.sin(t * 0.7) * 52 + tug * Math.sin(t * 2.6 - 0.8) * 26;
        const ky = 262 + Math.cos(t * 0.9) * 30 - tug * 34;
        const hx = rx + 86, hy = 1106 - 372 + 96; // titik genggam tangan dekat
        const sag = lerp(46, 4, tug) + Math.sin(t * 2.6) * 5 * tug; // tali menegang saat tarik
        return (<g>
          <path d={`M${kx} ${ky + 30} Q ${(kx + hx) / 2} ${(ky + hy) / 2 + sag}, ${hx} ${hy}`}
            stroke="rgba(255,235,200,0.6)" strokeWidth="2.5" fill="none" />
          <Layangan x={kx} y={ky} s={0.86} t={t} dusk={dusk} />
          {fog(936, 0.28)}
          <Lesung x={612} y={1048} s={0.9} dusk={dusk} />
          <KandangAyam x={806} y={1092} s={1.22} dusk={dusk} t={t} />
          <KayuBakar x={128} y={1118} s={1.08} dusk={dusk} />
          <KunangKunang t={t} dusk={dusk} seed={82} n={10} />
          <GroundDetail y={1010} dusk={dusk} seed={18} />
          <Rumput t={t} y={1160} seed={5} />
          <ellipse cx={rx + 30} cy={980} rx={250} ry={200} fill="rgba(205,218,240,0.16)" filter="url(#softS)" />
          {raka(rx, 1106, 372, 0.5, (seg(0, 1, 0, 56) / 46) * Math.PI + t * 0.55 * tug,
            -13, 1, 1, -0.3, {tugAmt: tug})}
        </g>);
      })()}
    </g>
  );
  /* B: Ibu KELUAR pintu bawa lampu -> memanggil -> menahan kusen -> turun tangga.
   * Kamera match-masuk ke pintu, rack focus daun, push ke Ibu. */
  const sceneB = (
    <g>
      <TreeLine y={966} dusk={dusk} seed={21} h={96} />
      <path d="M-80 1022 L1160 982 L1160 1248 L-80 1248 Z" fill={p.ground} />
      <RumahSunda x={308} y={1078} w={872} lit={0.95} dusk={dusk} seed={22}
        doorOpen={seg(0, 0.25, 0.15, 0.85)} />
      <TanggaKayu x={548} y={1126} w={176} rise={176} dusk={dusk} />
      <BananaPlant x={104} y={1084} h={560} dusk={dusk} sway={sway} seed={23} fruit />
      <ArenPalm x={300} y={1052} h={540} dusk={dusk} sway={-sway * 0.7} seed={24} />
      <ellipse cx={700} cy={820} rx={340} ry={310} fill="rgba(255,176,92,0.20)" filter="url(#softS)" />
      {(() => {
        const exit = seg(0.02, 0.26, 0, 1);
        const call = shotT < 0.58 ? seg(0.26, 0.46, 0, 1) : seg(0.58, 0.74, 1, 0.15);
        const hold = shotT < 0.78 ? seg(0.56, 0.7, 0, 1) : seg(0.78, 0.92, 1, 0);
        const down = seg(0.76, 0.99, 0, 1);
        const stepping = Math.max(seg(0.02, 0.12, 0, 1) * seg(0.2, 0.3, 1, 0),
          seg(0.76, 0.84, 0, 1) * seg(0.94, 1, 1, 0.4));
        return ibu(726 - exit * 66 - down * 34, 956 + down * 88, 322, call,
          {holdDoor: hold, stepAmt: stepping, stepPhase: t * 5.2});
      })()}
      <AsapDapur x={940} y={700} t={t} dusk={dusk} />
      <Gentong x={486} y={1096} s={0.92} dusk={dusk} />
      <Kendi x={430} y={1112} s={0.8} dusk={dusk} />
      <KayuBakar x={950} y={1108} s={0.9} dusk={dusk} />
      <g transform="translate(-16 1104) scale(1.3)"><Jemuran x={44} y={0} w={210} dusk={dusk} t={t} /></g>
      <KunangKunang t={t} dusk={dusk} seed={83} n={12} />
      <GroundDetail y={1064} dusk={dusk} seed={25} />
      <Rumput t={t} y={1180} seed={9} />
      {fog(1052, 0.26)}
    </g>
  );
  /* C: kebun pisang. Raka jalan -> dengar panggilan -> BERHENTI mendadak
   * (deselerasi+settle) -> menoleh mata-kepala-bahu-badan -> recoil kaget. */
  const sceneC = (
    <g>
      <rect x="-80" y="720" width="1240" height="528" fill={p.leafDark} opacity={0.72} />
      <ellipse cx="470" cy="920" rx="330" ry="330" fill="rgba(196,212,235,0.20)" filter="url(#softS)" />
      {[30, 268, 520, 768, 1002].map((x, i) => (
        <BananaPlant key={i} x={x} y={1036 + (i % 2) * 26} h={830 + rnd(i * 3) * 150}
          dusk={Math.min(1, dusk + 0.12)} sway={sway * (i % 2 ? -0.7 : 0.7)} seed={30 + i} fruit={i === 3} />
      ))}
      <path d="M-80 1064 C 320 1018, 760 1048, 1160 1018 L1160 1248 L-80 1248 Z" fill={p.groundDark} />
      {[150, 880].map((x, i) => (
        <BananaPlant key={`f${i}`} x={x} y={1146} h={690} dusk={dusk}
          sway={sway * (i ? -1 : 1)} seed={40 + i} fruit={i === 1} />
      ))}
      {(() => {
        const op = seg(0.52, 0.72, 0, 0.92) * (0.75 + 0.25 * Math.sin(t * 2.2));
        return (<g opacity={op}>
          <circle cx="712" cy="636" r="26" fill="rgba(255,59,48,0.30)" />
          <circle cx="750" cy="636" r="26" fill="rgba(255,59,48,0.30)" />
          <circle cx="712" cy="636" r="8" fill="#ff3b30" />
          <circle cx="750" cy="636" r="8" fill="#ff3b30" />
        </g>);
      })()}
      {fog(992, 0.44)}
      <RumpunBambu x={636} y={1108} h={620} dusk={dusk} sway={sway} seed={72} />
      <KunangKunang t={t} dusk={dusk} seed={84} n={20} />
      <GroundDetail y={1088} dusk={dusk} seed={44} />
      <Rumput t={t} y={1170} seed={13} />
      {(() => {
        const walkP = clamp01(shotT / 0.36);
        const dist = 190 * (1 - Math.pow(1 - walkP, 3)); // deselerasi berhenti
        const walkAmt = Math.max(0, 1 - Math.pow(walkP, 2.2) * 1.25);
        const settle = shotT > 0.36 && shotT < 0.52 ? Math.sin((shotT - 0.36) / 0.16 * Math.PI) * 0.5 : 0;
        const turn = clamp01((shotT - 0.44) / 0.3); // mata->kepala->bahu->badan
        const flip = Math.cos(easeIO(clamp01((turn - 0.3) / 0.7)) * Math.PI);
        const recoil = shotT > 0.7 ? Math.sin(clamp01((shotT - 0.7) / 0.18) * Math.PI) : 0;
        const tremble = shotT > 0.86 ? Math.sin(t * 26) * 0.012 : 0;
        return raka(348 + dist - recoil * 22, 1124, 392, walkAmt, (dist / 92) * Math.PI,
          lerp(-6, 15, easeIO(clamp01(turn / 0.55))) - recoil * 7,
          lerp(0.5, 0, easeIO(clamp01(turn / 0.5))),
          easeIO(clamp01(turn / 0.4)), lerp(0.2, -0.25, easeIO(clamp01((turn - 0.3) / 0.7))),
          {recoil: recoil + settle, flip: flip + tremble});
      })()}
    </g>
  );
  /* D: close lampu/tangan Ibu -> kamera KELUAR reveal luas: rumah + kebun
   * pisang + bayangan bersayap melintas + sosok tinggi di kebun. */
  const sceneD = (
    <g>
      <Gunung dusk={dusk} fogX={fogX} />
      <TreeLine y={940} dusk={dusk} seed={51} h={110} />
      <path d="M-80 990 L1160 950 L1160 1248 L-80 1248 Z" fill={p.ground} />
      <RumahSunda x={-40} y={1064} w={760} lit={0.95} dusk={dusk} seed={52} doorOpen={0.8} />
      <TanggaKayu x={210} y={1112} w={160} rise={160} dusk={dusk} />
      {[700, 856, 1006].map((x, i) => (
        <BananaPlant key={i} x={x} y={1060 + i * 22} h={700 - i * 60} dusk={dusk}
          sway={sway * (i % 2 ? -0.8 : 0.8)} seed={60 + i} fruit={i === 1} />
      ))}
      {/* sosok tinggi samar di kebun, terbaca saat reveal */}
      <g opacity={seg(0.45, 0.85, 0, 0.85)}>
        <path d="M918 1086 C906 940 908 800 926 690 C934 646 958 646 966 690
          C984 800 986 940 976 1086 Z" fill="rgba(3,5,10,0.92)" />
        <circle cx="938" cy="700" r="5" fill="#ff3b30" />
        <circle cx="956" cy="700" r="5" fill="#ff3b30" />
      </g>
      {/* bayangan bersayap melintas menutup bulan */}
      {(() => { const bx = seg(0.3, 0.92, 140, 960); const by = 330 - Math.sin(shotT * Math.PI) * 60;
        const flap = Math.sin(t * 5.4) * 26;
        return (<g opacity={seg(0.3, 0.45, 0, 0.9) * seg(0.86, 1, 1, 0.25)} fill="rgba(2,3,7,0.94)">
          <ellipse cx={bx} cy={by} rx="34" ry="52" />
          <path d={`M${bx - 20} ${by - 18} C ${bx - 150} ${by - 84 - flap}, ${bx - 236} ${by - 40 - flap}, ${bx - 268} ${by + 16}
            C ${bx - 170} ${by - 6}, ${bx - 84} ${by + 16}, ${bx - 24} ${by + 26} Z`} />
          <path d={`M${bx + 20} ${by - 18} C ${bx + 150} ${by - 84 - flap}, ${bx + 236} ${by - 40 - flap}, ${bx + 268} ${by + 16}
            C ${bx + 170} ${by - 6}, ${bx + 84} ${by + 16}, ${bx + 24} ${by + 26} Z`} />
        </g>); })()}
      <ellipse cx={560} cy={850} rx={320} ry={290} fill="rgba(255,176,92,0.20)" filter="url(#softS)" />
      {ibu(500, 1024, 372, seg(0.55, 0.8, 0, 0.55),
        {holdDoor: seg(0.1, 0.4, 0.9, 0.35), stepAmt: seg(0.6, 0.75, 0, 0.7) * seg(0.9, 1, 1, 0.2),
         stepPhase: t * 4.6})}
      <KunangKunang t={t} dusk={dusk} seed={85} n={14} />
      <GroundDetail y={1052} dusk={dusk} seed={53} />
      <Rumput t={t} y={1176} seed={17} />
      {fog(1036, 0.34)}
    </g>
  );
  /* E: TRACKING lari pulang (dunia scroll parallax, Raka di tengah) ->
   * sampai rumah, cuci kaki di baskom, Ibu menutup pintu. */
  const sceneE = (
    <g>
      {shotT < 0.64 ? (() => {
        const runP = clamp01(shotT / 0.64);
        const dist = 1750 * (runP < 0.12 ? ease(runP / 0.12) * 0.12 : runP); // akselerasi awal
        const wrap = (base: number, rate: number, span: number) =>
          (((base - dist * rate) % span) + span) % span - 240;
        return (<g>
          <g transform={`translate(${-dist * 0.08} 0)`}><Gunung dusk={dusk} fogX={fogX} /></g>
          <g transform={`translate(${-dist * 0.22} 0)`}><TreeLine y={936} dusk={dusk} seed={71} h={116} /></g>
          <path d="M-80 984 L1160 944 L1160 1248 L-80 1248 Z" fill={p.ground} />
          {[0, 1, 2].map((i) => (
            <BananaPlant key={`m${i}`} x={wrap(i * 560 + 120, 0.5, 1680)} y={1046} h={560}
              dusk={dusk} sway={sway} seed={80 + i} fruit={i === 1} />
          ))}
          <BaleDesa x={wrap(900, 0.5, 2100)} y={1024} w={560} lit={0.85} dusk={dusk} seed={74} />
          {/* tanda tanah scroll secepat langkah: telapak stance tidak meluncur */}
          {Array.from({length: 14}).map((_, i) => (
            <ellipse key={`g${i}`} cx={wrap(i * 150, 1, 2100)} cy={1128 + (i % 3) * 34}
              rx={34 + (i % 4) * 12} ry="7" fill="rgba(6,9,16,0.5)" />
          ))}
          <KunangKunang t={t} dusk={dusk} seed={86} n={10} />
          <ellipse cx={500} cy={980} rx={270} ry={215} fill="rgba(205,218,240,0.15)" filter="url(#softS)" />
          {raka(478, 1132, 404, seg(0, 0.1, 0.35, 1), (dist / 126) * Math.PI,
            6, 0, 0.4, 0.55, {runAmt: seg(0.02, 0.16, 0.25, 1)})}
          {/* foreground cepat: pagar+rumput lewat buram */}
          <g opacity={0.85}>
            {Array.from({length: 9}).map((_, i) => (
              <path key={`fg${i}`} d={`M${wrap(i * 260, 1.45, 2340)} 1248 q 26 -150, 74 -196
                q -6 104, 22 196 Z`} fill="rgba(4,6,11,0.9)" />
            ))}
          </g>
          {fog(1010, 0.3)}
        </g>);
      })() : (() => {
        const q = clamp01((shotT - 0.64) / 0.36);
        const arrive = ease(clamp01(q / 0.4));
        const wash = clamp01((q - 0.42) / 0.3);
        const close = seg(0.64 + 0.36 * 0.72, 0.995, 0, 1);
        return (<g>
          <TreeLine y={956} dusk={dusk} seed={91} h={100} />
          <path d="M-80 1012 L1160 972 L1160 1248 L-80 1248 Z" fill={p.ground} />
          <RumahSunda x={330} y={1078} w={800} lit={0.95} dusk={dusk} seed={92}
            doorOpen={lerp(0.85, 0.04, close)} />
          <TanggaKayu x={560} y={1126} w={168} rise={168} dusk={dusk} />
          <BananaPlant x={96} y={1080} h={580} dusk={dusk} sway={sway} seed={93} fruit />
          <ellipse cx={720} cy={830} rx={320} ry={290} fill="rgba(255,176,92,0.20)" filter="url(#softS)" />
          {ibu(688, 962, 326, seg(0.64, 0.78, 0.5, 0), {holdDoor: close})}
          {/* baskom cuci kaki + cipratan */}
          <g>
            <path d="M356 1136 L520 1136 L492 1184 L384 1184 Z" fill="rgba(10,14,22,0.96)" />
            <ellipse cx="438" cy="1136" rx="82" ry="13" fill="rgba(150,180,215,0.4)" />
            {wash > 0 && wash < 1 && Array.from({length: 9}).map((_, i) => (
              <circle key={i} cx={438 + Math.sin(i * 2.4) * 58 * wash}
                cy={1130 - Math.sin(wash * Math.PI) * (26 + (i % 4) * 13)}
                r={3.4 - wash * 1.4} fill="rgba(190,215,240,0.85)" />
            ))}
          </g>
          {raka(180 + arrive * 238, 1138, 384, Math.max(0, 1 - q * 2.4),
            (arrive * 238 / 104) * Math.PI, lerp(4, 12, wash), 0, 0.3, lerp(0.4, -0.15, wash),
            {runAmt: Math.max(0, 1 - q * 3)})}
          <KunangKunang t={t} dusk={dusk} seed={87} n={10} />
          <GroundDetail y={1060} dusk={dusk} seed={94} />
          <Rumput t={t} y={1184} seed={19} />
          {fog(1046, 0.28)}
        </g>);
      })()}
    </g>
  );

  const line = [...LINES].reverse().find((l) => t >= l.at) || LINES[0];
  const fadeIn = interpolate(t, [0, 0.7], [1, 0], clamp);
  const fadeOut = interpolate(t, [26.5, 27.3], [0, 1], clamp);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('assets/mix_v6.wav')} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: SCENE_H, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${cam}) rotate(${camRot}deg)`, transformOrigin: origin,
          filter: 'saturate(0.58) contrast(1.14) brightness(0.9)'}}>
          <svg width="1080" height={SCENE_H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <LampDefs /><PaintDefs />
            <defs>
              <radialGradient id="skyF" cx="55%" cy="46%" r="72%"><stop offset="0%" stopColor="#33230a" /><stop offset="48%" stopColor="#121022" /><stop offset="78%" stopColor="#04060e" /><stop offset="100%" stopColor="#02030a" /></radialGradient>
              <filter id="softS" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="24" /></filter>
              <filter id="fgS" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="12" /></filter>
            </defs>
            <g filter="url(#roughPaint)">
              <rect width="1080" height={SCENE_H} fill="url(#skyF)" />
              {Array.from({length: 40}).map((_, i) => (
                <circle key={i} cx={rnd(i + 7) * 1080} cy={rnd(i + 31) * 400} r={1 + rnd(i + 3) * 1.7}
                  fill="#e8ecf6" opacity={dusk * dusk * (0.3 + 0.7 * Math.abs(Math.sin(t * 0.7 + i)))} />
              ))}
              <ellipse cx="594" cy="883" rx="720" ry="640" fill="rgba(255,196,92,0.09)"
                opacity={0.42} filter="url(#softS)" />
              <g transform={`translate(0 ${SHIFT})`}><rect x="-80" y="1150" width="1240" height="400" fill="#0a0d18" />{shot === 0 ? sceneA : shot === 1 ? sceneB : shot === 2 ? sceneC : shot === 3 ? sceneD : sceneE}</g>
              <g opacity={0.16}><TextureWash t={t} dusk={dusk} seed={shot + 3} /></g>
            </g>
            {/* tekstur halus di dalam siluet + pita kabut antar-lapisan (bukan warna penuh) */}
            <g pointerEvents="none">
              {[0,1,2].map((i)=>(<ellipse key={i} cx={540+Math.sin(t*0.11+i*2.1+shot)*210} cy={918+SHIFT+i*104}
                rx={680} ry={30+i*13} fill="rgba(214,224,242,0.15)" opacity={0.5+dusk*0.4} filter="url(#softS)" />))}
              {Array.from({length:180}).map((_,i)=>{const x=rnd(shot*91+i*7)*1080;const y=240+SHIFT+Math.pow(rnd(shot*57+i*13),0.8)*1000;
                return <path key={`tx${i}`} d={`M${x} ${y} l${4+rnd(i*3)*11} ${(rnd(i*5)-0.5)*5}`}
                  stroke={i%2?'rgba(6,9,16,0.6)':'rgba(226,232,246,0.5)'} strokeWidth={1+rnd(i*7)*1.6}
                  strokeLinecap="round" opacity={0.05+rnd(i*11)*0.08} />;})}
            </g>
            <g style={{filter: `blur(${fgBlur}px)`}} fill="#05080f" opacity={fgOp}
              transform={`translate(540 0) scale(${fgScale}) translate(-540 0)`}>
              {Array.from({length: 7}).map((_, i) => {
                const x = (shot % 2 === 0 ? -40 + i * 58 : 1120 - i * 56) + Math.sin(t * 0.8 + i * 1.6) * 8;
                const dir = shot % 2 === 0 ? 1 : -1;
                return <path key={i} d={`M${x} -30 C ${x + dir * 54} 84, ${x + dir * 118} 122, ${x + dir * 188} 108
                  C ${x + dir * 108} 60, ${x + dir * 36} 22, ${x} -30 Z`} />;
              })}
            </g>
          </svg>
        </div>
        
      </div>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center',
        fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 32, letterSpacing: 4,
        color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>SANDEKALA</div>
      <div style={{position: 'absolute', left: 30, top: 118, fontFamily: 'Arial, Helvetica, sans-serif',
        fontWeight: 700, fontSize: 24, letterSpacing: 2, color: 'rgba(255,255,255,0.45)',
        textShadow: '0 1px 0 #000'}}>@siluetmalamstories</div>
      <svg width="1080" height="300" style={{position: 'absolute', left: 0, top: 90, pointerEvents: 'none'}}>
        <path d="M1028 30 a34 34 0 1 0 22 58 a27 27 0 1 1 -22 -58 Z" fill="rgba(226,232,246,0.75)" />
      </svg>
      <div style={{position: 'absolute', left: 60, right: 60, bottom: 96, textAlign: 'center'}}>
        <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 32,
          color: '#FFD600', letterSpacing: 4, textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.95)',
          marginBottom: 8}}>NARATOR</div>
        <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 52,
          lineHeight: 1.25, color: 'white', textShadow: '0 3px 0 #000, 0 0 18px rgba(0,0,0,0.95)'}}>{line.text}</div>
      </div>
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 82% 60% at 50% 44%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.42) 74%, rgba(0,0,0,0.80) 100%)'}} />
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: 0.085, pointerEvents: 'none'}}>
        <filter id="grainF"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 7} /></filter>
        <rect width="1080" height="1920" filter="url(#grainF)" />
      </svg>
      <div style={{position: 'absolute', inset: 0, background: '#000',
        opacity: Math.max(fadeIn, fadeOut), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
