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
export const FINAL_FRAMES = 600; // 20 dtk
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
const footTarget = (phase: number, leg: 0 | 1, walkAmt: number, stride: number, lift: number) => {
  const s = (((phase / (2 * Math.PI) + leg * 0.5) % 1) + 1) % 1;
  let fx: number, fy = 0, roll = 0;
  if (s < 0.58) { // stance: tumit mendarat -> datar -> mendorong jari
    const q = s / 0.58;
    fx = lerp(stride / 2, -stride / 2, q);
    roll = q < 0.18 ? lerp(-9, 0, q / 0.18) : q > 0.78 ? lerp(0, 13, (q - 0.78) / 0.22) : 0;
    fy = q > 0.85 ? -(q - 0.85) / 0.15 * 7 : 0;
  } else { // swing: terangkat, lutut menekuk, mendarat tumit dulu
    const q = (s - 0.58) / 0.42;
    fx = lerp(-stride / 2, stride / 2, easeIO(q));
    fy = -Math.sin(Math.PI * Math.pow(q, 0.85)) * lift;
    roll = lerp(13, -9, easeIO(q));
  }
  const standX = leg === 0 ? 30 : -26;
  return {x: lerp(standX, fx, walkAmt), y: fy * walkAmt, roll: roll * walkAmt, stance: s < 0.58};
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
  armUp: number; look: number; leanExtra: number}> =
({frame, walkAmt, walkPhase, headTilt, armUp, look, leanExtra}) => {
  const t = frame / FPS;
  const ph = walkPhase;
  /* berat: pinggul terendah saat kaki terbelah (double support), tertinggi
   * saat kaki melewati badan; napas kecil saat diam */
  const hipY = 332 + walkAmt * 8 * (0.5 + 0.5 * Math.cos(2 * ph)) + Math.sin(t * 1.7) * 1.6 * (1 - walkAmt);
  const hipX = walkAmt * 7 * Math.sin(ph) + leanExtra * 10;
  const lean = 3.5 * walkAmt + leanExtra * 7 + walkAmt * 1.8 * Math.sin(ph - 0.6);
  const shoulderSway = walkAmt * 3.2 * Math.sin(ph + Math.PI - 0.45); // counter-rotation bahu, lag
  const headBob = walkAmt * 3 * Math.sin(2 * ph - 0.9); // kepala stabil, lag dari pinggul
  const stride = 138, lift = 38;
  const feet = [footTarget(ph, 0, walkAmt, stride, lift), footTarget(ph, 1, walkAmt, stride, lift)];
  const hips: Pt[] = [{x: hipX + 12, y: hipY}, {x: hipX - 12, y: hipY + 3}];
  const ankles: Pt[] = feet.map((f) => ({x: f.x, y: 534 + f.y}));
  const knees = hips.map((h, i) => ikJoint(h, ankles[i], 104, 104, 1));
  const hemLag = walkAmt * 9 * Math.sin(ph - 1.05) + Math.sin(t * 1.3) * 2;
  const tailLag = walkAmt * 13 * Math.sin(ph - 1.25) + Math.sin(t * 1.1) * 3;
  /* lengan bebas: ayun berlawanan kaki dekat, siku menekuk berubah, lag */
  const shFar: Pt = {x: hipX - 30, y: 196 + headBob * 0.4};
  const handFar: Pt = {x: shFar.x + walkAmt * 52 * Math.sin(ph - 0.55) - 6,
    y: 338 + walkAmt * 7 * Math.abs(Math.cos(ph - 0.55)) + Math.sin(t * 1.7 + 1) * 2};
  const elbFar = ikJoint(shFar, handFar, 84, 82, -1);
  /* lengan tali layangan: naik dengan lag + tarikan layangan, badan menahan */
  const shNear: Pt = {x: hipX + 34, y: 192 + headBob * 0.4};
  const handSwing: Pt = {x: shNear.x + walkAmt * 52 * Math.sin(ph + Math.PI - 0.55) + 8,
    y: 340 + walkAmt * 7 * Math.abs(Math.cos(ph + Math.PI - 0.55))};
  const handKite: Pt = {x: shNear.x + 96 + Math.sin(t * 0.9) * 7, y: 148 + Math.cos(t * 1.15) * 9};
  const handNear: Pt = {x: lerp(handSwing.x, handKite.x, armUp), y: lerp(handSwing.y, handKite.y, armUp)};
  const elbNear = ikJoint(shNear, handNear, 84, 82, -1); // siku selalu di bawah/belakang garis bahu-tangan
  return (
    <g>
      {/* kaki jauh + lengan jauh di belakang massa torso */}
      <Limb pts={[hips[1], knees[1], ankles[1]]} w={40} far />
      <Foot ankle={ankles[1]} roll={feet[1].roll} far />
      <Limb pts={[shFar, elbFar, handFar]} w={27} far />
      <Hand p={handFar} angle={handAngle(elbFar, handFar)} mode="free" far />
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
const IbuSiluet: React.FC<{frame: number; call: number}> = ({frame, call}) => {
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
  const hemLag = Math.sin(t * 0.9 - 0.8) * 4 + torsoCall * 7 * Math.sin(t * 1.6);
  const shFar: Pt = {x: weightX - 32, y: 198 + breath * 0.5};
  const handCall: Pt = {x: lerp(shFar.x - 16, weightX - 104, armCall),
    y: lerp(342 + anticip * 14, 158, armCall)}; // terulur keluar siluet, terbaca memanggil
  const elbFar = ikJoint(shFar, handCall, 86, 84, handCall.y < shFar.y - 10 ? 1 : -1);
  const shNear: Pt = {x: weightX + 36, y: 194 + breath * 0.5};
  /* tangan lampu STABIL: mengimbangi goyang badan, lampu tidak ikut menari */
  const handLamp: Pt = {x: IBU_LAMP_HAND.x, y: IBU_LAMP_HAND.y + Math.sin(t * 1.45 + 0.6) * 1.6};
  const elbNear = ikJoint(shNear, handLamp, 86, 84, -1);
  return (
    <g>
      <Limb pts={[shFar, elbFar, handCall]} w={28} far />
      <Hand p={handCall} angle={handAngle(elbFar, handCall)} mode="open" far />
      {/* kaki menapak di bawah sinjang: satu di depan (berat), satu di belakang */}
      <Foot ankle={{x: 34, y: 534}} roll={0} />
      <Foot ankle={{x: -38, y: 534}} roll={0} far />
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
  {at: 0.28, text: 'Raka masih mengejar layang-layangnya di lapangan dekat bale desa.'},
  {at: 6.28, text: 'Dari beranda, ibunya memanggil, “Geura balik, geus sareupna!”'},
  {at: 12.06, text: 'Raka menoleh. Suara ibunya terdengar lagi, kali ini dari kebun pisang.'},
  {at: 18.81, text: 'Padahal ibunya masih berdiri di pintu, memegang lampu minyak.'},
];

export const SiluetMendongakV5Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shot = t < 6.0 ? 0 : t < 12.06 ? 1 : 2;
  const shotT = shot === 0 ? t / 6 : shot === 1 ? (t - 6) / 6.06 : (t - 12.06) / 7.94;
  const dusk = [0.92, 0.96, 1][shot];
  const p = pal(dusk);
  const sway = Math.sin(t * 0.9) * 6;
  const fogX = ((t * 30) % 1700) - 500;
  const skyTop = mixC([26, 32, 66], [8, 12, 30], dusk);
  const skyMid = mixC([58, 62, 104], [22, 30, 58], dusk);
  const skyLow = mixC([224, 130, 76], [110, 82, 88], dusk);
  const groundC = mixC([30, 36, 48], [12, 16, 28], dusk);

  /* kamera: A keluar reveal 1.5->0.92 | B masuk 0.95->1.45 ke Ibu | C masuk 1.0->1.42 ke Raka */
  const cam = shot === 0 ? lerp(1.5, 0.92, ease(Math.min(1, shotT * 1.15)))
    : shot === 1 ? lerp(0.95, 1.45, ease(shotT))
    : lerp(1.0, 1.42, ease(Math.min(1, shotT * 1.1)));
  const origin = shot === 0 ? '540px 1380px' : shot === 1 ? '640px 1320px' : '470px 1400px';

  const raka = (x: number, groundY: number, h: number, walkAmt: number, phase: number,
    headTilt: number, armUp: number, look = 0, leanExtra = 0) => (
    <g>
      <ellipse cx={x + walkAmt * Math.sin(phase) * h * 0.02} cy={groundY + 7}
        rx={h * (0.3 - walkAmt * 0.03 * Math.abs(Math.cos(phase)))} ry="10" fill="rgba(2,4,8,0.55)" />
      <g transform={`translate(${x} ${groundY - h}) scale(${h / 560})`}>
        <RakaSiluet frame={frame} walkAmt={walkAmt} walkPhase={phase} headTilt={headTilt}
          armUp={armUp} look={look} leanExtra={leanExtra} />
      </g>
    </g>
  );
  const ibu = (x: number, groundY: number, h: number, call: number) => (
    <g>
      <ellipse cx={x} cy={groundY + 7} rx={h * 0.28} ry="10" fill="rgba(2,4,8,0.55)" />
      <g transform={`translate(${x} ${groundY - h}) scale(${h / 560})`}>
        <IbuSiluet frame={frame} call={call} />
      </g>
      {/* lampu menempel di tangan (IBU_LAMP_HAND), berayun lag kecil dari gagang */}
      {(() => { const sc = h / 560; const hx = x + IBU_LAMP_HAND.x * sc;
        const hy = groundY - h + IBU_LAMP_HAND.y * sc;
        return (<g transform={`rotate(${Math.sin(t * 1.25 - 0.7) * 2.6} ${hx} ${hy})`}>
          <LampuMinyak x={hx} y={hy + 112 * sc * 0.88} s={sc * 0.88} frame={frame} lit={1} />
        </g>); })()}
    </g>
  );
  const fog = (y: number, op: number) => (
    <ellipse cx={fogX + 400} cy={y} rx="620" ry="42" fill="rgba(228,232,242,0.5)" opacity={op} filter="url(#softS)" />
  );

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
        const kx = 752 + Math.sin(t * 0.7) * 46, ky = 292 + Math.cos(t * 0.9) * 28;
        return (<g>
          <path d={`M${kx} ${ky + 30} Q 680 600, ${429 + 250 * ease(Math.min(1, shotT))} 858`} stroke="rgba(255,235,200,0.55)" strokeWidth="2.5" fill="none" />
          <Layangan x={kx} y={ky} s={0.82} t={t} dusk={dusk} />
        </g>);
      })()}
      {fog(936, 0.28)}
      <Lesung x={612} y={1048} s={0.9} dusk={dusk} />
      <KandangAyam x={806} y={1092} s={1.22} dusk={dusk} t={t} />
      <KayuBakar x={128} y={1118} s={1.08} dusk={dusk} />
      <KunangKunang t={t} dusk={dusk} seed={82} n={10} />
      <GroundDetail y={1010} dusk={dusk} seed={18} />
      <Rumput t={t} y={1160} seed={5} />
      <ellipse cx={500 + shotT * 130} cy={1010} rx={240} ry={190} fill="rgba(205,218,240,0.16)" filter="url(#softS)" />
      {/* Raka anak 300px mengejar layangan: fase langkah DARI JARAK TEMPUH
       * (stride layar 90px/langkah), akselerasi-deselerasi halus, badan
       * menahan tarikan tali, mata ke layangan */}
      {(() => { const prog = ease(Math.min(1, shotT)); const dist = 250 * prog;
        const vel = Math.sin(Math.PI * Math.min(1, shotT));
        return raka(350 + dist, 1106, 340, Math.min(1, 0.25 + vel), (dist / 102) * Math.PI,
          -11, ease(Math.min(1, shotT * 3)), 1, -0.35); })()}
    </g>
  );
  const sceneB = (
    <g>
      <TreeLine y={966} dusk={dusk} seed={21} h={96} />
      <path d="M-80 1022 L1160 982 L1160 1248 L-80 1248 Z" fill={p.ground} />
      {/* rumah panggung w872: pintu 366px=1,95m, ibu 300px=1,6m di lantai beranda */}
      <RumahSunda x={308} y={1078} w={872} lit={0.95} dusk={dusk} seed={22} doorOpen={0.65} />
      <TanggaKayu x={548} y={1126} w={176} rise={176} dusk={dusk} />
      <BananaPlant x={104} y={1084} h={560} dusk={dusk} sway={sway} seed={23} fruit />
      <ArenPalm x={300} y={1052} h={540} dusk={dusk} sway={-sway * 0.7} seed={24} />
      <ellipse cx={742} cy={800} rx={330} ry={300} fill="rgba(255,176,92,0.20)" filter="url(#softS)" />
      {ibu(660, 956, 322, interpolate(shotT, [0.15, 0.4, 0.75, 1], [0, 1, 1, 0.2], clamp))}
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
        const op = interpolate(shotT, [0.3, 0.55], [0, 0.92], clamp) * (0.75 + 0.25 * Math.sin(t * 2.2));
        return (<g opacity={op}>
          <circle cx="692" cy="648" r="24" fill="rgba(255,59,48,0.30)" />
          <circle cx="728" cy="648" r="24" fill="rgba(255,59,48,0.30)" />
          <circle cx="692" cy="648" r="7.5" fill="#ff3b30" />
          <circle cx="728" cy="648" r="7.5" fill="#ff3b30" />
        </g>);
      })()}
      {fog(992, 0.44)}
      <RumpunBambu x={636} y={1108} h={620} dusk={dusk} sway={sway} seed={72} />
      <KunangKunang t={t} dusk={dusk} seed={84} n={20} />
      <GroundDetail y={1088} dusk={dusk} seed={44} />
      <Rumput t={t} y={1170} seed={13} />
      {/* Raka melangkah masuk lalu BERHENTI deselerasi (berat settle),
       * lalu menoleh berurutan: mata -> kepala -> bahu/badan ikut */}
      {(() => { const stop = ease(Math.min(1, shotT / 0.22)); const dist = 85 * stop;
        const turn = clamp01((shotT - 0.14) / 0.3);
        return raka(420 + dist, 1124, 380, Math.max(0, 1 - stop * 1.15), (dist / 114) * Math.PI,
          lerp(-4, 13, easeIO(clamp01(turn / 0.7))), lerp(0.55, 0, easeIO(clamp01(turn / 0.5))),
          easeIO(clamp01(turn / 0.45)), lerp(0.15, -0.3, easeIO(clamp01((turn - 0.35) / 0.65)))); })()}
    </g>
  );

  const line = [...LINES].reverse().find((l) => t >= l.at) || LINES[0];
  const fadeIn = interpolate(t, [0, 0.7], [1, 0], clamp);
  const fadeOut = interpolate(t, [19.2, 20], [0, 1], clamp);
  /* foreground daun membesar saat kamera masuk (shot B) */
  const fgScale = shot === 1 ? lerp(1, 2.6, ease(shotT)) : 1;
  const fgOp = shot === 1 ? interpolate(shotT, [0.55, 0.95], [0.55, 0.15], clamp) : 0.55;

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('assets/mix_final_seg.wav')} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: SCENE_H, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${cam})`, transformOrigin: origin,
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
              <g transform={`translate(0 ${SHIFT})`}><rect x="-80" y="1150" width="1240" height="400" fill="#0a0d18" />{shot === 0 ? sceneA : shot === 1 ? sceneB : sceneC}</g>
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
            <g filter="url(#fgS)" fill="#05080f" opacity={fgOp}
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
