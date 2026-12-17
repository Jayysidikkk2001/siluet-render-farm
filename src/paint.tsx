import React from 'react';
import {rnd, lerp, mixC} from './assets';

/*
 * LAPISAN PAINTERLY v4 — kritik Paduka 2026-12-17 05.43 WIB:
 * "shot dekat masih kebaca vektor bersih, belum se-painterly patokan gw".
 * Teknik: (1) displacement tepi kasar organik pada seluruh scene,
 * (2) sapuan kuas broken-color (amber/teal/ungu) searah cahaya,
 * (3) dab impasto pendek + speck tekstur material,
 * (4) wash warna lembut + kolam cahaya bertepi tidak tegas,
 * (5) kabut bertepi organik. Skala/timing/rig tidak diubah.
 */

export const PaintDefs: React.FC = () => (
  <defs>
    {/* tepi kasar organik: displacement skala kecil, seed tetap (tidak boiling) */}
    <filter id="roughPaint" x="-4%" y="-4%" width="108%" height="108%">
      <feTurbulence type="fractalNoise" baseFrequency="0.011 0.019" numOctaves="2" seed="7" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="roughSoft" x="-6%" y="-6%" width="112%" height="112%">
      <feTurbulence type="fractalNoise" baseFrequency="0.02 0.03" numOctaves="2" seed="13" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" />
      <feGaussianBlur stdDeviation="7" />
    </filter>
    <filter id="paintBlur" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="26" />
    </filter>
    <filter id="paintBlurSm" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="8" />
    </filter>
    <radialGradient id="poolWarm" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(255,196,110,0.30)" />
      <stop offset="55%" stopColor="rgba(255,178,96,0.12)" />
      <stop offset="100%" stopColor="rgba(255,170,90,0)" />
    </radialGradient>
    <radialGradient id="poolCool" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(110,170,205,0.22)" />
      <stop offset="60%" stopColor="rgba(96,150,195,0.09)" />
      <stop offset="100%" stopColor="rgba(90,140,190,0)" />
    </radialGradient>
  </defs>
);

/* satu sapuan kuas: bentuk lensa meruncing, sedikit melengkung */
const stroke = (x: number, y: number, len: number, wid: number, ang: number, col: string, op: number, key: string) => {
  const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
  const px = -Math.sin(ang) * wid, py = Math.cos(ang) * wid;
  const mx = x + dx / 2, my = y + dy / 2;
  return (
    <path key={key}
      d={`M${x} ${y} Q ${mx + px} ${my + py}, ${x + dx} ${y + dy} Q ${mx - px * 0.7} ${my - py * 0.7}, ${x} ${y} Z`}
      fill={col} opacity={op} />
  );
};

const skyCols = (dusk: number) => [
  mixC([255, 176, 102], [120, 110, 150], dusk),
  mixC([238, 128, 96], [84, 92, 138], dusk),
  mixC([196, 110, 128], [70, 74, 124], dusk),
  mixC([128, 116, 160], [52, 66, 116], dusk),
  mixC([92, 130, 150], [40, 78, 110], dusk),
  mixC([255, 214, 150], [168, 164, 178], dusk),
];
const groundCols = (dusk: number) => [
  mixC([120, 132, 92], [40, 64, 72], dusk),
  mixC([86, 104, 76], [30, 52, 66], dusk),
  mixC([150, 122, 84], [72, 66, 76], dusk),
  mixC([64, 84, 84], [24, 44, 64], dusk),
  mixC([196, 150, 96], [104, 92, 96], dusk),
  mixC([44, 58, 62], [16, 30, 52], dusk),
];
const roomCols = (dusk: number) => [
  mixC([168, 126, 84], [96, 78, 74], dusk),
  mixC([132, 98, 68], [74, 62, 66], dusk),
  mixC([196, 152, 102], [122, 100, 92], dusk),
  mixC([96, 72, 56], [52, 48, 60], dusk),
  mixC([120, 140, 160], [70, 92, 122], dusk),
];

export const PainterlyOverlay: React.FC<{
  t: number; dusk: number; seed?: number; interior?: boolean;
}> = ({t, dusk, seed = 3, interior = false}) => {
  const drift = Math.sin(t * 0.14 + seed) * 7;
  const sky = skyCols(dusk), gnd = groundCols(dusk), room = roomCols(dusk);

  /* sapuan panjang searah cahaya: langit horizontal miring, tanah diagonal */
  const longStrokes = interior
    ? Array.from({length: 150}).map((_, i) => {
        const wall = i < 105;
        const x = rnd(seed * 101 + i * 13) * 1180 - 90;
        const y = wall ? 440 + rnd(seed * 103 + i * 17) * 580 : 1020 + rnd(seed * 107 + i * 19) * 210;
        const len = 70 + rnd(i * 7 + seed) * 210;
        const wid = 6 + rnd(i * 11) * 15;
        const ang = wall ? (rnd(i * 3) - 0.5) * 0.22 : (rnd(i * 3) - 0.5) * 0.1;
        const col = room[Math.floor(rnd(i * 29 + seed) * room.length)];
        return stroke(x + drift * 0.4, y, len, wid, ang, col, 0.1 + rnd(i * 31) * 0.13, `L${i}`);
      })
    : Array.from({length: 230}).map((_, i) => {
        const inSky = i < 128;
        const x = rnd(seed * 101 + i * 13) * 1220 - 110;
        const y = inSky ? 30 + rnd(seed * 103 + i * 17) * 730 : 740 + rnd(seed * 107 + i * 19) * 500;
        const len = inSky ? 120 + rnd(i * 7 + seed) * 300 : 70 + rnd(i * 7 + seed) * 200;
        const wid = 6 + rnd(i * 11) * (inSky ? 17 : 13);
        const ang = inSky ? -0.05 + (rnd(i * 3) - 0.5) * 0.16 : 0.06 + (rnd(i * 3) - 0.5) * 0.3;
        const palette = inSky ? sky : gnd;
        const col = palette[Math.floor(rnd(i * 29 + seed) * palette.length)];
        return stroke(x + drift, y, len, wid, ang, col, 0.09 + rnd(i * 31) * 0.13, `L${i}`);
      });

  /* dab impasto pendek: pecah permukaan aset (atap, dinding, daun, tanah) */
  const dabs = Array.from({length: interior ? 340 : 430}).map((_, i) => {
    const x = rnd(seed * 211 + i * 23) * 1120 - 20;
    const y = interior
      ? 430 + rnd(seed * 223 + i * 29) * 810
      : 300 + Math.pow(rnd(seed * 223 + i * 29), 0.72) * 940;
    const len = 16 + rnd(i * 7) * 58;
    const wid = 3 + rnd(i * 11) * 7;
    const ang = (rnd(i * 13) - 0.5) * 0.85 + (i % 5 === 0 ? 0.9 : 0);
    const palette = interior ? room : (y < 740 ? sky : gnd);
    const col = palette[Math.floor(rnd(i * 37 + seed) * palette.length)];
    return stroke(x, y, len, wid, ang, col, 0.1 + rnd(i * 41) * 0.16, `D${i}`);
  });

  /* speck tekstur material: titik/garis mikro terang-gelap */
  const speck = Array.from({length: 420}).map((_, i) => {
    const x = rnd(seed * 307 + i * 31) * 1080;
    const y = interior ? 420 + rnd(seed * 311 + i * 37) * 828 : 120 + rnd(seed * 311 + i * 37) * 1120;
    const light = i % 2 === 0;
    return (
      <path key={`S${i}`} d={`M${x} ${y} l${3 + rnd(i * 3) * 9} ${(rnd(i * 5) - 0.5) * 5}`}
        stroke={light ? 'rgba(255,226,180,0.55)' : 'rgba(8,12,20,0.55)'}
        strokeWidth={1 + rnd(i * 7) * 1.8} strokeLinecap="round" opacity={0.1 + rnd(i * 11) * 0.16} />
    );
  });

  return (
    <g pointerEvents="none">
      {/* wash warna besar lembut: amber dari kiri (magrib), teal kanan, ungu atas */}
      <g style={{mixBlendMode: 'soft-light'}} opacity={0.85}>
        <ellipse cx={interior ? 470 : 240} cy={interior ? 800 : 700} rx="620" ry="430" fill="url(#poolWarm)" filter="url(#paintBlur)" />
        <ellipse cx={interior ? 880 : 920} cy={interior ? 640 : 420} rx="540" ry="460" fill="url(#poolCool)" filter="url(#paintBlur)" />
        {!interior && <ellipse cx="540" cy="120" rx="700" ry="300" fill="rgba(112,88,160,0.20)" filter="url(#paintBlur)" />}
        <ellipse cx="540" cy="1180" rx="720" ry="240" fill="rgba(38,80,86,0.20)" filter="url(#paintBlur)" />
      </g>
      {/* sapuan kuas broken-color */}
      <g style={{mixBlendMode: 'soft-light'}}>{longStrokes}</g>
      <g style={{mixBlendMode: 'overlay'}} opacity={0.8}>{dabs}</g>
      <g>{speck}</g>
      {/* kabut bertepi organik (displacement + blur) */}
      {!interior && [0, 1, 2].map((i) => (
        <ellipse key={`fog${i}`}
          cx={540 + Math.sin(t * 0.1 + i * 2.2 + seed) * 200} cy={930 + i * 96}
          rx={660} ry={30 + i * 12} fill="rgba(222,230,244,0.16)"
          opacity={0.55 + dusk * 0.45} filter="url(#roughSoft)" />
      ))}
      {interior && (
        <g>
          {/* cahaya jendela dingin menyapu lantai, tepi organik */}
          <path d="M150 852 L372 852 L520 1120 L210 1120 Z" fill="rgba(150,184,228,0.13)" filter="url(#roughSoft)" />
          {/* kolam cahaya lampu di dinding */}
          <ellipse cx="500" cy="830" rx="360" ry="300" fill="url(#poolWarm)" filter="url(#paintBlurSm)" opacity={0.8} />
        </g>
      )}
    </g>
  );
};
