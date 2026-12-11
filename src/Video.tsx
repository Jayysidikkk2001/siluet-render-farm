import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {STARTS, DURS, EVENTS, TOTAL_FRAMES} from './timing';

/* BECAK — JANGAN ANTAR FARIDA KE PEREMPATAN ITU — TAMAT (27 baris, 5035 frame)
   R82: dunia 2,5D berlapis (parallax, atmosfer, volumetrik, pantulan aspal
   basah, partikel, vignette, foreground dilewati kamera) + siluet upgrade
   (rig IK, rim dua lapis, interior volume, gerakan sekunder, bayangan kontak)
   + kepala sinematik bersih (tanpa titik mata/telinga/mulut putih/alis).
   R83 rasa genre: legenda urban lama Kediri 1980-an / urban legend kendaraan
   malam, twist pergantian penarik.
   Mekanik becak: roda berputar sesuai scroll, pedal+kaki sinkron (kaki di
   pedal via IK), tangan nempel setang, bel/lampu/spion/kap konsisten.
   R77: uang satu wujud (tangan Farida b9 -> tangan/saku Karso b10 -> saku). */

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], CL);
const ramp = (f: number, a: number, b: number, c: number, d: number) =>
  interpolate(f, [a, b, c, d], [0, 1, 1, 0], CL);
const srand = (seed: number) => {
  let s = seed * 9301 + 49297;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
};

/* ---------------- rig helpers ---------------- */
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

/* ---------------- kepala sinematik bersih + wajah detail (R82 amendemen) ----------------
   Path profil menghadap kiri (acuan tes v4), di-flip untuk menghadap kanan.
   TANPA detail interior kartun (titik mata/kurva telinga C/mulut putih/coretan
   alis); wajah TIDAK polos: facial planes dari gradasi cahaya hangat di bidang
   wajah + bayangan lembut (rongga mata, tulang alis, jembatan hidung, bibir
   garis bayangan, rahang/dagu, telinga takik ber-rim, helai rambut terpisah).
   Detail = cahaya/bayangan/bentuk, bukan garis interior. */
const HEAD_PATH =
  'M 14 -10 C 20 -28 22 -52 16 -70 C 10 -83 -4 -88 -15 -84 ' +
  'C -24 -81 -28 -74 -28 -66 C -28 -61 -30 -58 -29 -53 ' +
  'C -28 -48 -34 -43 -38 -38 C -39 -34 -35 -31 -29 -31 ' +
  'C -31 -28 -30 -25 -27 -24 C -29 -21 -29 -17 -26 -14 ' +
  'C -24 -9 -16 -6 -7 -6 C 2 -6 9 -8 14 -10 Z';
type Who = 'karso' | 'farida' | 'sardi';
const Head: React.FC<{who: Who; dir: 1 | -1; talk?: number; nod?: number; scale?: number; rim?: string}> =
({who, dir, talk = 0, nod = 0, scale = 1.46, rim = '#e8c98a'}) => {
  const sx = who === 'karso' ? 1.32 : who === 'farida' ? 1.02 : 1.14;
  const sy = who === 'karso' ? 1.04 : who === 'farida' ? 1.0 : 0.97;
  const fill = '#07090c';
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  // intensitas detailing per karakter: Karso tegas, Farida lembut, Sardi tua
  const P = who === 'karso'
    ? {plane: 0.30, socket: 0.62, brow: 0.5, naso: 0.42, lip: 0.34, jaw: 0.18, hair: '#54402a'}
    : who === 'farida'
    ? {plane: 0.26, socket: 0.5, brow: 0.36, naso: 0.16, lip: 0.5, jaw: 0.14, hair: '#4d5568'}
    : {plane: 0.28, socket: 0.66, brow: 0.44, naso: 0.68, lip: 0.3, jaw: 0.16, hair: '#9aa3ad'};
  return (
    <g transform={`scale(${dir * scale} ${scale}) rotate(${nod})`}>
      <g transform={`scale(${-sx} ${sy})`}>
        <defs>
          <clipPath id={`hc${uid}`}><path d={HEAD_PATH} /></clipPath>
          <linearGradient id={`fp${uid}`} x1="-42" y1="0" x2="6" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={rim} stopOpacity={P.plane} />
            <stop offset="0.45" stopColor={rim} stopOpacity={P.plane * 0.34} />
            <stop offset="1" stopColor={rim} stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`hl${uid}`}>
            <stop offset="0" stopColor={rim} stopOpacity="0.85" />
            <stop offset="1" stopColor={rim} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`sh${uid}`}>
            <stop offset="0" stopColor="#000000" stopOpacity="0.9" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path fill={fill} d={HEAD_PATH} />
        <g clipPath={`url(#hc${uid})`}>
          {/* bidang wajah kena cahaya: terang di tepi profil, memudar ke belakang */}
          <rect x={-42} y={-92} width={66} height={92} fill={`url(#fp${uid})`} />
          {/* bidang dahi + pelipis */}
          <ellipse cx={-19} cy={-69} rx={14} ry={9} fill={`url(#hl${uid})`} opacity={0.2} />
          <ellipse cx={-3} cy={-62} rx={9} ry={12} fill={`url(#sh${uid})`} opacity={0.5} />
          {who === 'sardi' && (
            <g fill="none" stroke="#000" strokeLinecap="round">
              {/* garis dahi usia */}
              <path d="M -27 -72 Q -18 -74.5 -9 -72.5" strokeWidth={1.3} opacity={0.34} />
              <path d="M -26 -67.5 Q -18 -69.5 -10 -67.8" strokeWidth={1.2} opacity={0.28} />
            </g>
          )}
          {/* tulang alis bertepi highlight + rongga mata bayangan lembut */}
          <ellipse cx={-20} cy={-59} rx={9} ry={3.2} fill={`url(#hl${uid})`} opacity={P.brow} />
          <ellipse cx={-19} cy={-52.5} rx={8} ry={4.8} fill={`url(#sh${uid})`} opacity={P.socket} />
          <path d="M -26 -50.8 Q -19 -48.9 -12.5 -50.8" fill="none" stroke="#000"
            strokeWidth={1.2} strokeLinecap="round" opacity={0.3} />
          {/* jembatan hidung highlight + bidang sisi hidung + bayangan lubang hidung */}
          <path d="M -29.5 -55 Q -33.5 -46 -36.8 -39.8" fill="none" stroke={rim}
            strokeWidth={1.7} strokeLinecap="round" opacity={0.72} />
          <ellipse cx={-27} cy={-42} rx={6.5} ry={8} fill={`url(#hl${uid})`} opacity={0.18} />
          <path d="M -33.5 -32.8 Q -29.5 -30.9 -26 -32.4" fill="none" stroke="#000"
            strokeWidth={1.7} strokeLinecap="round" opacity={0.6} />
          {/* tulang pipi highlight + cekung pipi + lipatan nasolabial */}
          <ellipse cx={-13} cy={-40} rx={9.5} ry={6} fill={`url(#hl${uid})`} opacity={0.22} />
          <ellipse cx={-6} cy={-27} rx={8} ry={9} fill={`url(#sh${uid})`} opacity={0.42} />
          <path d="M -25.5 -31.5 Q -21.5 -26.5 -20.5 -21.5" fill="none" stroke="#000"
            strokeWidth={1.4} strokeLinecap="round" opacity={P.naso} />
          {/* bibir: garis bayangan + highlight bibir bawah + bayangan dagu */}
          <path d="M -27.2 -22.9 Q -22 -21.9 -18 -22.8" fill="none" stroke="#000"
            strokeWidth={1.6} strokeLinecap="round" opacity={0.72} />
          <path d="M -25.5 -19.3 Q -21.5 -17.6 -17.8 -19.6" fill="none" stroke={rim}
            strokeWidth={1.7} strokeLinecap="round" opacity={P.lip} />
          <ellipse cx={-19} cy={-12.5} rx={7} ry={4} fill={`url(#sh${uid})`} opacity={0.4} />
          {/* rahang: bidang bayangan + tepi rim rahang ke telinga */}
          <path d="M -22 -16 Q -6 -10 8 -16 L 10 -2 L -16 -2 Q -22 -8 -22 -16 Z" fill="#000" opacity={0.34} />
          <path d="M -24.5 -11.8 Q -9 -7.6 5 -13.5" fill="none" stroke={rim}
            strokeWidth={1.9} strokeLinecap="round" opacity={P.jaw} />
          {who === 'karso' && (
            /* bayangan jenggot tipis di rahang */
            <ellipse cx={-12} cy={-13} rx={11} ry={5.5} fill={`url(#sh${uid})`} opacity={0.5} />
          )}
          {/* telinga: takik siluet ber-rim (bidang gelap + tepi helix kena cahaya) */}
          <ellipse cx={3} cy={-44} rx={5.6} ry={8.2} fill="#000" opacity={0.38} />
          <path d="M 4.5 -54 Q 9.5 -48 7.5 -39.5 Q 5.8 -33.5 0.5 -32.8" fill="none" stroke={rim}
            strokeWidth={1.3} strokeLinecap="round" opacity={0.22} />
          <path d="M 3 -50.5 Q 6.2 -45.5 3.6 -39.5" fill="none" stroke="#000"
            strokeWidth={1.5} strokeLinecap="round" opacity={0.55} />
        </g>
        {who === 'karso' && (
          <g>
            {/* rambut pendek belah samping + helai terpisah + cambang */}
            <path fill={fill} d="M 15 -16 C 22 -34 23 -56 16 -71 C 10 -84 -4 -89 -15 -85 C -22 -82 -26 -76 -27 -69 C -16 -77 2 -78 9 -71 C 15 -66 17 -52 14 -38 L 18 -30 L 13 -25 L 17 -19 Z" />
            <g fill="none" stroke={P.hair} strokeLinecap="round">
              <path d="M -20 -79 C -6 -85 8 -81 14.5 -69" strokeWidth={1.7} opacity={0.45} />
              <path d="M -16 -74 C -3 -79 8 -75.5 13.5 -64" strokeWidth={1.5} opacity={0.36} />
              <path d="M -11 -69.5 C 0 -73 8.5 -70.5 12.5 -60" strokeWidth={1.4} opacity={0.3} />
              <path d="M -22 -73 C -12 -79 2 -79 10 -72" strokeWidth={1.3} opacity={0.26} />
            </g>
            
          </g>
        )}
        {who === 'sardi' && (
          <g>
            {/* rambut uban tipis disisir belakang, helai abu terpisah */}
            <path fill="#23262b" d="M 15 -20 C 21 -38 22 -58 15 -72 C 9 -84 -4 -88 -15 -84 C -21 -81 -25 -76 -26 -70 C -14 -76 3 -76 10 -69 C 15 -63 16 -50 13 -38 L 16 -30 Z" />
            <g fill="none" stroke={P.hair} strokeLinecap="round">
              <path d="M -18 -80 C -4 -85 9 -80 14.5 -68" strokeWidth={1.6} opacity={0.4} />
              <path d="M -14 -75 C -1 -79 9 -75 13.5 -64" strokeWidth={1.4} opacity={0.32} />
              <path d="M -9 -70.5 C 1 -73.5 9 -70.5 12.5 -61" strokeWidth={1.3} opacity={0.42} />
              <path d="M -20 -74.5 C -9 -80 4 -79.5 11.5 -72" strokeWidth={1.2} opacity={0.36} />
            </g>
          </g>
        )}
        {who === 'farida' && (
          <g>
            {/* rambut rapi + sanggul rendah + juntaian panjang, helai halus */}
            <path fill={fill} d="M 14 -14 C 21 -32 22 -56 15 -71 C 9 -84 -4 -89 -15 -85 C -22 -82 -26 -76 -27 -68 C -15 -76 3 -77 10 -70 C 16 -64 17 -50 14 -36 Z" />
            <g fill="none" stroke={P.hair} strokeLinecap="round">
              <path d="M -21 -78 C -7 -84.5 7 -80.5 13.5 -68" strokeWidth={1.6} opacity={0.42} />
              <path d="M -16 -73 C -3 -78 7.5 -74.5 12.5 -63" strokeWidth={1.4} opacity={0.34} />
              <path d="M -10 -68.5 C 0 -71.5 8 -69 11.5 -59" strokeWidth={1.3} opacity={0.26} />
            </g>
            <circle cx={19} cy={-52} r={11} fill={fill} />
            <g fill="none" stroke={P.hair} strokeLinecap="round">
              <path d="M 11 -59 Q 19 -66 27.5 -57.5" strokeWidth={1.8} opacity={0.45} />
              <path d="M 10.5 -52 Q 19 -58.5 27.5 -50.5" strokeWidth={1.5} opacity={0.34} />
              <path d="M 12 -45 Q 19.5 -50.5 26.5 -43.5" strokeWidth={1.3} opacity={0.26} />
            </g>
            <path fill={fill} d="M 20 -44 Q 27 -18 24 16 Q 21 30 16 18 Q 13 -16 14 -40 Z" />
            <path d="M 19 -38 Q 23.5 -14 21.5 12" fill="none" stroke={P.hair}
              strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />
          </g>
        )}
        {/* mulut bicara: celah kecil di tepi profil */}
        {talk > 0.04 && (
          <path d={`M -27.5 -25 Q -22 ${-24.5 - talk * 1.2} -20.5 -22.5 Q -22 ${-18.5 + talk * 2.4} -26.5 -17.5 Q -28.5 -21 -27.5 -25 Z`}
            fill="#000" opacity={0.95} />
        )}
        {/* rim dingin tengkorak belakang; rim hangat garis wajah penuh dahi-dagu */}
        <path d="M 16 -70 C 21 -52 20 -30 15 -14" fill="none" stroke="#93a7cc" strokeWidth={2.1} strokeLinecap="round" opacity={0.4} />
        <path d="M -27 -68 C -29 -58 -28 -52 -37 -39 C -38 -35 -34 -32 -29 -31 C -30.5 -27 -29 -24.5 -27 -22.8 C -28.5 -19 -27.5 -15.5 -24.5 -12.5"
          fill="none" stroke={rim} strokeWidth={2.8} strokeLinecap="round" opacity={0.95} />
      </g>
    </g>
  );
};

/* ---------------- figur berdiri / jalan ---------------- */
const Standing: React.FC<{
  who: Who; x: number; ground: number; scale?: number; dir?: 1 | -1; frame: number;
  talk?: number; walkPhase?: number; walkAmt?: number; arm?: string; hover?: number; nod?: number;
  money?: boolean;
}> = ({who, x, ground, scale = 1, dir = 1, frame, talk = 0, walkPhase = 0, walkAmt = 0,
      arm = 'idle', hover = 0, nod = 0, money = false}) => {
  const t = frame / 30;
  const breath = Math.sin(t * 1.7 + x * 0.01) * 3;
  const bob = Math.abs(Math.sin(walkPhase)) * -10 * walkAmt;
  const hipY = -330 + bob + breath * 0.4 - hover;
  const shY = -512 + bob + breath - hover;
  const hip: Pt = [0, hipY];
  const shoulder: Pt = [dir * 6, shY];
  const fill = '#07090c';
  const shirt = who === 'farida' ? '#a08e6e' : who === 'karso' ? '#10181a' : '#181114';
  const shirtDark = who === 'farida' ? '#9a8c72' : '#05070a';
  // kaki: jalan walkPhase (ayunan ±27°, lutut menekuk saat swing)
  const leg = (ph: number, far: boolean) => {
    const swing = Math.sin(ph) * 0.47 * walkAmt;
    const lift = Math.max(0, Math.cos(ph)) * 46 * walkAmt;
    const foot: Pt = [dir * (Math.sin(swing) * 330 + (far ? -14 : 16) * (1 - walkAmt)),
                      -hover * 0 + (far ? -2 : 0) - lift - (hover > 0 ? 0 : 0)];
    const knee = ik([hip[0] + (far ? -8 : 8), hipY + 6], foot, 172, 172, dir === 1 ? 1 : -1);
    return {foot, knee};
  };
  const legFar = leg(walkPhase + Math.PI, true);
  const legNear = leg(walkPhase, false);
  // target tangan per pose (koordinat lokal, dir diterapkan)
  const handTarget = (far: boolean): Pt => {
    const s = far ? -1 : 1;
    switch (arm) {
      case 'point': return far ? [dir * -30, shY + 150] : [dir * 162, shY + 30 + Math.sin(t * 2.2) * 6];
      case 'money': return far ? [dir * -34, shY + 152] : [dir * 168, shY + 96];
      case 'invite': return far ? [dir * -30, shY + 150] : [dir * 185, shY + 78 + Math.sin(t * 1.8) * 8];
      case 'hold': return [dir * (far ? 52 : 78), shY + 138]; // tangan di depan perut (selendang/sarung)
      case 'wave': return far ? [dir * -34, shY + 152] : [dir * 150, shY - 40 + Math.sin(t * 3) * 14];
      default: return [dir * (far ? -30 : 34) + Math.sin(t * 1.7 + s) * 5 * (1 - walkAmt)
                        + dir * Math.sin(walkPhase + (far ? 0 : Math.PI)) * 52 * walkAmt,
                       shY + 192];
    }
  };
  const armDraw = (far: boolean) => {
    const sh: Pt = [shoulder[0] + (far ? -dir * 14 : dir * 10), shY + (far ? 8 : 0)];
    const hand = handTarget(far);
    const elbow = ik(sh, hand, 118, 112, dir === 1 ? -1 : 1);
    const sleeveEnd: Pt = [lerp(sh[0], elbow[0], 0.55), lerp(sh[1], elbow[1], 0.55)];
    return (
      <g key={far ? 'f' : 'n'}>
        <path fill={far ? shirtDark : shirt} d={limb(sh, sleeveEnd, 21, 17)} />
        <path fill={fill} d={limb(sleeveEnd, elbow, 14, 11)} />
        <path fill={fill} d={limb(elbow, hand, 11, 8)} />
        <circle cx={hand[0]} cy={hand[1]} r={13} fill={fill} />
        {money && !far && (
          <g transform={`translate(${hand[0] + dir * 16} ${hand[1] - 8}) rotate(${dir * -8})`}>
            <rect x={-34} y={-15} width={68} height={30} rx={3} fill="#d9d2b8" stroke="#8a7f5c" strokeWidth={2} />
            <circle cx={0} cy={0} r={9} fill="none" stroke="#8a7f5c" strokeWidth={2} />
          </g>
        )}
      </g>
    );
  };
  const sway = Math.sin(t * 1.3 + x) * 4 + walkAmt * Math.sin(walkPhase) * 6;
  return (
    <g transform={`translate(${x} ${ground}) scale(${scale})`}>
      <ellipse cx={0} cy={6} rx={hover > 0 ? 62 : 96} ry={13} fill="#000" opacity={hover > 0 ? 0.28 : 0.42} />
      {/* kaki jauh */}
      {who !== 'farida' && <path fill="#05070a" d={limb([hip[0] - 8, hipY + 8], legFar.knee, 30, 22)} />}
      {who !== 'farida' && <path fill="#05070a" d={limb(legFar.knee, legFar.foot, 20, 13)} />}
      {/* torso */}
      <path fill={shirt} d={`M ${-dir * 52} ${hipY + 26} C ${-dir * 58} ${hipY - 90} ${-dir * 44} ${shY + 26} ${-dir * 20} ${shY - 8}
        C ${dir * 14} ${shY - 20} ${dir * 44} ${shY + 2} ${dir * 50} ${shY + 52}
        C ${dir * 54} ${hipY - 60} ${dir * 50} ${hipY + 8} ${dir * 44} ${hipY + 30}
        Q 0 ${hipY + 48} ${-dir * 52} ${hipY + 26} Z`} />
      {/* lipatan + sheen interior */}
      <path d={`M ${-dir * 40} ${shY + 60} Q ${dir * 6} ${shY + 92} ${dir * 42} ${shY + 66} L ${dir * 44} ${shY + 96} Q 0 ${shY + 122} ${-dir * 42} ${shY + 92} Z`}
        fill="#000" opacity={who === 'farida' ? 0.07 : 0.4} />
      {who === 'farida' && (
        <g>
          {/* kancing kebaya + selendang tipis menjuntai (gerakan sekunder) */}
          {[0, 1, 2, 3].map(i => <circle key={i} cx={dir * 40} cy={shY + 42 + i * 34} r={3.4} fill="#6e6046" />)}
          <path d={`M ${-dir * 30} ${shY + 6} Q ${-dir * 66} ${shY + 130} ${-dir * 58 + sway} ${hipY + 120}
                     Q ${-dir * 34 + sway} ${hipY + 132} ${-dir * 26} ${hipY + 40} Q ${-dir * 18} ${shY + 60} ${-dir * 30} ${shY + 6} Z`}
            fill="#e6ddc9" opacity={0.5} />
        </g>
      )}
      {armDraw(true)}
      {/* kaki dekat / kain panjang Farida */}
      {who === 'farida' ? (
        <g>
          <path fill="#14161c" d={`M ${-dir * 48} ${hipY + 18} L ${dir * 46} ${hipY + 18}
            L ${dir * (58 + Math.sin(walkPhase) * 16 * walkAmt)} ${-34 - hover}
            Q 0 ${-22 - hover} ${-dir * (56 - Math.sin(walkPhase) * 16 * walkAmt)} ${-34 - hover} Z`} />
          <path fill={fill} d={limb([dir * 18, -40 - hover], [legNear.foot[0], legNear.foot[1] - hover], 13, 9)} />
          <path fill={fill} d={`M ${legNear.foot[0] - 8} ${legNear.foot[1] - hover - 8} L ${legNear.foot[0] + dir * 34} ${legNear.foot[1] - hover - 6}
            L ${legNear.foot[0] + dir * 36} ${legNear.foot[1] - hover + 3} L ${legNear.foot[0] - 8} ${legNear.foot[1] - hover + 3} Z`} />
          <path fill="#05070a" d={limb([dir * -14, -40 - hover], [legFar.foot[0], legFar.foot[1] - hover], 12, 8)} />
        </g>
      ) : (
        <g>
          {/* celana komprang Karso / sarung Sardi */}
          <path fill={who === 'karso' ? '#0c100e' : '#12100e'}
            d={limb([hip[0] + 8, hipY + 8], legNear.knee, who === 'karso' ? 36 : 32, 26)} />
          <path fill={who === 'karso' ? '#0c100e' : '#12100e'}
            d={limb(legNear.knee, [legNear.foot[0], legNear.foot[1] - 12], 25, 19)} />
          <path fill={fill} d={`M ${legNear.foot[0] - 10} ${legNear.foot[1] - 14} L ${legNear.foot[0] + dir * 40} ${legNear.foot[1] - 10}
            L ${legNear.foot[0] + dir * 42} ${legNear.foot[1] + 2} L ${legNear.foot[0] - 10} ${legNear.foot[1] + 2} Z`} />
          <path fill={fill} d={`M ${legFar.foot[0] - 10} ${legFar.foot[1] - 14} L ${legFar.foot[0] + dir * 38} ${legFar.foot[1] - 10}
            L ${legFar.foot[0] + dir * 40} ${legFar.foot[1] + 2} L ${legFar.foot[0] - 10} ${legFar.foot[1] + 2} Z`} />
        </g>
      )}
      {armDraw(false)}
      {/* leher + kepala */}
      <path fill={fill} d={limb([shoulder[0], shY - 2], [shoulder[0] + dir * 8, shY - 44], 17, 15)} />
      <g transform={`translate(${shoulder[0] + dir * 10} ${shY - 38})`}>
        <Head who={who} dir={dir} talk={talk} nod={nod + Math.sin(t * 0.9) * 1.6} />
      </g>
    </g>
  );
};

/* ---------------- becak + pengayuh + penumpang ---------------- */
const Wheel: React.FC<{cx: number; cy: number; r: number; angle: number}> = ({cx, cy, r, angle}) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke="#05070a" strokeWidth={13} />
    <circle cx={cx} cy={cy} r={r - 9} fill="none" stroke="#2c3138" strokeWidth={3} opacity={0.8} />
    <g transform={`rotate(${angle} ${cx} ${cy})`} stroke="#3d434c" strokeWidth={3.4} opacity={0.9}>
      {[0, 30, 60, 90, 120, 150].map(a => {
        const rad = (a * Math.PI) / 180;
        return <line key={a} x1={cx - Math.cos(rad) * (r - 12)} y1={cy - Math.sin(rad) * (r - 12)}
                     x2={cx + Math.cos(rad) * (r - 12)} y2={cy + Math.sin(rad) * (r - 12)} />;
      })}
    </g>
    <circle cx={cx} cy={cy} r={13} fill="#05070a" stroke="#4a5058" strokeWidth={3} />
    <path d={`M ${cx - r * 0.72} ${cy - r * 0.72} A ${r} ${r} 0 0 1 ${cx + r * 0.72} ${cy - r * 0.72}`}
      fill="none" stroke="#e8c98a" strokeWidth={3} opacity={0.35} strokeLinecap="round" />
  </g>
);

const Becak: React.FC<{
  x: number; ground: number; scale?: number; frame: number;
  pedalAngle?: number; wheelAngle?: number; lamp?: number;
  driver?: Who | null; passenger?: Who | null;
  talkDriver?: number; talkPass?: number; effort?: number;
  spionEmpty?: number; belShake?: number; driverHeadDir?: 1 | -1; passStiff?: boolean;
}> = ({x, ground, scale = 1, frame, pedalAngle = 0, wheelAngle = 0, lamp = 0,
      driver = 'karso', passenger = null, talkDriver = 0, talkPass = 0, effort = 0,
      spionEmpty = 0, belShake = 0, driverHeadDir = 1, passStiff = false}) => {
  const t = frame / 30;
  const fill = '#07090c';
  const flick = 0.88 + 0.12 * Math.sin(t * 13) * Math.sin(t * 5.7 + 1);
  const lampI = lamp * flick;
  // geometri lokal (tanah y=0, hadap kanan)
  const rearHub: Pt = [-235, -118], frontHub: Pt = [305, -102];
  const crank: Pt = [-118, -178], saddle: Pt = [-188, -372];
  const grip: Pt = [-38, -486], belPos: Pt = [-14, -508], spion: Pt = [26, -618];
  const lampPos: Pt = [428, -318];
  const benchSeatY = -338;
  const pedalR = 56;
  const footNear: Pt = [crank[0] + Math.cos(pedalAngle) * pedalR, crank[1] + Math.sin(pedalAngle) * pedalR];
  const footFar: Pt = [crank[0] - Math.cos(pedalAngle) * pedalR, crank[1] - Math.sin(pedalAngle) * pedalR];

  const driverFigure = (who: Who) => {
    const hip: Pt = [saddle[0] + 6, saddle[1] - 16];
    const lean = 14 + effort * 17 + Math.sin(pedalAngle * 2) * 2.2;
    const sh: Pt = [hip[0] + Math.sin((lean * Math.PI) / 180) * 196, hip[1] - Math.cos((lean * Math.PI) / 180) * 196];
    const shirt = who === 'farida' ? '#a08e6e' : '#10181a';
    const legDraw = (foot: Pt, far: boolean) => {
      const knee = ik([hip[0] + (far ? -10 : 12), hip[1] + 14], foot, 178, 178, 1);
      const col = far ? '#05070a' : (who === 'farida' ? '#14161c' : '#0c100e');
      return (
        <g key={far ? 'f' : 'n'}>
          <path fill={col} d={limb([hip[0] + (far ? -10 : 12), hip[1] + 14], knee, far ? 27 : 33, 23)} />
          <path fill={col} d={limb(knee, [foot[0], foot[1] - 8], 21, 14)} />
          <path fill={fill} d={`M ${foot[0] - 22} ${foot[1] - 13} L ${foot[0] + 30} ${foot[1] - 11} L ${foot[0] + 32} ${foot[1] + 1} L ${foot[0] - 22} ${foot[1] + 1} Z`} />
        </g>
      );
    };
    const armDraw = (far: boolean) => {
      const s: Pt = [sh[0] + (far ? -16 : 12), sh[1] + (far ? 10 : 0)];
      const hand: Pt = [grip[0] + (far ? -16 : 8), grip[1] + (far ? 6 : 0)];
      const elbow = ik(s, hand, 122, 116, -1);
      const sleeveEnd: Pt = [lerp(s[0], elbow[0], 0.55), lerp(s[1], elbow[1], 0.55)];
      return (
        <g key={far ? 'f' : 'n'}>
          <path fill={far ? '#05070a' : shirt} d={limb(s, sleeveEnd, 20, 16)} />
          <path fill={fill} d={limb(sleeveEnd, elbow, 13, 10)} />
          <path fill={fill} d={limb(elbow, hand, 10, 7.5)} />
          {/* jari melilit setang */}
          <circle cx={hand[0]} cy={hand[1]} r={14} fill={fill} />
          <path d={`M ${hand[0] - 12} ${hand[1] - 7} Q ${hand[0]} ${hand[1] - 15} ${hand[0] + 12} ${hand[1] - 6}`}
            fill="none" stroke="#e8c98a" strokeWidth={2.4} opacity={0.6} strokeLinecap="round" />
        </g>
      );
    };
    const sway = Math.sin(t * 1.6) * 5 - effort * 6;
    return (
      <g>
        {legDraw(footFar, true)}
        {armDraw(true)}
        {/* torso condong mengayuh */}
        <path fill={shirt} d={`M ${hip[0] - 54} ${hip[1] + 30} C ${hip[0] - 58} ${hip[1] - 80} ${sh[0] - 52} ${sh[1] + 30} ${sh[0] - 26} ${sh[1] - 12}
          C ${sh[0] + 16} ${sh[1] - 24} ${sh[0] + 48} ${sh[1] + 4} ${sh[0] + 50} ${sh[1] + 58}
          C ${sh[0] + 40} ${hip[1] - 50} ${hip[0] + 48} ${hip[1] + 16} ${hip[0] + 40} ${hip[1] + 36}
          Q ${hip[0] - 6} ${hip[1] + 52} ${hip[0] - 54} ${hip[1] + 30} Z`} />
        <path d={`M ${sh[0] - 38} ${sh[1] + 66} Q ${sh[0] + 4} ${sh[1] + 96} ${sh[0] + 40} ${sh[1] + 70} L ${sh[0] + 38} ${sh[1] + 100} Q ${sh[0]} ${sh[1] + 124} ${sh[0] - 40} ${sh[1] + 94} Z`}
          fill="#000" opacity={who === 'farida' ? 0.15 : 0.4} />
        {who === 'farida' && (
          <g>
            {[0, 1, 2].map(i => <circle key={i} cx={sh[0] + 38} cy={sh[1] + 44 + i * 34} r={3.4} fill="#6e6046" />)}
            <path d={`M ${sh[0] - 34} ${sh[1] + 4} Q ${sh[0] - 84} ${sh[1] + 110} ${sh[0] - 78 + sway} ${hip[1] + 96}
                       Q ${sh[0] - 48 + sway} ${hip[1] + 108} ${sh[0] - 34} ${hip[1] + 20} Q ${sh[0] - 24} ${sh[1] + 56} ${sh[0] - 34} ${sh[1] + 4} Z`}
              fill="#e6ddc9" opacity={0.5} />
          </g>
        )}
        {legDraw(footNear, false)}
        {armDraw(false)}
        <path fill={fill} d={limb([sh[0] + 4, sh[1] - 4], [sh[0] + 16, sh[1] - 46], 16, 14)} />
        <g transform={`translate(${sh[0] + 18} ${sh[1] - 40})`}>
          <Head who={who} dir={driverHeadDir} talk={talkDriver}
                nod={effort * 7 + Math.sin(pedalAngle * 2) * 2 + Math.sin(t * 0.9) * 1.4} />
        </g>
      </g>
    );
  };

  const passengerFigure = (who: Who) => {
    const hip: Pt = [196, benchSeatY - 14];
    const stiff = passStiff ? 1 : 0;
    const breath = Math.sin(t * 1.5 + 2) * (passStiff ? 0.6 : 2.6);
    const sh: Pt = [hip[0] + 4 - stiff * 8, hip[1] - 188 + breath];
    const shirt = who === 'farida' ? '#a08e6e' : '#10181a';
    const knee: Pt = [332, benchSeatY - 6];
    const foot: Pt = [344, -196];
    const handLap: Pt = [282, benchSeatY - 52];
    const handArm: Pt = [128, benchSeatY - 108]; // menggenggam sandaran lengan
    const armDraw = (far: boolean) => {
      const s: Pt = [sh[0] + (far ? -15 : 12), sh[1] + (far ? 10 : 0)];
      const hand = passStiff ? handArm : (far ? [handLap[0] - 26, handLap[1] + 8] as Pt : handLap);
      const elbow = ik(s, hand, 118, 112, -1);
      const sleeveEnd: Pt = [lerp(s[0], elbow[0], 0.55), lerp(s[1], elbow[1], 0.55)];
      return (
        <g key={far ? 'f' : 'n'}>
          <path fill={far ? '#05070a' : shirt} d={limb(s, sleeveEnd, 19, 15)} />
          <path fill={fill} d={limb(sleeveEnd, elbow, 12, 10)} />
          <path fill={fill} d={limb(elbow, hand, 10, 7.5)} />
          <circle cx={hand[0]} cy={hand[1]} r={12.5} fill={fill} />
        </g>
      );
    };
    const sway = Math.sin(t * 1.4 + 1) * 4;
    return (
      <g>
        {armDraw(true)}
        {/* torso duduk tegak, pantat di jok */}
        <path fill={shirt} d={`M ${hip[0] - 52} ${hip[1] + 26} C ${hip[0] - 56} ${hip[1] - 84} ${sh[0] - 46} ${sh[1] + 28} ${sh[0] - 22} ${sh[1] - 10}
          C ${sh[0] + 16} ${sh[1] - 20} ${sh[0] + 44} ${sh[1] + 2} ${sh[0] + 48} ${sh[1] + 54}
          C ${sh[0] + 50} ${hip[1] - 56} ${hip[0] + 46} ${hip[1] + 12} ${hip[0] + 40} ${hip[1] + 30}
          Q ${hip[0] - 4} ${hip[1] + 44} ${hip[0] - 52} ${hip[1] + 26} Z`} />
        {who === 'farida' && (
          <g>
            <path d={`M ${sh[0] - 44} ${sh[1] + 30} Q ${sh[0] - 8} ${sh[1] + 90} ${sh[0] - 16} ${hip[1] + 20} L ${hip[0] - 48} ${hip[1] + 22} Q ${hip[0] - 54} ${sh[1] + 80} ${sh[0] - 44} ${sh[1] + 30} Z`} fill="#000" opacity={0.22} />
            {[0, 1, 2, 3].map(i => <circle key={i} cx={sh[0] + 38} cy={sh[1] + 42 + i * 34} r={3.4} fill="#6e6046" />)}
            <path d={`M ${sh[0] - 32} ${sh[1] + 6} Q ${sh[0] - 70} ${sh[1] + 120} ${sh[0] - 62 + sway} ${hip[1] + 104}
                       Q ${sh[0] - 38 + sway} ${hip[1] + 116} ${sh[0] - 28} ${hip[1] + 30} Q ${sh[0] - 20} ${sh[1] + 60} ${sh[0] - 32} ${sh[1] + 6} Z`}
              fill="#e6ddc9" opacity={0.5} />
          </g>
        )}
        {/* paha ke depan + betis turun ke pijakan (duduk jelas) */}
        {who === 'farida' ? (
          <g>
            <path fill="#14161c" d={`M ${hip[0] - 42} ${hip[1] + 2} Q ${knee[0] - 60} ${knee[1] - 34} ${knee[0] + 8} ${knee[1] - 28}
              Q ${knee[0] + 36} ${knee[1] - 2} ${knee[0] + 24} ${knee[1] + 30}
              Q ${foot[0] + 16} ${foot[1] - 26} ${foot[0] + 14} ${foot[1] - 10}
              L ${foot[0] - 36} ${foot[1] - 2} Q ${hip[0] + 40} ${hip[1] + 30} ${hip[0] - 6} ${hip[1] + 36} Z`} />
            <path fill={fill} d={`M ${foot[0] - 16} ${foot[1] - 14} L ${foot[0] + 38} ${foot[1] - 10} L ${foot[0] + 40} ${foot[1] + 2} L ${foot[0] - 16} ${foot[1] + 2} Z`} />
          </g>
        ) : (
          <g>
            <path fill="#0c100e" d={limb([hip[0] + 6, hip[1] + 16], knee, 34, 25)} />
            <path fill="#0c100e" d={limb(knee, [foot[0], foot[1] - 12], 24, 18)} />
            <path fill={fill} d={`M ${foot[0] - 14} ${foot[1] - 14} L ${foot[0] + 40} ${foot[1] - 10} L ${foot[0] + 42} ${foot[1] + 2} L ${foot[0] - 14} ${foot[1] + 2} Z`} />
          </g>
        )}
        {armDraw(false)}
        <path fill={fill} d={limb([sh[0] + 4, sh[1] - 4], [sh[0] + 14, sh[1] - 44], 16, 14)} />
        <g transform={`translate(${sh[0] + 16} ${sh[1] - 38})`}>
          <Head who={who} dir={1} talk={talkPass} nod={passStiff ? 2 : Math.sin(t * 0.8 + 1) * 1.8} />
        </g>
      </g>
    );
  };

  return (
    <g transform={`translate(${x} ${ground}) scale(${scale})`}>
      <ellipse cx={40} cy={8} rx={430} ry={26} fill="#000" opacity={0.45} />
      {lampI > 0.02 && (
        <g>
          <ellipse cx={lampPos[0] + 190} cy={-120} rx={330} ry={190} fill="url(#lampGlow)" opacity={0.55 * lampI} />
          <path d={`M ${lampPos[0]} ${lampPos[1]} L ${lampPos[0] + 560} ${lampPos[1] + 150} L ${lampPos[0] + 560} ${lampPos[1] + 330} Z`}
            fill="url(#lampCone)" opacity={0.18 * lampI} />
          <ellipse cx={lampPos[0] + 150} cy={16} rx={300} ry={30} fill="#e8c98a" opacity={0.13 * lampI} />
        </g>
      )}
      <Wheel cx={rearHub[0]} cy={rearHub[1]} r={118} angle={wheelAngle} />
      <Wheel cx={frontHub[0]} cy={frontHub[1]} r={102} angle={wheelAngle * 1.16} />
      {/* rangka + rantai + pedal */}
      <g stroke="#0a0d11" strokeWidth={13} strokeLinecap="round">
        <line x1={rearHub[0]} y1={rearHub[1]} x2={crank[0]} y2={crank[1]} />
        <line x1={crank[0]} y1={crank[1]} x2={saddle[0]} y2={saddle[1] + 16} />
        <line x1={saddle[0]} y1={saddle[1] + 20} x2={-52} y2={-318} />
        <line x1={crank[0]} y1={crank[1]} x2={-46} y2={-322} />
        <line x1={-52} y1={-318} x2={grip[0] - 6} y2={grip[1] + 12} />
        <line x1={96} y1={benchSeatY + 26} x2={frontHub[0]} y2={frontHub[1]} />
        <line x1={356} y1={benchSeatY + 30} x2={frontHub[0]} y2={frontHub[1]} />
        <line x1={-46} y1={-322} x2={96} y2={benchSeatY + 20} />
      </g>
      <line x1={crank[0]} y1={crank[1] - 16} x2={rearHub[0]} y2={rearHub[1] - 14} stroke="#454b54" strokeWidth={4} strokeDasharray="7 5" />
      <line x1={crank[0]} y1={crank[1] + 16} x2={rearHub[0]} y2={rearHub[1] + 14} stroke="#454b54" strokeWidth={4} strokeDasharray="7 5" />
      <circle cx={crank[0]} cy={crank[1]} r={21} fill="none" stroke="#4a5058" strokeWidth={5} />
      <line x1={footFar[0]} y1={footFar[1]} x2={footNear[0]} y2={footNear[1]} stroke="#22262d" strokeWidth={9} strokeLinecap="round" />
      <rect x={footNear[0] - 30} y={footNear[1] + 2} width={60} height={9} rx={4} fill="#22262d" />
      <rect x={footFar[0] - 30} y={footFar[1] + 2} width={60} height={9} rx={4} fill="#171b20" />
      {/* sadel */}
      <path d={`M ${saddle[0] - 44} ${saddle[1]} Q ${saddle[0]} ${saddle[1] - 18} ${saddle[0] + 46} ${saddle[1] - 4}
                 L ${saddle[0] + 40} ${saddle[1] + 12} Q ${saddle[0]} ${saddle[1] + 20} ${saddle[0] - 38} ${saddle[1] + 12} Z`} fill="#14100d" />
      {/* bangku penumpang + sandaran + sandaran lengan + pijakan */}
      <path d={`M 78 ${benchSeatY - 196} L 118 ${benchSeatY - 196} L 122 ${benchSeatY + 22} L 82 ${benchSeatY + 22} Z`} fill="#101318" />
      <rect x={82} y={benchSeatY - 6} width={292} height={34} rx={12} fill="#151a20" />
      <rect x={82} y={benchSeatY - 14} width={292} height={16} rx={8} fill="#1d242e" />
      <path d={`M 92 ${benchSeatY - 104} L 308 ${benchSeatY - 104} L 308 ${benchSeatY - 88} L 92 ${benchSeatY - 88} Z`} fill="#101318" />
      <rect x={316} y={-204} width={96} height={14} rx={6} fill="#101318" />
      <path d={`M 368 ${benchSeatY + 24} L 398 ${benchSeatY + 24} L 404 -196 L 378 -196 Z`} fill="#0d1015" />
      {/* kap becak: panel belakang + lengkung atas (bingkai) */}
      <path d={`M 62 ${benchSeatY - 230} Q 62 ${benchSeatY - 408} 216 ${benchSeatY - 426}
                 Q 398 ${benchSeatY - 430} 456 ${benchSeatY - 300} L 456 ${benchSeatY - 214}
                 Q 404 ${benchSeatY - 352} 254 ${benchSeatY - 358} Q 108 ${benchSeatY - 360} 88 ${benchSeatY - 214} Z`}
        fill="#0b0e13" opacity={0.96} />
      <path d={`M 62 ${benchSeatY - 230} Q 62 ${benchSeatY - 408} 216 ${benchSeatY - 426} Q 398 ${benchSeatY - 430} 456 ${benchSeatY - 300}`}
        fill="none" stroke="#39414c" strokeWidth={7} strokeLinecap="round" />
      <path d={`M 88 ${benchSeatY - 214} Q 108 ${benchSeatY - 360} 254 ${benchSeatY - 358} Q 404 ${benchSeatY - 352} 456 ${benchSeatY - 214}`}
        fill="none" stroke="#e8c98a" strokeWidth={3} opacity={0.3} strokeLinecap="round" />
      {/* panel badan bawah bangku + spatbor */}
      <path d={`M 84 ${benchSeatY + 24} L 380 ${benchSeatY + 24} L 404 -196 L 356 -196 L 340 ${benchSeatY + 66} L 120 ${benchSeatY + 66} Z`}
        fill="#0d1117" opacity={0.92} />
      <path d={`M ${rearHub[0] - 126} ${rearHub[1] - 30} A 132 132 0 0 1 ${rearHub[0] + 126} ${rearHub[1] - 30}`}
        fill="none" stroke="#141a21" strokeWidth={15} strokeLinecap="round" />
      <path d={`M ${frontHub[0] - 110} ${frontHub[1] - 26} A 116 116 0 0 1 ${frontHub[0] + 110} ${frontHub[1] - 26}`}
        fill="none" stroke="#141a21" strokeWidth={14} strokeLinecap="round" />
      <line x1={446} y1={benchSeatY - 220} x2={398} y2={benchSeatY - 30} stroke="#0a0d11" strokeWidth={9} strokeLinecap="round" />
      {driver && driverFigure(driver)}
      {passenger && passengerFigure(passenger)}
      {/* setang + bel + spion */}
      <path d={`M ${grip[0] - 58} ${grip[1] + 8} Q ${grip[0]} ${grip[1] - 16} ${grip[0] + 52} ${grip[1] - 2}`}
        fill="none" stroke="#22262d" strokeWidth={11} strokeLinecap="round" />
      <g transform={`translate(${belPos[0]} ${belPos[1]}) rotate(${Math.sin(frame * 1.4) * 14 * belShake})`}>
        <path d="M -24 8 Q -24 -18 0 -20 Q 24 -18 24 8 Z" fill="#8a6f34" />
        <path d="M -24 8 L 24 8" stroke="#5e4a20" strokeWidth={5} strokeLinecap="round" />
        <path d="M -16 -12 Q 0 -19 16 -12" fill="none" stroke="#f2d894" strokeWidth={3.4} opacity={0.85} strokeLinecap="round" />
        <circle cx={0} cy={-22} r={5} fill="#5e4a20" />
      </g>
      <line x1={grip[0] + 30} y1={grip[1] - 4} x2={spion[0] - 8} y2={spion[1] + 34} stroke="#22262d" strokeWidth={7} strokeLinecap="round" />
      <g transform={`translate(${spion[0]} ${spion[1]}) rotate(-8)`}>
        <ellipse cx={0} cy={0} rx={31} ry={41} fill="#0d1420" stroke="#4a5058" strokeWidth={6} />
        <ellipse cx={-5} cy={-7} rx={21} ry={30} fill="#23344e" opacity={0.9} />
        {passenger === 'farida' && spionEmpty >= 0.5 && (
          <g opacity={Math.min(1, (spionEmpty - 0.5) * 2)}>
            {/* pantulan sandaran + lengkung kap, kursi KOSONG */}
            <path d="M -17 30 L -17 -14 Q 0 -30 17 -14 L 17 30" fill="none" stroke="#7d90b4" strokeWidth={3.4} opacity={0.75} />
            <rect x={-15} y={12} width={30} height={7} rx={3} fill="#7d90b4" opacity={0.6} />
          </g>
        )}
        {passenger === 'farida' && spionEmpty < 0.5 && (
          <g opacity={1 - spionEmpty * 2}>
            <path d="M -11 28 Q -10 -6 2 -12 Q 15 -6 14 28 Z" fill="#a08e6e" opacity={0.5} />
          </g>
        )}
        <path d="M -24 -34 Q -6 -46 14 -38" fill="none" stroke="#cfe0f4" strokeWidth={4} opacity={0.55} strokeLinecap="round" />
      </g>
      {/* lampu becak depan */}
      <g transform={`translate(${lampPos[0]} ${lampPos[1]})`}>
        <rect x={-30} y={-44} width={60} height={88} rx={12} fill="#101318" stroke="#39414c" strokeWidth={5} />
        <rect x={-19} y={-33} width={38} height={66} rx={8} fill={lampI > 0.05 ? '#f6dfae' : '#2a3038'} opacity={0.35 + 0.65 * lampI} />
        <path d="M -30 -44 L 0 -66 L 30 -44" fill="none" stroke="#39414c" strokeWidth={7} strokeLinecap="round" />
        {lampI > 0.05 && <circle cx={0} cy={0} r={58} fill="url(#lampGlow)" opacity={0.8 * lampI} />}
      </g>
      {/* rim hangat tepi becak kena lampu */}
      <path d={`M 452 ${benchSeatY - 268} L 452 ${benchSeatY - 196}`} stroke="#e8c98a" strokeWidth={3.4} opacity={0.25 + 0.5 * lampI} strokeLinecap="round" />
    </g>
  );
};

/* ---------------- dunia berlapis (R82) ---------------- */
type Phase = 'sore' | 'magrib' | 'malam' | 'subuh';
const PAL: Record<Phase, {sky1: string; sky2: string; far: string; mid: string; near: string; road: string; accent: string; fog: string}> = {
  sore:   {sky1: '#8fb3a0', sky2: '#e3d3a8', far: '#62806e', mid: '#41594a', near: '#2c3f34', road: '#55534a', accent: '#7a343c', fog: '#d9e2cf'},
  magrib: {sky1: '#3f3852', sky2: '#8a6a72', far: '#38304a', mid: '#2a2438', near: '#1d1929', road: '#322e38', accent: '#5e2a33', fog: '#9a8aa8'},
  malam:  {sky1: '#0d1528', sky2: '#22335a', far: '#182544', mid: '#111c33', near: '#0a1120', road: '#161d2c', accent: '#3d1f2b', fog: '#5a6f96'},
  subuh:  {sky1: '#7d8f83', sky2: '#ccd2b8', far: '#5a6d5f', mid: '#40503f', near: '#2d3a2f', road: '#4c4f45', accent: '#5e3438', fog: '#cfd8c4'},
};
const mod = (v: number, m: number) => ((v % m) + m) % m;

const Street: React.FC<{phase: Phase; scroll: number; frame: number; variant: string; lampPool?: number}> =
({phase, scroll, frame, variant, lampPool = 0}) => {
  const p = PAL[phase];
  const t = frame / 30;
  const rnd = srand(phase.length * 17 + variant.length);
  const stars = Array.from({length: 60}, () => [rnd() * 1080, rnd() * 620, 1 + rnd() * 2]);
  const dust = Array.from({length: 46}, (_, i) => {
    const r = srand(i * 31 + 7);
    return {x: mod(r() * 1200 - scroll * (0.25 + r() * 0.5) + Math.sin(t * 0.6 + i) * 22, 1200) - 60,
            y: 300 + r() * 1150 + Math.sin(t * 0.8 + i * 2) * 16, s: 1.6 + r() * 3.4, o: 0.14 + r() * 0.4};
  });
  const shopUnit = (x: number, i: number) => (
    <g key={i} transform={`translate(${x} 0)`}>
      <rect x={0} y={760} width={700} height={520} fill={p.mid} />
      <path d="M -24 768 L 350 660 L 724 768 Z" fill={p.near} />
      {/* etalase toko kelontong era 80 */}
      <rect x={56} y={900} width={330} height={300} fill={phase === 'malam' ? '#3d3423' : '#6d7a6a'} opacity={0.92} />
      {[0, 1, 2].map(r => (
        <g key={r}>
          <line x1={66} y1={972 + r * 76} x2={376} y2={972 + r * 76} stroke={p.near} strokeWidth={7} />
          {Array.from({length: 7}, (_, k) => (
            <rect key={k} x={80 + k * 42} y={934 + r * 76} width={26} height={36} rx={4}
              fill={['#7a343c', '#33526b', '#8a6f34', '#3f5a44'][((k + r + i) % 4 + 4) % 4]} opacity={0.85} />
          ))}
        </g>
      ))}
      <rect x={56} y={900} width={330} height={300} fill="none" stroke={p.near} strokeWidth={10} />
      {/* pintu toko + papan nama cat tangan */}
      <rect x={452} y={920} width={150} height={360} fill={p.near} />
      <rect x={36} y={800} width={430} height={72} rx={8} fill={phase === 'sore' ? '#e6ddc9' : '#cfc4ae'} opacity={0.94} />
      <text x={251} y={848} textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold"
        fontSize={40} letterSpacing={3} fill="#4a2e2e">TOKO KELONTONG</text>
      {/* reklame sabun / bioskop marun pudar */}
      <rect x={500} y={742} width={176} height={128} rx={6} fill={p.accent} opacity={0.95} />
      <text x={588} y={796} textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize={i % 2 === 0 ? 34 : 30} fill="#e8dcc2">{i % 2 === 0 ? 'SABUN' : 'BIOSKOP'}</text>
      <text x={588} y={838} textAnchor="middle" fontFamily="Georgia, serif" fontSize={25} letterSpacing={4} fill="#e8dcc2">{i % 2 === 0 ? 'WANGI' : 'RAKYAT'}</text>
    </g>
  );
  const tiang = (x: number, i: number, lit: boolean) => (
    <g key={i} transform={`translate(${x} 0)`}>
      <rect x={-13} y={330} width={26} height={1010} fill={p.near} />
      <rect x={-96} y={392} width={192} height={16} fill={p.near} />
      <rect x={-72} y={452} width={144} height={13} fill={p.near} />
      {lit && phase !== 'sore' && (
        <g>
          <line x1={0} y1={470} x2={86} y2={520} stroke={p.near} strokeWidth={10} strokeLinecap="round" />
          <circle cx={96} cy={536} r={17} fill="#f6dfae" />
          <circle cx={96} cy={536} r={120} fill="url(#lampGlow)" opacity={0.45} />
          <path d="M 96 536 L -60 1340 L 300 1340 Z" fill="url(#lampCone)" opacity={0.2} />
        </g>
      )}
    </g>
  );
  const farOff = mod(scroll * 0.14, 900), midOff = mod(scroll * 0.42, 760), nearOff = mod(scroll * 0.92, 860);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.sky1} /><stop offset="62%" stopColor={p.sky2} />
          <stop offset="100%" stopColor={p.mid} />
        </linearGradient>
        <radialGradient id="lampGlow">
          <stop offset="0%" stopColor="#f6dfae" stopOpacity={0.9} />
          <stop offset="45%" stopColor="#e8c98a" stopOpacity={0.32} />
          <stop offset="100%" stopColor="#e8c98a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6dfae" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#f6dfae" stopOpacity={0} />
        </linearGradient>
        <radialGradient id="vig" cx="50%" cy="46%" r="78%">
          <stop offset="58%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.52} />
        </radialGradient>
        <filter id="soft6"><feGaussianBlur stdDeviation={6} /></filter>
        <filter id="soft14"><feGaussianBlur stdDeviation={14} /></filter>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#sky)" />
      {phase === 'malam' && stars.map((s, i) => <circle key={i} cx={s[0]} cy={s[1]} r={s[2]} fill="#dfe8f8" opacity={0.4} />)}
      {phase === 'malam' && <circle cx={892} cy={252} r={44} fill="#e8ecdf" opacity={0.9} />}
      {phase === 'malam' && <circle cx={892} cy={252} r={104} fill="url(#lampGlow)" opacity={0.35} />}
      {(phase === 'sore' || phase === 'subuh') && <circle cx={phase === 'sore' ? 250 : 830} cy={430} r={86} fill="#f2e2b8" opacity={0.85} />}
      {/* lapisan jauh: atap kota + pohon */}
      <g transform={`translate(${-farOff} 0)`} fill={p.far}>
        {[0, 900, 1800].map((x, i) => (
          <g key={i} transform={`translate(${x} 0)`}>
            <path d="M0 900 L0 740 L150 668 L310 740 L310 900 L430 900 L430 700 L560 622 L700 700 L700 900 L900 900 L900 1280 L0 1280 Z" />
            <circle cx={790} cy={700} r={104} /><circle cx={872} cy={752} r={76} />
            <rect x={782} y={760} width={18} height={170} />
          </g>
        ))}
      </g>
      {/* kabut jauh */}
      <ellipse cx={540 + Math.sin(t * 0.22) * 60} cy={1010} rx={760} ry={120} fill={p.fog} opacity={phase === 'malam' ? 0.14 : 0.2} filter="url(#soft14)" />
      {/* lapisan tengah: toko / gang / perempatan */}
      {variant === 'perempatan' ? (
        <g>
          <rect x={0} y={820} width={1080} height={460} fill={p.mid} />
          {/* pagar rendah + pohon kuburan hanya latar jauh */}
          {[90, 300, 760, 950].map((x, i) => (
            <g key={i}><circle cx={x} cy={790 - (i % 2) * 60} r={118} fill={p.near} /><rect x={x - 11} y={840} width={22} height={210} fill={p.near} /></g>
          ))}
          <rect x={0} y={1046} width={1080} height={16} fill={p.near} />
          {Array.from({length: 18}, (_, i) => <rect key={i} x={24 + i * 60} y={990} width={13} height={110} fill={p.near} />)}
          {/* papan nama jalan */}
          <rect x={806} y={560} width={18} height={560} fill={p.near} />
          <rect x={636} y={548} width={392} height={84} rx={10} fill="#1d3a34" stroke="#cfc4ae" strokeWidth={4} />
          <text x={832} y={602} textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize={37} letterSpacing={2} fill="#e6ddc9">BADAL PANDEAN</text>
        </g>
      ) : variant === 'dinding' ? (
        <g>
          <rect x={0} y={560} width={1080} height={720} fill={phase === 'malam' ? '#232b3e' : '#5a463c'} />
          {Array.from({length: 13}, (_, r) => (
            <g key={r}>
              <line x1={0} y1={616 + r * 56} x2={1080} y2={616 + r * 56} stroke="#000" strokeWidth={4} opacity={0.32} />
              {Array.from({length: 8}, (_, k) => (
                <line key={k} x1={((k * 148 + (r % 2) * 74) % 1080)} y1={560 + r * 56}
                  x2={((k * 148 + (r % 2) * 74) % 1080)} y2={616 + r * 56} stroke="#000" strokeWidth={4} opacity={0.26} />
              ))}
            </g>
          ))}
          <rect x={0} y={536} width={1080} height={30} fill={p.near} />
        </g>
      ) : variant === 'gang' ? (
        <g>
          <g transform={`translate(${-midOff} 0)`}>{[0, 760, 1520].map((x, i) => shopUnit(x, i))}</g>
          {/* mulut gang bata membingkai kanan */}
          <path d="M 1080 420 L 1080 1420 L 884 1420 L 884 700 Q 884 560 990 500 L 1080 460 Z" fill={phase === 'malam' ? '#1a2030' : '#4a3a34'} />
          {Array.from({length: 12}, (_, r) => (
            <line key={r} x1={892} y1={760 + r * 56} x2={1076} y2={760 + r * 56} stroke="#000" strokeWidth={4} opacity={0.35} />
          ))}
        </g>
      ) : (
        <g transform={`translate(${-midOff} 0)`}>{[0, 760, 1520].map((x, i) => shopUnit(x, i))}</g>
      )}
      {variant === 'pangkalan' && (
        <g>
          {/* atap seng pangkalan + papan + becak parkir siluet */}
          <path d="M -40 690 L 560 596 L 1120 690 L 1120 736 L -40 736 Z" fill={p.near} />
          {[70, 520, 970].map(x => <rect key={x} x={x} y={700} width={20} height={640} fill={p.near} />)}
          <rect x={300} y={618} width={480} height={74} rx={10} fill={p.accent} />
          <text x={540} y={667} textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize={39} letterSpacing={3} fill="#e8dcc2">PANGKALAN BECAK</text>
          <g opacity={0.82} transform="translate(96 1346) scale(0.44)">
            <circle cx={-235} cy={-118} r={118} fill="none" stroke="#0a0e12" strokeWidth={16} />
            <circle cx={305} cy={-102} r={102} fill="none" stroke="#0a0e12" strokeWidth={16} />
            <path d="M 66 -548 Q 66 -686 210 -700 Q 392 -704 452 -606 L 452 -534 Q 400 -638 250 -644 Q 110 -646 92 -534 Z" fill="#0a0e12" />
            <rect x={82} y={-344} width={292} height={34} rx={12} fill="#0a0e12" />
          </g>
        </g>
      )}
      {/* kabel listrik melintang */}
      <g stroke={p.near} strokeWidth={5} fill="none" opacity={0.85}>
        <path d={`M -60 ${404 + Math.sin(t * 0.5) * 3} Q 540 512 1140 396`} />
        <path d="M -60 466 Q 540 566 1140 458" />
        <path d="M -60 340 Q 540 438 1140 332" opacity={0.6} />
      </g>
      {/* lapisan dekat: tiang listrik kayu (penggaris jarak) */}
      <g transform={`translate(${-nearOff} 0)`}>
        {[0, 860, 1720].map((x, i) => tiang(x + 430, i, true))}
      </g>
      {/* jalan aspal tambal + pantulan */}
      <rect x={0} y={1280} width={1080} height={640} fill={p.road} />
      <g transform={`translate(${-mod(scroll, 420)} 0)`}>
        {[0, 420, 840, 1260].map((x, i) => (
          <g key={i}>
            <ellipse cx={x + 150} cy={1420 + (i % 2) * 130} rx={150} ry={26} fill="#000" opacity={0.2} />
            <rect x={x + 40} y={1330} width={210} height={16} rx={8} fill="#e6ddc9" opacity={phase === 'malam' ? 0.34 : 0.5} />
          </g>
        ))}
      </g>
      {(phase === 'malam' || phase === 'magrib') && (
        <g opacity={0.5 + lampPool * 0.3}>
          {Array.from({length: 26}, (_, i) => {
            const r = srand(i * 13 + 3);
            return <rect key={i} x={mod(r() * 1100 - scroll * 0.95, 1100) - 10} y={1310 + r() * 330}
              width={36 + r() * 90} height={5} rx={3} fill="#e8c98a" opacity={0.1 + r() * 0.3} />;
          })}
        </g>
      )}
      {/* kabut tengah + partikel */}
      <ellipse cx={300 + Math.sin(t * 0.3 + 2) * 90} cy={1240} rx={620} ry={86} fill={p.fog} opacity={phase === 'malam' ? 0.12 : 0.16} filter="url(#soft14)" />
      {dust.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.s} fill={phase === 'malam' ? '#e8c98a' : '#fff4d6'} opacity={d.o} />)}
    </svg>
  );
};

/* foreground dilewati kamera (blur DOF) */
const Foreground: React.FC<{scroll: number; frame: number; phase: Phase}> = ({scroll, frame, phase}) => {
  const x = 1180 - mod(scroll * 1.7 + frame * 0.001, 1500);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs><filter id="fgBlur"><feGaussianBlur stdDeviation={9} /></filter></defs>
      <g filter="url(#fgBlur)" opacity={0.8}>
        <circle cx={-110} cy={120} r={150} fill="#05070a" opacity={0.4} />
        <circle cx={1180} cy={60} r={120} fill="#05070a" opacity={0.6} />
      </g>
      <ellipse cx={540} cy={1920} rx={820} ry={240} fill="#000" opacity={phase === 'malam' ? 0.34 : 0.22} filter="url(#fgBlur)" />
    </svg>
  );
};

/* bayangan becak di dinding bata (layar kelir) */
const WallShadow: React.FC<{frame: number; pedalAngle: number}> = ({frame, pedalAngle}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    <defs><filter id="shBlur"><feGaussianBlur stdDeviation={3.2} /></filter></defs>
    <g opacity={0.64} filter="url(#shBlur)" transform="translate(600 1296) scale(0.98)">
      <circle cx={-235} cy={-118} r={118} fill="none" stroke="#000" strokeWidth={20} />
      <circle cx={305} cy={-102} r={102} fill="none" stroke="#000" strokeWidth={20} />
      <path d="M 66 -548 Q 66 -686 210 -700 Q 392 -704 452 -606 L 452 -500 L 82 -500 L 82 -344 L 374 -344 L 374 -310 L 60 -310 Z" fill="#000" />
      <circle cx={-128} cy={-640} r={52} fill="#000" />
      <path d={`M -190 -590 L -60 -470 L -118 -178 L -60 -178 L -40 -486`} stroke="#000" strokeWidth={44} fill="none" strokeLinecap="round" />
      <circle cx={212} cy={-612} r={46} fill="#000" />
      <path d="M 160 -566 L 268 -566 L 286 -352 L 150 -352 Z" fill="#000" />
      <line x1={-118 + Math.cos(pedalAngle) * 56} y1={-178 + Math.sin(pedalAngle) * 56}
            x2={-118 - Math.cos(pedalAngle) * 56} y2={-178 - Math.sin(pedalAngle) * 56}
            stroke="#000" strokeWidth={16} strokeLinecap="round" />
    </g>
    <rect x={0} y={0} width={1080} height={1920} fill="none" />
    <text x={0} y={0} fontSize={1} fill="none">{frame}</text>
  </svg>
);

/* ---------------- shot plan ---------------- */
type ShotCfg = {
  phase: Phase; variant: string; cam: number; ox: number; oy: number;
  becakX: number; ground: number; bScale: number;
  driver: Who | null; passenger: Who | null; ride: number; // kecepatan scroll px/frame
  pedalRate: number; effort: number; lamp: number;
  sardi?: number; faridaStand?: number; karsoStand?: number;
  spion?: boolean; wall?: boolean; dark?: number; passStiff?: boolean;
};
const SHOTS: Record<number, ShotCfg> = {
  1:  {phase:'sore', variant:'pangkalan', cam:1.02, ox:540, oy:1080, becakX:540, ground:1408, bScale:0.9, driver:null, passenger:null, ride:0, pedalRate:0, effort:0, lamp:0, karsoStand:196},
  2:  {phase:'sore', variant:'pangkalan', cam:1.14, ox:430, oy:1120, becakX:560, ground:1418, bScale:0.94, driver:null, passenger:null, ride:0, pedalRate:0, effort:0, lamp:0, karsoStand:250},
  3:  {phase:'sore', variant:'pangkalan', cam:1.62, ox:330, oy:1040, becakX:620, ground:1440, bScale:0.96, driver:null, passenger:null, ride:0, pedalRate:0, effort:0, lamp:0, karsoStand:330},
  4:  {phase:'sore', variant:'pangkalan', cam:1.1, ox:420, oy:1100, becakX:610, ground:1420, bScale:0.86, driver:null, passenger:null, ride:0, pedalRate:0, effort:0, lamp:0, karsoStand:352, sardi:128},
  5:  {phase:'sore', variant:'pangkalan', cam:1.5, ox:360, oy:1060, becakX:640, ground:1430, bScale:0.9, driver:null, passenger:null, ride:0, pedalRate:0, effort:0, lamp:0, karsoStand:360, sardi:140},
  6:  {phase:'magrib', variant:'gang', cam:1.06, ox:540, oy:1080, becakX:430, ground:1412, bScale:0.96, driver:'karso', passenger:null, ride:0, pedalRate:0, effort:0.1, lamp:0.55},
  7:  {phase:'magrib', variant:'gang', cam:1.12, ox:600, oy:1100, becakX:380, ground:1418, bScale:0.98, driver:'karso', passenger:null, ride:0, pedalRate:0, effort:0.1, lamp:0.7, faridaStand:880},
  8:  {phase:'magrib', variant:'gang', cam:1.48, ox:520, oy:1020, becakX:430, ground:1436, bScale:1.02, driver:'karso', passenger:null, ride:0, pedalRate:0, effort:0.15, lamp:0.8, faridaStand:872},
  9:  {phase:'magrib', variant:'gang', cam:1.78, ox:800, oy:1000, becakX:300, ground:1450, bScale:1.0, driver:'karso', passenger:null, ride:0, pedalRate:0, effort:0.1, lamp:0.85, faridaStand:806},
  10: {phase:'magrib', variant:'jalan', cam:1.16, ox:560, oy:1100, becakX:430, ground:1420, bScale:0.98, driver:'karso', passenger:'farida', ride:0, pedalRate:0, effort:0.12, lamp:0.9},
  11: {phase:'malam', variant:'jalan', cam:1.04, ox:540, oy:1080, becakX:450, ground:1412, bScale:0.97, driver:'karso', passenger:'farida', ride:9.5, pedalRate:0.34, effort:0.18, lamp:1},
  12: {phase:'malam', variant:'jalan', cam:1.34, ox:430, oy:1040, becakX:450, ground:1428, bScale:1.0, driver:'karso', passenger:'farida', ride:9, pedalRate:0.32, effort:0.22, lamp:1},
  13: {phase:'malam', variant:'jalan', cam:1.42, ox:700, oy:1020, becakX:420, ground:1432, bScale:1.0, driver:'karso', passenger:'farida', ride:8.4, pedalRate:0.3, effort:0.28, lamp:1},
  14: {phase:'malam', variant:'jalan', cam:1.18, ox:480, oy:1160, becakX:450, ground:1420, bScale:0.99, driver:'karso', passenger:'farida', ride:6.4, pedalRate:0.24, effort:0.55, lamp:0.95},
  15: {phase:'malam', variant:'dinding', cam:1.08, ox:540, oy:1080, becakX:440, ground:1416, bScale:0.97, driver:'karso', passenger:'farida', ride:4.6, pedalRate:0.19, effort:0.68, lamp:0.9, wall:true},
  16: {phase:'malam', variant:'jalan', cam:1.66, ox:400, oy:980, becakX:470, ground:1444, bScale:1.02, driver:'karso', passenger:'farida', ride:4.2, pedalRate:0.18, effort:0.72, lamp:0.88},
  17: {phase:'malam', variant:'jalan', cam:1.5, ox:500, oy:960, becakX:450, ground:1440, bScale:1.02, driver:'karso', passenger:'farida', ride:3.8, pedalRate:0.17, effort:0.76, lamp:0.85, spion:true},
  18: {phase:'malam', variant:'jalan', cam:1.24, ox:520, oy:1100, becakX:450, ground:1424, bScale:0.99, driver:'karso', passenger:'farida', ride:3.2, pedalRate:0.15, effort:0.84, lamp:0.42},
  19: {phase:'malam', variant:'jalan', cam:1.52, ox:720, oy:1000, becakX:420, ground:1436, bScale:1.0, driver:'karso', passenger:'farida', ride:2.8, pedalRate:0.14, effort:0.88, lamp:0.5},
  20: {phase:'malam', variant:'jalan', cam:1.56, ox:420, oy:990, becakX:460, ground:1440, bScale:1.02, driver:'karso', passenger:'farida', ride:2.4, pedalRate:0.13, effort:0.92, lamp:0.55},
  21: {phase:'malam', variant:'perempatan', cam:1.06, ox:540, oy:1080, becakX:410, ground:1414, bScale:0.97, driver:'karso', passenger:null, ride:0, pedalRate:0, effort:0.7, lamp:0.8, faridaStand:902},
  22: {phase:'malam', variant:'perempatan', cam:1.44, ox:780, oy:1020, becakX:330, ground:1434, bScale:1.0, driver:'karso', passenger:null, ride:0, pedalRate:0, effort:0.6, lamp:0.85, faridaStand:838},
  23: {phase:'malam', variant:'perempatan', cam:1.12, ox:540, oy:1090, becakX:450, ground:1418, bScale:0.98, driver:null, passenger:null, ride:0, pedalRate:0, effort:0, lamp:0, dark:1},
  24: {phase:'malam', variant:'perempatan', cam:1.1, ox:540, oy:1080, becakX:450, ground:1416, bScale:0.99, driver:'farida', passenger:'karso', ride:0, pedalRate:0, effort:0.15, lamp:1, passStiff:true},
  25: {phase:'malam', variant:'perempatan', cam:1.3, ox:560, oy:1060, becakX:450, ground:1426, bScale:1.0, driver:'farida', passenger:'karso', ride:5.5, pedalRate:0.26, effort:0.2, lamp:1, passStiff:true},
  26: {phase:'subuh', variant:'pangkalan', cam:1.0, ox:540, oy:1080, becakX:450, ground:1408, bScale:0.94, driver:'farida', passenger:'karso', ride:8.5, pedalRate:0.3, effort:0.18, lamp:0.35, passStiff:true, sardi:102},
  27: {phase:'subuh', variant:'jalan', cam:1.05, ox:540, oy:1080, becakX:450, ground:1410, bScale:0.9, driver:'farida', passenger:'karso', ride:7.5, pedalRate:0.28, effort:0.18, lamp:0.3, passStiff:true},
};
const SPEAKER: Record<number, string> = {4:'PAK SARDI',5:'KARSO',7:'FARIDA',8:'KARSO',9:'FARIDA',12:'KARSO',13:'FARIDA',16:'KARSO',19:'FARIDA',20:'KARSO',22:'FARIDA',25:'FARIDA'};

const shotStart = (ln: number) => (ln === 1 ? 0 : STARTS[ln] - 12);
const shotEnd = (ln: number) => (ln === 27 ? TOTAL_FRAMES : STARTS[ln + 1] - 12);

const Shot: React.FC<{ln: number; g: number}> = ({ln, g}) => {
  const cfg = SHOTS[ln];
  const local = g - shotStart(ln);
  const dur = shotEnd(ln) - shotStart(ln);
  const push = 1 + seg(local, 0, dur) * 0.055;
  const scroll = local * cfg.ride + ln * 977;
  const pedalAngle = 0.7 + local * cfg.pedalRate + (cfg.ride === 0 ? 0.35 : 0);
  const wheelAngle = (scroll / 118) * (180 / Math.PI);
  const speaking = g >= STARTS[ln] && g <= STARTS[ln] + DURS[ln];
  const talk = speaking && SPEAKER[ln] ? 0.45 + 0.55 * Math.abs(Math.sin(g * 0.55)) : 0;
  const belShake = (ln === 15 && g > EVENTS.bel_15 - 6 && g < EVENTS.bel_15 + 42) ||
                   (ln === 25 && g > EVENTS.bel_25 - 6 && g < EVENTS.bel_25 + 42) ? 1 : 0;
  const spionEmpty = ln === 17 ? ramp(g, STARTS[17] + 52, STARTS[17] + 78, STARTS[17] + 150, STARTS[17] + 182) : 0;
  const faridaWalk = ln === 7 ? seg(g, STARTS[7] - 10, STARTS[7] + 58) : 1;
  const faridaX = cfg.faridaStand !== undefined
    ? (ln === 7 ? lerp(1030, cfg.faridaStand, faridaWalk) : cfg.faridaStand) : 0;
  const hover = (ln === 21 || ln === 22) ? 72 + Math.sin(g / 30 * 1.6) * 6 : 0;
  const darkAmt = cfg.dark ? ramp(g, shotStart(23), shotStart(23) + 26, shotEnd(23) - 18, shotEnd(23)) : 0;
  const lampNow = ln === 18 ? lerp(0.9, 0.34, seg(g, STARTS[18], STARTS[18] + 90)) : cfg.lamp;
  return (
    <AbsoluteFill style={{background: '#0a0e14', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${cfg.cam * push})`,
                   transformOrigin: `${cfg.ox}px ${cfg.oy}px`}}>
        <Street phase={cfg.phase} scroll={scroll} frame={g} variant={cfg.variant} lampPool={lampNow} />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <defs>
            <radialGradient id="lampGlow">
              <stop offset="0%" stopColor="#f6dfae" stopOpacity={0.9} />
              <stop offset="45%" stopColor="#e8c98a" stopOpacity={0.32} />
              <stop offset="100%" stopColor="#e8c98a" stopOpacity={0} />
            </radialGradient>
            <linearGradient id="lampCone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f6dfae" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#f6dfae" stopOpacity={0} />
            </linearGradient>
          </defs>
          {cfg.sardi !== undefined && (
            <Standing who="sardi" x={cfg.sardi} ground={cfg.ground + 4} scale={0.96} dir={1} frame={g}
              talk={SPEAKER[ln] === 'PAK SARDI' ? talk : 0}
              arm={ln === 4 ? 'point' : ln === 26 ? 'wave' : 'hold'}
              nod={ln === 4 ? 3 : 0} />
          )}
          <Becak x={cfg.becakX} ground={cfg.ground} scale={cfg.bScale} frame={g}
            pedalAngle={pedalAngle} wheelAngle={wheelAngle} lamp={lampNow}
            driver={cfg.driver} passenger={cfg.passenger}
            talkDriver={SPEAKER[ln] === 'KARSO' && cfg.driver === 'karso' ? talk : 0}
            talkPass={SPEAKER[ln] === 'FARIDA' && cfg.passenger === 'farida' ? talk : 0}
            effort={cfg.effort} spionEmpty={spionEmpty} belShake={belShake}
            driverHeadDir={ln === 20 || ln === 21 ? -1 : 1} passStiff={cfg.passStiff} />
          {cfg.karsoStand !== undefined && (
            <Standing who="karso" x={cfg.karsoStand} ground={cfg.ground + 4} scale={0.99}
              dir={ln === 4 || ln === 5 ? -1 : 1} frame={g}
              talk={SPEAKER[ln] === 'KARSO' ? talk : 0}
              arm={ln === 3 ? 'hold' : 'idle'} nod={ln === 2 ? 5 : 0} />
          )}
          {cfg.faridaStand !== undefined && (
            <Standing who="farida" x={faridaX} ground={cfg.ground + 4} scale={0.97} dir={-1} frame={g}
              talk={SPEAKER[ln] === 'FARIDA' ? talk : 0}
              walkPhase={(1030 - faridaX) / 54} walkAmt={ln === 7 && faridaWalk < 1 ? 1 : 0}
              arm={ln === 9 ? 'money' : ln === 22 ? 'point' : 'hold'}
              hover={hover} money={ln === 9} nod={ln === 21 || ln === 22 ? 2 : 0} />
          )}
          {/* uang dingin di saku Karso (b18): kilau dingin kecil di saku */}
          {ln === 18 && (
            <g opacity={0.5 + 0.5 * Math.sin(g * 0.3)}>
              <circle cx={cfg.becakX - 196 * cfg.bScale} cy={cfg.ground - 392 * cfg.bScale} r={26} fill="#bcd6f2" opacity={0.28} />
              <rect x={cfg.becakX - 222 * cfg.bScale} y={cfg.ground - 408 * cfg.bScale} width={52} height={24} rx={3}
                fill="#cfd8e2" opacity={0.75} transform={`rotate(-10 ${cfg.becakX - 196 * cfg.bScale} ${cfg.ground - 396 * cfg.bScale})`} />
            </g>
          )}
        </svg>
        {cfg.wall && <WallShadow frame={g} pedalAngle={pedalAngle} />}
        <Foreground scroll={scroll} frame={g} phase={cfg.phase} />
      </div>
      {darkAmt > 0 && <AbsoluteFill style={{background: '#02040a', opacity: darkAmt * 0.94}} />}
      {/* grade + vignette */}
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
        <defs>
          <radialGradient id="vig2" cx="50%" cy="46%" r="78%">
            <stop offset="56%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#000" stopOpacity={0.5} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#vig2)" />
      </svg>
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
        <div style={{fontFamily: 'Georgia, serif', fontSize: 30, letterSpacing: 5, color: '#e8c98a',
                     textShadow: '0 2px 10px #000'}}>{sub.speaker}</div>
      )}
      <div style={{fontFamily: 'Georgia, serif', fontWeight: 'bold', fontSize: 47, lineHeight: 1.28,
                   textAlign: 'center', whiteSpace: 'pre-line',
                   color: isDialog ? '#ffd968' : '#f4efe2',
                   textShadow: '0 3px 0 #000, 0 0 22px rgba(0,0,0,0.9)'}}>{sub.text}</div>
    </div>
  );
};

export const BecakVideo: React.FC = () => {
  const g = useCurrentFrame();
  let ln = 27;
  for (let i = 1; i <= 27; i++) if (g >= shotStart(i) && g < shotEnd(i)) { ln = i; break; }
  const endcard = seg(g, EVENTS.endcard + 8, EVENTS.endcard + 34);
  return (
    <AbsoluteFill style={{background: '#0a0e14'}}>
      <Shot ln={ln} g={g} />
      {endcard < 0.5 && (
        <div style={{position: 'absolute', top: 54, left: 0, right: 0, textAlign: 'center',
                     fontFamily: 'Georgia, serif', fontSize: 31, letterSpacing: 6,
                     color: 'rgba(244,239,226,0.88)', textShadow: '0 2px 12px #000'}}>
          JANGAN ANTAR FARIDA KE PEREMPATAN ITU
        </div>
      )}
      <Subtitles g={g} />
      {endcard > 0 && (
        <AbsoluteFill style={{background: `rgba(4,6,12,${endcard * 0.88})`, display: 'flex',
                              flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30}}>
          <div style={{fontFamily: 'Georgia, serif', fontWeight: 'bold', fontSize: 64, lineHeight: 1.3,
                       textAlign: 'center', color: '#f4efe2', padding: '0 90px'}}>
            JANGAN ANTAR FARIDA<br />KE PEREMPATAN ITU
          </div>
          <div style={{fontFamily: 'Georgia, serif', fontSize: 38, letterSpacing: 8, color: '#e8c98a'}}>— TAMAT —</div>
          <div style={{fontFamily: 'Georgia, serif', fontSize: 36, color: '#cfd6e2', textAlign: 'center', padding: '0 90px'}}>
            Follow Siluet Malam Stories — satu video, satu larangan 🌑
          </div>
          <div style={{fontFamily: 'Georgia, serif', fontSize: 32, color: '#93a7cc', textAlign: 'center', padding: '0 90px'}}>
            Kirim ke teman yang sering pulang tengah malam.
          </div>
        </AbsoluteFill>
      )}
      <Audio src={staticFile('assets/mix.wav')} />
    </AbsoluteFill>
  );
};
