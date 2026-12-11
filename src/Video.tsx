import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {STARTS, DURS, EVENTS, TOTAL_FRAMES} from './timing';

/* JANGAN MEMBAWA PAYUNG KE SAWAH — TAMAT (28 baris, 4392 frame)
   Rumus Paduka: adaptasi Kelir Malam x render mewah 2,5D R82.
   7 perangkat terlihat: jam waktu (siang hujan perak -> sore kelabu ->
   dini hari biru gelap -> fajar pucat), penggaris (merah petak demi petak
   + air naik menelan anak tangga), rotasi skala, bingkai-dalam-bingkai
   (lengkung payung/tiang gubuk/jembatan bambu/deret pematang), layar
   bayangan genangan (b12), shot kosong (b25), bookend (b1<->b28).
   Palet: perak hujan + hijau padi jenuh + merah penyakit padi.
   Wajah detail sinematik (amendemen R82): facial planes rim+shadow,
   TANPA titik mata/kurva telinga kartun/mulut putih/coretan alis.
   R77 satu wujud prop; R78 profil; tangan nempel prop (R64). */

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], CL);
const ease = (t: number) => t * t * (3 - 2 * t);
const mod = (v: number, m: number) => ((v % m) + m) % m;
const srand = (seed: number) => {
  let s = seed * 9301 + 49297;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
};

type Pt = [number, number];
const ik = (s: Pt, h: Pt, l1: number, l2: number, bend: 1 | -1): Pt => {
  let dx = h[0] - s[0], dy = h[1] - s[1];
  let d = Math.hypot(dx, dy) || 1;
  const maxD = l1 + l2 - 2;
  if (d > maxD) { dx *= maxD / d; dy *= maxD / d; d = maxD; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const hgt = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = dx / d, uy = dy / d;
  return [s[0] + ux * a + bend * -uy * hgt, s[1] + uy * a + bend * ux * hgt];
};
const limb = (a: Pt, b: Pt, wa: number, wb: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d, ny = dx / d;
  return `M ${a[0] + nx * wa} ${a[1] + ny * wa} L ${b[0] + nx * wb} ${b[1] + ny * wb} ` +
    `Q ${b[0] + (dx / d) * wb * 0.9} ${b[1] + (dy / d) * wb * 0.9} ${b[0] - nx * wb} ${b[1] - ny * wb} ` +
    `L ${a[0] - nx * wa} ${a[1] - ny * wa} Q ${a[0] - (dx / d) * wa * 0.7} ${a[1] - (dy / d) * wa * 0.7} ${a[0] + nx * wa} ${a[1] + ny * wa} Z`;
};

/* ---------------- kepala: bersih R82 + wajah detail sinematik ----------------
   Path profil menghadap kiri, di-flip via dir. Detail = facial planes:
   bidang wajah kena cahaya perak, tulang alis highlight, rongga mata
   bayangan lembut, jembatan hidung bertepi, bibir garis bayangan,
   rahang tegas pisah leher, telinga takik ber-rim, helai rambut terpisah. */
const HEAD_PATH =
  'M 14 -10 C 20 -28 22 -52 16 -70 C 10 -83 -4 -88 -15 -84 ' +
  'C -24 -81 -28 -74 -28 -66 C -28 -61 -30 -58 -29 -53 ' +
  'C -28 -48 -34 -43 -38 -38 C -39 -34 -35 -31 -29 -31 ' +
  'C -31 -28 -30 -25 -27 -24 C -29 -21 -29 -17 -26 -14 ' +
  'C -24 -9 -16 -6 -7 -6 C 2 -6 9 -8 14 -10 Z';
type Who = 'rasyid' | 'mak' | 'teungku';
/* Kepala reparasi QC putaran 2: NOL kurva telinga interior (komponen
   telinga dihapus total — sumber cacat v4 adalah goresan rim telinga
   interior di komponen Head bersama ini), NOL coretan garis terang
   rambut/kerudung/janggut. Detail = bidang-bidang wajah (facial planes)
   TERPISAH dengan nilai kontras jelas: dahi, tulang alis menonjol,
   rongga mata bayangan dalam, jembatan hidung bertepi highlight,
   tulang pipi, cekungan pipi, nasolabial, bibir atas/bawah terpisah
   celah mulut di tepi profil, dagu, rahang tegas pisah leher.
   Rambut/kerudung/janggut = bentuk tepi berlapis gelap (filled shapes)
   berhelai di tepi, rim tipis hanya di tepi luar profil. */
const Head: React.FC<{who: Who; dir: 1 | -1; talk?: number; nod?: number; scale?: number; rim?: string; frame?: number}> =
({who, dir, talk = 0, nod = 0, scale = 1.46, rim = '#dfe9e4', frame = 0}) => {
  const sx = who === 'rasyid' ? 1.06 : who === 'mak' ? 0.98 : 0.94;
  const sy = who === 'teungku' ? 1.08 : 1.02;
  const fill = '#07090b';
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const P = who === 'rasyid'
    ? {plane: 0.46, socket: 0.8, brow: 0.46, cheek: 0.38, lip: 0.45, jaw: 0.36, fore: 0.3}
    : who === 'mak'
    ? {plane: 0.44, socket: 0.72, brow: 0.36, cheek: 0.36, lip: 0.58, jaw: 0.3, fore: 0.28}
    : {plane: 0.44, socket: 0.84, brow: 0.44, cheek: 0.34, lip: 0.36, jaw: 0.24, fore: 0.26};
  const flutter = Math.sin(frame / 30 * 2.1 + 1.3) * 2.2;
  const mouthOpen = Math.max(0, Math.min(1, talk));
  return (
    <g transform={`scale(${dir * scale} ${scale}) rotate(${nod})`}>
      <g transform={`scale(${-sx} ${sy})`}>
        <defs>
          <clipPath id={`hc${uid}`}><path d={HEAD_PATH} /></clipPath>
          <linearGradient id={`fp${uid}`} x1="-42" y1="0" x2="14" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={rim} stopOpacity={P.plane} />
            <stop offset="0.45" stopColor={rim} stopOpacity={P.plane * 0.42} />
            <stop offset="1" stopColor={rim} stopOpacity="0" />
          </linearGradient>
          <filter id={`soft${uid}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation={1.15} />
          </filter>
        </defs>
        <path fill={fill} d={HEAD_PATH} />
        <g clipPath={`url(#hc${uid})`}>
          {/* bidang dasar wajah kena cahaya dari depan-profil */}
          <rect x={-42} y={-92} width={58} height={92} fill={`url(#fp${uid})`} />
          <g filter={`url(#soft${uid})`}>
            {/* sisi belakang kepala: bayangan dalam memisah wajah dari rambut */}
            <path d="M -4 -88 L 22 -84 L 22 -4 L -2 -6 L -8 -34 L -7 -64 Z" fill="#000" opacity={0.55} />
            {/* bidang dahi terang, terpisah dari tulang alis */}
            <path d="M -28.5 -83 Q -20 -86.5 -11.5 -85 Q -9.5 -76 -10 -67 Q -19 -64.5 -27.5 -65 Q -28.5 -74 -28.5 -83 Z" fill={rim} opacity={P.fore} />
            {/* pelipis bayangan di belakang alis */}
            <path d="M -10 -66 L 2 -63 L 1 -45 L -10.5 -47 Z" fill="#000" opacity={0.45} />
            {/* tulang alis: pita highlight menonjol, tepi bawah tegas */}
            <path d="M -29 -64 Q -20 -66.5 -11 -65 Q -10 -61 -10.5 -58.5 Q -20 -56.8 -28.5 -57.5 Q -29 -60.5 -29 -64 Z" fill={rim} opacity={P.brow} />
            {/* rongga mata: bayangan dalam berbentuk almond di bawah alis */}
            <path d="M -27.5 -55.5 Q -20 -58 -13 -55.8 Q -14 -49.5 -20 -48.6 Q -26.5 -49.4 -27.5 -55.5 Z"
              fill="#000" opacity={P.socket} />
            {/* kelopak bawah: bidang terang tipis memisah rongga dari pipi */}
            <path d="M -27 -46.5 L -12 -46 L -13 -42.5 L -25.5 -43 Z" fill={rim} opacity={0.34} />
            {/* jembatan hidung: bidang sempit terang mengikuti profil */}
            <path d="M -29.5 -57 L -25.5 -56.2 L -34.5 -40 L -37.8 -40.5 Z" fill={rim} opacity={0.52} />
            {/* ujung + sayap hidung: highlight kecil dan bayangan lubang hidung */}
            <path d="M -38 -40.5 L -33 -39.5 L -31 -35 L -36.5 -34.5 Z" fill={rim} opacity={0.5} />
            <path d="M -35.5 -34 L -27 -33.5 L -27.5 -30 L -34 -30.5 Z" fill="#000" opacity={0.62} />
            {/* tulang pipi: bidang terang segitiga terpisah */}
            <path d="M -26 -42.5 Q -17 -44 -10 -41.5 Q -11 -35 -13 -30.5 Q -19 -31 -24.5 -32.5 Q -26 -37 -26 -42.5 Z" fill={rim} opacity={P.cheek} />
            {/* cekungan pipi bawah: bayangan memisah pipi dari rahang */}
            <path d="M -23.5 -31.5 L -11 -29.5 L -13.5 -19.5 L -22.5 -21 Z" fill="#000" opacity={0.5} />
            {/* bayangan nasolabial dari sayap hidung ke sudut mulut */}
            <path d="M -25.5 -30.5 L -22.5 -30.2 L -21 -21 L -24 -21.2 Z" fill="#000" opacity={0.5} />
            {/* bibir atas: bidang bayangan kecil di tepi profil */}
            <path d="M -28.5 -23.8 L -21 -23.4 L -21.5 -21.2 L -28 -21.3 Z" fill="#000" opacity={0.6} />
            {/* bibir bawah: bidang highlight kecil terpisah celah mulut */}
            <path d="M -28 -19.6 L -19.5 -19.2 L -20.5 -16.2 L -27 -16.6 Z" fill={rim} opacity={P.lip} />
            {/* dagu: bidang terang kecil di bawah bibir */}
            <path d="M -26.5 -15.8 L -17.5 -15.2 L -18.5 -9 L -24.5 -9.6 Z" fill={rim} opacity={0.46} />
            {/* bayangan bawah rahang memisah wajah dari leher */}
            <path d="M -22 -16.5 L -4 -12.5 L 10 -15.5 L 11 -1 L -14 -1 L -20.5 -8.5 Z" fill="#000" opacity={0.5} />
            {/* tulang rahang: pita terang mengikuti garis rahang */}
            <path d="M -24.5 -11.8 L -8 -7.6 L 6.5 -12.6 L 7 -9.8 L -8 -5.2 L -23.5 -9.2 Z" fill={rim} opacity={P.jaw} />
          </g>
          {/* celah mulut: garis bayangan sempit di TEPI profil saja,
              membuka jadi celah kecil saat bicara — bukan blob */}
          <path d={`M -29 -21.4 Q -24 ${-21.2 - mouthOpen * 0.8} -20 -20.9
                    Q -24 ${-19.9 + mouthOpen * 1.9} -28.6 -19.7
                    Q -29.4 -20.6 -29 -21.4 Z`}
            fill="#000" opacity={0.92} />
        </g>
        {who === 'rasyid' && (
          <g>
            {/* rambut sisir belakang: lapis bentuk gelap, helai runcing di
                tepi belakang/bawah, kilau = bidang lebar, tanpa coretan */}
            <path fill="#0a0e11" d="M 17 -12 C 24 -30 25 -56 18 -73 C 12 -87 -5 -92 -16 -87
              C -23 -84 -27 -78 -28 -71 C -21 -77 -14 -75 -8 -78 C -2 -81 5 -78 9 -72
              C 14 -66 16 -54 13 -40 L 19 -31 L 13.5 -24 L 18 -17 Z" />
            <path fill="#1b252c" opacity={0.95} d="M -24 -79 C -14 -87 2 -87 12 -78 C 16 -74 18 -68 17 -62
              C 10 -71 -2 -75 -12 -73 C -18 -72 -22 -75 -24 -79 Z" />
            <path fill="#141e24" opacity={0.9} d="M -19 -71 C -10 -77 3 -77 11 -69 C 8 -64 0 -62 -7 -64
              C -13 -65.5 -17 -67.5 -19 -71 Z" />
            <path fill="#0d1317" d="M 13 -42 L 20 -33 L 13.5 -27 L 19 -19 L 12 -14 C 15 -24 15 -34 13 -42 Z" />
            <path fill="#232f37" opacity={0.35} d="M -20 -83 C -10 -88 4 -88 12 -81 C 4 -78 -10 -78 -20 -83 Z" />
          </g>
        )}
        {who === 'mak' && (
          <g>
            {/* kerudung drape: bentuk kain berlapis gelap; bukaan wajah =
                pita bayangan lebar + pita terang lebar redup (bukan garis),
                lipatan = bidang bayangan lebar, ujung menjuntai bergerak */}
            <path fill="#090d0f" d={`M -28 -64 C -27 -80 -14 -90 0 -88 C 14 -86 22 -72 21 -52
              C 20 -34 24 -12 ${26 + flutter} 22 C 27 44 22 66 ${15 + flutter} 84
              C 8 66 6 40 8 16 L -1 30 C -5 14 -6 -4 -6 -24
              C -13 -38 -23 -51 -28 -64 Z`} />
            <path fill="#182228" opacity={0.95} d="M -25 -74 C -15 -85 3 -86 13 -76 C 6 -69 -6 -67 -15 -69
              C -20 -70 -24 -71.5 -25 -74 Z" />
            <path fill="#000" opacity={0.5} d="M 13 -62 Q 19 -34 17 4 Q 16 36 11 64 L 5 60 Q 9 30 9 -2 Q 9 -34 6 -58 Z" />
            <path fill="#000" opacity={0.36} d={`M ${20 + flutter} 26 Q ${23 + flutter} 54 ${15 + flutter} 80 L ${9 + flutter} 74
              Q ${14 + flutter} 48 ${13 + flutter} 24 Z`} />
            <path fill="#1e2a30" opacity={0.8} d="M -27.5 -66 C -24 -53 -16 -40 -8 -29 L -4.5 -31
              C -11 -42 -18 -54 -22.5 -65 Z" />
            <path fill="#2a383f" opacity={0.45} d="M -22 -80 C -12 -88 4 -88 14 -79 C 5 -75 -11 -75 -22 -80 Z" />
          </g>
        )}
        {who === 'teungku' && (
          <g>
            {/* kopiah pucat berlapis bidang bayangan */}
            <path fill="#c3ccc9" d="M -27 -66 C -26 -82 -13 -90 1 -88 C 14 -86 21 -76 20 -62
              C 8 -69 -14 -70 -27 -66 Z" />
            <path fill="#8f9b9f" opacity={0.9} d="M -27 -66 C -14 -70 8 -69 20 -62 L 19.4 -57.5
              C 7 -64 -13 -65 -26.4 -61.5 Z" />
            <path fill="#e2e8e5" opacity={0.85} d="M -22 -78 C -12 -85 4 -85 13 -78 C 4 -74 -12 -74 -22 -78 Z" />
            <path fill="#6e7c82" opacity={0.55} d="M 8 -84 C 15 -81 20 -73 20 -62 C 15 -66 10 -68 5 -69
              C 7 -74 8 -79 8 -84 Z" />
            {/* janggut panjang GELAP berlapis: bentuk siluet abu gelap,
                helai = pita bidang lebar + ujung runcing di tepi bawah,
                bukan segitiga putih rata, tanpa coretan */}
            <path fill="#39444b" d={`M -27 -18 C -29 -4 -27 14 -21 30 C -17 42 -13.5 55 ${-11 + flutter * 0.5} 66
              L ${-7 + flutter * 0.5} 50 L ${-4 + flutter * 0.5} 72 L 0 49 L 2.5 64 L 5.5 46
              C 7.5 28 9.5 8 11 -6 C 11.8 -10 12.2 -12 12.5 -14 C 3 -7 -12 -8.5 -20 -13
              C -24 -15 -26 -16 -27 -18 Z`} />
            <path fill="#46525a" opacity={0.8} d="M -13 -10 C -12 12 -10 36 -6.5 54 L -2 50 C -4.5 30 -5.5 10 -5.5 -9 Z" />
            <path fill="#232c31" opacity={0.85} d="M -18 -11 C -16.5 10 -13.5 34 -9.5 56 L -4.5 52 C -7.5 30 -9.5 8 -10.5 -10 Z" />
            <path fill="#55636b" opacity={0.75} d="M -24.5 -15 C -25.5 -2 -22.5 14 -18.5 28 L -14.5 24 C -17.5 10 -19.5 -4 -19.5 -14 Z" />
            <path fill="#2c363d" opacity={0.8} d="M 2 -9 C 3.5 12 4.5 34 4 54 L 8 50 C 8.5 30 8 10 7 -8 Z" />
            <path fill="#66747c" opacity={0.5} d="M -21 -14.5 C -14 -10.5 -2 -9.5 8 -13 L 7 -9.5 C -2 -6.5 -13 -7.5 -20 -11 Z" />
          </g>
        )}
        {/* rim tipis hanya di tepi luar profil wajah mengikuti cahaya */}
        <path d="M -27 -68 C -29 -58 -28 -52 -37 -39 C -38 -35 -34 -32 -29 -31 C -30.5 -27 -29 -24.5 -27 -22.8 C -28.5 -19 -27.5 -15.5 -24.5 -12.5"
          fill="none" stroke={rim} strokeWidth={1.15} strokeLinecap="round" opacity={0.62} />
      </g>
    </g>
  );
};

/* ---------------- figur: rig IK, jalan walkPhase, membungkuk ----------------
   Koordinat lokal menghadap kanan; dir=-1 mem-flip. Tangan diberikan
   eksplisit (handNear/handFar) supaya genggaman NEMPEL prop (R64). */
const Figure: React.FC<{
  who: Who; x: number; ground: number; scale?: number; dir?: 1 | -1; frame: number;
  talk?: number; walkPhase?: number; walkAmt?: number; runAmt?: number;
  lean?: number; nod?: number; handNear?: Pt; handFar?: Pt;
  backpack?: boolean; rim?: string; opacity?: number; fistNear?: boolean;
}> = ({who, x, ground, scale = 1, dir = 1, frame, talk = 0, walkPhase = 0, walkAmt = 0,
      runAmt = 0, lean = 0, nod = 0, handNear, handFar, backpack = false,
      rim = '#dfe9e4', opacity = 1, fistNear = false}) => {
  const t = frame / 30;
  const breath = Math.sin(t * 1.7 + x * 0.01) * 3;
  const amp = Math.max(walkAmt, runAmt);
  const bob = Math.abs(Math.sin(walkPhase)) * -(runAmt > 0 ? 20 : 10) * amp;
  const hipY = -330 + bob + breath * 0.4 + Math.max(0, lean - 6) * 1.85;
  const leanRad = ((lean + runAmt * 13) * Math.PI) / 180;
  const torsoLen = 186;
  const shoulder: Pt = [Math.sin(leanRad) * torsoLen + 6, hipY - Math.cos(leanRad) * torsoLen + breath];
  const hip: Pt = [0, hipY];
  const fill = '#07090b';
  const cloth = who === 'rasyid' ? '#10181c' : who === 'mak' ? '#0d1417' : '#11151a';
  const clothDark = '#05070a';
  const leg = (ph: number, far: boolean) => {
    const swingAmp = runAmt > 0 ? 0.72 : 0.47;
    const swing = Math.sin(ph) * swingAmp * amp;
    const lift = Math.max(0, Math.cos(ph)) * (runAmt > 0 ? 88 : 46) * amp;
    const stance: Pt = lean > 18
      ? (far ? [-44, 0] : [40, 0])
      : lean > 8 ? (far ? [-50, 0] : [56, 0])
      : [far ? -36 : 32, far ? -2 : 0];
    const foot: Pt = [lerp(stance[0], Math.sin(swing) * 330, amp), lerp(stance[1], -lift, amp)];
    const knee = ik([hip[0] + (far ? -8 : 8), hipY + 6], foot, 168, 168, 1);
    return {foot, knee};
  };
  const legFar = leg(walkPhase + Math.PI, true);
  const legNear = leg(walkPhase, false);
  const defHand = (far: boolean): Pt => [
    (far ? -32 : 36) + Math.sin(walkPhase + (far ? 0 : Math.PI)) * (runAmt > 0 ? 92 : 52) * amp
      + Math.sin(t * 1.7 + (far ? 1 : 0)) * 5 * (1 - amp) + Math.sin(leanRad) * 60,
    shoulder[1] + 196 - (runAmt > 0 ? 34 : 0),
  ];
  const armDraw = (far: boolean) => {
    const sh: Pt = [shoulder[0] + (far ? -15 : 11), shoulder[1] + (far ? 9 : 0)];
    const hand = (far ? handFar : handNear) ?? defHand(far);
    const eDown = ik(sh, hand, 136, 128, 1);
    const eBack = ik(sh, hand, 136, 128, -1);
    const elbow = Math.abs(eDown[1] - eBack[1]) < 18
      ? (eDown[0] < eBack[0] ? eDown : eBack)
      : (eDown[1] > eBack[1] ? eDown : eBack);
    const sleeveEnd: Pt = [lerp(sh[0], elbow[0], who === 'rasyid' ? 0.92 : 0.8),
                           lerp(sh[1], elbow[1], who === 'rasyid' ? 0.92 : 0.8)];
    return (
      <g key={far ? 'f' : 'n'}>
        <path fill={far ? clothDark : cloth} d={limb(sh, sleeveEnd, 26, 20)} />
        <path fill={fill} d={limb(sleeveEnd, elbow, 17, 14)} />
        <path fill={fill} d={limb(elbow, hand, 14, 10)} />
        <circle cx={hand[0]} cy={hand[1]} r={fistNear && !far ? 15 : 13} fill={fill} />
        {/* jari melilit: tepi rim di atas genggaman */}
        <path d={`M ${hand[0] - 12} ${hand[1] - 8} Q ${hand[0]} ${hand[1] - 16} ${hand[0] + 12} ${hand[1] - 7}`}
          fill="none" stroke={rim} strokeWidth={2.4} opacity={0.55} strokeLinecap="round" />
        <path d={`M ${hand[0] - 11} ${hand[1] - 1} Q ${hand[0]} ${hand[1] - 8} ${hand[0] + 11} ${hand[1]}`}
          fill="none" stroke={rim} strokeWidth={1.8} opacity={0.32} strokeLinecap="round" />
      </g>
    );
  };
  const sway = Math.sin(t * 1.5 + x) * 5;
  const torsoPath = `M ${hip[0] - 68} ${hipY + 28} C ${hip[0] - 74} ${hipY - 86} ${shoulder[0] - 64} ${shoulder[1] + 30} ${shoulder[0] - 28} ${shoulder[1] - 12}
    C ${shoulder[0] + 20} ${shoulder[1] - 24} ${shoulder[0] + 58} ${shoulder[1] + 2} ${shoulder[0] + 64} ${shoulder[1] + 54}
    C ${shoulder[0] + 66} ${hipY - 58} ${hip[0] + 62} ${hipY + 10} ${hip[0] + 56} ${hipY + 32}
    Q 0 ${hipY + 54} ${hip[0] - 68} ${hipY + 28} Z`;
  return (
    <g transform={`translate(${x} ${ground}) scale(${dir * scale} ${scale})`} opacity={opacity}>
      <ellipse cx={6} cy={7} rx={100} ry={14} fill="#000" opacity={0.42} />
      <ellipse cx={6} cy={10} rx={130} ry={10} fill="#cfe0d8" opacity={0.1} />
      {backpack && (
        <g>
          <path fill="#141c20" d={`M ${shoulder[0] - 78} ${shoulder[1] + 6} Q ${shoulder[0] - 96} ${shoulder[1] + 84} ${shoulder[0] - 76} ${hipY - 6}
            L ${shoulder[0] - 34} ${hipY - 2} Q ${shoulder[0] - 44} ${shoulder[1] + 70} ${shoulder[0] - 38} ${shoulder[1] + 10} Z`} />
          <path d={`M ${shoulder[0] - 70} ${shoulder[1] + 34} Q ${shoulder[0] - 52} ${shoulder[1] + 40} ${shoulder[0] - 42} ${shoulder[1] + 32}`}
            fill="none" stroke={rim} strokeWidth={2.2} opacity={0.4} strokeLinecap="round" />
        </g>
      )}
      {/* kaki jauh */}
      {who === 'rasyid' && (
        <g>
          <path fill={clothDark} d={limb([hip[0] - 8, hipY + 8], legFar.knee, 36, 27)} />
          <path fill={clothDark} d={limb(legFar.knee, [legFar.foot[0], legFar.foot[1] - 96], 22, 19)} />
          {/* boot karet tinggi */}
          <path fill="#0a0f10" d={limb([legFar.foot[0], legFar.foot[1] - 104], [legFar.foot[0], legFar.foot[1] - 8], 20, 17)} />
          <path fill={fill} d={`M ${legFar.foot[0] - 12} ${legFar.foot[1] - 14} L ${legFar.foot[0] + 42} ${legFar.foot[1] - 10} L ${legFar.foot[0] + 44} ${legFar.foot[1] + 2} L ${legFar.foot[0] - 12} ${legFar.foot[1] + 2} Z`} />
        </g>
      )}
      {armDraw(true)}
      {/* torso */}
      <path fill={cloth} d={torsoPath} />
      <path d={`M ${shoulder[0] - 42} ${shoulder[1] + 62} Q ${shoulder[0] + 4} ${shoulder[1] + 94} ${shoulder[0] + 44} ${shoulder[1] + 68}
                L ${shoulder[0] + 46} ${shoulder[1] + 98} Q ${shoulder[0]} ${shoulder[1] + 124} ${shoulder[0] - 44} ${shoulder[1] + 94} Z`}
        fill="#000" opacity={0.4} />
      {who === 'rasyid' && (
        <g>
          {/* kerah tegak + garis resleting jaket + sheen basah */}
          <path fill="#0c1216" d={`M ${shoulder[0] - 26} ${shoulder[1] - 16} L ${shoulder[0] + 30} ${shoulder[1] - 12}
            L ${shoulder[0] + 34} ${shoulder[1] + 22} L ${shoulder[0] - 20} ${shoulder[1] + 18} Z`} />
          <path d={`M ${shoulder[0] + 40} ${shoulder[1] + 16} Q ${shoulder[0] + 46} ${hipY - 70} ${hip[0] + 42} ${hipY + 24}`}
            fill="none" stroke={rim} strokeWidth={2.6} opacity={0.5} strokeLinecap="round" />
          <path d={`M ${shoulder[0] - 44} ${shoulder[1] + 40} Q ${shoulder[0] - 50} ${hipY - 60} ${hip[0] - 46} ${hipY + 20}`}
            fill="none" stroke="#9fb4c4" strokeWidth={2.2} opacity={0.35} strokeLinecap="round" />
        </g>
      )}
      {who === 'mak' && (
        <g>
          {/* drape kerudung menutup dada + ujung menjuntai sekunder */}
          <path fill="#0a0e10" d={`M ${shoulder[0] - 40} ${shoulder[1] - 8} Q ${shoulder[0] + 30} ${shoulder[1] + 6} ${shoulder[0] + 44} ${shoulder[1] + 66}
            Q ${shoulder[0] + 6} ${shoulder[1] + 104} ${shoulder[0] - 34} ${shoulder[1] + 78}
            Q ${shoulder[0] - 48} ${shoulder[1] + 30} ${shoulder[0] - 40} ${shoulder[1] - 8} Z`} />
          <path d={`M ${shoulder[0] - 30} ${shoulder[1] + 16} Q ${shoulder[0] + 8} ${shoulder[1] + 52} ${shoulder[0] + 34} ${shoulder[1] + 70}`}
            fill="none" stroke={rim} strokeWidth={2} opacity={0.38} strokeLinecap="round" />
          <path fill="#0a0e10" d={`M ${shoulder[0] - 46} ${shoulder[1] + 30} Q ${shoulder[0] - 72} ${shoulder[1] + 140} ${shoulder[0] - 62 + sway} ${hipY + 130}
            Q ${shoulder[0] - 36 + sway} ${hipY + 142} ${shoulder[0] - 30} ${hipY + 40} Q ${shoulder[0] - 26} ${shoulder[1] + 70} ${shoulder[0] - 46} ${shoulder[1] + 30} Z`} />
          <path d={`M ${shoulder[0] - 56} ${shoulder[1] + 60} Q ${shoulder[0] - 62} ${hipY + 60} ${shoulder[0] - 52 + sway} ${hipY + 126}`}
            fill="none" stroke={rim} strokeWidth={2} opacity={0.42} strokeLinecap="round" />
        </g>
      )}
      {who === 'teungku' && (
        <g>
          {/* jubah panjang: lipatan vertikal + tepi rim */}
          {[0, 1, 2].map(i => (
            <path key={i} d={`M ${shoulder[0] - 30 + i * 30} ${shoulder[1] + 44} Q ${shoulder[0] - 26 + i * 30} ${hipY - 40} ${hip[0] - 30 + i * 34} ${hipY + 96}`}
              fill="none" stroke="#000" strokeWidth={3} opacity={0.4} strokeLinecap="round" />
          ))}
          <path d={`M ${shoulder[0] + 44} ${shoulder[1] + 30} Q ${shoulder[0] + 50} ${hipY - 30} ${hip[0] + 46} ${hipY + 92}`}
            fill="none" stroke={rim} strokeWidth={2.4} opacity={0.42} strokeLinecap="round" />
        </g>
      )}
      {/* kaki dekat / kain panjang */}
      {who === 'rasyid' ? (
        <g>
          <path fill="#0c1214" d={limb([hip[0] + 8, hipY + 8], legNear.knee, 42, 32)} />
          {/* celana digulung sampai betis */}
          <path fill="#0c1214" d={limb(legNear.knee, [legNear.foot[0], legNear.foot[1] - 118], 31, 25)} />
          <path d={`M ${legNear.foot[0] - 22} ${legNear.foot[1] - 122} L ${legNear.foot[0] + 22} ${legNear.foot[1] - 122}`}
            stroke={rim} strokeWidth={3} opacity={0.4} strokeLinecap="round" />
          <path fill="#0a0f10" d={limb([legNear.foot[0], legNear.foot[1] - 116], [legNear.foot[0], legNear.foot[1] - 8], 19, 16)} />
          <path d={`M ${legNear.foot[0] + 16} ${legNear.foot[1] - 110} L ${legNear.foot[0] + 16} ${legNear.foot[1] - 16}`}
            stroke={rim} strokeWidth={2.4} opacity={0.45} strokeLinecap="round" />
          <path fill={fill} d={`M ${legNear.foot[0] - 12} ${legNear.foot[1] - 14} L ${legNear.foot[0] + 44} ${legNear.foot[1] - 10} L ${legNear.foot[0] + 46} ${legNear.foot[1] + 2} L ${legNear.foot[0] - 12} ${legNear.foot[1] + 2} Z`} />
        </g>
      ) : who === 'mak' ? (
        <g>
          {/* kain panjang sampai mata kaki, kelim basah bergerak */}
          <path fill="#0b1013" d={`M ${hip[0] - 62} ${hipY + 16} Q ${hip[0] - 58} ${hipY + 150} ${-52 - Math.sin(walkPhase) * 16 * amp} -30
            Q 4 ${-16 + Math.sin(t * 2.2) * 3} ${52 + Math.sin(walkPhase) * 16 * amp + sway * 0.4} -30
            Q ${hip[0] + 58} ${hipY + 140} ${hip[0] + 60} ${hipY + 16} Z`} />
          <path d={`M -54 -34 Q 0 -20 54 -34`} fill="none" stroke={rim} strokeWidth={2.4} opacity={0.4} strokeLinecap="round" />
          <path fill={fill} d={limb([20, -44], [legNear.foot[0], legNear.foot[1]], 13, 9)} />
          <path fill={fill} d={`M ${legNear.foot[0] - 8} ${legNear.foot[1] - 9} L ${legNear.foot[0] + 36} ${legNear.foot[1] - 7} L ${legNear.foot[0] + 38} ${legNear.foot[1] + 3} L ${legNear.foot[0] - 8} ${legNear.foot[1] + 3} Z`} />
          <path fill={clothDark} d={limb([-16, -44], [legFar.foot[0], legFar.foot[1]], 12, 8)} />
          <path fill={clothDark} d={`M ${legFar.foot[0] - 8} ${legFar.foot[1] - 9} L ${legFar.foot[0] + 34} ${legFar.foot[1] - 7} L ${legFar.foot[0] + 36} ${legFar.foot[1] + 3} L ${legFar.foot[0] - 8} ${legFar.foot[1] + 3} Z`} />
        </g>
      ) : (
        <g>
          {/* jubah sampai lutut + sarung panjang */}
          <path fill="#0e1218" d={`M ${hip[0] - 52} ${hipY + 14} L ${hip[0] + 50} ${hipY + 14}
            L ${56 + Math.sin(walkPhase) * 12 * amp} -196 Q 0 -182 ${-56 - Math.sin(walkPhase) * 12 * amp} -196 Z`} />
          <path fill="#0a0e12" d={`M -48 -200 L 48 -200 L ${52 + Math.sin(walkPhase) * 14 * amp} -26
            Q 0 -14 ${-52 - Math.sin(walkPhase) * 14 * amp} -26 Z`} />
          {[0, 1, 2].map(i => (
            <path key={i} d={`M ${-30 + i * 30} -196 L ${-28 + i * 30} -34`} stroke="#000" strokeWidth={3} opacity={0.35} strokeLinecap="round" />
          ))}
          <path fill={fill} d={`M ${legNear.foot[0] - 10} ${legNear.foot[1] - 12} L ${legNear.foot[0] + 40} ${legNear.foot[1] - 9} L ${legNear.foot[0] + 42} ${legNear.foot[1] + 2} L ${legNear.foot[0] - 10} ${legNear.foot[1] + 2} Z`} />
          <path fill={clothDark} d={`M ${legFar.foot[0] - 10} ${legFar.foot[1] - 12} L ${legFar.foot[0] + 38} ${legFar.foot[1] - 9} L ${legFar.foot[0] + 40} ${legFar.foot[1] + 2} L ${legFar.foot[0] - 10} ${legFar.foot[1] + 2} Z`} />
        </g>
      )}
      {lean > 18 && (
        <path d={`M ${shoulder[0] - 58} ${shoulder[1] + 16} Q ${hip[0] - 76} ${hipY - 70} ${hip[0] - 62} ${hipY + 22}`}
          fill="none" stroke={rim} strokeWidth={3.4} opacity={0.55} strokeLinecap="round" />
      )}
      {armDraw(false)}
      {/* leher + kepala (rahang pisah dari leher) */}
      <path fill={fill} d={limb([shoulder[0] + 2, shoulder[1] - 2], [shoulder[0] + 12, shoulder[1] - 38], 16, 14)} />
      <g transform={`translate(${shoulder[0] + 14} ${shoulder[1] - 33})`}>
        <Head who={who} dir={1} talk={talk} nod={nod + Math.sin(t * 0.9 + x) * 1.5 - lean * 0.58}
          rim={rim} frame={frame} />
      </g>
    </g>
  );
};

/* ---------------- properti ritual ---------------- */
/* Payung hitam besar: origin = titik genggaman gagang. open 0 tertutup,
   1 terbuka penuh. Lengkung BESAR, rusuk, tepi bergelombang, tetes hujan. */
const Umbrella: React.FC<{x: number; y: number; open: number; scale?: number; tilt?: number; frame: number; rim?: string; gripHand?: boolean}> =
({x, y, open, scale = 1, tilt = 0, frame, rim = '#dfe9e4', gripHand = true}) => {
  const o = ease(Math.max(0, Math.min(1, open)));
  const R = lerp(40, 348, o);
  const topY = lerp(-392, -468, o);
  const edgeY = lerp(-52, -318, o);
  const tremble = Math.sin(frame / 30 * 7.3) * 2.4 * o;
  const scallops = Array.from({length: 8}, (_, i) => {
    const x0 = -R + (2 * R * i) / 8, x1 = -R + (2 * R * (i + 1)) / 8;
    return `Q ${(x0 + x1) / 2} ${edgeY + 26 * o + tremble} ${x1} ${edgeY + (i % 2) * 4}`;
  }).join(' ');
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
      {/* gagang + kait */}
      <line x1={0} y1={44} x2={0} y2={topY + 26} stroke="#0a0d0f" strokeWidth={13} strokeLinecap="round" />
      {gripHand && <path d="M 0 44 Q 2 84 -30 86 Q -56 86 -54 58" fill="none" stroke="#0a0d0f" strokeWidth={12} strokeLinecap="round" />}
      <line x1={5} y1={30} x2={5} y2={topY + 60} stroke={rim} strokeWidth={2.6} opacity={0.4} strokeLinecap="round" />
      {/* kain payung */}
      <path fill="#070a0c" d={`M ${-R} ${edgeY} Q ${-R * 0.55} ${topY + 6} 0 ${topY} Q ${R * 0.55} ${topY + 6} ${R} ${edgeY}
        ${Array.from({length: 8}, (_, i) => {
          const x0 = R - (2 * R * i) / 8, x1 = R - (2 * R * (i + 1)) / 8;
          return `Q ${(x0 + x1) / 2} ${edgeY + 30 * o + tremble} ${x1} ${edgeY}`;
        }).join(' ')} Z`} />
      {/* rusuk + kilau basah di lengkung */}
      {[-0.82, -0.5, -0.18, 0.18, 0.5, 0.82].map((f, i) => (
        <path key={i} d={`M 0 ${topY + 14} Q ${f * R * 0.7} ${lerp(topY, edgeY, 0.55)} ${f * R} ${edgeY + 8 * o}`}
          fill="none" stroke="#232b2e" strokeWidth={4} opacity={0.9} strokeLinecap="round" />
      ))}
      <path d={`M ${-R * 0.86} ${edgeY - 26 * o} Q ${-R * 0.4} ${topY + 16} ${R * 0.28} ${topY + 10}`}
        fill="none" stroke={rim} strokeWidth={5} opacity={0.55} strokeLinecap="round" />
      <path d={`M ${-R * 0.6} ${edgeY - 8 * o} Q 0 ${topY + 54} ${R * 0.62} ${edgeY - 10 * o}`}
        fill="none" stroke={rim} strokeWidth={2.6} opacity={0.28} strokeLinecap="round" />
      <circle cx={0} cy={topY - 8} r={10} fill="#0a0d0f" />
      <line x1={0} y1={topY - 34} x2={0} y2={topY - 4} stroke="#0a0d0f" strokeWidth={8} strokeLinecap="round" />
      {/* jari melilit gagang: genggaman nempel terbaca di semua fase */}
      {gripHand && (<g>
        <circle cx={0} cy={0} r={17} fill="#07090b" />
        {[-11, -2, 7].map((dy, i) => (
          <path key={i} d={`M -15 ${dy} Q 0 ${dy - 9} 15 ${dy - 2}`} fill="none"
            stroke={rim} strokeWidth={3} opacity={0.62 - i * 0.14} strokeLinecap="round" />
        ))}
      </g>)}
      {/* tetesan dari tepi lengkung */}
      {o > 0.6 && [-0.92, -0.55, 0.55, 0.92].map((f, i) => {
        const ph = mod(frame * (0.05 + i * 0.013) + i * 0.37, 1);
        return <line key={i} x1={f * R} y1={edgeY + 16 + ph * 120} x2={f * R - 4} y2={edgeY + 44 + ph * 120}
          stroke="#cfe0e2" strokeWidth={3.4} opacity={0.65 * (1 - ph)} strokeLinecap="round" />;
      })}
    </g>
  );
};

/* Caping anyaman kerucut lebar, robekan konsisten di tepi kanan. */
const Caping: React.FC<{x: number; y: number; scale?: number; rot?: number; rim?: string}> =
({x, y, scale = 1, rot = 0, rim = '#dfe9e4'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <path fill="#453d2a" d="M -190 66 Q -120 -58 0 -118 Q 120 -58 196 58 L 168 44 L 188 78 L 150 66
      Q 60 96 -40 88 Q -130 84 -190 66 Z" />
    {[-140, -92, -46, 0, 46, 92, 140].map((dx, i) => (
      <path key={i} d={`M 0 -114 Q ${dx * 0.7} -30 ${dx * 1.28} ${62 - Math.abs(dx) * 0.06}`}
        fill="none" stroke="#6e6248" strokeWidth={4} opacity={0.85} strokeLinecap="round" />
    ))}
    {[0, 1, 2, 3].map(i => (
      <path key={i} d={`M ${-168 + i * 26} ${44 - i * 34} Q 0 ${78 - i * 40} ${168 - i * 26} ${40 - i * 34}`}
        fill="none" stroke="#574c36" strokeWidth={4} opacity={0.8} strokeLinecap="round" />
    ))}
    <path d="M -176 52 Q -110 -52 -8 -110" fill="none" stroke={rim} strokeWidth={4.4} opacity={0.6} strokeLinecap="round" />
    {/* robekan tepi kanan: serat menjuntai */}
    <g stroke="#4a584c" strokeWidth={3.4} strokeLinecap="round">
      <line x1={186} y1={62} x2={214} y2={92} /><line x1={172} y1={52} x2={196} y2={86} />
      <line x1={196} y1={56} x2={226} y2={76} />
    </g>
    <ellipse cx={0} cy={-116} rx={20} ry={9} fill="#574c36" />
  </g>
);

/* Wadah anyaman + beras kuning pucat paling terang. */
const Wadah: React.FC<{x: number; y: number; scale?: number; rot?: number; full?: number}> =
({x, y, scale = 1, rot = 0, full = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <path fill="#2a2418" d="M -96 -34 L 96 -34 L 74 66 Q 0 84 -74 66 Z" />
    {[-64, -32, 0, 32, 64].map((dx, i) => (
      <path key={i} d={`M ${dx * 1.3} -32 L ${dx} 68`} stroke="#4a3f26" strokeWidth={5} opacity={0.85} strokeLinecap="round" />
    ))}
    {[-6, 22, 48].map((dy, i) => (
      <path key={i} d={`M ${-92 + i * 8} ${dy} Q 0 ${dy + 16} ${92 - i * 8} ${dy}`} fill="none" stroke="#4a3f26" strokeWidth={5} opacity={0.8} />
    ))}
    <ellipse cx={0} cy={-34} rx={98} ry={20} fill="#171208" />
    {full > 0.05 && (
      <g opacity={full}>
        <path fill="#e8c85a" d="M -88 -36 Q -40 -84 6 -80 Q 58 -78 88 -36 Q 0 -16 -88 -36 Z" />
        {Array.from({length: 26}, (_, i) => {
          const r = srand(i * 17 + 5);
          return <ellipse key={i} cx={-70 + r() * 140} cy={-66 + r() * 34} rx={7} ry={3.2}
            fill={i % 3 ? '#f2d878' : '#d9ae3e'} transform={`rotate(${r() * 70 - 35} ${-70 + r() * 140} ${-50})`} />;
        })}
        <path d="M -70 -52 Q -20 -78 40 -70" fill="none" stroke="#fff2c0" strokeWidth={4} opacity={0.7} strokeLinecap="round" />
      </g>
    )}
  </g>
);

/* Segenggam bibit padi hijau. */
const Bibit: React.FC<{x: number; y: number; scale?: number; rot?: number}> = ({x, y, scale = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    {[-26, -14, -4, 6, 16, 27].map((dx, i) => (
      <path key={i} d={`M 0 26 Q ${dx} -30 ${dx * 1.9} ${-84 - (i % 3) * 16}`}
        fill="none" stroke={i % 2 ? '#3f9e4d' : '#57b95e'} strokeWidth={6} strokeLinecap="round" />
    ))}
    <path d="M -14 30 Q 0 40 14 30 L 10 52 Q 0 58 -10 52 Z" fill="#241a10" />
  </g>
);

/* Hujan dua kedalaman + cipratan; deterministik dari frame. */
const Rain: React.FC<{frame: number; amt: number; seed?: number; front?: boolean}> =
({frame, amt, seed = 3, front = false}) => {
  if (amt <= 0.02) return null;
  const n = front ? 42 : 110;
  const drops = Array.from({length: n}, (_, i) => {
    const r = srand(i * 37 + seed * 101);
    const speed = front ? 34 + r() * 16 : 24 + r() * 14;
    const x0 = r() * 1400 - 160;
    const y = mod(r() * 2100 + frame * speed, 2100) - 120;
    const x = x0 - (y + 120) * 0.16;
    const len = front ? 74 + r() * 50 : 44 + r() * 36;
    return {x, y, len, o: (front ? 0.34 : 0.3) + r() * 0.34};
  });
  return (
    <g opacity={amt} stroke="#dcebee" strokeLinecap="round">
      {drops.map((d, i) => (
        <line key={i} x1={d.x} y1={d.y} x2={d.x - d.len * 0.16} y2={d.y + d.len}
          strokeWidth={front ? 4.2 : 2.6} opacity={d.o} />
      ))}
    </g>
  );
};
const Splashes: React.FC<{frame: number; y: number; amt: number}> = ({frame, y, amt}) => (
  <g opacity={amt} stroke="#cfe4e2" strokeLinecap="round" fill="none">
    {Array.from({length: 30}, (_, i) => {
      const r = srand(i * 53 + 9);
      const ph = mod(frame * 0.045 + r(), 1);
      const x = r() * 1080, yy = y + r() * 300;
      return <ellipse key={i} cx={x} cy={yy} rx={4 + ph * 26} ry={1.6 + ph * 6}
        strokeWidth={2.4} opacity={0.55 * (1 - ph)} />;
    })}
  </g>
);

/* ---------------- dunia sawah berlapis (R82) ---------------- */
type Phase = 'hujan' | 'sore' | 'kelabu' | 'dini' | 'fajar';
const PAL: Record<Phase, {sky1: string; sky2: string; far: string; far2: string; greens: string[]; reds: string[]; bank: string; water: string; fog: string; rim: string}> = {
  hujan: {sky1: '#93aab2', sky2: '#ccd6c6', far: '#677f78', far2: '#4c665c',
    greens: ['#276b35', '#2f7d40', '#398c4a', '#225e2f'], reds: ['#8e3226', '#a03a2a', '#7c2b20', '#93362a'],
    bank: '#4a3a28', water: '#b7cbc6', fog: '#d7e2dc', rim: '#e6f0ea'},
  sore: {sky1: '#828f94', sky2: '#c6bfa9', far: '#5d7068', far2: '#44564e',
    greens: ['#256233', '#2d713c', '#357f46', '#20552c'], reds: ['#8a2f24', '#99382a', '#782a1f', '#8f3529'],
    bank: '#443625', water: '#aebbb2', fog: '#cfd2c2', rim: '#e8e4d2'},
  kelabu: {sky1: '#77848a', sky2: '#b4b8aa', far: '#55665e', far2: '#3e4f47',
    greens: ['#235c2f', '#2a6a38', '#317842', '#1e5029'], reds: ['#862d22', '#93352a', '#74281e', '#8a3328'],
    bank: '#332818', water: '#a3b0a6', fog: '#c2c8ba', rim: '#e2e6da'},
  dini: {sky1: '#0d1830', sky2: '#22334e', far: '#18263c', far2: '#101c2c',
    greens: ['#14301f', '#183a26', '#1c422c', '#122a1b'], reds: ['#4a1c16', '#56221a', '#401712', '#4e1f18'],
    bank: '#1c1712', water: '#2c4258', fog: '#42566e', rim: '#b9d2e8'},
  fajar: {sky1: '#9fb2b4', sky2: '#e8dec6', far: '#6a7d74', far2: '#4e6258',
    greens: ['#2a7538', '#338a44', '#3f9c50', '#256b32'], reds: ['#96362a', '#aa4230', '#843024', '#9c3b2e'],
    bank: '#3e2f1e', water: '#c2cfc6', fog: '#e2e4d2', rim: '#f2ecd8'},
};

const Meunasah: React.FC<{x: number; y: number; s: number; col: string}> = ({x, y, s, col}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={col}>
    <rect x={-120} y={-70} width={240} height={70} />
    <path d="M -96 -70 Q -70 -138 0 -150 Q 70 -138 96 -70 Z" />
    <rect x={-6} y={-186} width={12} height={40} />
    <circle cx={0} cy={-192} r={9} />
    <rect x={128} y={-196} width={26} height={196} />
    <path d="M 118 -196 Q 141 -244 164 -196 Z" />
    <rect x={138} y={-262} width={6} height={24} />
    <path d="M -150 0 L -120 -52 L -92 0 Z M 92 0 L 120 -52 L 150 0 Z" opacity={0.85} />
  </g>
);

const Sawah: React.FC<{phase: Phase; scroll: number; frame: number; red?: number;
  variant?: 'wide' | 'petak' | 'irigasi'; horizon?: number}> =
({phase, scroll, frame, red = 0, variant = 'wide', horizon = 740}) => {
  const p = PAL[phase];
  const t = frame / 30;
  const rows = 6;
  const rowY = (r: number) => horizon + Math.pow(r / rows, 1.55) * (1560 - horizon);
  return (
    <g>
      <defs>
        <linearGradient id={`sky-${phase}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.sky1} /><stop offset="58%" stopColor={p.sky2} />
          <stop offset="100%" stopColor={p.greens[3]} />
        </linearGradient>
        <radialGradient id={`glow-${phase}`}>
          <stop offset="0%" stopColor="#f4ecd2" stopOpacity={phase === 'dini' ? 0.12 : 0.75} />
          <stop offset="100%" stopColor="#f4ecd2" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`fog-${phase}`}>
          <stop offset="0%" stopColor={p.fog} stopOpacity="0.55" />
          <stop offset="100%" stopColor={p.fog} stopOpacity="0" />
        </radialGradient>
        <filter id="soft10"><feGaussianBlur stdDeviation={10} /></filter>
        <filter id="soft4"><feGaussianBlur stdDeviation={4} /></filter>
      </defs>
      <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#sky-${phase})`} />
      {/* cahaya langit hujan / fajar volumetrik dari sumber cerita */}
      <ellipse cx={phase === 'fajar' ? 800 : 330} cy={phase === 'fajar' ? 640 : 300}
        rx={620} ry={420} fill={`url(#glow-${phase})`} />
      {phase === 'dini' && <circle cx={788} cy={312} r={33} fill="#d8e4ee" opacity={0.72} />}
      {phase === 'dini' && <circle cx={788} cy={312} r={82} fill={`url(#glow-${phase})`} opacity={0.5} />}
      {/* pegunungan kelabu dua lapis parallax */}
      <g transform={`translate(${-mod(scroll * 0.05, 1080)} 0)`} fill={p.far} opacity={0.75}>
        {[0, 1080, 2160].map(x => (
          <path key={x} transform={`translate(${x} 0)`}
            d={`M 0 ${horizon} Q 120 ${horizon - 210} 300 ${horizon - 150} Q 440 ${horizon - 110} 560 ${horizon - 260} Q 700 ${horizon - 150} 860 ${horizon - 200} Q 980 ${horizon - 150} 1080 ${horizon - 120} L 1080 ${horizon} Z`} />
        ))}
      </g>
      <g transform={`translate(${-mod(scroll * 0.1, 1080)} 0)`} fill={p.far2} opacity={0.9}>
        {[0, 1080, 2160].map(x => (
          <path key={x} transform={`translate(${x} 0)`}
            d={`M 0 ${horizon + 8} Q 180 ${horizon - 120} 400 ${horizon - 66} Q 560 ${horizon - 140} 720 ${horizon - 92} Q 920 ${horizon - 130} 1080 ${horizon - 100} L 1080 ${horizon + 8} Z`} />
        ))}
      </g>
      <ellipse cx={540 + Math.sin(t * 0.2) * 70} cy={horizon - 30} rx={760} ry={110} fill={`url(#fog-${phase})`} filter="url(#soft10)" />
      {/* meunasah jauh + deret pohon kelapa */}
      <Meunasah x={variant === 'irigasi' ? 250 : 858 - mod(scroll * 0.12, 60)} y={horizon + 16} s={0.62} col={p.far2} />
      <g transform={`translate(${-mod(scroll * 0.16, 720)} 0)`} stroke={p.far2} fill={p.far2} opacity={0.72}>
        {[0, 720, 1440].map(x => (
          <g key={x} transform={`translate(${x} 0)`}>
            {[90, 300, 560].map((tx, i) => (
              <g key={i}>
                <path d={`M ${tx} ${horizon + 26} Q ${tx + 14} ${horizon - 90} ${tx + 34} ${horizon - 150}`}
                  fill="none" strokeWidth={11} strokeLinecap="round" />
                {[-58, -34, -12, 14, 38, 62].map((a, k) => (
                  <path key={k} d={`M ${tx + 34} ${horizon - 150} Q ${tx + 34 + a * 0.8} ${horizon - 198} ${tx + 34 + a * 1.7} ${horizon - 118 + Math.abs(a) * 0.35}`}
                    fill="none" strokeWidth={5.4} strokeLinecap="round" opacity={0.85} />
                ))}
              </g>
            ))}
          </g>
        ))}
      </g>
      {/* grid petak berlapis: merah menyebar mengikuti angin (penggaris) */}
      {Array.from({length: rows}, (_, r) => {
        const y0 = rowY(r), y1 = rowY(r + 1);
        const segW = 300 + r * 130;
        const off = mod(scroll * (0.2 + r * 0.13) + r * 173, segW);
        const cols = Math.ceil(1500 / segW) + 1;
        return (
          <g key={r}>
            {Array.from({length: cols}, (_, c) => {
              const x = -240 - off + c * segW;
              const order = ((c * 0.62 + r * 0.38) % 5) / 5 + (r / rows) * 0.22;
              const isRed = order < red * 1.18;
              const col = isRed ? p.reds[(c + r) % 4] : p.greens[(c * 2 + r) % 4];
              return (
                <g key={c}>
                  <path d={`M ${x} ${y1} L ${x + segW * 0.14} ${y0} L ${x + segW * 1.14} ${y0} L ${x + segW} ${y1} Z`} fill={col} />
                  <path d={`M ${x} ${y1} L ${x + segW * 0.14} ${y0} L ${x + segW * 1.14} ${y0} L ${x + segW} ${y1} Z`}
                    fill="#000" opacity={0.05 + ((c * 7 + r * 3) % 4) * 0.035} />
                  {Array.from({length: 10}, (_, k) => {
                    const rr = srand(k * 67 + c * 131 + r * 17);
                    return <ellipse key={k} cx={x + 30 + rr() * (segW - 40)} cy={y0 + 8 + rr() * Math.max(10, y1 - y0 - 14)}
                      rx={16 + rr() * 34} ry={4 + rr() * 6} fill={isRed ? '#c05a44' : '#57b95e'} opacity={0.16} />;
                  })}
                  <path d={`M ${x} ${y1} L ${x + segW * 0.14} ${y0}`} stroke={p.bank} strokeWidth={4 + r * 2} opacity={0.55} />
                </g>
              );
            })}
            <line x1={-240} y1={y1} x2={1320} y2={y1} stroke={p.bank} strokeWidth={3.4 + r * 2.2} opacity={0.55} />
            {/* rumpun padi baris dekat */}
            {r >= 3 && Array.from({length: 42}, (_, i) => {
              const rr = srand(i * 29 + r * 131);
              const x = mod(rr() * 1300 - scroll * (0.2 + r * 0.13), 1300) - 110;
              const y = y0 + rr() * (y1 - y0);
              const h = 20 + r * 9 + rr() * 16;
              const isRed = ((i % 5) / 5 + (r / rows) * 0.22) < red * 1.18;
              return (
                <g key={i} stroke={isRed ? '#b0503c' : '#6fce74'} strokeWidth={3.4} strokeLinecap="round" opacity={0.85}>
                  <path d={`M ${x} ${y} Q ${x - 8} ${y - h * 0.6} ${x - 15} ${y - h}`} fill="none" />
                  <path d={`M ${x} ${y} Q ${x + 2} ${y - h * 0.7} ${x + 3} ${y - h * 1.12}`} fill="none" />
                  <path d={`M ${x} ${y} Q ${x + 10} ${y - h * 0.6} ${x + 17} ${y - h * 0.9}`} fill="none" />
                </g>
              );
            })}
          </g>
        );
      })}
      {/* saluran irigasi: air + pantulan perak */}
      <g>
        <path d={`M -240 ${variant === 'irigasi' ? 1330 : 1252} L 1320 ${variant === 'irigasi' ? 1290 : 1224}
                  L 1320 ${variant === 'irigasi' ? 1470 : 1330} L -240 ${variant === 'irigasi' ? 1510 : 1362} Z`}
          fill={phase === 'dini' ? '#1d3049' : '#5d7d74'} />
        {Array.from({length: 34}, (_, i) => {
          const rr = srand(i * 41 + 7);
          const x = mod(rr() * 1300 - scroll * 0.75 - frame * 1.6, 1300) - 110;
          const y = (variant === 'irigasi' ? 1330 : 1252) + rr() * 92;
          return <rect key={i} x={x} y={y} width={40 + rr() * 110} height={5} rx={3}
            fill={p.water} opacity={0.25 + rr() * 0.45} />;
        })}
        <path d={`M -240 ${variant === 'irigasi' ? 1330 : 1252} L 1320 ${variant === 'irigasi' ? 1290 : 1224}`}
          stroke={p.bank} strokeWidth={16} opacity={0.95} />
        <path d={`M -240 ${variant === 'irigasi' ? 1510 : 1362} L 1320 ${variant === 'irigasi' ? 1470 : 1330}`}
          stroke={p.bank} strokeWidth={18} opacity={0.95} />
      </g>
      {variant === 'irigasi' && (
        <g>
          {/* jembatan bambu kecil: bingkai-dalam-bingkai */}
          {[0, 1, 2, 3, 4, 5].map(i => (
            <line key={i} x1={648 + i * 62} y1={1422 - Math.sin((i / 5) * Math.PI) * 44}
              x2={648 + i * 62} y2={1506} stroke="#2c2418" strokeWidth={13} strokeLinecap="round" />
          ))}
          <path d="M 616 1436 Q 800 1348 990 1418" fill="none" stroke="#3a2f1e" strokeWidth={22} strokeLinecap="round" />
          <path d="M 616 1428 Q 800 1340 990 1410" fill="none" stroke={p.rim} strokeWidth={3.4} opacity={0.4} strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5, 6].map(i => (
            <line key={i} x1={640 + i * 54} y1={1428 - Math.sin((i / 6) * Math.PI) * 40}
              x2={640 + i * 54} y2={1336 - Math.sin((i / 6) * Math.PI) * 40} stroke="#2c2418" strokeWidth={9} strokeLinecap="round" />
          ))}
          <path d="M 624 1342 Q 800 1258 982 1326" fill="none" stroke="#3a2f1e" strokeWidth={11} strokeLinecap="round" />
        </g>
      )}
      {variant === 'petak' && (
        <g>
          {/* lumpur petak tanam + deret bibit + genangan */}
          <path d="M -240 1420 L 1320 1380 L 1320 2140 L -240 2140 Z" fill={phase === 'dini' ? '#171310' : '#33291d'} />
          {Array.from({length: 22}, (_, i) => {
            const rr = srand(i * 83 + 15);
            return <ellipse key={i} cx={rr() * 1150} cy={1450 + rr() * 430} rx={60 + rr() * 130} ry={9 + rr() * 10}
              fill={p.water} opacity={0.1 + rr() * 0.16} />;
          })}
          {Array.from({length: 5}, (_, r) => (
            <g key={r}>
              {Array.from({length: 9}, (_, c) => {
                const x = 30 + c * 128 + (r % 2) * 56 - mod(scroll * 0.4, 128);
                const y = 1466 + r * 104;
                const s = 0.72 + r * 0.24;
                return (
                  <g key={c} transform={`translate(${x} ${y}) scale(${s})`}
                    stroke={red > 0.5 ? '#a8483a' : '#57b95e'} strokeWidth={5} strokeLinecap="round" fill="none">
                    <path d="M 0 0 Q -12 -34 -24 -58" /><path d="M 0 0 Q 0 -40 4 -70" />
                    <path d="M 0 0 Q 14 -32 26 -52" />
                    <ellipse cx={0} cy={8} rx={30} ry={7} fill={p.water} opacity={0.3} stroke="none" />
                  </g>
                );
              })}
            </g>
          ))}
        </g>
      )}
      {/* pematang foreground basah + rumput tepi + genangan pantulan */}
      <path d="M -240 1620 Q 400 1560 1320 1608 L 1320 2140 L -240 2140 Z" fill={p.bank} />
      <path d="M -240 1620 Q 400 1560 1320 1608" fill="none" stroke={red > 0.6 ? '#7c4a34' : '#57a85a'}
        strokeWidth={13} opacity={0.9} />
      {Array.from({length: 40}, (_, i) => {
        const rr = srand(i * 61 + 3);
        const x = mod(rr() * 1300 - scroll * 1.25, 1300) - 110;
        const y = 1602 + rr() * 60;
        return <path key={i} d={`M ${x} ${y} Q ${x - 6} ${y - 30} ${x - 14} ${y - 46}`}
          fill="none" stroke={red > 0.6 ? '#9c5a44' : '#6fce74'} strokeWidth={4} strokeLinecap="round" opacity={0.85} />;
      })}
      {Array.from({length: 16}, (_, i) => {
        const rr = srand(i * 71 + 11);
        const x = mod(rr() * 1300 - scroll * 1.1, 1300) - 110;
        return <ellipse key={i} cx={x} cy={1680 + rr() * 220} rx={56 + rr() * 90} ry={10 + rr() * 9}
          fill={p.water} opacity={0.16 + rr() * 0.2} />;
      })}
      <ellipse cx={280 + Math.sin(t * 0.26 + 2) * 90} cy={1180} rx={640} ry={96} fill={`url(#fog-${phase})`} filter="url(#soft10)" opacity={0.7} />
    </g>
  );
};

/* Grid petak high wide: penggaris merah petak demi petak searah angin. */
const GridSawah: React.FC<{phase: Phase; frame: number; red: number}> = ({phase, frame, red}) => {
  const p = PAL[phase];
  const t = frame / 30;
  const cols = 4, rows = 6;
  return (
    <g>
      <rect x={-220} y={-220} width={1520} height={2360} fill={p.sky2} />
      <rect x={-220} y={500} width={1520} height={1660} fill={p.bank} />
      <ellipse cx={780} cy={300} rx={640} ry={380} fill="#f4ecd2" opacity={phase === 'fajar' ? 0.4 : 0.18} />
      <path d="M -60 470 L 240 330 L 520 430 L 800 300 L 1140 440 L 1140 560 L -60 560 Z" fill={p.far} opacity={0.8} />
      <Meunasah x={170} y={512} s={0.5} col={p.far2} />
      {Array.from({length: rows}, (_, r) => {
        const y0 = 520 + Math.pow(r / rows, 1.4) * 1180;
        const y1 = 520 + Math.pow((r + 1) / rows, 1.4) * 1180;
        return Array.from({length: cols}, (_, c) => {
          const x0 = -80 + c * 320 - r * 26, x1 = x0 + 320;
          const order = (c + r * 0.55) / (cols + rows * 0.55);
          const isRed = order < red;
          const col = isRed ? p.reds[(c + r) % 4] : p.greens[(c * 2 + r) % 4];
          const sway = Math.sin(t * 1.6 + c * 1.7 + r) * 5;
          return (
            <g key={`${r}-${c}`}>
              <path d={`M ${x0 + 30} ${y1} L ${x0 + 66} ${y0} L ${x1 + 30} ${y0} L ${x1 - 6} ${y1} Z`} fill={col} />
              <path d={`M ${x0 + 30} ${y1} L ${x0 + 66} ${y0}`} stroke={p.bank} strokeWidth={8} opacity={0.8} />
              {Array.from({length: 14}, (_, i) => {
                const rr = srand(i * 43 + r * 211 + c * 37);
                const x = x0 + 70 + rr() * 220, y = y0 + 26 + rr() * Math.max(20, y1 - y0 - 40);
                const h = 22 + r * 8;
                return <path key={i} d={`M ${x} ${y} Q ${x + sway} ${y - h * 0.6} ${x + sway * 1.6} ${y - h}`}
                  fill="none" stroke={isRed ? '#c05a44' : '#74d67c'} strokeWidth={3.6} strokeLinecap="round" opacity={0.8} />;
              })}
              <ellipse cx={(x0 + x1) / 2 + 20} cy={(y0 + y1) / 2} rx={86} ry={13} fill={p.water} opacity={0.14} />
            </g>
          );
        });
      })}
      {Array.from({length: rows + 1}, (_, r) => {
        const y = 520 + Math.pow(r / rows, 1.4) * 1180;
        return <line key={r} x1={-100} y1={y} x2={1180} y2={y} stroke={p.bank} strokeWidth={6 + r * 2} opacity={0.75} />;
      })}
      <ellipse cx={540 + Math.sin(t * 0.22) * 80} cy={980} rx={760} ry={130} fill={p.fog} opacity={0.2} />
    </g>
  );
};

/* Lumbung panggung (reparasi QC #6): dinding anyaman bambu bertekstur
   (selang-seling bilah), celah cahaya volumetrik lembut, karung beras
   berbentuk karung (leher terikat + lipatan + tambalan), kedalaman
   berlapis: dinding samping perspektif, balok depan, ikatan padi gantung. */
const Sack: React.FC<{x: number; y: number; s: number; tone: string; patch?: boolean}> =
({x, y, s, tone, patch = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* badan karung menggelembung, dasar rata */}
    <path fill={tone} d="M -118 104 Q -138 20 -104 -52 Q -84 -92 -34 -104 L 34 -104
      Q 86 -92 106 -50 Q 138 22 118 104 Q 0 124 -118 104 Z" />
    <path fill="#000" opacity={0.22} d="M 34 -104 Q 86 -92 106 -50 Q 138 22 118 104 Q 66 116 30 112
      Q 62 20 34 -104 Z" />
    {/* leher karung terikat: kerutan + tali ikatan + simpul */}
    <path fill={tone} d="M -36 -100 Q -30 -132 -12 -146 L 14 -146 Q 32 -130 36 -100 Q 0 -88 -36 -100 Z" />
    <path fill="#000" opacity={0.28} d="M -12 -146 L 14 -146 Q 32 -130 36 -100 Q 16 -94 2 -96 Q 8 -122 -12 -146 Z" />
    {[-22, -8, 6, 20].map((dx, i) => (
      <path key={i} d={`M ${dx} -144 Q ${dx + 3} -122 ${dx + 6} -102`} fill="none"
        stroke="#4c4028" strokeWidth={3.4} opacity={0.65} strokeLinecap="round" />
    ))}
    <rect x={-38} y={-108} width={76} height={15} rx={7} fill="#57492c" />
    <path d="M 30 -102 Q 58 -116 66 -96 Q 50 -88 34 -94 Z" fill="#6e5c38" />
    {/* lipatan kain + jahitan */}
    <path d="M -104 -38 Q -40 -20 30 -30 Q 78 -36 108 -44" fill="none" stroke="#57492c" strokeWidth={4.4} opacity={0.55} strokeLinecap="round" />
    <path d="M -112 34 Q -30 54 58 44 Q 92 40 114 32" fill="none" stroke="#57492c" strokeWidth={4.4} opacity={0.5} strokeLinecap="round" />
    <path d="M -78 -84 Q -96 -10 -84 88" fill="none" stroke="#57492c" strokeWidth={3.6} opacity={0.45} strokeLinecap="round" />
    <path d="M -116 66 Q -128 -24 -88 -78" fill="none" stroke="#efe8d0" strokeWidth={4.4} opacity={0.5} strokeLinecap="round" />
    {patch && (
      <g>
        <rect x={-58} y={-6} width={66} height={52} rx={6} fill="#6e5c38" opacity={0.9} transform="rotate(-4 -25 20)" />
        <rect x={-58} y={-6} width={66} height={52} rx={6} fill="none" stroke="#3e341e" strokeWidth={3}
          strokeDasharray="7 6" transform="rotate(-4 -25 20)" />
      </g>
    )}
  </g>
);
const Lumbung: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / 30;
  const weave = (x0: number, y0: number, w: number, h: number, cw: number, ch: number, dark: number) => {
    const cols = Math.ceil(w / cw), rows = Math.ceil(h / ch);
    return (
      <g>
        {Array.from({length: rows}, (_, r) => Array.from({length: cols}, (_, c) => {
          const horiz = (r + c) % 2 === 0;
          const base = horiz ? ['#453f30', '#3e382b'][(r + c) % 2] : ['#37332a', '#302c23'][(r + c) % 2];
          return (
            <g key={`${r}-${c}`}>
              <rect x={x0 + c * cw} y={y0 + r * ch} width={cw - 3} height={ch - 3} rx={5} fill={base} />
              {horiz
                ? <rect x={x0 + c * cw + 5} y={y0 + r * ch + 5} width={cw - 13} height={5} rx={2.5} fill="#5a5340" opacity={0.55} />
                : <rect x={x0 + c * cw + 5} y={y0 + r * ch + 5} width={5} height={ch - 13} rx={2.5} fill="#4e4838" opacity={0.5} />}
            </g>
          );
        }))}
        <rect x={x0} y={y0} width={w} height={h} fill="#000" opacity={dark} />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <filter id="beamSoft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={16} />
        </filter>
        <linearGradient id="lumbShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0.42" />
          <stop offset="34%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <rect x={-220} y={-220} width={1520} height={2360} fill="#23251f" />
      {/* dinding belakang anyaman + dinding samping kanan perspektif gelap */}
      {weave(-40, 404, 900, 1040, 84, 52, 0.06)}
      <g transform="translate(860 404) skewY(7)">{weave(0, 0, 300, 1040, 58, 52, 0.44)}</g>
      {/* celah cahaya di antara anyaman + berkas volumetrik miring */}
      {[560, 756, 952].map((y, i) => (
        <g key={i}>
          <path d={`M -30 ${y} L 900 ${y + 196} L 900 ${y + 300} L -30 ${y + 62} Z`}
            fill="#e6ecd6" opacity={0.13 - i * 0.02} filter="url(#beamSoft)" />
          <rect x={-40} y={y} width={900} height={5} fill="#eef2dc" opacity={0.4} />
        </g>
      ))}
      {/* atap + balok melintang + tiang */}
      <path d="M -80 420 L 540 196 L 1160 420 L 1160 506 L -80 506 Z" fill="#1b1d17" />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <line key={i} x1={90 + i * 180} y1={492 - Math.abs(2.5 - i) * 26} x2={90 + i * 180} y2={404}
          stroke="#12130f" strokeWidth={17} strokeLinecap="round" />
      ))}
      <rect x={-60} y={492} width={1200} height={34} fill="#26231b" />
      {[64, 838].map(x => (
        <g key={x}>
          <rect x={x} y={500} width={40} height={980} fill="#2c2820" />
          <rect x={x + 5} y={500} width={7} height={980} fill="#4e4838" opacity={0.6} />
        </g>
      ))}
      {/* ikatan padi gantung dari balok */}
      {[300, 560].map((x, i) => (
        <g key={i} transform={`rotate(${Math.sin(t * 0.9 + i * 2) * 2.4} ${x} 526)`}>
          <line x1={x} y1={526} x2={x} y2={606} stroke="#3e341e" strokeWidth={7} strokeLinecap="round" />
          {Array.from({length: 11}, (_, k) => (
            <path key={k} d={`M ${x} 612 Q ${x - 48 + k * 10} ${676 + (k % 3) * 18} ${x - 62 + k * 13} ${724 + (k % 4) * 16}`}
              fill="none" stroke={k % 2 ? '#8a7a4a' : '#a08c56'} strokeWidth={5.4} strokeLinecap="round" opacity={0.92} />
          ))}
          <rect x={x - 17} y={600} width={34} height={17} rx={7} fill="#57492c" />
        </g>
      ))}
      {/* lantai papan perspektif */}
      <rect x={-60} y={1440} width={1200} height={700} fill="#2a2720" />
      {Array.from({length: 11}, (_, i) => (
        <line key={i} x1={i * 112 - 40} y1={1444} x2={i * 132 - 130} y2={1980}
          stroke="#191711" strokeWidth={8} opacity={0.75} />
      ))}
      {[1508, 1604, 1740].map((y, i) => (
        <line key={i} x1={-60} y1={y} x2={1140} y2={y} stroke="#1e1c16" strokeWidth={6} opacity={0.6} />
      ))}
      <rect x={-60} y={1428} width={1200} height={26} fill="#353126" />
      {/* tumpukan karung dua lapis */}
      <Sack x={452} y={1338} s={1.12} tone="#7d6c4e" patch />
      <Sack x={716} y={1352} s={1.04} tone="#86755a" />
      <Sack x={584} y={1148} s={1.06} tone="#8a795c" />
      <Sack x={846} y={1172} s={0.92} tone="#77694e" />
      <Sack x={344} y={1176} s={0.88} tone="#71634a" />
      {/* karung robek: beras tumpah */}
      <path fill="#e4d6ae" d="M 520 1444 Q 612 1366 704 1444 Q 612 1480 520 1444 Z" />
      <path fill="#f2e6c2" d="M 556 1440 Q 612 1396 668 1440 Q 612 1460 556 1440 Z" />
      {Array.from({length: 30}, (_, i) => {
        const r = srand(i * 23 + 4);
        const ph = mod(frame * 0.03 + r(), 1);
        return <ellipse key={i} cx={566 + r() * 96} cy={1296 + ph * 140} rx={6} ry={3}
          fill="#efe2ba" opacity={0.9 * (1 - ph * 0.5)} />;
      })}
      {/* debu beras di berkas cahaya */}
      {Array.from({length: 44}, (_, i) => {
        const r = srand(i * 31 + 8);
        return <circle key={i} cx={mod(r() * 1000 + Math.sin(t * 0.5 + i) * 26, 1000)}
          cy={540 + r() * 860 + Math.sin(t * 0.7 + i * 2) * 14} r={1.8 + r() * 3}
          fill="#f2ecd4" opacity={0.16 + r() * 0.36} />;
      })}
      <rect x={-60} y={196} width={1200} height={1760} fill="url(#lumbShade)" />
      {/* balok depan gelap: bingkai kedalaman */}
      <rect x={-70} y={300} width={52} height={1680} fill="#141511" opacity={0.92} />
      <rect x={1102} y={300} width={52} height={1680} fill="#141511" opacity={0.92} />
    </g>
  );
};
const Rat: React.FC<{x: number; y: number; scale?: number; frame: number}> = ({x, y, scale = 1, frame}) => {
  const gnaw = Math.sin(frame / 30 * 11) * 4;
  const tail = Math.sin(frame / 30 * 2.6) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* ekor panjang melengkung turun ke karung */}
      <path d={`M -92 18 Q -186 ${44 + tail} -252 ${2 + tail * 1.5} Q -282 ${-18 + tail} -268 ${-44 + tail}`}
        fill="none" stroke="#191b20" strokeWidth={10} strokeLinecap="round" />
      {/* badan tikus siluet: punggung melengkung, perut rendah */}
      <path fill="#101318" d="M -104 28 Q -122 -30 -44 -56 Q 44 -78 104 -40 Q 140 -14 122 20 Q 30 48 -104 28 Z" />
      <path fill="#1c2026" opacity={0.85} d="M -96 -6 Q -60 -44 16 -52 Q 66 -54 100 -34 Q 40 -26 -30 -20 Q -76 -14 -96 -6 Z" />
      <g transform={`rotate(${gnaw} 92 -24)`}>
        {/* kepala moncong runcing + telinga bulat ber-rim */}
        <path fill="#101318" d="M 80 -50 Q 142 -58 186 -18 Q 198 -4 180 3 Q 118 16 84 -12 Z" />
        <circle cx={98} cy={-56} r={21} fill="#101318" />
        <circle cx={98} cy={-56} r={10.5} fill="#33363e" />
        <path d="M 84 -70 Q 100 -78 112 -66" fill="none" stroke="#c9cfc0" strokeWidth={3.4} opacity={0.55} strokeLinecap="round" />
        {/* gigi seri kecil + kumis tipis samar */}
        <path d="M 176 -1 L 188 13 M 165 5 L 174 19" stroke="#d8d2c2" strokeWidth={4.4} strokeLinecap="round" />
        {[0, 1, 2].map(i => (
          <path key={i} d={`M 182 ${-7 + i * 7} Q 224 ${-18 + i * 14} 254 ${-12 + i * 16}`}
            fill="none" stroke="#c9cfc0" strokeWidth={2} opacity={0.34} strokeLinecap="round" />
        ))}
      </g>
      {/* kaki berlutut + telapak di atas karung */}
      <path d="M -62 30 Q -74 52 -58 66 L -30 68" fill="none" stroke="#101318" strokeWidth={15} strokeLinecap="round" />
      <path d="M 58 32 Q 48 54 64 66 L 92 68" fill="none" stroke="#101318" strokeWidth={15} strokeLinecap="round" />
      <path d="M -92 -20 Q -28 -60 66 -56" fill="none" stroke="#c9cfc0" strokeWidth={3.6} opacity={0.42} strokeLinecap="round" />
    </g>
  );
};

/* Gubuk sawah rumbia + anak tangga + air naik (penggaris b). */
const Gubuk: React.FC<{phase: Phase; frame: number; waterRise: number; capingBig?: boolean}> =
({phase, frame, waterRise, capingBig = false}) => {
  const p = PAL[phase];
  const t = frame / 30;
  const steps = [0, 1, 2, 3];
  const waterY = lerp(1560, 1246, ease(waterRise));
  return (
    <g>
      <Sawah phase={phase} scroll={0} frame={frame} red={phase === 'kelabu' ? 0.45 : 0} horizon={700} />
      {/* platform + tiang gubuk terbuka */}
      {[180, 880].map(x => <rect key={x} x={x} y={760} width={40} height={760} fill="#241c12" />)}
      <rect x={90} y={1086} width={900} height={36} fill="#2e2416" />
      {Array.from({length: 14}, (_, i) => (
        <line key={i} x1={110 + i * 64} y1={1090} x2={110 + i * 64} y2={1118} stroke="#171208" strokeWidth={6} opacity={0.7} />
      ))}
      {/* dinding anyaman separuh belakang */}
      <rect x={600} y={770} width={330} height={320} fill="#33291a" opacity={0.92} />
      {Array.from({length: 7}, (_, i) => (
        <line key={i} x1={600} y1={812 + i * 44} x2={930} y2={812 + i * 44} stroke="#1d160c" strokeWidth={6} opacity={0.65} />
      ))}
      {Array.from({length: 8}, (_, i) => (
        <line key={i} x1={640 + i * 42} y1={770} x2={640 + i * 42} y2={1090} stroke="#1d160c" strokeWidth={5} opacity={0.5} />
      ))}
      {/* atap rumbia berlapis serat */}
      <path d="M 20 800 L 540 520 L 1060 800 L 990 846 L 540 612 L 92 846 Z" fill="#241c10" />
      {Array.from({length: 26}, (_, i) => {
        const x = 90 + i * 36;
        const yTop = 800 - Math.abs(540 - x) * 0.52;
        return <path key={i} d={`M ${x} ${yTop + 16} Q ${x + 8} ${yTop + 90} ${x + 2} ${yTop + 150 + (i % 3) * 18}`}
          fill="none" stroke={i % 2 ? '#3a2f1c' : '#4a3c24'} strokeWidth={6} strokeLinecap="round" opacity={0.9} />;
      })}
      <path d="M 60 786 L 540 528 L 1020 786" fill="none" stroke={p.rim} strokeWidth={4.4} opacity={0.45} strokeLinecap="round" />
      {/* tetesan dari tepi rumbia */}
      {Array.from({length: 12}, (_, i) => {
        const r = srand(i * 47 + 6);
        const ph = mod(frame * (0.04 + r() * 0.03) + r(), 1);
        const x = 110 + r() * 860;
        const y0 = 830 - Math.abs(540 - x) * 0.18;
        return <line key={i} x1={x} y1={y0 + ph * 190} x2={x - 3} y2={y0 + 30 + ph * 190}
          stroke="#cfe0e2" strokeWidth={3.2} opacity={0.6 * (1 - ph)} strokeLinecap="round" />;
      })}
      {/* rel miring tangga */}
      <path d="M 316 1146 L 470 1560" stroke="#2a2012" strokeWidth={20} strokeLinecap="round" />
      <path d="M 606 1146 L 760 1560" stroke="#2a2012" strokeWidth={20} strokeLinecap="round" />
      {/* anak tangga kayu turun ke saluran */}
      {steps.map(i => {
        const y = 1160 + i * 118;
        const x = 300 + i * 26;
        return (
          <g key={i}>
            <rect x={x} y={y} width={330} height={30} rx={8} fill="#3a2c1a" />
            <rect x={x} y={y} width={330} height={9} rx={4} fill={p.rim} opacity={0.34} />
            <rect x={x + 22} y={y + 28} width={26} height={96} fill="#2a2012" />
            <rect x={x + 282} y={y + 28} width={26} height={96} fill="#2a2012" />
          </g>
        );
      })}
      {/* air irigasi naik menelan tangga satu demi satu */}
      <path d={`M -60 ${waterY + Math.sin(t * 1.8) * 5} Q 270 ${waterY - 16} 540 ${waterY + 4}
                Q 810 ${waterY + 20} 1140 ${waterY - 6} L 1140 2140 L -60 2140 Z`}
        fill={phase === 'dini' ? '#1d3049' : '#4d6d66'} opacity={0.92} />
      {Array.from({length: 26}, (_, i) => {
        const r = srand(i * 37 + 13);
        const x = mod(r() * 1150 - frame * 1.4, 1150) - 30;
        return <rect key={i} x={x} y={waterY + 18 + r() * 260} width={44 + r() * 110} height={5} rx={3}
          fill={p.water} opacity={0.24 + r() * 0.42} />;
      })}
      <path d={`M -60 ${waterY + Math.sin(t * 1.8) * 5} Q 270 ${waterY - 16} 540 ${waterY + 4} Q 810 ${waterY + 20} 1140 ${waterY - 6}`}
        fill="none" stroke={p.water} strokeWidth={5} opacity={0.75} strokeLinecap="round" />
      {capingBig && <Caping x={540} y={900} scale={1.85} rot={-4} rim={p.rim} />}
    </g>
  );
};


/* Mak menanam (reparasi QC #3): siklus tanam penuh terbaca — tangan +
   bibit benar-benar mencapai lumpur petak di fase menancap (lean dalam
   63->71, pinggul turun, jangkauan lengan terhitung <=255 dari bahu),
   bibit tertancap tertinggal di lumpur sesudah tangan naik, titik tanam
   bergeser tiap siklus, segenggam bibit di tangan lain nempel badan. */
const MakPlant: React.FC<{x: number; ground: number; scale: number; dir: 1 | -1;
  frame: number; local: number; talk?: number; nod?: number; phaseOff?: number; opacity?: number}> =
({x, ground, scale, dir, frame, local, talk = 0, nod = 26, phaseOff = 0, opacity = 1}) => {
  const cycFloat = (local / 30) * 0.42 + phaseOff;
  const cyc = Math.floor(cycFloat);
  const ph = cycFloat - cyc;
  const spots = [234, 264, 206];
  const spotX = spots[mod(cyc, 3)];
  // keyframe tangan tanam: naik-ambil -> turun -> tancap di lumpur -> lepas-naik
  const key = (pts: [number, number][]) => {
    for (let i = 0; i < pts.length - 1; i++) {
      if (ph <= pts[i + 1][0]) {
        const t = (ph - pts[i][0]) / (pts[i + 1][0] - pts[i][0]);
        return lerp(pts[i][1], pts[i + 1][1], ease(Math.max(0, Math.min(1, t))));
      }
    }
    return pts[pts.length - 1][1];
  };
  const handY = key([[0, -148], [0.3, -120], [0.48, -18], [0.6, -12], [0.82, -118], [1, -148]]);
  const handX = key([[0, spotX - 34], [0.3, spotX - 22], [0.48, spotX], [0.6, spotX + 2], [0.82, spotX - 26], [1, spotX - 34]]);
  const downAmt = Math.max(0, Math.min(1, (handY + 148) / 136));
  const lean = 62 + downAmt * 9;
  const seedInHand = ph < 0.52;
  const plantedNow = ph >= 0.52;
  const seedling = (lx: number, keyId: string, big = 1) => {
    const wx = x + dir * lx * scale, wy = ground - 2 * scale;
    const h = 58 * scale * big;
    return (
      <g key={keyId}>
        <ellipse cx={wx} cy={wy + 5 * scale} rx={30 * scale} ry={8 * scale} fill="#241a10" opacity={0.85} />
        <ellipse cx={wx} cy={wy + 3 * scale} rx={19 * scale} ry={5 * scale} fill="#8fa89c" opacity={0.35} />
        <g stroke="#57b95e" strokeWidth={4.6 * scale} strokeLinecap="round" fill="none">
          <path d={`M ${wx} ${wy} Q ${wx - 12 * scale} ${wy - h * 0.6} ${wx - 20 * scale} ${wy - h}`} />
          <path d={`M ${wx} ${wy} Q ${wx + 2 * scale} ${wy - h * 0.7} ${wx + 4 * scale} ${wy - h * 1.16}`} />
          <path d={`M ${wx} ${wy} Q ${wx + 13 * scale} ${wy - h * 0.6} ${wx + 22 * scale} ${wy - h * 0.92}`} />
        </g>
      </g>
    );
  };
  return (
    <g opacity={opacity}>
      {/* petak lumpur basah di titik tanam + deret bibit tertancap */}
      <ellipse cx={x + dir * 222 * scale} cy={ground + 12 * scale} rx={205 * scale} ry={30 * scale}
        fill="#2b2013" opacity={0.88} />
      <ellipse cx={x + dir * 222 * scale} cy={ground + 8 * scale} rx={168 * scale} ry={21 * scale}
        fill="#3a2c1a" opacity={0.8} />
      {[-70, 10, 84].map((dx, i) => (
        <ellipse key={i} cx={x + dir * (222 + dx) * scale} cy={ground + (4 + i * 7) * scale}
          rx={42 * scale} ry={6 * scale} fill="#a9beb2" opacity={0.28} />
      ))}
      {[0, 1, 2].filter(k => k < Math.min(3, cyc)).map(k => seedling(spots[k], `prev${k}`))}
      {plantedNow && seedling(spotX, 'now', 1.06)}
      <Figure who="mak" x={x} ground={ground} scale={scale} dir={dir} frame={frame} talk={talk}
        lean={lean} nod={nod} handNear={[handX, handY]} handFar={[104, -226]} />
      {/* segenggam bibit nempel di tangan jauh, akar di genggaman */}
      <Bibit x={x + dir * 104 * scale} y={ground - 232 * scale} scale={scale * 0.62} rot={dir * 16} />
      {/* bibit di jari tangan tanam sampai menyentuh lumpur */}
      {seedInHand && (
        <Bibit x={x + dir * handX * scale} y={ground + (handY + 4) * scale}
          scale={scale * 0.48} rot={dir * 8} />
      )}
      {/* lumpur menempel di kaki */}
      <ellipse cx={x + dir * 38 * scale} cy={ground + 4 * scale} rx={34 * scale} ry={8 * scale} fill="#241a10" opacity={0.55} />
      <ellipse cx={x - dir * 42 * scale} cy={ground + 4 * scale} rx={30 * scale} ry={7 * scale} fill="#241a10" opacity={0.5} />
    </g>
  );
};

/* ---------------- shot plan ---------------- */
const SPEAKER: Record<number, string> = {5: 'RASYID', 6: 'MAK SALMAH', 9: 'TEUNGKU RAHMAN',
  10: 'RASYID', 11: 'TEUNGKU RAHMAN', 14: 'MAK SALMAH', 18: 'RASYID', 19: 'TEUNGKU RAHMAN',
  20: 'TEUNGKU RAHMAN', 21: 'TEUNGKU RAHMAN', 24: 'RASYID'};
const shotStart = (ln: number) => (ln === 1 ? 0 : STARTS[ln] - 12);
const shotEnd = (ln: number) => (ln === 28 ? TOTAL_FRAMES : STARTS[ln + 1] - 12);

const Scene: React.FC<{ln: number; g: number}> = ({ln, g}) => {
  const local = g - shotStart(ln);
  const dur = shotEnd(ln) - shotStart(ln);
  const pr = Math.max(0, Math.min(1, local / dur));
  const speaking = g >= STARTS[ln] && g <= STARTS[ln] + DURS[ln];
  const talk = speaking && SPEAKER[ln] ? 0.45 + 0.55 * Math.abs(Math.sin(g * 0.55)) : 0;
  const t = g / 30;
  const plant = Math.sin(t * 2.4) * 0.5 + 0.5; // ritme bungkuk-tancap Mak
  const rainFront = (amt: number, seed = 3) => <Rain frame={g} amt={amt} seed={seed} front />;
  switch (ln) {
    case 1: return (<g>
      <Sawah phase="hujan" scroll={local * 0.7} frame={g} red={0} />
      <Rain frame={g} amt={0.9} seed={1} />
      <MakPlant x={828} ground={1472} scale={0.72} dir={-1} frame={g} local={local} nod={24} />
      <Figure who="rasyid" x={356} ground={1446} scale={1.04} dir={1} frame={g}
        nod={4} handNear={[112, -316]} />
      <Umbrella x={356 + 112 * 1.04} y={1446 - 316 * 1.04} open={0} scale={1.18} tilt={11} frame={g} />
      {rainFront(0.85, 2)}
    </g>);
    case 2: { const scroll = local * 6.5; return (<g>
      <Sawah phase="hujan" scroll={scroll} frame={g} red={0} />
      <Rain frame={g} amt={0.9} seed={2} />
      <Figure who="rasyid" x={500} ground={1452} scale={1.06} dir={1} frame={g} backpack
        walkPhase={scroll / 56} walkAmt={1} nod={Math.sin(t * 0.8) * 4} />
      <Splashes frame={g} y={1440} amt={0.8} />
      {rainFront(0.85, 3)}
    </g>); }
    case 3: return (<g>
      <Sawah phase="hujan" scroll={120} frame={g} red={0} variant="petak" />
      <Rain frame={g} amt={0.85} seed={3} />
      <Figure who="rasyid" x={292} ground={1436} scale={1.02} dir={1} frame={g} backpack nod={7} />
      <MakPlant x={706} ground={1464} scale={1.0} dir={-1} frame={g} local={local} nod={28} phaseOff={0.42} />
      {rainFront(0.8, 4)}
    </g>);
    case 4: return (<g>
      <Gubuk phase="hujan" frame={g} waterRise={0.04} capingBig />
      <line x1={540} y1={646} x2={540} y2={772} stroke="#171208" strokeWidth={8} strokeLinecap="round" />
      <MakPlant x={922} ground={1412} scale={0.5} dir={-1} frame={g} local={local} nod={24} opacity={0.92} />
      <Rain frame={g} amt={0.75} seed={4} />
      {rainFront(0.7, 5)}
    </g>);
    case 5: return (<g>
      <Sawah phase="hujan" scroll={200} frame={g} red={0} variant="petak" />
      <Rain frame={g} amt={1} seed={5} />
      <MakPlant x={902} ground={1506} scale={0.86} dir={-1} frame={g} local={local} nod={32} phaseOff={0.3} />
      <Figure who="rasyid" x={424} ground={1586} scale={1.52} dir={1} frame={g} talk={talk}
        nod={-3} handNear={[202, -374 + Math.sin(t * 2) * 7]} handFar={[16, -262]} />
      {rainFront(0.95, 6)}
    </g>);
    case 6: return (<g>
      <Sawah phase="hujan" scroll={260} frame={g} red={0} variant="petak" />
      <Rain frame={g} amt={0.9} seed={6} />
      <Figure who="rasyid" x={148} ground={1506} scale={1.06} dir={1} frame={g}
        nod={6 + seg(local, dur * 0.55, dur) * 9} />
      <MakPlant x={566} ground={1566} scale={1.46} dir={-1} frame={g} local={local} talk={talk} nod={38} phaseOff={0.18} />
      {rainFront(0.85, 7)}
    </g>);
    case 7: { const scroll = local * 13.5; return (<g>
      <Sawah phase="hujan" scroll={scroll} frame={g} red={0} horizon={660} />
      <Rain frame={g} amt={1} seed={7} />
      <Figure who="rasyid" x={492} ground={1436} scale={1.04} dir={1} frame={g}
        walkPhase={scroll / 64} runAmt={1} nod={5} handNear={[124, -332]} />
      <Umbrella x={492 + 124 * 1.04} y={1436 - 332 * 1.04} open={0} scale={1.12} tilt={34} frame={g} />
      <Splashes frame={g} y={1420} amt={1} />
      {rainFront(0.95, 8)}
    </g>); }
    case 8: { const open = seg(local, 12, 78); return (<g>
      <Sawah phase="hujan" scroll={320} frame={g} red={0} variant="petak" />
      <Rain frame={g} amt={0.95} seed={8} />
      <Figure who="mak" x={726} ground={1472} scale={1.0} dir={-1} frame={g}
        lean={lerp(68, 9, ease(open))} nod={lerp(30, -11, ease(open))}
        handNear={[lerp(234, 96, ease(open)), lerp(-20, -296, ease(open))]}
        handFar={[lerp(104, 30, ease(open)), lerp(-226, -310, ease(open))]} />
      {open < 0.5 && <Bibit x={726 - 104} y={1472 - 232} scale={0.92} rot={-16} />}
      <Figure who="rasyid" x={376} ground={1452} scale={1.04} dir={1} frame={g}
        nod={-4} handNear={[122, -322]} />
      <Umbrella x={376 + 122 * 1.04} y={1452 - 322 * 1.04} open={open} scale={1.14} tilt={5} frame={g} />
      {/* hujan deras di luar lengkung, kering di bawahnya */}
      <defs><clipPath id="rainL"><rect x={-60} y={-60} width={210} height={2040} /></clipPath>
      <clipPath id="rainR"><rect x={930} y={-60} width={210} height={2040} /></clipPath></defs>
      <g clipPath="url(#rainL)"><Rain frame={g} amt={0.95} seed={9} front /></g>
      <g clipPath="url(#rainR)"><Rain frame={g} amt={0.95} seed={10} front /></g>
    </g>); }
    case 9: return (<g>
      <Sawah phase="hujan" scroll={420} frame={g} red={0} variant="irigasi" />
      <Rain frame={g} amt={0.85} seed={9} />
      <Figure who="mak" x={612} ground={1472} scale={0.98} dir={1} frame={g}
        lean={10} nod={-6} handNear={[70, -300]} handFar={[24, -312]} />
      <Figure who="rasyid" x={330} ground={1452} scale={1.04} dir={1} frame={g}
        nod={-5} handNear={[122, -322]} />
      <Umbrella x={330 + 122 * 1.04} y={1452 - 322 * 1.04} open={1} scale={1.12} tilt={5} frame={g} />
      <Figure who="teungku" x={876} ground={1396} scale={1.02} dir={-1} frame={g} talk={talk}
        nod={2} handNear={[164, -452 + Math.sin(t * 1.8) * 6]} />
      {rainFront(0.8, 11)}
    </g>);
    case 10: return (<g>
      <Sawah phase="hujan" scroll={480} frame={g} red={0} variant="petak" />
      <Rain frame={g} amt={0.85} seed={10} />
      <Figure who="teungku" x={946} ground={1526} scale={1.06} dir={-1} frame={g}
        nod={0} handNear={[30, -252 - seg(local, 10, dur) * 40]} />
      <Figure who="rasyid" x={452} ground={1606} scale={1.56} dir={1} frame={g} talk={talk}
        nod={Math.sin(t * 3) * 3.4} handNear={[104, -336]} />
      <Umbrella x={452 + 104 * 1.56} y={1606 - 336 * 1.56} open={1} scale={1.2} tilt={4} frame={g} />
      {rainFront(0.75, 12)}
    </g>);
    case 11: return (<g>
      <Sawah phase="hujan" scroll={540} frame={g} red={0} variant="irigasi" />
      <Rain frame={g} amt={0.62} seed={11} />
      <Figure who="rasyid" x={196} ground={1486} scale={0.92} dir={1} frame={g}
        nod={Math.sin(t * 3.4) * 4.4} handNear={[122, -322]} />
      <Umbrella x={196 + 122 * 0.92} y={1486 - 322 * 0.92} open={1} scale={0.86} tilt={5} frame={g} />
      <Figure who="mak" x={404} ground={1496} scale={0.86} dir={1} frame={g}
        lean={12} nod={13} handNear={[64, -306]} />
      <Figure who="teungku" x={758} ground={1572} scale={1.34} dir={-1} frame={g} talk={talk} nod={3}
        handNear={[76, -318]} handFar={[-46, -330]} />
      {rainFront(0.55, 13)}
    </g>);
    case 12: return (<g>
      <Sawah phase="sore" scroll={620} frame={g} red={0.04} variant="petak" />
      <Rain frame={g} amt={0.34} seed={12} />
      {/* genangan luas: layar bayangan — pantulan terbalik Rasyid+Mak+
          payung terbuka di permukaan air, bergelombang riak (Kelir #5).
          Clip di grup LUAR supaya tidak ikut transform pantulan. */}
      <ellipse cx={540} cy={1618} rx={560} ry={196} fill="#5f7a6e" opacity={0.82} />
      <ellipse cx={540} cy={1606} rx={500} ry={168} fill="#7d9a8c" opacity={0.55} />
      <ellipse cx={540} cy={1618} rx={560} ry={196} fill="none" stroke="#d8e2da" strokeWidth={4} opacity={0.5} />
      <defs><clipPath id="puddle"><ellipse cx={540} cy={1618} rx={552} ry={188} /></clipPath>
      <filter id="reflWave" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves={2} seed={7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={17} />
        <feGaussianBlur stdDeviation={1.6} />
      </filter></defs>
      <g clipPath="url(#puddle)">
        <g opacity={0.88} filter="url(#reflWave)"
          transform={`translate(${Math.sin(t * 1.4) * 6} 2186) scale(1 -0.55)`}>
          <Figure who="mak" x={752} ground={1356} scale={0.8} dir={-1} frame={g}
            lean={68} nod={26} handNear={[234, -20]} handFar={[104, -226]} />
          <Figure who="rasyid" x={398} ground={1336} scale={0.84} dir={1} frame={g} handNear={[122, -322]} />
          <Umbrella x={398 + 122 * 0.84} y={1336 - 322 * 0.84} open={1} scale={0.98} tilt={5} frame={g} />
        </g>
        {/* kilau langit + riak horizontal di atas pantulan */}
        {Array.from({length: 16}, (_, i) => {
          const r = srand(i * 37 + 43);
          const yy = 1468 + r() * 300;
          return <rect key={i} x={70 + r() * 820} y={yy} width={52 + r() * 130} height={4.4} rx={2.4}
            fill="#e6efe8" opacity={0.13 + r() * 0.2} />;
        })}
      </g>
      {Array.from({length: 22}, (_, i) => {
        const r = srand(i * 43 + 21);
        const ph = mod(g * 0.035 + r(), 1);
        return <ellipse key={i} cx={90 + r() * 900} cy={1490 + r() * 240} rx={5 + ph * 30} ry={2 + ph * 7}
          fill="none" stroke="#e2ece4" strokeWidth={2.4} opacity={0.6 * (1 - ph)} />;
      })}
      <MakPlant x={752} ground={1356} scale={0.8} dir={-1} frame={g} local={local} nod={26} phaseOff={0.55} />
      <Figure who="rasyid" x={398} ground={1336} scale={0.84} dir={1} frame={g} nod={3} handNear={[122, -322]} />
      <Umbrella x={398 + 122 * 0.84} y={1336 - 322 * 0.84} open={1} scale={0.98} tilt={5} frame={g} />
      {rainFront(0.3, 14)}
    </g>);
    case 13: { const redSpread = seg(local, 8, dur - 14);
      const handIn = seg(local, 6, 52) - seg(local, dur - 46, dur - 8);
      return (<g>
      <Sawah phase="sore" scroll={700} frame={g} red={0.1} variant="petak" />
      <Rain frame={g} amt={0.26} seed={13} />
      <defs>
        <clipPath id="leafClip"><path d="M 318 1652 Q 420 1080 792 536 Q 838 486 862 466
          Q 792 806 648 1196 Q 526 1524 410 1696 Q 344 1702 318 1652 Z" /></clipPath>
        <linearGradient id="leafRed" x1="0.15" y1="1" x2="0.95" y2="0">
          <stop offset={Math.max(0, 0.92 - redSpread * 0.72)} stopColor="#3f9e4d" />
          <stop offset={Math.min(1, 1.02 - redSpread * 0.72)} stopColor="#a83a2c" />
          <stop offset="1" stopColor="#8e2f24" />
        </linearGradient>
      </defs>
      <g clipPath="url(#leafClip)">
        <rect x={120} y={380} width={860} height={1380} fill="url(#leafRed)" />
        {Array.from({length: 13}, (_, i) => {
          const bx = 392 + i * 33, by = 1540 - i * 82;
          return (
            <g key={i} fill="none" strokeLinecap="round">
              <path d={`M ${bx} ${by} Q ${bx + 96} ${by - 66} ${bx + 168} ${by - 158}`}
                stroke="#1e4d28" strokeWidth={4.4} opacity={0.5} />
              <path d={`M ${bx} ${by} Q ${bx - 52} ${by - 40} ${bx - 78} ${by - 104}`}
                stroke="#2c6b3a" strokeWidth={3.6} opacity={0.45} />
            </g>
          );
        })}
        <path d="M 340 1620 Q 500 1080 844 492" fill="none" stroke="#d8ecc8" strokeWidth={8} opacity={0.7} strokeLinecap="round" />
        <path d="M 368 1640 Q 526 1104 852 512" fill="none" stroke="#1e4d28" strokeWidth={4} opacity={0.4} strokeLinecap="round" />
        {Array.from({length: 16}, (_, i) => {
          const r = srand(i * 29 + 31);
          const px = 330 + r() * 420, py = 620 + r() * 820;
          return <g key={i}><circle cx={px} cy={py} r={9 + r() * 10} fill="#dcebe8" opacity={0.55} />
            <circle cx={px - 4} cy={py - 5} r={3.4} fill="#ffffff" opacity={0.85} /></g>;
        })}
      </g>
      <path d="M 318 1652 Q 420 1080 792 536 Q 838 486 862 466 Q 792 806 648 1196 Q 526 1524 410 1696"
        fill="none" stroke="#e6f0dc" strokeWidth={5} opacity={0.6} strokeLinecap="round" />
      {/* tangan Mak masuk menyentuh daun lalu menarik diri */}
      <g transform={`translate(${lerp(330, 0, ease(Math.max(0, Math.min(1, handIn))))} 0)`}>
        <path fill="#0d1417" d={limb([1180, 1240], [902, 1052], 52, 38)} />
        <path fill="#07090b" d={limb([902, 1052], [742, 952], 30, 20)} />
        <circle cx={736} cy={948} r={34} fill="#07090b" />
        {[0, 1, 2].map(i => (
          <path key={i} d={`M ${716 - i * 6} ${928 + i * 17} Q ${676 - i * 8} ${916 + i * 19} ${648 - i * 10} ${928 + i * 20}`}
            fill="none" stroke="#07090b" strokeWidth={15} strokeLinecap="round" />
        ))}
        <path d="M 902 1018 Q 830 948 752 916" fill="none" stroke="#e8e4d2" strokeWidth={4} opacity={0.5} strokeLinecap="round" />
      </g>
      {rainFront(0.22, 15)}
    </g>); }
    case 14: return (<g>
      <Sawah phase="sore" scroll={760} frame={g} red={0.16} variant="petak" />
      <Rain frame={g} amt={0.2} seed={14} />
      <Figure who="rasyid" x={176} ground={1516} scale={1.06} dir={1} frame={g}
        lean={20} nod={10 - seg(local, 20, 70) * 8} />
      <Figure who="mak" x={586} ground={1586} scale={1.5} dir={-1} frame={g} talk={talk}
        lean={14} nod={9} handNear={[214, -306]} handFar={[70, -330]} />
      {/* daun memerah di tangan Mak */}
      <g transform={`translate(${586 - 214 * 1.5} ${1586 - 306 * 1.5}) rotate(-32)`}>
        <path fill="#37934a" d="M 0 0 Q 26 -150 8 -300 Q 66 -160 44 6 Q 20 26 0 0 Z" />
        <path fill="#a83a2c" d="M 8 -300 Q 40 -212 46 -120 Q 26 -160 12 -196 Q 6 -252 8 -300 Z" />
        <path d="M 6 -6 Q 20 -150 10 -292" fill="none" stroke="#d8ecc8" strokeWidth={4} opacity={0.7} />
      </g>
      {rainFront(0.18, 16)}
    </g>);
    case 15: return (<g>
      <GridSawah phase="kelabu" frame={g} red={lerp(0.22, 0.66, ease(pr))} />
      <path d="M -60 1506 Q 540 1456 1140 1500 L 1140 1586 Q 540 1540 -60 1590 Z" fill="#403322" />
      <Figure who="rasyid" x={428} ground={1518} scale={0.64} dir={1} frame={g} nod={5} />
      <Figure who="mak" x={618} ground={1526} scale={0.6} dir={-1} frame={g}
        nod={8} handNear={[58, -428]} handFar={[30, -330]} />
    </g>);
    case 16: return (<g>
      <Lumbung frame={g} />
      <Rat x={648} y={986} scale={0.54} frame={g} />
      <Figure who="rasyid" x={216 - seg(local, dur * 0.4, dur) * 26} ground={1466} scale={1.04} dir={1}
        frame={g} nod={-6} handNear={[188, -468]} handFar={[10, -300]} />
    </g>);
    case 17: return (<g>
      <Gubuk phase="kelabu" frame={g} waterRise={lerp(0.14, 0.96, ease(pr))} />
      <line x1={884} y1={700} x2={884} y2={792} stroke="#171208" strokeWidth={7} strokeLinecap="round" />
      <Caping x={884} y={884} scale={0.88} rot={-4} rim="#e2e6da" />
      <Rain frame={g} amt={0.16} seed={17} />
    </g>);
    case 18: return (<g>
      <Sawah phase="kelabu" scroll={860} frame={g} red={0.62} variant="irigasi" />
      <Figure who="teungku" x={768} ground={1446} scale={1.04} dir={-1} frame={g}
        nod={Math.sin(Math.min(1, Math.max(0, (pr - 0.45) / 0.4)) * Math.PI) * 11} />
      <Figure who="rasyid" x={356} ground={1456} scale={1.04} dir={1} frame={g} talk={talk}
        nod={13} handNear={[108, -212]} />
      <Umbrella x={356 + 108 * 1.04} y={1456 - 212 * 1.04} open={0} scale={1.1} tilt={17} frame={g} />
    </g>);
    case 19: return (<g>
      <Sawah phase="kelabu" scroll={920} frame={g} red={0.66} variant="irigasi" />
      <Figure who="rasyid" x={186} ground={1506} scale={0.96} dir={1} frame={g}
        nod={-7 + seg(local, dur * 0.35, dur * 0.7) * 15} />
      <Figure who="mak" x={382} ground={1516} scale={0.88} dir={1} frame={g}
        nod={11} handNear={[58, -428]} />
      <Figure who="teungku" x={752} ground={1572} scale={1.34} dir={-1} frame={g} talk={talk} nod={3}
        handNear={[76, -318]} handFar={[-46, -330]} />
    </g>);
    case 20: return (<g>
      <g transform={`translate(${-pr * 46} 0)`}>
        <Sawah phase="sore" scroll={980 + pr * 60} frame={g} red={0.68} variant="irigasi" />
      </g>
      <Figure who="rasyid" x={346} ground={1456} scale={1.04} dir={1} frame={g}
        nod={-4 + seg(local, dur * 0.5, dur * 0.85) * 12} />
      <Figure who="teungku" x={772} ground={1446} scale={1.04} dir={-1} frame={g} talk={talk}
        nod={2} handNear={[196, -424 + Math.sin(t * 1.6) * 5]} />
    </g>);
    case 21: { const release = seg(local, dur * 0.52, dur * 0.78); return (<g>
      <Sawah phase="sore" scroll={1040} frame={g} red={0.68} variant="irigasi" />
      <rect x={-60} y={-60} width={1200} height={2040} fill="#1c1a14" opacity={0.34} />
      <Figure who="mak" x={934} ground={1436} scale={0.72} dir={-1} frame={g}
        nod={9} handNear={[120, lerp(-452, -318, seg(local, dur * 0.3, dur * 0.75))]} opacity={0.94} />
      {/* lengan Teungku (jubah) dari kanan, melepas sesudah serah-terima */}
      <g transform={`translate(${release * 300} ${release * 66})`} opacity={1 - release * 0.25}>
        <path fill="#11151a" d={limb([1180, 1150], [880, 1046], 58, 42)} />
        <path fill="#07090b" d={limb([880, 1046], [706, 1006], 32, 22)} />
        <circle cx={700} cy={1004} r={36} fill="#07090b" />
        {[0, 1, 2].map(i => (
          <path key={i} d={`M ${684} ${976 + i * 24} Q ${648} ${968 + i * 26} ${622} ${982 + i * 26}`}
            fill="none" stroke="#07090b" strokeWidth={16} strokeLinecap="round" />
        ))}
        <path d="M 880 1012 Q 800 962 716 966" fill="none" stroke="#e8e4d2" strokeWidth={4.4} opacity={0.5} strokeLinecap="round" />
      </g>
      <Wadah x={540} y={1024} scale={1.72} full={1} />
      {/* lengan Rasyid (jaket) dari kiri menerima, satu wadah frame-exact */}
      <g>
        <path fill="#10181c" d={limb([-100, 1180], [206, 1066], 56, 42)} />
        <path fill="#07090b" d={limb([206, 1066], [382, 1012], 31, 21)} />
        <circle cx={388} cy={1010} r={35} fill="#07090b" />
        {[0, 1, 2].map(i => (
          <path key={i} d={`M ${404} ${982 + i * 24} Q ${440} ${974 + i * 26} ${466} ${988 + i * 26}`}
            fill="none" stroke="#07090b" strokeWidth={16} strokeLinecap="round" />
        ))}
        <path d="M 206 1032 Q 292 974 376 972" fill="none" stroke="#e6f0ea" strokeWidth={4.4} opacity={0.55} strokeLinecap="round" />
      </g>
    </g>); }
    case 22: { const scroll = local * 6.2; return (<g>
      <Sawah phase="dini" scroll={scroll + 1400} frame={g} red={0.72} />
      <Rain frame={g} amt={1} seed={22} />
      {/* caping dipegang tepi kanan oleh tangan jauh (jari melilit rim),
          wadah menggantung tali anyaman dari pergelangan yang sama */}
      <Caping x={255} y={1065} scale={0.78} rot={28} rim="#b9d2e8" />
      <path d="M 357 1146 Q 330 1090 268 1068" fill="none" stroke="#6e6248" strokeWidth={6}
        strokeLinecap="round" opacity={0.9} />
      <Figure who="rasyid" x={484} ground={1456} scale={1.06} dir={1} frame={g}
        walkPhase={scroll / 56} walkAmt={1} nod={12} handNear={[120, -326]} handFar={[-120, -292]} />
      <Umbrella x={484 + 120 * 1.06} y={1456 - 326 * 1.06} open={0} scale={1.14} tilt={23} frame={g} rim="#b9d2e8" />
      <path d="M 357 1152 L 338 1216 M 357 1152 L 372 1216" stroke="#57492c" strokeWidth={6} strokeLinecap="round" />
      <Wadah x={352} y={1268} scale={0.68} full={1} />
      <Splashes frame={g} y={1446} amt={0.9} />
      {rainFront(0.95, 23)}
    </g>); }
    case 23: {
      const p1 = ease(seg(local, 4, dur * 0.34));
      const capP = ease(seg(local, dur * 0.44, dur * 0.64));
      const p3 = seg(local, dur * 0.7, dur * 0.98);
      const umbX = lerp(548, 648, p1), umbY = lerp(1116, 1236, p1);
      const capX = lerp(255, 648, capP), capY = lerp(1065, 1406, capP);
      const capS = lerp(0.78, 0.92, capP), capRot = lerp(28, -3, capP);
      // titik genggaman bergeser mengelilingi rim caping: tepi kanan saat
      // dibawa -> tepi atas -> tepi kiri saat diletakkan di tanah
      const gripAng = lerp(0.55, Math.PI - 0.3, capP);
      const grip: Pt = [capX + Math.cos(gripAng) * 158 * capS, capY + Math.sin(gripAng) * 62 * capS];
      const toLocal = (w: Pt): Pt => [(w[0] - 420) / 1.04, (w[1] - 1456) / 1.04];
      const transfer = ease(seg(local, dur * 0.36, dur * 0.46));
      const release = ease(seg(local, dur * 0.66, dur * 0.73));
      const scatterHand: Pt = [150 + Math.sin(p3 * Math.PI * 3) * 56, -268 + Math.cos(p3 * Math.PI * 3) * 30];
      const nearHand: Pt = release > 0
        ? [lerp(toLocal(grip)[0], scatterHand[0], release), lerp(toLocal(grip)[1], scatterHand[1], release)]
        : transfer > 0
        ? [lerp(toLocal([648, 1236])[0], toLocal(grip)[0], transfer),
           lerp(toLocal([648, 1236])[1], toLocal(grip)[1], transfer)]
        : toLocal([umbX, umbY]);
      // tangan jauh: pegang caping -> lepas ke tali wadah menggantung
      const farHand: Pt = transfer > 0
        ? [lerp(toLocal([357, 1146])[0], -65, transfer), lerp(toLocal([357, 1146])[1], -294, transfer)]
        : toLocal([357, 1146]);
      const lean = release > 0 ? lerp(70, 38, release) : lerp(38, 70, Math.max(p1 * 0.4, capP));
      const wadahHang: Pt = [352, 1268];
      const wadahScatter: Pt = [420 + scatterHand[0] * 1.04 - 52, 1456 + scatterHand[1] * 1.04 + 52];
      const wadahPos: Pt = [lerp(wadahHang[0], wadahScatter[0], release),
                            lerp(wadahHang[1], wadahScatter[1], release)];
      return (<g>
      <Sawah phase="dini" scroll={1900} frame={g} red={0.78} variant="petak" />
      <Rain frame={g} amt={0.95} seed={23} />
      {capP < 1 && <Caping x={capX} y={capY} scale={capS} rot={capRot} rim="#b9d2e8" />}
      {capP < 1 && (
        <path d={`M ${grip[0]} ${grip[1]} Q ${(grip[0] + capX) / 2} ${(grip[1] + capY) / 2 - 26} ${capX} ${capY - 30 * capS}`}
          fill="none" stroke="#6e6248" strokeWidth={6} strokeLinecap="round" opacity={0.9} />
      )}
      <Figure who="rasyid" x={420} ground={1456} scale={1.04} dir={1} frame={g}
        lean={lean} nod={16} handNear={nearHand} handFar={farHand} />
      <Umbrella x={umbX} y={umbY} open={0} scale={1.1} tilt={lerp(20, 5, p1)} frame={g} rim="#b9d2e8" gripHand={p1 < 0.98} />
      {capP >= 1 && <Caping x={648} y={1406} scale={0.92} rot={-3} rim="#b9d2e8" />}
      {release < 1 && (
        <path d={`M ${420 + farHand[0] * 1.04} ${1456 + farHand[1] * 1.04 + 6} L ${wadahPos[0] - 14} ${wadahPos[1] - 52}
                  M ${420 + farHand[0] * 1.04} ${1456 + farHand[1] * 1.04 + 6} L ${wadahPos[0] + 20} ${wadahPos[1] - 52}`}
          stroke="#57492c" strokeWidth={6} strokeLinecap="round" opacity={1 - release} />
      )}
      <Wadah x={wadahPos[0]} y={wadahPos[1]} scale={0.68}
        rot={release > 0 ? -34 * Math.sin(p3 * Math.PI) * release : 0} full={1 - p3 * 0.92} />
      {/* lingkaran beras kuning ditabur melingkar */}
      {Array.from({length: 64}, (_, i) => {
        if (i / 64 > p3) return null;
        const a = (i / 64) * Math.PI * 2;
        const r = srand(i * 19 + 41);
        return <ellipse key={i} cx={648 + Math.cos(a) * (238 + r() * 26)}
          cy={1448 + Math.sin(a) * (50 + r() * 10)} rx={8} ry={3.6}
          fill={i % 3 ? '#e8c85a' : '#f2d878'} opacity={0.95} />;
      })}
      {p3 > 0 && p3 < 1 && Array.from({length: 18}, (_, i) => {
        const r = srand(i * 27 + 51);
        const ph = mod(g * 0.06 + r(), 1);
        return <circle key={i} cx={560 + r() * 220} cy={1180 + ph * 240} r={3.6}
          fill="#f2d878" opacity={0.9 * (1 - ph)} />;
      })}
      {rainFront(0.9, 24)}
    </g>); }
    case 24: { const turn = Math.sin(Math.min(1, Math.max(0, (pr - 0.3) / 0.55)) * Math.PI); return (<g>
      <Sawah phase="dini" scroll={2100} frame={g} red={0.8} variant="irigasi" />
      <Rain frame={g} amt={0.95} seed={24} />
      <Umbrella x={918} y={1210} open={0} scale={0.74} tilt={5} frame={g} rim="#b9d2e8" gripHand={false} />
      <Caping x={918} y={1396} scale={0.62} rot={-3} rim="#b9d2e8" />
      <Figure who="rasyid" x={486} ground={1626} scale={1.62} dir={1} frame={g} talk={talk}
        nod={8 - turn * 19} handNear={[152, -336]} fistNear />
      {rainFront(0.95, 25)}
    </g>); }
    case 25: return (<g>
      <Sawah phase="dini" scroll={2300} frame={g} red={0.84} variant="irigasi" horizon={700} />
      <rect x={-60} y={-60} width={1200} height={2040} fill="#e8dec6" opacity={pr * 0.22} />
      <ellipse cx={840} cy={680} rx={620} ry={340} fill="url(#fog-dini)" opacity={pr * 0.85} filter="url(#soft10)" />
      <Rain frame={g} amt={lerp(0.8, 0.04, ease(pr))} seed={25} />
      <Umbrella x={826} y={1186} open={0} scale={0.76} tilt={5} frame={g} rim="#cfe0ea" gripHand={false} />
      <Caping x={826} y={1376} scale={0.64} rot={-3} rim="#cfe0ea" />
      <Figure who="rasyid" x={296} ground={1416} scale={0.74} dir={1} frame={g}
        nod={7} handNear={[138, -330]} fistNear />
      {rainFront(lerp(0.75, 0.03, ease(pr)), 26)}
    </g>);
    case 26: return (<g>
      <GridSawah phase="fajar" frame={g} red={1} />
      <path d="M -60 1506 Q 540 1456 1140 1500 L 1140 1586 Q 540 1540 -60 1590 Z" fill="#4e3d2a" />
      <Figure who="rasyid" x={386} ground={1518} scale={0.62} dir={1} frame={g} nod={6} />
      <Figure who="mak" x={548} ground={1526} scale={0.58} dir={1} frame={g}
        nod={9} handNear={[58, -428]} />
      <Figure who="teungku" x={700} ground={1520} scale={0.62} dir={1} frame={g} nod={4} />
    </g>);
    case 27: { const umbOpen = seg(local, 48, 80); return (<g>
      <Sawah phase="fajar" scroll={2600} frame={g} red={1} variant="petak" horizon={700} />
      {/* lingkaran padi hijau segar BESAR tengah frame */}
      <ellipse cx={540} cy={1276} rx={466} ry={176} fill="#274d2c" opacity={0.85} />
      <ellipse cx={540} cy={1268} rx={452} ry={168} fill="#2f8540" />
      <ellipse cx={540} cy={1252} rx={404} ry={142} fill="#3c9c4e" />
      {Array.from({length: 26}, (_, i) => {
        const r = srand(i * 53 + 97);
        const a = r() * Math.PI * 2, rad = Math.sqrt(r());
        return <ellipse key={i} cx={540 + Math.cos(a) * rad * 396} cy={1258 + Math.sin(a) * rad * 132}
          rx={34 + r() * 64} ry={8 + r() * 10} fill={i % 2 ? '#2a7538' : '#4cae5c'} opacity={0.4} />;
      })}
      {Array.from({length: 14}, (_, i) => {
        const r = srand(i * 67 + 103);
        return <ellipse key={i} cx={190 + r() * 700} cy={1180 + r() * 170} rx={30 + r() * 52} ry={6}
          fill="#cfe4d2" opacity={0.16 + r() * 0.14} />;
      })}
      {Array.from({length: 90}, (_, i) => {
        const r = srand(i * 37 + 61);
        const a = r() * Math.PI * 2, rad = Math.sqrt(r());
        const x = 540 + Math.cos(a) * rad * 410, y = 1258 + Math.sin(a) * rad * 138;
        const h = 44 + r() * 52;
        return (
          <g key={i} stroke={i % 3 ? '#5cc468' : '#7ce08a'} strokeWidth={4.4} strokeLinecap="round" fill="none">
            <path d={`M ${x} ${y} Q ${x - 10} ${y - h * 0.6} ${x - 18} ${y - h}`} />
            <path d={`M ${x} ${y} Q ${x + 2} ${y - h * 0.7} ${x + 4} ${y - h * 1.14}`} />
            <path d={`M ${x} ${y} Q ${x + 12} ${y - h * 0.6} ${x + 20} ${y - h * 0.9}`} />
          </g>
        );
      })}
      {/* lingkaran beras kuning di tepi */}
      {Array.from({length: 72}, (_, i) => {
        const a = (i / 72) * Math.PI * 2;
        const r = srand(i * 19 + 71);
        return <ellipse key={i} cx={540 + Math.cos(a) * (452 + r() * 22)}
          cy={1268 + Math.sin(a) * (168 + r() * 10)} rx={9} ry={4}
          fill={i % 3 ? '#e8c85a' : '#f2d878'} />;
      })}
      <line x1={540} y1={1160} x2={540} y2={1346} stroke="#0a0d0f" strokeWidth={13} strokeLinecap="round" />
      <Caping x={540} y={1296} scale={0.78} rot={-3} rim="#f2ecd8" />
      <Umbrella x={540} y={1160} open={umbOpen} scale={1.28} tilt={3} frame={g} rim="#f2ecd8" gripHand={false} />
      <Figure who="rasyid" x={152} ground={1466} scale={0.56} dir={1} frame={g} nod={5} opacity={0.96} />
      <Figure who="mak" x={928} ground={1472} scale={0.54} dir={-1} frame={g}
        nod={8} handNear={[58, -428]} opacity={0.96} />
    </g>); }
    case 28: return (<g>
      <Sawah phase="fajar" scroll={2800} frame={g} red={1} horizon={740} />
      {/* bookend Shot 1: komposisi pematang sama, isi berubah */}
      <ellipse cx={452} cy={1328} rx={348} ry={122} fill="#2f8540" />
      <ellipse cx={452} cy={1316} rx={308} ry={104} fill="#3c9c4e" />
      {Array.from({length: 56}, (_, i) => {
        const r = srand(i * 41 + 81);
        const a = r() * Math.PI * 2, rad = Math.sqrt(r());
        const x = 452 + Math.cos(a) * rad * 308, y = 1320 + Math.sin(a) * rad * 100;
        const h = 36 + r() * 42;
        return <path key={i} d={`M ${x} ${y} Q ${x + 3} ${y - h * 0.7} ${x + 5} ${y - h}`}
          fill="none" stroke="#5cc468" strokeWidth={4.2} strokeLinecap="round" />;
      })}
      {Array.from({length: 56}, (_, i) => {
        const a = (i / 56) * Math.PI * 2;
        return <ellipse key={i} cx={452 + Math.cos(a) * 352} cy={1328 + Math.sin(a) * 124}
          rx={8} ry={3.6} fill="#e8c85a" />;
      })}
      <line x1={452} y1={1196} x2={452} y2={1366} stroke="#0a0d0f" strokeWidth={12} strokeLinecap="round" />
      <Caping x={452} y={1344} scale={0.72} rot={-3} rim="#f2ecd8" />
      <Umbrella x={452} y={1196} open={1} scale={1.14} tilt={3} frame={g} rim="#f2ecd8" gripHand={false} />
      <Figure who="rasyid" x={828} ground={1446} scale={0.6} dir={-1} frame={g} nod={6} />
      <Figure who="mak" x={936} ground={1454} scale={0.57} dir={-1} frame={g}
        nod={9} handNear={[58, -428]} />
      <Figure who="teungku" x={1032} ground={1448} scale={0.6} dir={-1} frame={g} nod={4} />
    </g>);
    default: return <g />;
  }
};

/* kamera: rotasi skala — tidak ada 2 shot berurutan skala+sudut sama */
const CAM: Record<number, {s: number; ox: number; oy: number; push: number}> = {
  1: {s: 1.0, ox: 540, oy: 1080, push: 0.02}, 2: {s: 1.12, ox: 520, oy: 1100, push: 0.03},
  3: {s: 1.08, ox: 540, oy: 1120, push: 0.04}, 4: {s: 1.22, ox: 540, oy: 920, push: 0.07},
  5: {s: 1.18, ox: 460, oy: 1020, push: 0.03}, 6: {s: 1.14, ox: 580, oy: 1040, push: 0.03},
  7: {s: 0.94, ox: 540, oy: 980, push: 0.04}, 8: {s: 1.1, ox: 540, oy: 1080, push: 0.06},
  9: {s: 1.04, ox: 540, oy: 1100, push: 0.03}, 10: {s: 1.2, ox: 500, oy: 1000, push: 0.03},
  11: {s: 1.16, ox: 700, oy: 1020, push: 0.03}, 12: {s: 1.02, ox: 540, oy: 1160, push: 0.05},
  13: {s: 1.18, ox: 560, oy: 1040, push: 0.07}, 14: {s: 1.16, ox: 560, oy: 1020, push: 0.03},
  15: {s: 1.0, ox: 540, oy: 1080, push: -0.05}, 16: {s: 1.1, ox: 540, oy: 1100, push: 0.04},
  17: {s: 1.14, ox: 560, oy: 1140, push: 0.03}, 18: {s: 1.08, ox: 540, oy: 1100, push: 0.03},
  19: {s: 1.18, ox: 700, oy: 1020, push: 0.03}, 20: {s: 1.06, ox: 560, oy: 1100, push: 0.03},
  21: {s: 1.2, ox: 540, oy: 1040, push: 0.06}, 22: {s: 1.12, ox: 520, oy: 1100, push: 0.03},
  23: {s: 1.12, ox: 560, oy: 1120, push: 0.06}, 24: {s: 1.22, ox: 520, oy: 1000, push: 0.02},
  25: {s: 0.98, ox: 540, oy: 1080, push: 0.01}, 26: {s: 1.0, ox: 540, oy: 1080, push: -0.05},
  27: {s: 1.14, ox: 540, oy: 1080, push: 0.05}, 28: {s: 1.0, ox: 540, oy: 1080, push: -0.04},
};

const Shot: React.FC<{ln: number; g: number}> = ({ln, g}) => {
  const cfg = CAM[ln];
  const local = g - shotStart(ln);
  const dur = shotEnd(ln) - shotStart(ln);
  const push = 1 + seg(local, 0, dur) * cfg.push;
  const hush = ln === 25 ? seg(g, EVENTS.hush_start, EVENTS.hush_start + 18) * 0.35 : 0;
  return (
    <AbsoluteFill style={{background: '#10161a', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${cfg.s * push})`,
                   transformOrigin: `${cfg.ox}px ${cfg.oy}px`}}>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <Scene ln={ln} g={g} />
          {/* foreground blur dilewati kamera */}
          <defs><filter id="fgBlur"><feGaussianBlur stdDeviation={9} /></filter>
          <radialGradient id="vig2" cx="50%" cy="46%" r="78%">
            <stop offset="56%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#000" stopOpacity={0.46} />
          </radialGradient></defs>
          <g filter="url(#fgBlur)" opacity={0.75}>
            <circle cx={-120} cy={110} r={150} fill="#06090b" opacity={0.36} />
            <circle cx={1190} cy={70} r={124} fill="#06090b" opacity={0.5} />
          </g>
          <ellipse cx={540} cy={1960} rx={840} ry={230} fill="#000" opacity={0.26} filter="url(#fgBlur)" />
          <rect x={0} y={0} width={1080} height={1920} fill="url(#vig2)" />
        </svg>
      </div>
      {hush > 0 && <AbsoluteFill style={{background: '#05080e', opacity: hush}} />}
    </AbsoluteFill>
  );
};

const Subtitles: React.FC<{g: number}> = ({g}) => {
  const sub = SUBS.find(s => g >= s.from && g < s.from + s.duration);
  if (!sub) return null;
  const isDialog = sub.speaker !== 'NARATOR';
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 118, display: 'flex',
                 flexDirection: 'column', alignItems: 'center', gap: 6, padding: '0 64px'}}>
      {isDialog && (
        <div style={{fontFamily: 'Georgia, serif', fontSize: 30, letterSpacing: 5, color: '#e8c85a',
                     textShadow: '0 2px 10px #000'}}>{sub.speaker}</div>
      )}
      <div style={{fontFamily: 'Georgia, serif', fontWeight: 'bold', fontSize: 47, lineHeight: 1.28,
                   textAlign: 'center', whiteSpace: 'pre-line',
                   color: isDialog ? '#ffd968' : '#f4f6ee',
                   textShadow: '0 3px 0 #000, 0 0 22px rgba(0,0,0,0.9)'}}>{sub.text}</div>
    </div>
  );
};

export const PayungVideo: React.FC = () => {
  const g = useCurrentFrame();
  let ln = 28;
  for (let i = 1; i <= 28; i++) if (g >= shotStart(i) && g < shotEnd(i)) { ln = i; break; }
  const endcard = seg(g, EVENTS.endcard + 6, EVENTS.endcard + 32);
  return (
    <AbsoluteFill style={{background: '#10161a'}}>
      <Shot ln={ln} g={g} />
      {endcard < 0.5 && (
        <div style={{position: 'absolute', top: 54, left: 0, right: 0, textAlign: 'center',
                     fontFamily: 'Georgia, serif', fontSize: 31, letterSpacing: 6,
                     color: 'rgba(244,246,238,0.92)', textShadow: '0 2px 12px #000'}}>
          JANGAN MEMBAWA PAYUNG KE SAWAH
        </div>
      )}
      <Subtitles g={g} />
      {endcard > 0 && (
        <AbsoluteFill style={{background: `rgba(8,12,10,${endcard * 0.9})`, display: 'flex',
                              flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30}}>
          <div style={{fontFamily: 'Georgia, serif', fontWeight: 'bold', fontSize: 62, lineHeight: 1.3,
                       textAlign: 'center', color: '#f4f6ee', padding: '0 90px'}}>
            JANGAN MEMBAWA<br />PAYUNG KE SAWAH
          </div>
          <div style={{fontFamily: 'Georgia, serif', fontSize: 38, letterSpacing: 8, color: '#e8c85a'}}>— TAMAT —</div>
          <div style={{fontFamily: 'Georgia, serif', fontSize: 36, color: '#d8e2da', textAlign: 'center', padding: '0 90px'}}>
            Follow Siluet Malam Stories — satu video, satu larangan
          </div>
          <div style={{fontFamily: 'Georgia, serif', fontSize: 32, color: '#a8bcae', textAlign: 'center', padding: '0 90px'}}>
            Kirim ke teman yang berani melanggar pantangan kampung.
          </div>
        </AbsoluteFill>
      )}
      <Audio src={staticFile('assets/mix.wav')} />
    </AbsoluteFill>
  );
};
