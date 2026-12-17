import React from 'react';

/*
 * Perpustakaan aset detail Siluet Malam — lahir dari kritik Paduka
 * 2026-12-17 04.58 WIB: "tingkatkan kualitas footage tempat waktu objek
 * benda kayak rumah kualitasnya masih dibawah rata rata".
 * Aset digambar berlapis: bentuk benar + tekstur material + gradasi cahaya
 * senja + bayangan kontak/jatuh + detail kecil (engsel, ruas bambu, ikatan,
 * serat ijuk, anyaman bilik). Dipakai ulang episode berikutnya.
 */

export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixC = (c1: number[], c2: number[], t: number) =>
  `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(',')})`;

/* Palet material menurut dusk 0=magrib terang .. 1=malam */
export const pal = (dusk: number) => ({
  roof: mixC([74, 58, 52], [22, 26, 44], dusk),
  roofLit: mixC([146, 96, 66], [52, 54, 78], dusk),
  roofDark: mixC([46, 36, 36], [13, 17, 32], dusk),
  wall: mixC([112, 88, 62], [34, 36, 54], dusk),
  wallDark: mixC([78, 60, 44], [22, 25, 42], dusk),
  wood: mixC([66, 48, 34], [20, 22, 38], dusk),
  woodDark: mixC([42, 31, 24], [12, 15, 29], dusk),
  leaf: mixC([52, 74, 58], [17, 28, 42], dusk),
  leafDark: mixC([34, 52, 42], [11, 19, 34], dusk),
  leafLit: mixC([104, 128, 84], [38, 54, 70], dusk),
  ground: mixC([84, 92, 70], [26, 34, 50], dusk),
  groundDark: mixC([58, 66, 52], [17, 24, 40], dusk),
  path: mixC([138, 116, 86], [52, 52, 66], dusk),
  rim: `rgba(255,${Math.round(lerp(196, 170, dusk))},110,${lerp(0.75, 0.4, dusk)})`,
});

/* ---------- RUMAH SUNDA panggung, atap julang ngapak ---------- */
export const RumahSunda: React.FC<{
  x: number; y: number; w: number; lit: number; dusk: number; seed?: number;
  porch?: boolean; doorOpen?: number;
}> = ({x, y, w, lit, dusk, seed = 1, porch = true, doorOpen = 0}) => {
  const p = pal(dusk);
  const h = w; // skala meter: w~5,3m -> dinding 2,3m, pintu 2,2m, jendela 1,1m
  const id = `r${seed}`;
  const floorY = -h * 0.14;           // lantai panggung 0,75m
  const wallTop = -h * 0.58;
  const wallL = w * 0.13, wallR = w * 0.87;
  const roofPeakY = -h * 1.02, eaveY = -h * 0.62;
  // garis serat ijuk mengikuti bidang atap
  const thatch = (side: 1 | -1) => Array.from({length: 26}).map((_, i) => {
    const t0 = i / 26;
    const sx = w * 0.5 + side * t0 * w * 0.52;
    const sy = roofPeakY + t0 * (eaveY - roofPeakY) + Math.sin(t0 * Math.PI) * h * 0.03;
    const len = h * (0.055 + rnd(seed * 31 + i + (side > 0 ? 50 : 0)) * 0.045);
    return <path key={`${side}-${i}`} d={`M${sx} ${sy} L${sx + side * len * 0.55} ${sy + len}`}
      stroke={i % 3 === 0 ? p.roofLit : p.roofDark} strokeWidth={Math.max(1, w * (0.0025 + rnd(seed * 41 + i) * 0.004))} opacity={0.22 + rnd(seed * 53 + i) * 0.34} strokeLinecap="round" />;
  });
  const windowUnit = (wx: number, wy: number, ww: number, wh: number, glow: number, key: string) => (
    <g key={key}>
      {glow > 0.03 && <ellipse cx={wx + ww / 2} cy={wy + wh / 2} rx={ww * 1.25} ry={wh * 0.95} fill="rgba(255,196,110,0.12)" opacity={glow} />}
      <rect x={wx - ww * 0.09} y={wy - wh * 0.07} width={ww * 1.18} height={wh * 1.14} fill={p.woodDark} />
      <rect x={wx} y={wy} width={ww} height={wh} fill={`url(#win${id})`} opacity={0.25 + 0.75 * glow} />
      {/* tirai + bayangan benda di dalam */}
      <path d={`M${wx} ${wy} L${wx + ww * 0.34} ${wy} L${wx + ww * 0.26} ${wy + wh} L${wx} ${wy + wh} Z`} fill="rgba(40,26,18,0.55)" opacity={glow} />
      <ellipse cx={wx + ww * 0.68} cy={wy + wh * 0.82} rx={ww * 0.16} ry={wh * 0.2} fill="rgba(40,26,18,0.5)" opacity={glow} />
      <line x1={wx + ww / 2} y1={wy} x2={wx + ww / 2} y2={wy + wh} stroke={p.woodDark} strokeWidth={ww * 0.07} />
      <line x1={wx} y1={wy + wh / 2} x2={wx + ww} y2={wy + wh / 2} stroke={p.woodDark} strokeWidth={ww * 0.06} />
      <rect x={wx - ww * 0.14} y={wy + wh} width={ww * 1.28} height={wh * 0.07} fill={p.wood} />
      <path d={`M${wx - ww * 0.14} ${wy + wh} L${wx + ww * 1.14} ${wy + wh}`} stroke={p.rim} strokeWidth={Math.max(1.2, ww * 0.03)} opacity={0.7} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={`roof${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.roofLit} /><stop offset="45%" stopColor={p.roof} />
          <stop offset="100%" stopColor={p.roofDark} />
        </linearGradient>
        <linearGradient id={`wall${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={p.wallDark} /><stop offset="55%" stopColor={p.wall} />
          <stop offset="100%" stopColor={p.wallDark} />
        </linearGradient>
        <radialGradient id={`win${id}`} cx="50%" cy="42%" r="75%">
          <stop offset="0%" stopColor="#ffe9b8" /><stop offset="60%" stopColor="#ffc978" />
          <stop offset="100%" stopColor="#e08a3e" />
        </radialGradient>
        <pattern id={`bilik${id}`} width={w * 0.045} height={w * 0.045} patternUnits="userSpaceOnUse">
          <path d={`M0 ${w * 0.045} L${w * 0.045} 0 M0 0 L${w * 0.045} ${w * 0.045}`} stroke="rgba(20,14,8,0.35)" strokeWidth={Math.max(1, w * 0.004)} />
        </pattern>
        <clipPath id={`wallClip${id}`}>
          <rect x={wallL} y={wallTop} width={wallR - wallL} height={floorY - wallTop} />
        </clipPath>
      </defs>

      {/* bayangan jatuh panjang ke kanan (matahari magrib dari kiri) */}
      <path d={`M${wallL} 0 L${w * 1.55} ${h * 0.05} L${w * 1.62} ${h * 0.1} L${wallR} ${h * 0.06} Z`} fill="rgba(4,6,12,0.42)" />
      <ellipse cx={w * 0.5} cy={h * 0.02} rx={w * 0.56} ry={h * 0.045} fill="rgba(4,6,12,0.5)" />
      {/* tumpahan cahaya jendela ke tanah */}
      {lit > 0.03 && <path d={`M${w * 0.2} ${floorY} L${w * 0.34} ${floorY} L${w * 0.52} ${h * 0.09} L${w * 0.08} ${h * 0.09} Z`} fill="rgba(255,196,110,0.13)" opacity={lit} />}

      {/* tiang panggung + umpak batu + balok silang */}
      {[0.17, 0.38, 0.62, 0.83].map((px, i) => (
        <g key={i}>
          <rect x={w * px - w * 0.016} y={floorY} width={w * 0.032} height={-floorY} fill={p.woodDark} />
          <rect x={w * px - w * 0.016} y={floorY} width={w * 0.011} height={-floorY} fill={p.wood} opacity={0.8} />
          <path d={`M${w * px - w * 0.045} 0 L${w * px + w * 0.045} 0 L${w * px + w * 0.032} ${-h * 0.028} L${w * px - w * 0.032} ${-h * 0.028} Z`} fill={p.groundDark} />
        </g>
      ))}
      <path d={`M${w * 0.17} ${floorY + h * 0.02} L${w * 0.38} ${-h * 0.03} M${w * 0.62} ${floorY + h * 0.02} L${w * 0.83} ${-h * 0.03}`}
        stroke={p.woodDark} strokeWidth={w * 0.014} opacity={0.85} />
      {/* kolong gelap */}
      <rect x={wallL} y={floorY} width={wallR - wallL} height={-floorY} fill="rgba(5,7,13,0.45)" />

      {/* dinding bilik anyaman + rangka kayu */}
      <rect x={wallL} y={wallTop} width={wallR - wallL} height={floorY - wallTop} fill={`url(#wall${id})`} />
      <rect x={wallL} y={wallTop} width={wallR - wallL} height={floorY - wallTop} fill={`url(#bilik${id})`} clipPath={`url(#wallClip${id})`} />
      {[wallL, w * 0.36, w * 0.64, wallR - w * 0.022].map((px, i) => (
        <rect key={i} x={px} y={wallTop} width={w * 0.022} height={floorY - wallTop} fill={p.woodDark} />
      ))}
      <rect x={wallL} y={wallTop} width={wallR - wallL} height={h * 0.026} fill={p.woodDark} />
      <rect x={wallL - w * 0.02} y={floorY - h * 0.022} width={(wallR - wallL) + w * 0.04} height={h * 0.03} fill={p.wood} />
      {/* papan lantai beranda */}
      {porch && Array.from({length: 9}).map((_, i) => (
        <line key={i} x1={wallL + i * (wallR - wallL) / 8} y1={floorY + h * 0.008}
          x2={wallL + i * (wallR - wallL) / 8 - w * 0.02} y2={floorY + h * 0.055}
          stroke="rgba(10,8,6,0.5)" strokeWidth={Math.max(1.2, w * 0.005)} />
      ))}

      {/* pintu dua daun berpanel, engsel + gelang handle */}
      {(() => {
        const dx = w * 0.415, dy = floorY - h * 0.42, dw = w * 0.17, dh = floorY - dy;
        const open = doorOpen;
        return (
          <g>
            <rect x={dx - w * 0.014} y={dy - h * 0.014} width={dw + w * 0.028} height={dh + h * 0.014} fill={p.woodDark} />
            <rect x={dx} y={dy} width={dw} height={dh} fill={open > 0.03 ? `url(#win${id})` : '#0c0f18'} opacity={open > 0.03 ? 0.9 : 1} />
            {[0, 1].map((s) => {
              const lx = dx + s * dw / 2 + (s === 0 ? -open * dw * 0.32 : open * dw * 0.32);
              return (
                <g key={s} opacity={1 - open * 0.55}>
                  <rect x={lx} y={dy} width={dw / 2} height={dh} fill={p.wood} />
                  {[0.08, 0.38, 0.68].map((py, j) => (
                    <rect key={j} x={lx + dw * 0.07} y={dy + dh * py} width={dw * 0.36} height={dh * 0.22}
                      fill="none" stroke={p.woodDark} strokeWidth={Math.max(1.4, w * 0.006)} />
                  ))}
                  {[0.16, 0.8].map((py, j) => (
                    <rect key={j} x={s === 0 ? lx : lx + dw / 2 - w * 0.026} y={dy + dh * py}
                      width={w * 0.026} height={dh * 0.045} fill="#0a0c12" />
                  ))}
                  <circle cx={lx + (s === 0 ? dw * 0.42 : dw * 0.08)} cy={dy + dh * 0.52}
                    r={Math.max(2.4, w * 0.011)} fill="none" stroke="#0a0c12" strokeWidth={Math.max(1.6, w * 0.007)} />
                </g>
              );
            })}
            <path d={`M${dx - w * 0.02} ${dy - h * 0.02} L${dx + dw + w * 0.02} ${dy - h * 0.02}`} stroke={p.rim} strokeWidth={Math.max(1.2, w * 0.005)} opacity={0.8} />
          </g>
        );
      })()}

      {windowUnit(w * 0.185, wallTop + h * 0.07, w * 0.16, h * 0.21, lit, 'wl')}
      {windowUnit(w * 0.655, wallTop + h * 0.07, w * 0.16, h * 0.21, lit * 0.88, 'wr')}

      {/* pagar beranda bambu */}
      {porch && (
        <g>
          {[0.155, 0.27, 0.73, 0.845].map((px, i) => (
            <rect key={i} x={w * px} y={floorY - h * 0.17} width={w * 0.016} height={h * 0.17} fill={p.woodDark} />
          ))}
          <rect x={wallL} y={floorY - h * 0.175} width={w * 0.27} height={h * 0.016} fill={p.wood} />
          <rect x={w * 0.63} y={floorY - h * 0.175} width={w * 0.27} height={h * 0.016} fill={p.wood} />
          <rect x={wallL} y={floorY - h * 0.095} width={w * 0.27} height={h * 0.012} fill={p.woodDark} />
          <rect x={w * 0.63} y={floorY - h * 0.095} width={w * 0.27} height={h * 0.012} fill={p.woodDark} />
        </g>
      )}

      {/* gable segitiga bilik di bawah atap (tidak tembus langit) */}
      <path d={`M${wallL} ${wallTop + h * 0.01}
        C ${w * 0.26} ${roofPeakY + h * 0.22}, ${w * 0.38} ${roofPeakY + h * 0.1}, ${w * 0.5} ${roofPeakY + h * 0.07}
        C ${w * 0.62} ${roofPeakY + h * 0.1}, ${w * 0.74} ${roofPeakY + h * 0.22}, ${wallR} ${wallTop + h * 0.01} Z`}
        fill={p.wallDark} />
      <path d={`M${wallL} ${wallTop + h * 0.01}
        C ${w * 0.26} ${roofPeakY + h * 0.22}, ${w * 0.38} ${roofPeakY + h * 0.1}, ${w * 0.5} ${roofPeakY + h * 0.07}
        C ${w * 0.62} ${roofPeakY + h * 0.1}, ${w * 0.74} ${roofPeakY + h * 0.22}, ${wallR} ${wallTop + h * 0.01} Z`}
        fill={`url(#bilik${id})`} opacity={0.35} />
      {[0.32, 0.42, 0.5, 0.58, 0.68].map((px, i) => (
        <line key={`gable${i}`} x1={w * px} y1={wallTop} x2={w * (0.5 + (px - 0.5) * 0.35)}
          y2={roofPeakY + h * (0.1 + Math.abs(px - 0.5) * 0.55)} stroke={p.woodDark} strokeWidth={Math.max(2, w * 0.008)} />
      ))}
      {/* ventilasi gable */}
      <path d={`M${w * 0.465} ${roofPeakY + h * 0.2} L${w * 0.535} ${roofPeakY + h * 0.2} L${w * 0.5} ${roofPeakY + h * 0.13} Z`} fill="#0c0f18" opacity={0.85} />
      {/* atap julang ngapak: bidang melengkung, ujung terangkat, ijuk berlapis */}
      <path d={`M${-w * 0.1} ${eaveY + h * 0.045}
        C ${w * 0.12} ${eaveY - h * 0.1}, ${w * 0.3} ${roofPeakY + h * 0.1}, ${w * 0.5} ${roofPeakY}
        C ${w * 0.7} ${roofPeakY + h * 0.1}, ${w * 0.88} ${eaveY - h * 0.1}, ${w * 1.1} ${eaveY + h * 0.045}
        L${w * 1.02} ${eaveY + h * 0.1}
        C ${w * 0.84} ${eaveY + h * 0.01}, ${w * 0.68} ${roofPeakY + h * 0.2}, ${w * 0.5} ${roofPeakY + h * 0.12}
        C ${w * 0.32} ${roofPeakY + h * 0.2}, ${w * 0.16} ${eaveY + h * 0.01}, ${-w * 0.02} ${eaveY + h * 0.1} Z`}
        fill={`url(#roof${id})`} />
      {thatch(-1)}{thatch(1)}
      {/* lapis ijuk horizontal */}
      {[0.3, 0.52, 0.74].map((tt, i) => (
        <path key={i} d={`M${w * (0.5 - tt * 0.56)} ${roofPeakY + tt * (eaveY - roofPeakY) + h * 0.05}
          Q ${w * 0.5} ${roofPeakY + tt * (eaveY - roofPeakY) - h * 0.015}
          ${w * (0.5 + tt * 0.56)} ${roofPeakY + tt * (eaveY - roofPeakY) + h * 0.05}`}
          stroke={p.roofDark} strokeWidth={Math.max(1.6, w * 0.008)} fill="none" opacity={0.65} />
      ))}
      {/* bubungan + ornamen ujung + rim cahaya senja di tepi kiri */}
      <path d={`M${w * 0.38} ${roofPeakY + h * 0.012} L${w * 0.62} ${roofPeakY + h * 0.012}`} stroke={p.roofDark} strokeWidth={h * 0.022} strokeLinecap="round" />
      <path d={`M${w * 0.4} ${roofPeakY} L${w * 0.375} ${roofPeakY - h * 0.028} M${w * 0.6} ${roofPeakY} L${w * 0.625} ${roofPeakY - h * 0.028}`}
        stroke={p.roofDark} strokeWidth={h * 0.02} strokeLinecap="round" />
      <path d={`M${-w * 0.1} ${eaveY + h * 0.045} C ${w * 0.12} ${eaveY - h * 0.1}, ${w * 0.3} ${roofPeakY + h * 0.1}, ${w * 0.5} ${roofPeakY}`}
        stroke={p.rim} strokeWidth={Math.max(1.8, w * 0.008)} fill="none" opacity={0.9} />
      {/* v4 painterly: dab kuas di bidang atap (broken color, bukan fill rata) */}
      {Array.from({length: 46}).map((_, i) => {
        const tt = rnd(seed * 61 + i * 7);
        const side = i % 2 === 0 ? -1 : 1;
        const sx = w * 0.5 + side * tt * w * 0.5;
        const sy = roofPeakY + tt * (eaveY - roofPeakY) + h * 0.045 + (rnd(seed * 67 + i) - 0.5) * h * 0.05;
        const len = w * (0.05 + rnd(i * 3 + seed) * 0.1);
        return <path key={`rdab${i}`} d={`M${sx} ${sy} q ${side * len * 0.5} ${len * 0.22}, ${side * len} ${len * 0.42}
          q ${-side * len * 0.5} ${len * 0.1}, ${-side * len} ${-len * 0.42} Z`}
          fill={i % 3 === 0 ? p.roofLit : (i % 3 === 1 ? p.roofDark : mixC([150, 104, 76], [66, 66, 92], dusk))}
          opacity={0.16 + rnd(i * 11) * 0.2} />;
      })}
      {/* rumbai ijuk menjuntai tidak rata di tepi lisplang */}
      {Array.from({length: 34}).map((_, i) => {
        const tt = i / 33;
        const sx = lerp(-w * 0.06, w * 1.06, tt);
        const sy = eaveY + h * 0.085 - Math.sin(tt * Math.PI) * h * 0.055;
        const len = h * (0.02 + rnd(seed * 71 + i * 5) * 0.045);
        return <path key={`fringe${i}`} d={`M${sx} ${sy} q ${(rnd(i + seed) - 0.5) * 8} ${len * 0.6}, ${(rnd(i * 3 + seed) - 0.5) * 12} ${len}`}
          stroke={i % 3 ? p.roofDark : p.roofLit} strokeWidth={Math.max(1.6, w * 0.006)}
          strokeLinecap="round" opacity={0.75} fill="none" />;
      })}
      {/* noda lembap + lumut di dinding bilik */}
      {Array.from({length: 12}).map((_, i) => {
        const sx = wallL + rnd(seed * 73 + i * 9) * (wallR - wallL);
        const sy = wallTop + rnd(seed * 79 + i * 13) * (floorY - wallTop);
        return <ellipse key={`stain${i}`} cx={sx} cy={sy} rx={w * (0.03 + rnd(i) * 0.07)} ry={h * (0.02 + rnd(i * 3) * 0.05)}
          fill={i % 2 ? 'rgba(38,52,40,0.20)' : 'rgba(24,16,10,0.18)'} />;
      })}
      {/* bayangan lisplang ke dinding */}
      <path d={`M${wallL} ${wallTop} L${wallR} ${wallTop} L${wallR} ${wallTop + h * 0.05} L${wallL} ${wallTop + h * 0.075} Z`} fill="rgba(5,7,12,0.4)" />
      {/* semak + batu di kaki rumah */}
      {Array.from({length: 7}).map((_, i) => {
        const gx = wallL + rnd(seed * 7 + i) * (wallR - wallL);
        return <path key={i} d={`M${gx} 0 Q ${gx + w * 0.02} ${-h * (0.05 + rnd(i + seed) * 0.05)}, ${gx + w * 0.05} 0 Z`} fill={p.leafDark} />;
      })}
    </g>
  );
};

/* Tangga kayu rumah panggung: anak tangga + stringer + pegangan */
export const TanggaKayu: React.FC<{x: number; y: number; w: number; rise: number; dusk: number; dir?: 1 | -1}> =
({x, y, w, rise, dusk, dir = 1}) => {
  const p = pal(dusk);
  const steps = 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
      <ellipse cx={w * 0.45} cy={6} rx={w * 0.55} ry={10} fill="rgba(4,6,12,0.45)" />
      <path d={`M0 0 L${w} ${-rise} L${w} ${-rise + rise * 0.16} L${w * 0.08} ${rise * 0.1} Z`} fill={p.woodDark} />
      {Array.from({length: steps}).map((_, i) => {
        const sx = (i / steps) * w, sy = -(i / steps) * rise;
        return (
          <g key={i}>
            <rect x={sx} y={sy - rise * 0.045} width={w / steps + 6} height={rise * 0.05} fill={p.wood} />
            <path d={`M${sx} ${sy - rise * 0.045} L${sx + w / steps + 6} ${sy - rise * 0.045}`} stroke={p.rim} strokeWidth={2} opacity={0.75} />
            <rect x={sx + 3} y={sy} width={5} height={Math.abs(sy) * 0.92 + 8} fill={p.woodDark} opacity={0.9} />
          </g>
        );
      })}
      <path d={`M${-4} ${-rise * 0.42} L${w + 4} ${-rise * 1.34}`} stroke={p.wood} strokeWidth={7} strokeLinecap="round" />
      {[0.06, 0.5, 0.94].map((tt, i) => (
        <path key={i} d={`M${tt * w} ${-tt * rise - rise * 0.04} L${tt * w} ${-tt * rise - rise * 0.46}`} stroke={p.woodDark} strokeWidth={6} strokeLinecap="round" />
      ))}
    </g>
  );
};

/* ---------- BALE DESA: pendopo terbuka, atap ijuk, kentongan ---------- */
export const BaleDesa: React.FC<{x: number; y: number; w: number; lit: number; dusk: number; seed?: number}> =
({x, y, w, lit, dusk, seed = 3}) => {
  const p = pal(dusk);
  const h = w * 0.9;
  const id = `b${seed}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={`broof${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.roofLit} /><stop offset="100%" stopColor={p.roofDark} />
        </linearGradient>
        <radialGradient id={`bwin${id}`} cx="50%" cy="45%" r="72%">
          <stop offset="0%" stopColor="#ffe9b8" /><stop offset="100%" stopColor="#e08a3e" />
        </radialGradient>
      </defs>
      <ellipse cx={w * 0.5} cy={8} rx={w * 0.58} ry={h * 0.035} fill="rgba(4,6,12,0.5)" />
      <path d={`M${w * 0.06} 0 L${w * 1.5} ${h * 0.05} L${w * 1.54} ${h * 0.09} L${w * 0.9} ${h * 0.05} Z`} fill="rgba(4,6,12,0.4)" />
      {/* lantai bale batu + papan */}
      <path d={`M${w * 0.02} 0 L${w * 0.98} 0 L${w * 0.94} ${-h * 0.07} L${w * 0.06} ${-h * 0.07} Z`} fill={p.groundDark} />
      {Array.from({length: 8}).map((_, i) => (
        <line key={i} x1={w * (0.08 + i * 0.12)} y1={-h * 0.07} x2={w * (0.06 + i * 0.12)} y2={0}
          stroke="rgba(8,8,10,0.55)" strokeWidth={2.4} />
      ))}
      {/* dinding belakang bilik + jendela menyala */}
      <rect x={w * 0.2} y={-h * 0.52} width={w * 0.6} height={h * 0.45} fill={p.wallDark} />
      {Array.from({length: 12}).map((_, i) => (
        <path key={i} d={`M${w * 0.2 + i * w * 0.05} ${-h * 0.52} L${w * 0.2 + (i + 2) * w * 0.05} ${-h * 0.07}`}
          stroke="rgba(16,12,8,0.4)" strokeWidth={2} />
      ))}
      <rect x={w * 0.42} y={-h * 0.44} width={w * 0.16} height={h * 0.22} fill={`url(#bwin${id})`} opacity={0.3 + 0.7 * lit} />
      <line x1={w * 0.5} y1={-h * 0.44} x2={w * 0.5} y2={-h * 0.22} stroke={p.woodDark} strokeWidth={4} />
      <rect x={w * 0.42} y={-h * 0.44} width={w * 0.16} height={h * 0.22} fill="none" stroke={p.woodDark} strokeWidth={5} />
      {/* tiang kayu berumpak + balok */}
      {[0.1, 0.36, 0.64, 0.9].map((px, i) => (
        <g key={i}>
          <rect x={w * px - 7} y={-h * 0.58} width={14} height={h * 0.51} fill={p.woodDark} />
          <rect x={w * px - 7} y={-h * 0.58} width={4.5} height={h * 0.51} fill={p.wood} />
          <path d={`M${w * px - 16} ${-h * 0.07} L${w * px + 16} ${-h * 0.07} L${w * px + 11} ${-h * 0.115} L${w * px - 11} ${-h * 0.115} Z`} fill={p.groundDark} />
          <path d={`M${w * px} ${-h * 0.58} L${w * px + (px < 0.5 ? 34 : -34)} ${-h * 0.48}`} stroke={p.woodDark} strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
      <rect x={w * 0.05} y={-h * 0.6} width={w * 0.9} height={h * 0.035} fill={p.woodDark} />
      {/* bangku papan + kentongan tergantung */}
      <rect x={w * 0.14} y={-h * 0.2} width={w * 0.3} height={9} fill={p.wood} />
      <rect x={w * 0.18} y={-h * 0.2} width={9} height={h * 0.13} fill={p.woodDark} />
      <rect x={w * 0.38} y={-h * 0.2} width={9} height={h * 0.13} fill={p.woodDark} />
      <g transform={`translate(${w * 0.78} ${-h * 0.6})`}>
        <line x1="0" y1="0" x2="0" y2={h * 0.1} stroke={p.woodDark} strokeWidth={3.5} />
        <path d={`M${-w * 0.028} ${h * 0.1} L${w * 0.028} ${h * 0.1} L${w * 0.02} ${h * 0.34} L${-w * 0.02} ${h * 0.34} Z`} fill={p.wood} />
        <rect x={-w * 0.012} y={h * 0.18} width={w * 0.024} height={h * 0.09} rx={4} fill="#0b0d13" />
      </g>
      {/* gable bilik bale */}
      <path d={`M${w * 0.12} ${-h * 0.58} C ${w * 0.3} ${-h * 0.8}, ${w * 0.42} ${-h * 0.88}, ${w * 0.5} ${-h * 0.9}
        C ${w * 0.58} ${-h * 0.88}, ${w * 0.7} ${-h * 0.8}, ${w * 0.88} ${-h * 0.58} Z`} fill={p.wallDark} />
      {Array.from({length: 9}).map((_, i) => (
        <path key={`bg${i}`} d={`M${w * (0.16 + i * 0.085)} ${-h * 0.58} L${w * (0.34 + i * 0.04)} ${-h * 0.84}`}
          stroke="rgba(16,12,8,0.45)" strokeWidth={2.4} />
      ))}
      {/* atap ijuk dua lapis melengkung */}
      <path d={`M${-w * 0.07} ${-h * 0.56} C ${w * 0.16} ${-h * 0.78}, ${w * 0.34} ${-h * 0.94}, ${w * 0.5} ${-h * 0.98}
        C ${w * 0.66} ${-h * 0.94}, ${w * 0.84} ${-h * 0.78}, ${w * 1.07} ${-h * 0.56}
        L${w * 0.99} ${-h * 0.5} C ${w * 0.8} ${-h * 0.68}, ${w * 0.66} ${-h * 0.82}, ${w * 0.5} ${-h * 0.86}
        C ${w * 0.34} ${-h * 0.82}, ${w * 0.2} ${-h * 0.68}, ${w * 0.01} ${-h * 0.5} Z`} fill={`url(#broof${id})`} />
      {Array.from({length: 30}).map((_, i) => {
        const tt = i / 29, sx = lerp(-w * 0.04, w * 1.04, tt);
        const sy = -h * (0.56 + Math.sin(tt * Math.PI) * 0.36);
        return <path key={i} d={`M${sx} ${sy} L${sx + (tt - 0.5) * w * 0.09} ${sy + h * 0.11}`}
          stroke={i % 3 ? p.roofDark : p.roofLit} strokeWidth={2.4} opacity={0.6} strokeLinecap="round" />;
      })}
      <path d={`M${-w * 0.07} ${-h * 0.56} C ${w * 0.16} ${-h * 0.78}, ${w * 0.34} ${-h * 0.94}, ${w * 0.5} ${-h * 0.98}`}
        stroke={p.rim} strokeWidth={3.4} fill="none" />
      <path d={`M${w * 0.4} ${-h * 0.955} L${w * 0.6} ${-h * 0.955}`} stroke={p.roofDark} strokeWidth={h * 0.03} strokeLinecap="round" />
    </g>
  );
};

/* ---------- POHON AREN: batang beruas, pelepah beranak daun, ijuk ---------- */
export const ArenPalm: React.FC<{x: number; y: number; h: number; dusk: number; sway: number; seed?: number}> =
({x, y, h, dusk, sway, seed = 5}) => {
  const p = pal(dusk);
  const topX = h * 0.07 + sway, topY = -h;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={h * 0.16} cy={6} rx={h * 0.2} ry={9} fill="rgba(4,6,12,0.45)" />
      {/* batang melengkung beruas + serat ijuk */}
      <path d={`M${-h * 0.028} 0 C ${h * 0.01} ${-h * 0.42}, ${h * 0.03} ${-h * 0.74}, ${topX - h * 0.016} ${topY}
        L${topX + h * 0.02} ${topY} C ${h * 0.075} ${-h * 0.72}, ${h * 0.055} ${-h * 0.4}, ${h * 0.032} 0 Z`} fill={p.woodDark} />
      {Array.from({length: 11}).map((_, i) => {
        const tt = (i + 1) / 12;
        const cx = lerp(0, topX, tt * tt), cy = -h * tt;
        return <path key={i} d={`M${cx - h * 0.026} ${cy} Q ${cx} ${cy + h * 0.012}, ${cx + h * 0.03} ${cy}`}
          stroke="rgba(0,0,0,0.55)" strokeWidth={Math.max(1.6, h * 0.006)} fill="none" />;
      })}
      <path d={`M${-h * 0.012} 0 C ${h * 0.018} ${-h * 0.45}, ${h * 0.04} ${-h * 0.75}, ${topX - h * 0.008} ${topY}`}
        stroke={p.rim} strokeWidth={Math.max(1.6, h * 0.007)} fill="none" opacity={0.65} />
      {/* tandan buah + ijuk menjuntai */}
      <ellipse cx={topX + h * 0.03} cy={topY + h * 0.09} rx={h * 0.038} ry={h * 0.085} fill={p.leafDark} />
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M${topX - h * 0.02 + i * h * 0.008} ${topY + h * 0.03}
          Q ${topX - h * 0.05 + i * h * 0.012} ${topY + h * 0.2}, ${topX - h * 0.035 + i * h * 0.01} ${topY + h * (0.3 + rnd(seed + i) * 0.1)}`}
          stroke={p.woodDark} strokeWidth={Math.max(1.4, h * 0.005)} fill="none" opacity={0.8} />
      ))}
      {/* pelepah: tulang + anak daun menyirip */}
      {Array.from({length: 10}).map((_, i) => {
        const ang = (-168 + i * 19 + rnd(seed * 3 + i) * 7) * Math.PI / 180;
        const len = h * (0.36 + rnd(seed + i * 7) * 0.14);
        const ex = topX + Math.cos(ang) * len, ey = topY + Math.sin(ang) * len * 0.72 + len * 0.34;
        const mx = topX + Math.cos(ang) * len * 0.52, my = topY + Math.sin(ang) * len * 0.52 - len * 0.13;
        const leaflets = Array.from({length: 9}).map((_, j) => {
          const tt = 0.18 + j * 0.095;
          const px = lerp(lerp(topX, mx, tt), lerp(mx, ex, tt), tt);
          const py = lerp(lerp(topY, my, tt), lerp(my, ey, tt), tt);
          const ll = len * 0.13 * (1 - tt * 0.45);
          const dirx = Math.cos(ang + 0.9), diry = Math.abs(Math.sin(ang + 0.9)) * 0.9 + 0.35;
          return <path key={j} d={`M${px} ${py} L${px + dirx * ll * (Math.cos(ang) >= 0 ? 1 : -1) * 0.4} ${py + diry * ll}`}
            stroke={j % 2 ? p.leafDark : p.leaf} strokeWidth={Math.max(1.5, h * 0.006)} strokeLinecap="round" opacity={0.9} />;
        });
        return (
          <g key={i}>
            {leaflets}
            <path d={`M${topX} ${topY} Q ${mx} ${my}, ${ex} ${ey}`} stroke={p.leafDark}
              strokeWidth={Math.max(2.2, h * 0.009)} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

/* ---------- PISANG: daun panjang terbelah menjuntai (bukan payung) ---------- */
export const BananaPlant: React.FC<{x: number; y: number; h: number; dusk: number; sway: number; seed?: number; fruit?: boolean}> =
({x, y, h, dusk, sway, seed = 9, fruit = false}) => {
  const p = pal(dusk);
  const topX = sway, topY = -h * 0.8;
  const leaf = (i: number) => {
    const dir = i % 2 === 0 ? 1 : -1;
    const len = h * (0.46 + rnd(seed * 13 + i * 3) * 0.22);
    const rise = h * (0.2 - (i % 4) * 0.07 + rnd(seed + i) * 0.08);
    const droop = h * (0.34 + rnd(seed * 7 + i) * 0.26);
    const tipX = topX + dir * len, tipY = topY - rise + droop;
    const wid = h * 0.15;
    // bilah daun: pangkal sempit, lebar tengah, ujung runcing menjuntai
    const d = `M${topX} ${topY}
      C ${topX + dir * len * 0.3} ${topY - rise - wid}, ${topX + dir * len * 0.72} ${tipY - wid * 1.15}, ${tipX} ${tipY}
      C ${topX + dir * len * 0.7} ${tipY + wid * 0.35}, ${topX + dir * len * 0.3} ${topY - rise + wid * 0.75}, ${topX} ${topY + h * 0.02} Z`;
    const splits = [0.34, 0.52, 0.7, 0.86].map((tt, j) => {
      const px = topX + dir * len * tt;
      const py = lerp(topY - rise * 0.7, tipY, tt * tt);
      return <path key={j} d={`M${px} ${py - wid * 0.42} L${px + dir * len * 0.03} ${py + wid * 0.05}`}
        stroke="rgba(6,10,14,0.42)" strokeWidth={Math.max(1.4, h * 0.005)} strokeLinecap="round" />;
    });
    return (
      <g key={i}>
        <path d={d} fill={i % 3 === 0 ? p.leaf : p.leafDark} />
        <path d={`M${topX} ${topY} C ${topX + dir * len * 0.35} ${topY - rise - wid * 0.25}, ${topX + dir * len * 0.75} ${tipY - wid * 0.3}, ${tipX} ${tipY}`}
          stroke={p.leafLit} strokeWidth={Math.max(1.8, h * 0.008)} fill="none" opacity={0.75} />
        {splits}
        {/* v4: bercak warna daun (broken color, tepi kering cokelat) */}
        {[0.3, 0.55, 0.8].map((tt, j) => (
          <ellipse key={`patch${j}`} cx={topX + dir * len * tt} cy={lerp(topY - rise * 0.6, tipY, tt * tt)}
            rx={len * 0.13} ry={wid * 0.34}
            fill={j === 2 ? mixC([140, 104, 62], [70, 60, 66], dusk) : (j ? p.leafLit : p.leaf)}
            opacity={0.22 + rnd(seed + i * 3 + j) * 0.16}
            transform={`rotate(${dir * (14 + tt * 26)} ${topX + dir * len * tt} ${lerp(topY - rise * 0.6, tipY, tt * tt)})`} />
        ))}
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={h * 0.1} cy={6} rx={h * 0.22} ry={9} fill="rgba(4,6,12,0.45)" />
      {/* batang semu berlapis pelepah */}
      <path d={`M${-h * 0.045} 0 C ${-h * 0.03} ${-h * 0.42}, ${topX - h * 0.026} ${-h * 0.66}, ${topX - h * 0.02} ${topY}
        L${topX + h * 0.028} ${topY} C ${topX + h * 0.03} ${-h * 0.6}, ${h * 0.04} ${-h * 0.36}, ${h * 0.05} 0 Z`} fill={p.leafDark} />
      {[0.22, 0.42, 0.6].map((tt, i) => (
        <path key={i} d={`M${-h * 0.04 + tt * topX} ${-h * tt} Q ${tt * topX} ${-h * tt + h * 0.03}, ${h * 0.045 + tt * topX} ${-h * tt - h * 0.015}`}
          stroke="rgba(0,0,0,0.5)" strokeWidth={Math.max(1.8, h * 0.007)} fill="none" />
      ))}
      <path d={`M${-h * 0.03} 0 C ${-h * 0.016} ${-h * 0.44}, ${topX - h * 0.014} ${-h * 0.68}, ${topX - h * 0.01} ${topY}`}
        stroke={p.rim} strokeWidth={Math.max(1.6, h * 0.007)} fill="none" opacity={0.6} />
      {/* daun kering menjuntai di batang */}
      <path d={`M${topX - h * 0.02} ${topY + h * 0.06} C ${-h * 0.14} ${-h * 0.5}, ${-h * 0.1} ${-h * 0.34}, ${-h * 0.16} ${-h * 0.2}`}
        stroke={mixC([128, 96, 58], [52, 48, 58], dusk)} strokeWidth={h * 0.02} fill="none" strokeLinecap="round" opacity={0.85} />
      {Array.from({length: 8}).map((_, i) => leaf(i))}
      {/* jantung + tandan pisang */}
      {fruit && (
        <g transform={`translate(${topX + h * 0.06} ${topY + h * 0.05})`}>
          <path d={`M0 0 C ${h * 0.05} ${h * 0.1}, ${h * 0.04} ${h * 0.2}, 0 ${h * 0.26}`} stroke={p.leafDark} strokeWidth={h * 0.016} fill="none" />
          {[0, 1, 2].map((r) => Array.from({length: 5}).map((_, j) => (
            <path key={`${r}-${j}`} d={`M${(j - 2) * h * 0.026} ${h * (0.1 + r * 0.055)} q ${h * 0.012} ${-h * 0.045}, ${h * 0.03} ${-h * 0.05}`}
              stroke={p.leaf} strokeWidth={h * 0.018} fill="none" strokeLinecap="round" />
          )))}
          <path d={`M0 ${h * 0.26} C ${-h * 0.035} ${h * 0.32}, ${-h * 0.02} ${h * 0.42}, 0 ${h * 0.47}
            C ${h * 0.02} ${h * 0.42}, ${h * 0.035} ${h * 0.32}, 0 ${h * 0.26} Z`}
            fill={mixC([122, 52, 66], [56, 34, 52], dusk)} />
        </g>
      )}
      {/* anakan pisang di kaki */}
      <g transform={`translate(${-h * 0.16} 0) scale(0.34)`}>
        <path d={`M0 0 L${sway * 0.4} ${-h * 0.8}`} stroke={p.leafDark} strokeWidth={h * 0.05} strokeLinecap="round" />
        {[0, 1, 2, 3].map((i) => leaf(i + 20))}
      </g>
    </g>
  );
};

/* ---------- PAGAR BAMBU: batang beruas + ikatan ---------- */
export const PagarBambu: React.FC<{x: number; y: number; w: number; h: number; dusk: number; seed?: number}> =
({x, y, w, h, dusk, seed = 4}) => {
  const p = pal(dusk);
  const n = Math.max(6, Math.round(w / 36));
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={w / 2} cy={6} rx={w * 0.54} ry={9} fill="rgba(4,6,12,0.45)" />
      {Array.from({length: n}).map((_, i) => {
        const px = (i / (n - 1)) * w;
        const ph = h * (0.9 + rnd(seed * 17 + i) * 0.16);
        const tilt = (rnd(seed + i * 3) - 0.5) * 3;
        return (
          <g key={i} transform={`rotate(${tilt} ${px} 0)`}>
            <rect x={px - 6} y={-ph} width={12} height={ph} rx={5} fill={i % 2 ? p.woodDark : p.wood} />
            <rect x={px - 6} y={-ph} width={3.6} height={ph} rx={2} fill={p.rim} opacity={0.35} />
            {[0.28, 0.55, 0.8].map((tt, j) => (
              <rect key={j} x={px - 7} y={-ph * tt} width={14} height={4.5} rx={2} fill="rgba(8,8,10,0.6)" />
            ))}
          </g>
        );
      })}
      {[0.78, 0.42].map((tt, r) => (
        <g key={r}>
          <rect x={-14} y={-h * tt} width={w + 28} height={11} rx={5} fill={p.woodDark} />
          <rect x={-14} y={-h * tt} width={w + 28} height={3.4} rx={2} fill={p.rim} opacity={0.4} />
          {Array.from({length: n}).map((_, i) => {
            const px = (i / (n - 1)) * w;
            return <path key={i} d={`M${px - 8} ${-h * tt - 3} L${px + 8} ${-h * tt + 14} M${px + 8} ${-h * tt - 3} L${px - 8} ${-h * tt + 14}`}
              stroke="#0c0e14" strokeWidth={3.4} strokeLinecap="round" />;
          })}
        </g>
      ))}
    </g>
  );
};

/* ---------- KENDI + GAYUNG tempurung ---------- */
export const Kendi: React.FC<{x: number; y: number; s: number; dusk: number}> = ({x, y, s, dusk}) => {
  const clay = mixC([128, 82, 56], [52, 44, 58], dusk);
  const clayDark = mixC([84, 52, 38], [32, 30, 46], dusk);
  const clayLit = mixC([196, 140, 96], [92, 82, 96], dusk);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="6" cy="4" rx="62" ry="10" fill="rgba(4,6,12,0.55)" />
      <ellipse cx="16" cy="2" rx="86" ry="9" fill="rgba(160,190,225,0.16)" />
      <path d="M-14 -96 L14 -96 L10 -74 C 40 -60, 52 -34, 44 -8 C 38 4, 20 8, 0 8 C -24 8, -42 2, -46 -14 C -52 -42, -38 -64, -10 -74 Z" fill={clay} />
      <path d="M-14 -96 L14 -96 L12 -84 L-12 -84 Z" fill={clayDark} />
      <ellipse cx="0" cy="-96" rx="15" ry="5" fill="#0d1018" />
      <ellipse cx="0" cy="-96" rx="10" ry="3.2" fill="rgba(170,200,235,0.5)" />
      <path d="M-38 -52 C -16 -64, 22 -64, 42 -50" stroke={clayLit} strokeWidth="4" fill="none" opacity={0.8} />
      <path d="M-44 -30 C -18 -42, 24 -42, 46 -28" stroke={clayDark} strokeWidth="4" fill="none" opacity={0.75} />
      <path d="M-30 -70 C -42 -48, -44 -26, -36 -8" stroke={clayLit} strokeWidth="5" fill="none" opacity={0.65} strokeLinecap="round" />
      {/* gayung tempurung kelapa bertangkai */}
      <g transform="translate(74 0)">
        <path d="M-30 -14 A30 24 0 0 0 30 -14 Z" fill={clayDark} />
        <ellipse cx="0" cy="-14" rx="30" ry="7" fill="#0d1018" />
        <ellipse cx="0" cy="-14" rx="23" ry="4.6" fill="rgba(170,200,235,0.45)" />
        <path d="M24 -18 L66 -58" stroke={clayDark} strokeWidth="8" strokeLinecap="round" />
        <path d="M-24 -8 A26 20 0 0 0 8 6" stroke={clayLit} strokeWidth="3.6" fill="none" opacity={0.7} />
      </g>
    </g>
  );
};

/* ---------- LAYANGAN berpanel + ekor pita ---------- */
export const Layangan: React.FC<{x: number; y: number; s: number; t: number; dusk: number}> = ({x, y, s, t, dusk}) => {
  const p = pal(dusk);
  const rot = Math.sin(t * 0.9) * 9;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 -64 L50 -6 L0 82 L-50 -6 Z" fill={mixC([150, 66, 52], [62, 44, 66], dusk)} />
      <path d="M0 -64 L50 -6 L0 6 Z" fill={mixC([196, 140, 72], [96, 76, 84], dusk)} />
      <path d="M0 -64 L-50 -6 L0 6 Z" fill={mixC([92, 110, 96], [44, 58, 74], dusk)} />
      <path d="M0 6 L50 -6 L0 82 Z" fill={mixC([120, 84, 60], [54, 46, 68], dusk)} />
      <path d="M0 -64 L0 82 M-50 -6 L50 -6" stroke={p.woodDark} strokeWidth="4" />
      <path d="M0 -64 L50 -6 L0 82 L-50 -6 Z" fill="none" stroke={p.rim} strokeWidth="2.6" opacity={0.8} />
      <circle cx="0" cy="6" r="6" fill={p.woodDark} />
      {/* ekor: tali + pita segitiga berayun */}
      {Array.from({length: 7}).map((_, i) => {
        const ey = 82 + i * 34;
        const ex = Math.sin(t * 2.1 - i * 0.85) * (8 + i * 5);
        return (
          <g key={i}>
            <path d={`M${i === 0 ? 0 : Math.sin(t * 2.1 - (i - 1) * 0.85) * (8 + (i - 1) * 5)} ${ey - 34} L${ex} ${ey}`}
              stroke="rgba(240,230,210,0.6)" strokeWidth="2.4" />
            <path d={`M${ex - 15} ${ey} L${ex + 15} ${ey} L${ex} ${ey + 20} Z`}
              fill={i % 2 ? mixC([196, 140, 72], [96, 76, 84], dusk) : mixC([150, 66, 52], [62, 44, 66], dusk)} />
          </g>
        );
      })}
    </g>
  );
};

/* ---------- LAMPU MINYAK: kaca semprong, api, tangki ---------- */
export const LampuMinyak: React.FC<{x: number; y: number; s: number; frame: number; lit: number}> =
({x, y, s, frame, lit}) => {
  const flick = lit * (0.86 + 0.14 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37 + 1));
  const lean = Math.sin(frame * 0.23) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {flick > 0.03 && <circle cx="0" cy="-46" r={120 * flick} fill="url(#lampHaloShared)" />}
      {/* gagang kawat */}
      <path d="M-24 -18 C -38 -64, -20 -104, 0 -112 C 20 -104, 38 -64, 24 -18" fill="none" stroke="#0b0e15" strokeWidth="5" />
      {/* semprong kaca */}
      <path d="M-13 -18 C -17 -44, -12 -66, -7 -86 L7 -86 C 12 -66, 17 -44, 13 -18 Z"
        fill="rgba(255,226,170,0.20)" stroke="rgba(255,230,190,0.5)" strokeWidth="2.4" />
      {/* api */}
      {lit > 0.03 && (
        <g transform={`rotate(${lean} 0 -30)`}>
          <path d="M0 -78 C 11 -58, 12 -40, 0 -28 C -12 -40, -11 -58, 0 -78 Z" fill="#ffbe62" opacity={0.95 * flick + 0.2} />
          <path d="M0 -62 C 6 -50, 6 -40, 0 -33 C -6 -40, -6 -50, 0 -62 Z" fill="#fff0c2" opacity={flick} />
        </g>
      )}
      {/* kepala sumbu + tangki minyak */}
      <rect x="-15" y="-24" width="30" height="10" rx="3" fill="#11141d" />
      <path d="M-27 -14 L27 -14 L21 16 C 12 24, -12 24, -21 16 Z" fill="#11141d" />
      <path d="M-27 -14 L27 -14" stroke="rgba(255,205,130,0.75)" strokeWidth="3" />
      <path d="M-18 12 C -6 18, 10 18, 19 11" stroke="rgba(255,205,130,0.4)" strokeWidth="3" fill="none" />
      <circle cx="24" cy="-6" r="6" fill="#11141d" />
    </g>
  );
};

export const LampDefs: React.FC = () => (
  <defs>
    <radialGradient id="lampHaloShared" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(255,216,145,0.85)" />
      <stop offset="34%" stopColor="rgba(255,192,102,0.32)" />
      <stop offset="100%" stopColor="rgba(255,180,90,0)" />
    </radialGradient>
  </defs>
);

/* ---------- GUNUNG bergerigi alami + punggungan + kabut ---------- */
export const Gunung: React.FC<{dusk: number; fogX: number}> = ({dusk, fogX}) => {
  const far = mixC([104, 96, 122], [34, 44, 74], dusk);
  const mid = mixC([76, 74, 102], [24, 34, 60], dusk);
  const near = mixC([54, 60, 80], [17, 26, 48], dusk);
  const ridge = (base: number, peak: number, seed: number) => {
    let d = `M-140 ${base}`;
    const pts = 26;
    for (let i = 0; i <= pts; i++) {
      const tt = i / pts;
      const x = -140 + tt * 1360;
      const cone = Math.exp(-Math.pow((tt - 0.34) / 0.21, 2)) * peak
        + Math.exp(-Math.pow((tt - 0.78) / 0.3, 2)) * peak * 0.55;
      const jag = (rnd(seed + i * 3) - 0.5) * 46 + Math.sin(tt * 31 + seed) * 14;
      d += ` L${x.toFixed(0)} ${(base - cone + jag).toFixed(0)}`;
    }
    return d + ` L1220 ${base + 220} L-140 ${base + 220} Z`;
  };
  return (
    <g>
      <path d={ridge(800, 430, 11)} fill={far} opacity={0.75} />
      <ellipse cx={fogX + 500} cy="742" rx="640" ry="34" fill="rgba(232,236,246,0.4)" filter="url(#softS)" />
      <path d={ridge(856, 360, 23)} fill={mid} opacity={0.9} />
      {/* guratan lereng + cahaya senja di punggung kiri */}
      {Array.from({length: 16}).map((_, i) => {
        const tt = 0.16 + i * 0.035;
        const x = -140 + tt * 1360;
        const y = 856 - Math.exp(-Math.pow((tt - 0.34) / 0.21, 2)) * 360;
        return <path key={i} d={`M${x} ${y + 12} L${x - 46 - rnd(i) * 60} ${y + 130 + rnd(i + 9) * 90}`}
          stroke={i % 2 ? 'rgba(255,190,130,0.11)' : 'rgba(8,12,22,0.16)'} strokeWidth={4 + rnd(i) * 5} strokeLinecap="round" />;
      })}
      <ellipse cx={fogX + 260} cy="824" rx="560" ry="30" fill="rgba(232,236,246,0.34)" filter="url(#softS)" />
      <path d={ridge(916, 250, 37)} fill={near} />
      {/* lampu kampung jauh di kaki gunung */}
      {Array.from({length: 22}).map((_, i) => (
        <circle key={i} cx={60 + rnd(i * 7 + 2) * 960} cy={884 + rnd(i * 11) * 44}
          r={1.8 + rnd(i) * 2.2} fill="#ffd98f" opacity={(0.25 + dusk * 0.75) * (0.5 + rnd(i + 4) * 0.5)} />
      ))}
    </g>
  );
};

/* Garis pepohonan jauh: tajuk membulat bervariasi, bukan lollipop */
export const TreeLine: React.FC<{y: number; dusk: number; seed?: number; h?: number}> =
({y, dusk, seed = 6, h = 120}) => {
  const p = pal(dusk);
  let d = `M-120 ${y}`;
  for (let i = 0; i <= 34; i++) {
    const x = -120 + i * 40;
    const th = h * (0.45 + rnd(seed * 19 + i * 3) * 0.75);
    d += ` Q ${x + 20} ${y - th}, ${x + 40} ${y - th * 0.42}`;
  }
  d += ` L1240 ${y + 160} L-120 ${y + 160} Z`;
  return (
    <g>
      <path d={d} fill={p.leafDark} opacity={0.92} />
      {Array.from({length: 18}).map((_, i) => {
        const x = rnd(seed * 23 + i * 5) * 1080;
        const th = h * (0.5 + rnd(seed + i) * 0.7);
        return <path key={i} d={`M${x} ${y} L${x + 4} ${y - th * 0.55}`} stroke={p.woodDark} strokeWidth={5} opacity={0.8} />;
      })}
    </g>
  );
};

/* Tanah bertekstur: rumput, batu, semak, genangan */
export const GroundDetail: React.FC<{y: number; dusk: number; seed?: number; scroll?: number}> =
({y, dusk, seed = 8, scroll = 0}) => {
  const p = pal(dusk);
  return (
    <g>
      {Array.from({length: 46}).map((_, i) => {
        const x = ((rnd(seed * 29 + i * 7) * 1240 - scroll * (0.4 + rnd(i) * 0.6)) % 1240 + 1240) % 1240 - 80;
        const gy = y + rnd(seed + i * 11) * 210;
        const s = 0.6 + (gy - y) / 210;
        return (
          <g key={i} transform={`translate(${x} ${gy}) scale(${s})`}>
            {[-14, -6, 2, 10].map((dx, j) => (
              <path key={j} d={`M${dx} 0 Q ${dx + (j - 1.5) * 5} ${-20 - rnd(i + j) * 14}, ${dx + (j - 1.5) * 11} ${-30 - rnd(i * 3 + j) * 16}`}
                stroke={j % 2 ? p.leaf : p.leafDark} strokeWidth={3.4} fill="none" strokeLinecap="round" />
            ))}
          </g>
        );
      })}
      {Array.from({length: 16}).map((_, i) => {
        const x = rnd(seed * 31 + i * 13) * 1120 - 20;
        const gy = y + 24 + rnd(seed + i * 17) * 190;
        const rw = 14 + rnd(i * 3 + seed) * 34;
        return (
          <g key={`st${i}`}>
            <path d={`M${x - rw} ${gy} Q ${x - rw * 0.4} ${gy - rw * 0.42}, ${x + rw * 0.3} ${gy - rw * 0.36}
              Q ${x + rw} ${gy - rw * 0.14}, ${x + rw} ${gy} Z`} fill={p.groundDark} />
            <path d={`M${x - rw * 0.6} ${gy - rw * 0.2} Q ${x} ${gy - rw * 0.4}, ${x + rw * 0.55} ${gy - rw * 0.22}`}
              stroke={p.rim} strokeWidth={2} fill="none" opacity={0.5} />
          </g>
        );
      })}
    </g>
  );
};

/* Jalan batu: batu tak seragam + rumput sela + tepi tanah */
export const JalanBatu: React.FC<{y: number; dusk: number; scroll: number}> = ({y, dusk, scroll}) => {
  const p = pal(dusk);
  return (
    <g>
      <path d={`M-100 ${y + 150} C 300 ${y + 60}, 780 ${y + 96}, 1180 ${y + 26} L1180 ${y + 210} L-100 ${y + 250} Z`}
        fill={p.path} opacity={0.55} />
      {Array.from({length: 26}).map((_, i) => {
        const row = i % 3;
        const x = ((i * 118 - scroll * (0.75 + row * 0.22)) % 1420 + 1420) % 1420 - 170;
        const gy = y + 78 + row * 52 + rnd(i * 7) * 18;
        const rw = 42 + rnd(i * 3) * 38, rh = 13 + rnd(i * 5) * 9;
        return (
          <g key={i}>
            <path d={`M${x - rw} ${gy} Q ${x - rw * 0.5} ${gy - rh * 1.7}, ${x + rw * 0.16} ${gy - rh * 1.5}
              Q ${x + rw} ${gy - rh * 0.8}, ${x + rw * 0.92} ${gy + rh * 0.4}
              Q ${x} ${gy + rh}, ${x - rw} ${gy} Z`}
              fill={mixC([118, 116, 122], [52, 58, 78], dusk)} />
            <path d={`M${x - rw * 0.62} ${gy - rh * 0.72} Q ${x} ${gy - rh * 1.5}, ${x + rw * 0.6} ${gy - rh * 0.66}`}
              stroke={p.rim} strokeWidth={2.4} fill="none" opacity={0.55} />
            <path d={`M${x - rw * 0.3} ${gy - rh * 0.3} L${x + rw * 0.24} ${gy - rh * 0.12}`}
              stroke="rgba(10,12,18,0.4)" strokeWidth={2.2} strokeLinecap="round" />
            {[-0.8, 0.75].map((off, j) => (
              <path key={j} d={`M${x + rw * off} ${gy + 2} q ${j ? 7 : -7} ${-16 - rnd(i + j) * 10}, ${j ? 14 : -14} ${-24 - rnd(i * 2 + j) * 10}`}
                stroke={p.leaf} strokeWidth={3.2} fill="none" strokeLinecap="round" />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/* ---------- SOSOK SANDEKALA: raksasa bersayap bertanduk, bukan ngengat ----------
 * Sayap = lengan panjang bermembran dengan jari-jari tulang, tepi sobek,
 * badan manusiawi memanjang, kaki menjuntai berclaw, tanduk melengkung. */
export const SandekalaFigure: React.FC<{x: number; y: number; s: number; t: number; dusk: number}> =
({x, y, s, t, dusk}) => {
  const flap = Math.sin(t * 2.6) * 30;
  const body = mixC([38, 52, 48], [16, 26, 30], dusk);
  const bodyHi = mixC([86, 112, 96], [48, 72, 72], dusk);
  const bodySh = mixC([16, 24, 28], [6, 10, 16], dusk);
  const bone = mixC([206, 188, 152], [150, 140, 122], dusk);
  const wing = (dir: 1 | -1) => {
    const tipX = dir * (dir > 0 ? 488 : 438), tipY = -96 - flap + (dir > 0 ? -34 : 26);
    const elbowX = dir * 218, elbowY = -168 - flap * 1.25 + (dir > 0 ? -22 : 16);
    const membrane = `M${dir * 26} -58
      C ${dir * 120} ${-128 - flap}, ${elbowX} ${elbowY}, ${tipX} ${tipY}
      L${dir * 398} ${-38 - flap * 0.8} L${dir * 424} ${-6 - flap * 0.7}
      L${dir * 330} ${-26 - flap * 0.6} L${dir * 348} ${16 - flap * 0.5}
      L${dir * 252} ${-8 - flap * 0.45} L${dir * 262} ${34 - flap * 0.4}
      L${dir * 172} ${8 - flap * 0.3} L${dir * 176} ${46 - flap * 0.25}
      L${dir * 96} ${20} L${dir * 92} ${58} L${dir * 34} ${34} Z`;
    return (
      <g key={dir}>
        <path d={membrane} fill="url(#sandekalaWing)" opacity={0.97} />
        <path d={membrane} fill="none" stroke="rgba(190,220,205,0.22)" strokeWidth={3} />
        {/* jari tulang sayap dari bahu */}
        {[tipX, dir * 398, dir * 330, dir * 252, dir * 172].map((fx, i) => (
          <path key={i} d={`M${dir * 30} -62 Q ${elbowX * (0.55 + i * 0.08)} ${elbowY + i * 22}, ${fx} ${tipY + 44 + i * 30 - flap * (0.8 - i * 0.12)}`}
            stroke="rgba(170,205,190,0.34)" strokeWidth={5} fill="none" />
        ))}
        {/* lengan atas + cakar di tekukan sayap */}
        <path d={`M${dir * 26} -58 Q ${elbowX} ${elbowY}, ${tipX} ${tipY}`} stroke={bodySh} strokeWidth={34} fill="none" strokeLinecap="round" transform="translate(0 5)" />
        <path d={`M${dir * 26} -58 Q ${elbowX} ${elbowY}, ${tipX} ${tipY}`} stroke={body} strokeWidth={29} fill="none" strokeLinecap="round" />
        <path d={`M${dir * 26} -64 Q ${elbowX} ${elbowY - 7}, ${tipX} ${tipY - 6}`} stroke={bodyHi} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d={`M${elbowX} ${elbowY} l${dir * 8} -34 M${elbowX} ${elbowY} l${dir * 30} -22 M${elbowX} ${elbowY} l${dir * -14} -30`}
          stroke={bone} strokeWidth={8} strokeLinecap="round" />
        <path d={`M${dir * 26} -58 Q ${elbowX} ${elbowY}, ${tipX} ${tipY}`}
          stroke="rgba(255,196,130,0.35)" strokeWidth={3.4} fill="none" />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(-7) scale(${s})`}>
      <defs>
        <radialGradient id="sandekalaWing" cx="18%" cy="18%" r="95%">
          <stop offset="0%" stopColor={bodyHi} /><stop offset="42%" stopColor={body} />
          <stop offset="100%" stopColor={bodySh} />
        </radialGradient>
        <radialGradient id="sandekalaBody" cx="64%" cy="26%" r="88%">
          <stop offset="0%" stopColor={bodyHi} /><stop offset="50%" stopColor={body} />
          <stop offset="100%" stopColor={bodySh} />
        </radialGradient>
      </defs>
      {wing(-1)}{wing(1)}
      {/* kaki panjang menjuntai + cakar */}
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <path d={`M${dir * 20} 128 C ${dir * 34} 190, ${dir * 26} 238, ${dir * 40} 292`}
            stroke={bodySh} strokeWidth={39} fill="none" strokeLinecap="round" transform="translate(3 4)" />
          <path d={`M${dir * 20} 128 C ${dir * 34} 190, ${dir * 26} 238, ${dir * 40} 292`}
            stroke={body} strokeWidth={34} fill="none" strokeLinecap="round" />
          <path d={`M${dir * 27} 132 C ${dir * 40} 190, ${dir * 33} 236, ${dir * 46} 286`}
            stroke={bodyHi} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75} />
          <path d={`M${dir * 40} 292 l${dir * 26} 20 M${dir * 40} 292 l${dir * 4} 34 M${dir * 40} 292 l${dir * -20} 24`}
            stroke={bone} strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
      {/* torso raksasa memanjang, rusuk samar, lengan bawah kurus */}
      <path d="M-42 -72 C -52 6, -40 84, -24 140 L24 140 C 40 84, 52 6, 42 -72 C 22 -92, -22 -92, -42 -72 Z" fill="url(#sandekalaBody)" />
      <ellipse cx="18" cy="6" rx="20" ry="78" fill={bodyHi} opacity={0.42} />
      <ellipse cx="-30" cy="26" rx="15" ry="82" fill={bodySh} opacity={0.62} />
      {/* bulu/serabut tepi torso */}
      {Array.from({length: 18}).map((_, i) => {
        const yy = -58 + i * 11, side = i % 2 ? 1 : -1;
        return <path key={i} d={`M${side * 42} ${yy} l${side * (13 + (i % 3) * 5)} ${9 + (i % 4) * 3}`}
          stroke={bodySh} strokeWidth={5} strokeLinecap="round" />;
      })}
      {[-6, 26, 58, 90].map((ry, i) => (
        <path key={i} d={`M-34 ${ry} Q 0 ${ry + 15}, 34 ${ry}`} stroke="rgba(185,215,198,0.34)" strokeWidth={4.6} fill="none" />
      ))}
      <path d="M-40 -66 C -50 0, -40 76, -26 132" stroke="rgba(255,196,130,0.30)" strokeWidth={3.4} fill="none" />
      {/* kepala bertanduk melengkung + rahang */}
      <path d="M-27 -128 C -30 -164, -14 -186, 0 -188 C 14 -186, 30 -164, 27 -128 C 24 -104, 13 -92, 0 -90 C -13 -92, -24 -104, -27 -128 Z" fill="url(#sandekalaBody)" />
      <ellipse cx="11" cy="-146" rx="13" ry="30" fill={bodyHi} opacity={0.45} />
      {/* alis tulang menonjol + rahang + taring */}
      <path d="M-24 -156 Q-12 -166, -2 -158 M24 -156 Q12 -166, 2 -158" stroke={bodySh} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M-17 -104 Q0 -94, 17 -104 L12 -88 Q0 -82, -12 -88 Z" fill={bodySh} />
      <path d="M-11 -101 l4 15 l5 -14 M11 -101 l-4 15 l-5 -14" fill={bone} />
      {Array.from({length: 10}).map((_, i) => {
        const side = i % 2 ? 1 : -1, yy = -172 + Math.floor(i / 2) * 17;
        return <path key={i} d={`M${side * 25} ${yy} l${side * 15} ${7 + (i % 3) * 4}`}
          stroke={bodySh} strokeWidth={5} strokeLinecap="round" />;
      })}
      <path d="M-22 -176 C -52 -196, -70 -228, -66 -262 C -46 -232, -28 -214, -8 -202 Z" fill="url(#sandekalaBody)" />
      <path d="M22 -176 C 52 -196, 70 -228, 66 -262 C 46 -232, 28 -214, 8 -202 Z" fill={body} />
      <path d="M-22 -176 C -52 -196, -70 -228, -66 -262" stroke="rgba(255,196,130,0.4)" strokeWidth={3.2} fill="none" />
      {/* mata merah kecil titik fokus + halo */}
      <circle cx="-12" cy="-142" r="15" fill="rgba(255,59,48,0.20)" />
      <circle cx="12" cy="-142" r="15" fill="rgba(255,59,48,0.20)" />
      <circle cx="-12" cy="-142" r="5.2" fill="#ff4438" />
      <circle cx="12" cy="-142" r="5.2" fill="#ff4438" />
      <path d="M-13 -108 Q 0 -100, 13 -108" stroke="rgba(200,210,230,0.35)" strokeWidth={3.4} fill="none" />
    </g>
  );
};

/* ---------- ASET PENDUKUNG: dunia terasa dihuni ----------
 * Patokan mutu Paduka 2026-12-17 05.07 WIB (benchmark kualitas & kelimpahan
 * aset, bukan meniru cerita/komposisi channel lain): banyak aset pendukung
 * per scene, tiap aset detail bertekstur, pencahayaan hidup. */

export const Gerobak: React.FC<{x: number; y: number; s: number; dusk: number}> = ({x, y, s, dusk}) => {
  const p = pal(dusk);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="10" cy="6" rx="128" ry="11" fill="rgba(4,6,12,0.5)" />
      {/* bak gerobak papan + muatan karung & kayu */}
      <path d="M-104 -96 L96 -96 L82 -34 L-88 -34 Z" fill={p.wood} />
      {[-72, -36, 0, 36, 68].map((px, i) => (
        <line key={i} x1={px} y1="-96" x2={px - 6} y2="-34" stroke="rgba(10,8,6,0.55)" strokeWidth="4.4" />
      ))}
      <rect x="-110" y="-106" width="212" height="13" rx="4" fill={p.woodDark} />
      <path d="M-104 -106 L96 -106" stroke={p.rim} strokeWidth="3" opacity={0.7} />
      <ellipse cx="-52" cy="-116" rx="42" ry="26" fill={mixC([140, 116, 84], [62, 58, 70], dusk)} />
      <ellipse cx="16" cy="-124" rx="48" ry="30" fill={mixC([124, 102, 74], [54, 52, 66], dusk)} />
      <path d="M-86 -128 Q -52 -142, -18 -126 M-24 -138 Q 16 -152, 54 -134" stroke="rgba(20,14,8,0.5)" strokeWidth="4" fill="none" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${44 + i * 14} -104 L${86 + i * 8} -142`} stroke={p.woodDark} strokeWidth="11" strokeLinecap="round" />
      ))}
      {/* tangkai penarik + kaki penyangga */}
      <path d="M96 -72 L176 -34 M96 -48 L172 -22" stroke={p.woodDark} strokeWidth="10" strokeLinecap="round" />
      <path d="M-72 -34 L-84 2 M62 -34 L74 2" stroke={p.woodDark} strokeWidth="10" strokeLinecap="round" />
      {/* roda kayu berjari-jari */}
      {[-38, 44].map((cx, i) => (
        <g key={i} transform={`translate(${cx} -30)`}>
          <circle r="34" fill="none" stroke={p.woodDark} strokeWidth="10" />
          <circle r="34" fill="none" stroke={p.rim} strokeWidth="2.6" opacity={0.5} />
          {[0, 45, 90, 135].map((a) => (
            <line key={a} x1={-30 * Math.cos(a * Math.PI / 180)} y1={-30 * Math.sin(a * Math.PI / 180)}
              x2={30 * Math.cos(a * Math.PI / 180)} y2={30 * Math.sin(a * Math.PI / 180)}
              stroke={p.wood} strokeWidth="6" />
          ))}
          <circle r="9" fill={p.woodDark} />
        </g>
      ))}
    </g>
  );
};

export const Sumur: React.FC<{x: number; y: number; s: number; dusk: number}> = ({x, y, s, dusk}) => {
  const p = pal(dusk);
  const stone = mixC([112, 110, 116], [50, 56, 76], dusk);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="8" cy="6" rx="104" ry="12" fill="rgba(4,6,12,0.5)" />
      <ellipse cx="20" cy="3" rx="128" ry="10" fill="rgba(160,190,225,0.14)" />
      {/* dinding sumur batu bersusun */}
      <path d="M-78 0 L-70 -86 L70 -86 L78 0 Z" fill={stone} />
      {[0, 1, 2].map((r) => Array.from({length: 5}).map((_, i) => (
        <path key={`${r}-${i}`} d={`M${-74 + i * 30 + (r % 2) * 14} ${-r * 28} q 14 ${-12}, 28 0`}
          stroke="rgba(10,12,18,0.5)" strokeWidth="4" fill="none" />
      )))}
      <ellipse cx="0" cy="-86" rx="72" ry="15" fill={p.groundDark} />
      <ellipse cx="0" cy="-88" rx="58" ry="11" fill="#0a1120" />
      <ellipse cx="-12" cy="-90" rx="30" ry="5" fill="rgba(190,210,240,0.4)" />
      {/* tiang + atap kecil + katrol + tali + timba */}
      {[-62, 62].map((px, i) => (
        <g key={i}>
          <rect x={px - 7} y="-238" width="14" height="156" fill={p.woodDark} />
          <rect x={px - 7} y="-238" width="4.4" height="156" fill={p.wood} />
        </g>
      ))}
      <path d="M-104 -228 C -52 -272, 52 -272, 104 -228 L88 -214 C 44 -248, -44 -248, -88 -214 Z" fill={p.roof} />
      <path d="M-104 -228 C -52 -272, 52 -272, 104 -228" stroke={p.rim} strokeWidth="3.4" fill="none" />
      {Array.from({length: 12}).map((_, i) => {
        const px = -88 + i * 16;
        return <path key={i} d={`M${px} ${-238 - Math.sin(i / 11 * Math.PI) * 22} l${(i - 5.5) * 1.6} 20`}
          stroke={p.roofDark} strokeWidth="3" opacity={0.6} strokeLinecap="round" />;
      })}
      <rect x="-70" y="-216" width="140" height="13" rx="6" fill={p.wood} />
      <circle cx="0" cy="-210" r="15" fill="none" stroke={p.woodDark} strokeWidth="7" />
      <path d="M0 -210 L0 -146" stroke="rgba(240,230,210,0.65)" strokeWidth="3.4" />
      <path d="M-24 -146 L24 -146 L17 -104 L-17 -104 Z" fill={p.wood} />
      <path d="M-24 -146 L24 -146" stroke={p.rim} strokeWidth="3" />
      <ellipse cx="0" cy="-146" rx="22" ry="5" fill="rgba(190,210,240,0.55)" />
    </g>
  );
};

export const Jemuran: React.FC<{x: number; y: number; w: number; dusk: number; t: number}> =
({x, y, w, dusk, t}) => {
  const p = pal(dusk);
  const cloth = (cx: number, cw: number, ch: number, col: string, key: number) => {
    const sway = Math.sin(t * 1.1 + key * 1.7) * 7;
    return (
      <path key={key} d={`M${cx} ${-196 + Math.abs(cx - w / 2) * 0.04}
        L${cx + cw} ${-196 + Math.abs(cx + cw - w / 2) * 0.04}
        L${cx + cw + sway} ${-196 + ch} Q ${cx + cw / 2 + sway * 1.4} ${-196 + ch + 13}, ${cx + sway} ${-196 + ch} Z`}
        fill={col} opacity={0.94} />
    );
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={w / 2} cy="5" rx={w * 0.54} ry="9" fill="rgba(4,6,12,0.45)" />
      {[0, w].map((px, i) => (
        <g key={i}>
          <rect x={px - 6} y="-212" width="12" height="212" fill={p.woodDark} />
          <path d={`M${px - 26} -196 L${px + 26} -196`} stroke={p.woodDark} strokeWidth="9" strokeLinecap="round" />
        </g>
      ))}
      <path d={`M0 -204 Q ${w / 2} -182, ${w} -204`} stroke="rgba(240,230,210,0.6)" strokeWidth="3" fill="none" />
      {cloth(w * 0.08, w * 0.2, 96, mixC([150, 96, 78], [70, 56, 76], dusk), 1)}
      {cloth(w * 0.33, w * 0.16, 128, mixC([104, 126, 112], [52, 66, 84], dusk), 2)}
      {cloth(w * 0.54, w * 0.22, 88, mixC([186, 160, 116], [92, 84, 92], dusk), 3)}
      {cloth(w * 0.8, w * 0.15, 112, mixC([126, 88, 104], [64, 54, 80], dusk), 4)}
    </g>
  );
};

export const KayuBakar: React.FC<{x: number; y: number; s: number; dusk: number}> = ({x, y, s, dusk}) => {
  const p = pal(dusk);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="5" rx="96" ry="10" fill="rgba(4,6,12,0.5)" />
      {[0, 1, 2, 3].map((r) => Array.from({length: 5 - (r > 2 ? 1 : 0)}).map((_, i) => {
        const cx = -64 + i * 33 + r * 13, cy = -17 - r * 29;
        return (
          <g key={`${r}-${i}`}>
            <rect x={cx - 15} y={cy - 14} width="118" height="27" rx="13" fill={r % 2 ? p.wood : p.woodDark} />
            <ellipse cx={cx + 103} cy={cy} rx="14" ry="13.5" fill={mixC([188, 152, 104], [96, 86, 94], dusk)} />
            <ellipse cx={cx + 103} cy={cy} rx="8" ry="7.6" fill="none" stroke="rgba(60,40,24,0.6)" strokeWidth="2.6" />
            <ellipse cx={cx + 103} cy={cy} rx="3.4" ry="3.2" fill="rgba(60,40,24,0.65)" />
          </g>
        );
      }))}
      {/* kapak menancap di tunggul */}
      <g transform="translate(108 0)">
        <path d="M-30 0 L-24 -40 L28 -40 L34 0 Z" fill={p.woodDark} />
        <ellipse cx="2" cy="-40" rx="27" ry="8" fill={mixC([188, 152, 104], [96, 86, 94], dusk)} />
        <path d="M6 -42 L44 -104" stroke={p.wood} strokeWidth="9" strokeLinecap="round" />
        <path d="M44 -104 L74 -88 L62 -62 L34 -78 Z" fill={mixC([96, 104, 118], [52, 60, 82], dusk)} />
      </g>
    </g>
  );
};

export const KandangAyam: React.FC<{x: number; y: number; s: number; dusk: number; t: number}> =
({x, y, s, dusk, t}) => {
  const p = pal(dusk);
  const peck = Math.max(0, Math.sin(t * 2.4)) * 9;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="5" rx="112" ry="10" fill="rgba(4,6,12,0.5)" />
      {/* rangka bambu + atap miring ijuk */}
      <rect x="-92" y="-104" width="184" height="104" fill="rgba(10,13,20,0.72)" />
      {Array.from({length: 11}).map((_, i) => (
        <line key={i} x1={-92 + i * 18.4} y1="-104" x2={-92 + i * 18.4} y2="0" stroke={p.wood} strokeWidth="4.6" opacity={0.85} />
      ))}
      {[-78, -40, -4].map((py, i) => (
        <line key={i} x1="-96" y1={py} x2="96" y2={py} stroke={p.woodDark} strokeWidth="6" />
      ))}
      <path d="M-116 -102 C -50 -142, 60 -146, 118 -116 L104 -98 C 48 -124, -48 -122, -100 -90 Z" fill={p.roof} />
      <path d="M-116 -102 C -50 -142, 60 -146, 118 -116" stroke={p.rim} strokeWidth="3.2" fill="none" />
      {/* pintu kecil + tangga ayam */}
      <rect x="38" y="-72" width="44" height="72" fill="none" stroke={p.woodDark} strokeWidth="6" />
      <path d="M60 0 L118 26" stroke={p.wood} strokeWidth="9" strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={70 + i * 15} y1={5 + i * 7} x2={78 + i * 15} y2={-4 + i * 7} stroke={p.woodDark} strokeWidth="5" />
      ))}
      {/* ayam di dalam + satu di luar mematuk */}
      <g transform="translate(-38 -18)" fill="#0a0d14">
        <ellipse cx="0" cy="0" rx="24" ry="16" />
        <circle cx="24" cy={-16 + peck * 0.4} r="9" />
        <path d="M-20 -8 L-42 -30 L-30 -2 L-44 4 L-18 8 Z" />
      </g>
      <g transform="translate(150 2)" fill="#0a0d14">
        <ellipse cx="0" cy="-20" rx="27" ry="18" />
        <path d={`M22 -30 L38 ${-34 + peck} L48 ${-28 + peck} L34 -20 Z`} />
        <circle cx="30" cy={-36 + peck} r="10" />
        <path d="M24 -46 q 5 -10, 12 -3 q 8 -6, 10 4 l-22 4 Z" fill={mixC([150, 62, 54], [84, 48, 66], dusk)} />
        <path d="M-22 -28 L-50 -56 L-34 -22 L-54 -14 L-20 -8 Z" />
        <path d="M-6 -4 L-8 4 M10 -4 L12 4" stroke="#0a0d14" strokeWidth="4.4" strokeLinecap="round" />
      </g>
    </g>
  );
};

export const RumpunBambu: React.FC<{x: number; y: number; h: number; dusk: number; sway: number; seed?: number}> =
({x, y, h, dusk, sway, seed = 70}) => {
  const p = pal(dusk);
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="30" cy="6" rx={h * 0.3} ry="10" fill="rgba(4,6,12,0.45)" />
      {Array.from({length: 9}).map((_, i) => {
        const bx = (i - 4) * h * 0.055 + rnd(seed + i) * 14;
        const bh = h * (0.78 + rnd(seed * 3 + i * 7) * 0.34);
        const lean = (i - 4) * h * 0.045 + sway * (0.5 + rnd(i + seed));
        return (
          <g key={i}>
            <path d={`M${bx} 0 C ${bx + lean * 0.3} ${-bh * 0.5}, ${bx + lean * 0.8} ${-bh * 0.82}, ${bx + lean} ${-bh}`}
              stroke={i % 2 ? p.leafDark : p.leaf} strokeWidth={h * 0.02} fill="none" strokeLinecap="round" />
            {[0.24, 0.46, 0.68, 0.86].map((tt, j) => (
              <circle key={j} cx={bx + lean * tt} cy={-bh * tt} r={h * 0.013} fill="rgba(8,10,14,0.55)" />
            ))}
            {/* daun bambu menjuntai di ruas atas */}
            {[0.62, 0.8, 0.96].map((tt, j) => {
              const px = bx + lean * tt, py = -bh * tt;
              const dir = (i + j) % 2 ? 1 : -1;
              return <path key={`l${j}`} d={`M${px} ${py} q ${dir * h * 0.13} ${-h * 0.05}, ${dir * h * 0.2} ${h * 0.045}`}
                stroke={p.leaf} strokeWidth={h * 0.011} fill="none" strokeLinecap="round" opacity={0.9} />;
            })}
          </g>
        );
      })}
    </g>
  );
};

export const KunangKunang: React.FC<{t: number; dusk: number; seed?: number; n?: number}> =
({t, dusk, seed = 80, n = 16}) => (
  <g opacity={dusk}>
    {Array.from({length: n}).map((_, i) => {
      const bx = rnd(seed * 7 + i * 13) * 1040 + 20;
      const by = 700 + rnd(seed + i * 17) * 380;
      const x = bx + Math.sin(t * (0.4 + rnd(i) * 0.5) + i * 2.1) * 46;
      const y = by + Math.cos(t * (0.5 + rnd(i + 3) * 0.4) + i * 1.3) * 30;
      const glow = Math.max(0, Math.sin(t * 1.7 + i * 2.7));
      return (
        <g key={i} opacity={glow}>
          <circle cx={x} cy={y} r="11" fill="rgba(255,226,140,0.20)" />
          <circle cx={x} cy={y} r="3" fill="#ffe9a8" />
        </g>
      );
    })}
  </g>
);

export const AsapDapur: React.FC<{x: number; y: number; t: number; dusk: number}> = ({x, y, t, dusk}) => (
  <g opacity={0.5 - dusk * 0.22}>
    {Array.from({length: 7}).map((_, i) => {
      const ph = ((t * 0.14 + i / 7) % 1);
      return <ellipse key={i} cx={x + ph * 130 + Math.sin(t * 0.8 + i) * 16} cy={y - ph * 210}
        rx={16 + ph * 58} ry={11 + ph * 34} fill="rgba(226,230,240,0.30)" opacity={1 - ph} filter="url(#softS)" />;
    })}
  </g>
);

export const Lesung: React.FC<{x: number; y: number; s: number; dusk: number}> = ({x, y, s, dusk}) => {
  const p = pal(dusk);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="5" rx="104" ry="10" fill="rgba(4,6,12,0.5)" />
      <path d="M-96 -34 L96 -34 L76 0 L-76 0 Z" fill={p.woodDark} />
      <ellipse cx="0" cy="-34" rx="96" ry="17" fill={p.wood} />
      <ellipse cx="-8" cy="-35" rx="62" ry="11" fill="#0b0e15" />
      <ellipse cx="-8" cy="-36" rx="48" ry="8" fill={mixC([214, 196, 158], [110, 104, 112], dusk)} opacity={0.85} />
      <path d="M30 -40 L118 -118" stroke={p.wood} strokeWidth="13" strokeLinecap="round" />
      <path d="M-96 -34 L96 -34" stroke={p.rim} strokeWidth="3" opacity={0.6} />
      {[-58, 52].map((px, i) => <rect key={i} x={px - 8} y="-6" width="16" height="8" fill={p.woodDark} />)}
    </g>
  );
};

export const Gentong: React.FC<{x: number; y: number; s: number; dusk: number}> = ({x, y, s, dusk}) => {
  const clay = mixC([122, 80, 58], [50, 44, 60], dusk);
  const clayLit = mixC([190, 138, 96], [90, 82, 98], dusk);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="4" cy="5" rx="72" ry="10" fill="rgba(4,6,12,0.5)" />
      <path d="M-34 -132 L34 -132 L40 -108 C 62 -84, 66 -40, 48 -12 C 34 4, -34 4, -48 -12 C -66 -40, -62 -84, -40 -108 Z" fill={clay} />
      <ellipse cx="0" cy="-132" rx="36" ry="9" fill="#0d1018" />
      <ellipse cx="0" cy="-133" rx="27" ry="6" fill="rgba(170,200,235,0.5)" />
      <path d="M-52 -84 C -22 -98, 26 -98, 54 -82 M-58 -48 C -24 -62, 28 -62, 58 -46"
        stroke={clayLit} strokeWidth="4.4" fill="none" opacity={0.65} />
      <path d="M-42 -104 C -56 -72, -56 -36, -40 -12" stroke={clayLit} strokeWidth="6" fill="none" opacity={0.6} strokeLinecap="round" />
      {/* gayung di bibir gentong */}
      <path d="M18 -138 L74 -178" stroke={clay} strokeWidth="8" strokeLinecap="round" />
      <path d="M-6 -146 A24 18 0 0 0 42 -146 Z" fill={clay} />
    </g>
  );
};

/* ---------- LAPISAN TEKSTUR PAINTERLY ----------
 * Mengurangi kesan vektor bersih datar: sapuan cahaya/kabut berlapis,
 * debu cahaya melayang, noda warna organik tidak seragam. */
export const TextureWash: React.FC<{t: number; dusk: number; seed?: number}> = ({t, dusk, seed = 3}) => (
  <g pointerEvents="none">
    {Array.from({length: 22}).map((_, i) => {
      const x = rnd(seed * 37 + i * 13) * 1180 - 50;
      const y = 180 + rnd(seed * 41 + i * 17) * 980;
      const rx = 90 + rnd(i * 7 + seed) * 260;
      const warm = i % 3 !== 0;
      return <ellipse key={i} cx={x + Math.sin(t * 0.16 + i * 1.7) * 22} cy={y}
        rx={rx} ry={rx * (0.16 + rnd(i + seed) * 0.14)}
        fill={warm ? `rgba(255,${Math.round(lerp(176, 150, dusk))},96,${0.035 + rnd(i) * 0.05})`
                   : `rgba(120,170,205,${0.03 + rnd(i) * 0.045})`}
        filter="url(#softS)" />;
    })}
    {/* debu cahaya / serbuk melayang di udara magrib */}
    {Array.from({length: 34}).map((_, i) => {
      const bx = rnd(seed * 43 + i * 19) * 1080;
      const by = 420 + rnd(seed * 47 + i * 23) * 760;
      const x = bx + Math.sin(t * (0.3 + rnd(i) * 0.4) + i * 2.3) * 30;
      const y = by + Math.cos(t * (0.22 + rnd(i + 4) * 0.3) + i * 1.4) * 18;
      return <circle key={`d${i}`} cx={x} cy={y} r={1 + rnd(i * 3) * 2.2}
        fill="rgba(255,226,175,0.5)" opacity={0.14 + 0.3 * Math.abs(Math.sin(t * 0.8 + i))} />;
    })}
    {/* pita kabut tanah berlapis */}
    {[0, 1, 2].map((i) => (
      <ellipse key={`f${i}`} cx={540 + Math.sin(t * 0.12 + i * 2.1) * 190} cy={1010 + i * 74}
        rx={640} ry={26 + i * 9} fill="rgba(220,228,242,0.13)" opacity={0.5 + dusk * 0.5} filter="url(#softS)" />
    ))}
  </g>
);
