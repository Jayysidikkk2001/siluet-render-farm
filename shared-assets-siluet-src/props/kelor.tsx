import React from 'react';
import {RIM} from '../rig/rig';
import {GROUND, PPM} from '../fx/index';

/* KOMPONEN KELOR (ACC Paduka 2027-01-01, revisi episode Kelor:
   "revisi ulang banyakk cacat semuanya" = pengecualian shared-assets
   lock untuk komponen kelor/tangkai/jari yang dibutuhkan).
   Ciri kelor yang wajib terbaca sekali lirik, BUKAN pohon generik:
   batang ramping bercabang, daun majemuk menyirip tiga tingkat =
   tangkai bercabang dengan anak daun kecil oval berpasangan,
   polong panjang tipis menggantung. Twist: daun terakhir menekuk
   jadi JARI (telapak + 5 jari beruas + kuku + anak daun kelor
   tumbuh dari buku jari) yang menggenggam pergelangan tokoh.
   Skala 269 px/m, siluet gelap berlapis, warna hanya aksen cahaya. */
const NEAR = '#070a18', MID = '#0d1428', LEAF = '#101a33', POD = '#141d3a';
type XY = {x: number; y?: number; s?: number; frame?: number; flip?: boolean};
const wrap = (x: number, y: number, s: number, flip?: boolean) =>
  `translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/* Satu tangkai daun majemuk kelor: batang tangkai + anak daun oval
   berpasangan mengecil ke ujung + anak daun terminal. Origin pangkal
   tangkai, arah tumbuh +x lokal sebelum rotasi pemanggil.
   n = jumlah pasang anak daun tampil (daun menipis = n kecil). */
export const TangkaiDaunKelor: React.FC<{
  len?: number; n?: number; leafRx?: number; sway?: number; seed?: number;
}> = ({len = 190, n = 6, leafRx = 21, sway = 0, seed = 0}) => {
  const pairs = Math.max(0, Math.round(n));
  const leaflet = (cx: number, cy: number, rx: number, ang: number, k: number) => (
    <g key={k} transform={`translate(${cx} ${cy}) rotate(${ang})`}>
      <ellipse cx={rx * 0.82} cy="0" rx={rx} ry={rx * 0.58}
        fill={k % 2 ? LEAF : MID}
        stroke="rgba(255,214,130,0.26)" strokeWidth="2" />
      <path d={`M${rx * 0.1} 0 L${rx * 1.55} 0`}
        stroke="rgba(190,205,240,0.30)" strokeWidth="2" />
    </g>
  );
  // sub-tangkai menyirip: batang utama melengkung menjuntai, 3-4 cabang
  // samping, tiap cabang anak daun oval berpasangan (daun majemuk kelor)
  const subs = pairs === 0 ? [] : [0.30, 0.52, 0.74, 0.94].slice(0, pairs >= 5 ? 4 : pairs >= 3 ? 3 : 2);
  return (
    <g transform={`rotate(${sway})`}>
      <path d={`M0 0 Q${len * 0.52} ${-len * 0.13} ${len} ${-len * 0.05}`}
        stroke={NEAR} strokeWidth="6.5" fill="none" strokeLinecap="round" />
      {subs.map((f, si) => {
        const bx = len * f, by = -len * 0.13 * Math.sin(Math.PI * f * 0.72);
        const subLen = len * (0.52 - 0.20 * f);
        return (
          <g key={si}>
            {[-1, 1].map((d) => {
              const ang = d * (58 + ((seed + si * 13) % 17)) - 8;
              const ex = bx + Math.cos(ang * Math.PI / 180) * subLen;
              const ey = by + Math.sin(ang * Math.PI / 180) * subLen * 0.82;
              return (
                <g key={d}>
                  <path d={`M${bx} ${by} Q${(bx + ex) / 2} ${(by + ey) / 2 - 7} ${ex} ${ey}`}
                    stroke={NEAR} strokeWidth="4" fill="none" strokeLinecap="round" />
                  {[0.34, 0.62, 0.9].map((lf, li) => {
                    const lx = bx + (ex - bx) * lf, ly = by + (ey - by) * lf;
                    const rx = leafRx * (1.05 - 0.30 * lf) * (0.92 + ((seed + li * 7 + si) % 5) * 0.05);
                    return leaflet(lx, ly, rx, ang + (li % 2 ? 26 : -24) * d, si * 10 + d * 3 + li);
                  })}
                  {leaflet(ex, ey, leafRx * 0.8, ang + 6, si * 10 + d * 3 + 9)}
                </g>
              );
            })}
          </g>
        );
      })}
      {pairs > 0 && leaflet(len, -len * 0.05, leafRx * 0.95, -6, 99)}
    </g>
  );
};

/* POHON KELOR utuh ~4,6 m: batang ramping, cabang menyebar, rumpun
   tangkai daun majemuk (bukan blob canopy), polong menggantung,
   cabang bawah menjulur ke kiri (-x, ke arah tokoh) dengan tangkai
   yang bisa dipetik. daun 0..1 = kerapatan rumpun; tangkaiBawah
   0=tidak ada, 1=penuh, 2=menipis, 3=satu daun besar tersisa;
   petik 0..1 = anak daun jatuh beterbangan saat dipetik. */
export const PohonKelor: React.FC<XY & {
  daun?: number; tangkaiBawah?: number; petik?: number; miring?: number;
}> = ({x, y = GROUND, s = 1, frame = 0, flip, daun = 1, tangkaiBawah = 1,
  petik = 0, miring = 0}) => {
  const t = frame / 30;
  const sway = Math.sin(t * 0.85 + x * 0.01) * 1.1;
  const H = 4.6 * PPM;
  // ujung cabang: [x, y, rotasi tangkai, panjang tangkai, seed]
  const clusters: [number, number, number, number, number][] = [
    [-1.55 * PPM, -3.55 * PPM, -168, 210, 3], [-0.95 * PPM, -4.05 * PPM, -128, 225, 7],
    [-0.25 * PPM, -4.38 * PPM, -96, 215, 11], [0.55 * PPM, -4.30 * PPM, -58, 225, 5],
    [1.25 * PPM, -3.95 * PPM, -28, 215, 13], [1.70 * PPM, -3.30 * PPM, 4, 200, 17],
    [-1.85 * PPM, -2.85 * PPM, -176, 195, 19], [1.85 * PPM, -2.70 * PPM, 14, 190, 23],
    [-0.70 * PPM, -3.30 * PPM, -112, 200, 29], [0.85 * PPM, -3.20 * PPM, -44, 200, 31],
    [-1.20 * PPM, -3.05 * PPM, -150, 190, 37], [1.30 * PPM, -3.02 * PPM, -18, 190, 43],
    [0.05 * PPM, -3.75 * PPM, -80, 205, 47], [-0.35 * PPM, -2.95 * PPM, -128, 175, 51],
    [0.55 * PPM, -2.88 * PPM, -52, 175, 57],
  ];
  const showN = Math.round(clamp01(daun) * clusters.length);
  const pods: [number, number, number][] = [
    [-1.25 * PPM, -3.15 * PPM, 0.42], [-0.45 * PPM, -3.75 * PPM, 0.5],
    [0.35 * PPM, -3.85 * PPM, 0.38], [1.05 * PPM, -3.45 * PPM, 0.46],
    [1.55 * PPM, -2.95 * PPM, 0.34], [-1.65 * PPM, -2.55 * PPM, 0.36],
  ];
  return (
    <g transform={wrap(x, y, s, flip)}>
      <ellipse cx="0" cy="10" rx={1.05 * PPM} ry="20" fill="rgba(0,0,0,0.55)" />
      <g transform={`rotate(${miring} 0 0)`}>
        {/* akar + batang ramping bertekstur kulit */}
        <path d={`M${-0.30 * PPM} 0 Q${-0.16 * PPM} ${-0.35 * PPM} ${-0.11 * PPM} ${-1.1 * PPM}
          L${-0.07 * PPM} ${-2.55 * PPM} L${0.09 * PPM} ${-2.55 * PPM}
          L${0.13 * PPM} ${-1.1 * PPM} Q${0.20 * PPM} ${-0.35 * PPM} ${0.34 * PPM} 0
          Q0 ${-0.07 * PPM} ${-0.30 * PPM} 0 Z`} fill={NEAR} />
        {[-0.05, 0.015, 0.07].map((f, i) => (
          <path key={i} d={`M${f * PPM} ${-0.08 * PPM} Q${(f + 0.02) * PPM} ${-1.3 * PPM} ${f * 0.7 * PPM} ${-2.45 * PPM}`}
            stroke="rgba(150,168,220,0.20)" strokeWidth="4" fill="none" />
        ))}
        <path d={`M${0.115 * PPM} ${-0.1 * PPM} L${0.085 * PPM} ${-2.5 * PPM}`}
          stroke={RIM} strokeWidth="4" opacity="0.75" />
        {/* cabang utama menyebar */}
        <g stroke={NEAR} fill="none" strokeLinecap="round">
          <path d={`M0 ${-2.5 * PPM} Q${-0.85 * PPM} ${-3.05 * PPM} ${-1.55 * PPM} ${-3.55 * PPM}`} strokeWidth="21" />
          <path d={`M0 ${-2.55 * PPM} Q${-0.45 * PPM} ${-3.5 * PPM} ${-0.95 * PPM} ${-4.05 * PPM}`} strokeWidth="19" />
          <path d={`M0 ${-2.6 * PPM} Q${-0.12 * PPM} ${-3.6 * PPM} ${-0.25 * PPM} ${-4.38 * PPM}`} strokeWidth="17" />
          <path d={`M0 ${-2.6 * PPM} Q${0.30 * PPM} ${-3.55 * PPM} ${0.55 * PPM} ${-4.30 * PPM}`} strokeWidth="17" />
          <path d={`M0 ${-2.55 * PPM} Q${0.70 * PPM} ${-3.35 * PPM} ${1.25 * PPM} ${-3.95 * PPM}`} strokeWidth="19" />
          <path d={`M0 ${-2.45 * PPM} Q${0.95 * PPM} ${-2.95 * PPM} ${1.70 * PPM} ${-3.30 * PPM}`} strokeWidth="20" />
          <path d={`M${-0.04 * PPM} ${-2.2 * PPM} Q${-1.0 * PPM} ${-2.55 * PPM} ${-1.85 * PPM} ${-2.85 * PPM}`} strokeWidth="16" />
          <path d={`M${0.05 * PPM} ${-2.15 * PPM} Q${1.0 * PPM} ${-2.45 * PPM} ${1.85 * PPM} ${-2.70 * PPM}`} strokeWidth="16" />
        </g>
        {/* ranting orde-2 menjalar ke rumpun daun */}
        <g stroke={NEAR} fill="none" strokeLinecap="round" strokeWidth="8">
          <path d={`M${-0.85 * PPM} ${-3.05 * PPM} Q${-1.35 * PPM} ${-3.30 * PPM} ${-1.85 * PPM} ${-2.95 * PPM}`} />
          <path d={`M${-0.45 * PPM} ${-3.5 * PPM} Q${-0.30 * PPM} ${-3.95 * PPM} ${-0.05 * PPM} ${-4.15 * PPM}`} />
          <path d={`M${0.70 * PPM} ${-3.35 * PPM} Q${1.25 * PPM} ${-3.45 * PPM} ${1.80 * PPM} ${-3.10 * PPM}`} />
          <path d={`M${0.30 * PPM} ${-3.55 * PPM} Q${0.75 * PPM} ${-3.80 * PPM} ${1.15 * PPM} ${-3.70 * PPM}`} />
          <path d={`M${-0.70 * PPM} ${-3.28 * PPM} Q${-1.15 * PPM} ${-3.55 * PPM} ${-1.55 * PPM} ${-3.80 * PPM}`} />
        </g>
        {/* polong kelor panjang tipis menggantung */}
        {pods.map(([px, py, pl], i) => (
          <g key={i} transform={`translate(${px} ${py}) rotate(${Math.sin(t * 1.1 + i * 1.7) * 3.2})`}>
            <path d={`M0 0 Q17 ${pl * PPM * 0.42} 4 ${pl * PPM * 0.85} Q-14 ${pl * PPM * 0.42} 0 0 Z`}
              fill={POD} stroke="rgba(255,214,130,0.30)" strokeWidth="2" />
          </g>
        ))}
        {/* rumpun tangkai daun majemuk di ujung cabang */}
        <g transform={`rotate(${sway} 0 ${-3.2 * PPM})`}>
          {clusters.slice(0, showN).map(([cx, cy, rot, len, seed], i) => (
            <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
              <TangkaiDaunKelor len={len} n={6} leafRx={25}
                sway={Math.sin(t * 1.3 + seed) * 2.4} seed={seed} />
            </g>
          ))}
        </g>
        {/* cabang bawah menjulur ke tokoh: tangkai yang dipetik */}
        {tangkaiBawah > 0 && (
          <g>
            <path d={`M${-0.05 * PPM} ${-1.82 * PPM} Q${-0.62 * PPM} ${-1.70 * PPM} ${-1.12 * PPM} ${-1.56 * PPM}`}
              stroke={NEAR} strokeWidth="20" fill="none" strokeLinecap="round" />
            <g transform={`translate(${-1.12 * PPM} ${-1.56 * PPM}) rotate(178)`}>
              <TangkaiDaunKelor len={215} n={tangkaiBawah >= 3 ? 0 : tangkaiBawah >= 2 ? 3 : 6}
                leafRx={23} sway={Math.sin(t * 1.5) * 2} seed={41} />
            </g>
            {tangkaiBawah >= 3 && (
              <g transform={`translate(${-1.30 * PPM} ${-1.50 * PPM}) rotate(-24)`}>
                <ellipse cx="0" cy="0" rx={0.17 * PPM} ry={0.115 * PPM} fill={LEAF}
                  stroke="rgba(255,214,130,0.65)" strokeWidth="3.5" />
                <path d={`M${-0.15 * PPM} 0 Q0 ${-0.03 * PPM} ${0.15 * PPM} 0`}
                  stroke="rgba(255,222,160,0.55)" strokeWidth="3" fill="none" />
              </g>
            )}
          </g>
        )}
        {/* anak daun jatuh saat dipetik */}
        {petik > 0 && Array.from({length: 7}, (_, i) => {
          const ph = (t * 0.55 + i * 0.19) % 1;
          const lx = -1.25 * PPM + Math.sin(ph * 9 + i * 2.1) * 46 + i * 16;
          const ly = -1.56 * PPM + ph * 1.42 * PPM;
          return (
            <ellipse key={i} cx={lx} cy={ly} rx="17" ry="11" fill={LEAF}
              opacity={petik * (1 - ph * 0.55)}
              transform={`rotate(${ph * 260 + i * 40} ${lx} ${ly})`} />
          );
        })}
      </g>
      <title>pohon kelor</title>
      {H > 0 && null}
    </g>
  );
};

/* TANGKAI KELOR close-up (prop ritual): tangkai bercabang dengan anak
   daun; daunSisa = pasang anak daun tersisa; daunTerakhir 0..1 =
   daun besar sebesar telapak di ujung, denyut urat amber berdenyut
   (hangat/berdenyut terbaca), hangat = glow. Origin pangkal tangkai,
   ujung daun ke +x lokal. */
export const TangkaiKelor: React.FC<XY & {
  daunSisa?: number; daunTerakhir?: number; denyut?: number; rot?: number;
}> = ({x, y = GROUND, s = 1, frame = 0, flip, daunSisa = 5,
  daunTerakhir = 0, denyut = 0, rot = 0}) => {
  const t = frame / 30;
  const pulse = denyut > 0 ? 0.5 + 0.5 * Math.sin(t * 5.2) : 0;
  const sway = Math.sin(t * 1.25 + x * 0.01) * 1.8;
  return (
    <g transform={`${wrap(x, y, s, flip)} rotate(${rot + sway})`}>
      <path d={`M${-0.85 * PPM} ${0.30 * PPM} Q${-0.35 * PPM} ${0.10 * PPM} 0 0`}
        stroke={NEAR} strokeWidth="17" fill="none" strokeLinecap="round" />
      <g transform="rotate(-16)">
        <TangkaiDaunKelor len={0.95 * PPM} n={daunSisa} leafRx={30} seed={53} />
      </g>
      <g transform={`translate(${0.10 * PPM} ${-0.05 * PPM}) rotate(24)`}>
        <TangkaiDaunKelor len={0.72 * PPM} n={Math.max(0, daunSisa - 2)} leafRx={27} seed={59} />
      </g>
      {daunTerakhir > 0 && (
        <g transform={`translate(${1.02 * PPM} ${-0.34 * PPM}) rotate(-18) scale(${1 + pulse * 0.045 * denyut})`}
          opacity={clamp01(daunTerakhir)}>
          <ellipse cx="0" cy="0" rx={0.34 * PPM} ry={0.34 * PPM} fill="url(#glow)"
            opacity={0.35 + pulse * 0.5 * denyut} />
          <path d={`M${-0.20 * PPM} 0 Q${-0.10 * PPM} ${-0.16 * PPM} ${0.06 * PPM} ${-0.15 * PPM}
            Q${0.22 * PPM} ${-0.10 * PPM} ${0.23 * PPM} 0
            Q${0.22 * PPM} ${0.11 * PPM} ${0.05 * PPM} ${0.15 * PPM}
            Q${-0.11 * PPM} ${0.16 * PPM} ${-0.20 * PPM} 0 Z`}
            fill={LEAF} stroke="rgba(255,214,130,0.8)" strokeWidth="4" />
          <path d={`M${-0.19 * PPM} 0 Q0 ${-0.035 * PPM} ${0.22 * PPM} 0`}
            stroke={`rgba(255,190,100,${0.45 + pulse * 0.55 * denyut})`}
            strokeWidth={3.5 + pulse * 3 * denyut} fill="none" />
          {[-0.10, -0.02, 0.07, 0.14].map((f, i) => (
            <path key={i} d={`M${f * PPM} 0 Q${(f + 0.05) * PPM} ${-0.07 * PPM} ${(f + 0.09) * PPM} ${-0.11 * PPM}
              M${f * PPM} 0 Q${(f + 0.05) * PPM} ${0.07 * PPM} ${(f + 0.09) * PPM} ${0.11 * PPM}`}
              stroke={`rgba(255,205,130,${0.30 + pulse * 0.45 * denyut})`}
              strokeWidth="2.6" fill="none" />
          ))}
        </g>
      )}
    </g>
  );
};

/* JARI KELOR — TWIST: daun terakhir menekuk jadi tangan gaib.
   Origin = pergelangan tokoh yang digenggam. Telapak di +x (sisi
   pohon), lima jari beruas melingkari origin; genggam 0=jari terbuka
   meraih, 1=menggenggam erat pergelangan; tunjuk 0..1 = telunjuk
   memanjang menunjuk ke bawah, genggaman melonggar. Anak daun kelor
   tumbuh dari punggung telapak + buku jari (daun yang jadi jari).
   Batang tangkai memanjang ke +x menyambung ke pohon. */
export const JariKelor: React.FC<XY & {
  genggam?: number; tunjuk?: number; denyut?: number;
}> = ({x, y = GROUND, s = 1, frame = 0, flip, genggam = 1, tunjuk = 0,
  denyut = 0}) => {
  const t = frame / 30;
  const g = clamp01(genggam) * (1 - clamp01(tunjuk) * 0.45);
  const tremor = Math.sin(t * 6.3) * 1.6 * g;
  const pulse = denyut > 0 ? 0.5 + 0.5 * Math.sin(t * 5.2) : 0;
  // jari: [pangkalX, pangkalY, panjang ruas, sudut terbuka, sudut genggam per ruas]
  const fingers: {base: [number, number]; seg: number[]; open: number[];
    grip: number[]; w: number}[] = [
    {base: [118, -92], seg: [86, 66, 52], open: [170, 192, 216], grip: [182, 138, 72], w: 30}, // telunjuk
    {base: [128, -38], seg: [94, 72, 56], open: [180, 202, 226], grip: [188, 142, 66], w: 32}, // tengah
    {base: [126, 16], seg: [88, 66, 50], open: [192, 214, 240], grip: [196, 150, 58], w: 30}, // manis
    {base: [116, 66], seg: [70, 54, 42], open: [206, 230, 254], grip: [208, 162, 50], w: 26}, // kelingking
    {base: [150, 96], seg: [72, 58], open: [152, 122], grip: [205, 285], w: 34}, // ibu jari bawah
  ];
  const fingerPts = (f: typeof fingers[number], idx: number) => {
    let px = f.base[0], py = f.base[1];
    const pts: [number, number][] = [[px, py]];
    f.seg.forEach((len, i) => {
      let ang = lerp(f.open[i], f.grip[i], g);
      if (idx === 0 && tunjuk > 0) {
        // telunjuk menunjuk tanah: ruas melurus ke bawah
        ang = lerp(ang, [124, 102, 92][i], clamp01(tunjuk));
      }
      const rad = (ang + tremor * (i + 1) * 0.4) * Math.PI / 180;
      px += Math.cos(rad) * len; py += Math.sin(rad) * len;
      pts.push([px, py]);
    });
    return pts;
  };
  const pathOf = (pts: [number, number][]) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  return (
    <g transform={wrap(x, y, s, flip)}>
      {/* glow hangat denyut di sekitar genggaman */}
      <ellipse cx="30" cy="0" rx={0.62 * PPM} ry={0.55 * PPM} fill="url(#glow)"
        opacity={0.30 + pulse * 0.35 * denyut} />
      {/* batang tangkai menyambung ke pohon (+x) */}
      <path d={`M${1.85 * PPM} ${-0.52 * PPM} Q${1.05 * PPM} ${-0.34 * PPM} 205 -28
        L205 78 Q${1.05 * PPM} ${0.42 * PPM} ${1.85 * PPM} ${0.30 * PPM}
        L${1.85 * PPM} ${-0.52 * PPM} Z`} fill={NEAR} />
      <path d={`M${1.85 * PPM} ${-0.46 * PPM} Q${1.05 * PPM} ${-0.28 * PPM} 212 -22`}
        stroke={RIM} strokeWidth="4" opacity="0.7" fill="none" />
      {/* telapak massa padat */}
      <path d={`M118 -118 Q205 -128 228 -52 Q240 18 214 82 Q188 128 128 118
        Q82 108 76 44 Q70 -30 84 -84 Q94 -112 118 -118 Z`} fill="#05070f"
        stroke="rgba(255,190,100,0.55)" strokeWidth="4" />
      {/* urat denyut di telapak */}
      <path d="M210 -30 Q160 -18 118 6 Q150 30 205 44"
        stroke={`rgba(255,190,100,${0.35 + pulse * 0.55 * denyut})`}
        strokeWidth={3 + pulse * 3 * denyut} fill="none" strokeLinecap="round" />
      {/* lima jari beruas melingkari pergelangan (origin) */}
      {fingers.map((f, idx) => {
        const pts = fingerPts(f, idx);
        const tip = pts[pts.length - 1];
        const prev = pts[pts.length - 2];
        const tipAng = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]) * 180 / Math.PI;
        return (
          <g key={idx}>
            <path d={pathOf(pts)} stroke="rgba(255,180,90,0.50)"
              strokeWidth={f.w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={pathOf(pts)} stroke="#05070f" strokeWidth={f.w}
              fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* buku jari */}
            {pts.slice(1, -1).map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={f.w * 0.34} fill="#0b1020"
                stroke="rgba(255,214,130,0.35)" strokeWidth="2.4" />
            ))}
            {/* kuku pucat di ujung jari */}
            <ellipse cx={tip[0]} cy={tip[1]} rx={f.w * 0.42} ry={f.w * 0.26}
              fill="rgba(243,226,184,0.92)"
              transform={`rotate(${tipAng} ${tip[0]} ${tip[1]})`} />
            {/* anak daun kelor tumbuh dari buku jari pertama */}
            <g transform={`translate(${pts[1][0]} ${pts[1][1]}) rotate(${-38 - idx * 16})`}>
              <ellipse cx="20" cy="0" rx="19" ry="12" fill={LEAF}
                stroke="rgba(255,214,130,0.5)" strokeWidth="2.2" />
            </g>
          </g>
        );
      })}
      {/* rumpun anak daun di punggung telapak: ini daun yang jadi jari */}
      <g transform="translate(196 -96) rotate(-52)">
        <TangkaiDaunKelor len={150} n={4} leafRx={20} seed={67} />
      </g>
      <g transform="translate(222 -18) rotate(-6)">
        <TangkaiDaunKelor len={128} n={3} leafRx={18} seed={71} />
      </g>
    </g>
  );
};

/* PAGAR BAMBU bergetar/diketuk: batang bambu mendatar beruas + tiang,
   goyang 0..1 = amplitudo getar derak, ketuk 0..1 = cincin bunyi
   mengembang dari titik ketuk. Origin kiri-tanah, lebar w px. */
export const PagarBambu: React.FC<XY & {
  w?: number; goyang?: number; ketuk?: number;
}> = ({x, y = GROUND, s = 1, frame = 0, flip, w = 900, goyang = 0, ketuk = 0}) => {
  const t = frame / 30;
  const shake = goyang > 0 ? Math.sin(t * 17) * 3.2 * goyang : 0;
  const H = 1.18 * PPM;
  return (
    <g transform={wrap(x, y, s, flip)}>
      <g transform={`translate(${shake} 0) rotate(${shake * 0.06} ${w / 2} 0)`}>
        {[0.16, 0.44, 0.72, 1.0].map((f, i) => (
          <g key={i}>
            <rect x="-14" y={-H * f - 14} width={w + 28} height="28" rx="14" fill="#0c1024" />
            <rect x="-14" y={-H * f - 14} width={w + 28} height="7" rx="3"
              fill="rgba(255,214,130,0.20)" />
            {Array.from({length: Math.floor(w / 132)}, (_, j) => (
              <path key={j} d={`M${52 + j * 132 + (i % 2) * 58} ${-H * f - 14} V${-H * f + 14}`}
                stroke="rgba(255,214,130,0.28)" strokeWidth="6" />
            ))}
          </g>
        ))}
        {Array.from({length: Math.floor(w / 225) + 1}, (_, i) => (
          <g key={i}>
            <rect x={i * 225 - 15} y={-H - 34} width="30" height={H + 34} fill="#080b1a" />
            <path d={`M${i * 225 - 15} ${-H - 34} H${i * 225 + 15}`}
              stroke={RIM} strokeWidth="3.5" opacity="0.6" />
          </g>
        ))}
      </g>
      {ketuk > 0 && [0, 1, 2].map((i) => {
        const ph = (t * 0.8 + i / 3) % 1;
        return (
          <circle key={i} cx={w * 0.78} cy={-H * 0.72} r={20 + ph * 72}
            fill="none" stroke="rgba(255,214,130,0.75)"
            strokeWidth={4 - ph * 2.2} opacity={ketuk * (1 - ph) * 0.8} />
        );
      })}
    </g>
  );
};
