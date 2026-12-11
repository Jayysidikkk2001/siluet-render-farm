import React from 'react';
import {INK, anklePosFixed, footAngle, legAngles} from './rig';
import {SUBS, type Sub} from '../subs';

/* KABUT rig — viewBox 300x560, kaki y=540, profil kanan (+x) saja (R78,
   flip = profil kiri). walkPhase digerakkan jarak tempuh, ayunan ±27°,
   bob sinkron, lutut menekuk (standar Pocong B3/Jejak B1).
   R74 muka beda: Darma ikal belah samping + alis tebal lurus + janggut
   tipis; Pak Jalil kopiah + kumis putih tebal + wajah persegi tegak;
   Ibu Muda sanggul rendah + alis tipis melengkung + selendang bayi.
   R77 kain kotak merah-putih SATU wujud: kain 1=kepala 2=hidung 3=tangan.
   R64 gagang lampu/dayung nempel genggaman semua frame (koordinat tangan
   yang sama dipakai menggambar prop). Idle-breath + kedip + reaksi. */

export type Variant = 'darma' | 'jalil' | 'ibu';
export type ArmPose =
  | 'idle' | 'point' | 'tie' | 'holdChest' | 'lamp' | 'lampHigh' | 'row'
  | 'shout' | 'reachDown' | 'wash' | 'holdKain' | 'cradle' | 'rope' | 'open';

export type FigureProps = {
  frame: number; g: number; x: number; ground?: number; width?: number;
  flip?: boolean; variant: Variant; speaker: string; subs?: Sub[];
  arm?: ArmPose; kain?: 0 | 1 | 2 | 3; obat?: boolean; bayi?: boolean;
  walkAmt?: number; walkPhase?: number;
  headDown?: number; headUp?: number; headShake?: number; tremble?: number;
  leanFwd?: number; opacity?: number; shadow?: boolean;
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* Kain kotak merah-putih (pola terbaca), wet = lebih gelap + tetesan. */
export const KainKotak: React.FC<{x: number; y: number; w: number; h: number; rot?: number; wet?: boolean; fold?: boolean}> = ({x, y, w, h, rot = 0, wet, fold}) => {
  const cells = [];
  const n = 5;
  for (let i = 0; i < n; i++) for (let j = 0; j < Math.max(2, Math.round(n * h / w)); j++) {
    if ((i + j) % 2 === 0) cells.push(<rect key={`${i}-${j}`} x={x + (w / n) * i} y={y + (h / Math.max(2, Math.round(n * h / w))) * j} width={w / n} height={h / Math.max(2, Math.round(n * h / w))} fill={wet ? '#8e2f26' : '#b83a2e'} />);
  }
  return (
    <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x} y={y} width={w} height={h} rx={fold ? 8 : 4} fill={wet ? '#cbb9a0' : '#efe3d0'} />
      {cells}
      <rect x={x} y={y} width={w} height={h} rx={fold ? 8 : 4} fill="none" stroke="rgba(60,30,20,0.55)" strokeWidth="2.5" />
      {fold && <path d={`M${x + 4} ${y + h / 2} L${x + w - 4} ${y + h / 2}`} stroke="rgba(60,30,20,0.5)" strokeWidth="3" />}
      {wet && <><circle cx={x + w * 0.3} cy={y + h + 7} r="3.5" fill="rgba(190,220,235,0.9)" /><circle cx={x + w * 0.7} cy={y + h + 12} r="3" fill="rgba(190,220,235,0.8)" /></>}
    </g>
  );
};

/* Lampu badai kelotok — asal di genggaman (gagang), nyala amber besar. */
export const LampuKelotok: React.FC<{frame: number; scale?: number; dim?: number}> = ({frame, scale = 1, dim = 0}) => {
  const flick = (0.93 + 0.07 * Math.sin(frame * 0.6) * Math.sin(frame * 0.23 + 1.2)) * (1 - dim * 0.6);
  const flame = 0.88 + 0.12 * Math.sin(frame * 2.2);
  return (
    <g transform={`scale(${scale})`} opacity={flick}>
      <circle cx="0" cy="34" r="118" fill="url(#lampglow)" />
      {/* gagang kawat ke genggaman di (0,0) */}
      <path d="M0 0 L-16 16 M0 0 L16 16" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M-20 16 L20 16 L14 30 L-14 30 Z" fill={INK} stroke="rgba(255,214,130,0.65)" strokeWidth="2" />
      {/* kaca + api */}
      <path d="M-15 30 L15 30 L19 78 L-19 78 Z" fill="rgba(255,205,110,0.30)" stroke="rgba(255,225,160,0.8)" strokeWidth="2.5" />
      <ellipse cx="0" cy={62 - 8 * flame} rx="10" ry={17 * flame} fill="#ffe9a8" />
      <ellipse cx="0" cy={64 - 6 * flame} rx="5" ry={9 * flame} fill="#fffbe8" />
      <path d="M-19 40 L19 70 M19 40 L-19 70" stroke="rgba(20,16,12,0.65)" strokeWidth="2.5" />
      <path d="M-22 78 L22 78 L17 96 L-17 96 Z" fill={INK} stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
    </g>
  );
};

export const Figure: React.FC<FigureProps> = (p) => {
  const {frame, g, variant, speaker} = p;
  const subs = p.subs ?? SUBS;
  const speaking = subs.some((s) => s.speaker === speaker && g >= s.from && g < s.from + s.duration);
  const width = p.width ?? 300;
  const ground = p.ground ?? 1460;
  const arm = p.arm ?? 'idle';
  const kain = p.kain ?? 0;
  const walkAmt = p.walkAmt ?? 0;
  const ph = p.walkPhase ?? 0;
  const walking = walkAmt > 0.01;
  const la1 = legAngles(ph, true); const la2 = legAngles(ph, false);
  const thigh1 = walking ? la1.swing * walkAmt : 7;
  const thigh2 = walking ? la2.swing * walkAmt : -8;
  const knee1 = walking ? 4 + (la1.knee - 4) * walkAmt : 5;
  const knee2 = walking ? 4 + (la2.knee - 4) * walkAmt : 5;
  const [a1x, a1y] = anklePosFixed(thigh1, knee1, true, 356);
  const [a2x, a2y] = anklePosFixed(thigh2, knee2, false, 356);
  const bob = walking ? Math.max(0, Math.min(536 - a1y, 536 - a2y)) : 0;
  const breathe = Math.sin(frame * 0.055 + (variant === 'jalil' ? 2 : variant === 'ibu' ? 4 : 0)) * 2 * (1 - walkAmt);
  const shake = (p.tremble ?? 0) * Math.sin(frame * 7.7) * 2.4;
  const blink = frame % 115 < 5 ? 0.15 : 1;
  const mouthOpen = speaking ? 2.5 + 2.2 * Math.abs(Math.sin(frame * 0.9)) : 0.8;
  const headTilt = (p.headDown ?? 0) * 24 - (p.headUp ?? 0) * 22
    + ((p.headShake ?? 0) > 0 ? Math.sin(frame * 0.5) * 7 * (p.headShake ?? 0) : 0)
    + Math.sin(frame * 0.021 + 1) * 2 * (1 - walkAmt);
  /* condong badan sinkron dayung: maju saat bilah menyambar air (sin=1),
     mundur saat bilah keluar (sin=-1); rotasi kaku, genggaman tetap di poros */
  const lean = (p.leanFwd ?? 0) * 10 + walkAmt * 3 + Math.sin(frame * 0.055 + 0.6) * 0.7 * (1 - walkAmt)
    + (arm === 'row' ? Math.sin(frame * 0.16) * 3.2 : 0);

  /* --- tangan: target per pose, semua dari frame (deterministik) --- */
  /* DAYUNG (revisi QC R64): poros adalah garis lewat KEDUA genggaman.
     Tangan belakang/atas B dan tangan depan/bawah H=B+82u terletak persis
     pada poros berarah u (φ dari vertikal ke depan); bilah di B+360u.
     dip=1 fase tarik (bilah dalam air), dip=0 fase angkat (bilah keluar,
     tangan naik + φ membesar). Jarak tangan-ke-poros = 0 by construction. */
  const rowTh = frame * 0.16;
  const rowS = Math.sin(rowTh);
  const rowDip = 0.5 - 0.5 * Math.cos(rowTh);
  const rowPhiDeg = 26 + 12 * rowS + 8 * (1 - rowDip);
  const rowPhi = (rowPhiDeg * Math.PI) / 180;
  const rowU: [number, number] = [Math.sin(rowPhi), Math.cos(rowPhi)];
  const rowB: [number, number] = [186 + 20 * rowS, 318 - 84 * (1 - rowDip)];
  const rowH: [number, number] = [rowB[0] + 82 * rowU[0], rowB[1] + 82 * rowU[1]];
  const rowTop: [number, number] = [rowB[0] - 48 * rowU[0], rowB[1] - 48 * rowU[1]];
  const rowBlade: [number, number] = [rowB[0] + 360 * rowU[0], rowB[1] + 360 * rowU[1]];
  const rowTip: [number, number] = [rowB[0] + 418 * rowU[0], rowB[1] + 418 * rowU[1]];
  const tieW = Math.sin(frame * 0.45) * 9;
  const cradleSway = Math.sin(frame * 0.07) * 7; // ayun bayi pelan
  let hx = 190, hy = 338, ex = 172, ey = 266;    // tangan depan (kanan)
  let bx = 112, by = 330, bex = 100, bey = 258;  // tangan belakang
  const swing = Math.sin(ph) * 14 * walkAmt;
  switch (arm) {
    case 'point': hx = 288; hy = 208; ex = 232; ey = 224; break;
    case 'tie': hx = 252; hy = 392 + tieW; ex = 212; ey = 310; bx = 222; by = 408 - tieW; bex = 182; bey = 322; break;
    case 'holdChest': hx = 224; hy = 306; ex = 196; ey = 264; bx = 196; by = 340; bex = 158; bey = 286; break;
    case 'lamp': hx = 238; hy = 300; ex = 204; ey = 256; break;
    case 'lampHigh': hx = 238; hy = 66; ex = 208; ey = 150; bx = 150; by = 250; bex = 118; bey = 262; break;
    case 'row': hx = rowH[0]; hy = rowH[1]; bx = rowB[0]; by = rowB[1];
      ex = (176 + hx) / 2 - 16; ey = (206 + hy) / 2 + 28;
      bex = (130 + bx) / 2 - 20; bey = (206 + by) / 2 + 24; break;
    case 'shout': hx = 214; hy = 146; ex = 196; ey = 214; break;
    case 'reachDown': hx = 258; hy = 428; ex = 218; ey = 326; bx = 168; by = 380; bex = 140; bey = 300; break;
    case 'wash': hx = 252; hy = 452 + Math.sin(frame * 0.3) * 10; ex = 216; ey = 340; bx = 214; by = 430 + Math.cos(frame * 0.3) * 10; bex = 176; bey = 330; break;
    case 'holdKain': hx = 232; hy = 300; ex = 200; ey = 258; bx = 188; by = 322; bex = 156; bey = 282; break;
    case 'cradle': hx = 228 + cradleSway; hy = 336; ex = 198; ey = 282; bx = 176 + cradleSway; by = 366; bex = 148; bey = 300; break;
    case 'rope': hx = 226; hy = 352; ex = 196; ey = 282; bx = 150; by = 368; bex = 122; bey = 296; break;
    case 'open': hx = 252; hy = 292 + Math.sin(frame * 0.18) * 8; ex = 210; ey = 254; break;
    default: hx = 190 + swing; hy = 338 - Math.abs(swing) * 0.3; ex = 172 + swing * 0.5; ey = 266;
      bx = 112 - swing; by = 330; bex = 100 - swing * 0.5; bey = 258;
  }
  const idleSway = arm === 'idle' ? Math.sin(frame * 0.065) * 3 * (1 - walkAmt) : 0;
  /* jitter idle dimatikan untuk row: tangan depan tidak boleh lepas poros */
  hx += idleSway; hy += Math.sin(frame * 0.065 + 2) * 2.5 * (1 - walkAmt) * (arm === 'idle' ? 1 : arm === 'row' ? 0 : 0.3);

  const isDarma = variant === 'darma';
  const isJalil = variant === 'jalil';
  const isIbu = variant === 'ibu';
  const slim = isIbu ? 0.94 : isJalil ? 1.04 : 1;
  const rim = 'rgba(255,205,110,0.55)';

  const head = (
    <g transform={`rotate(${headTilt} 152 168)`}>
      {/* leher + wajah profil kanan: dahi-hidung-bibir-dagu */}
      <path d="M138 150 L140 196 L172 196 L170 158 Z" fill={INK} />
      {isJalil ? (
        /* wajah persegi: rahang kotak */
        <path d="M112 78 L176 74 L192 92 L196 112 L206 122 L198 132 L200 146 L192 168 L188 182 L128 182 L112 160 Z" fill={INK} />
      ) : isIbu ? (
        /* wajah oval lembut */
        <path d="M116 84 C130 62 168 60 184 80 L192 104 L202 118 L194 128 L196 140 L188 160 C176 180 140 184 126 166 C112 148 108 106 116 84 Z" fill={INK} />
      ) : (
        <path d="M112 82 C126 60 166 58 184 78 L194 102 L206 116 L197 127 L199 139 L190 158 L182 176 C164 190 132 186 120 166 C108 146 104 104 112 82 Z" fill={INK} />
      )}
      {/* rim light sisi cahaya (kanan/depan) */}
      <path d={isJalil ? 'M176 76 L192 94 L196 112 L205 122' : 'M184 80 L194 103 L205 116'} stroke={rim} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {/* mata + alis (bergerak/bereaksi) */}
      <ellipse cx="178" cy="112" rx="5.2" ry={5.4 * blink * (1 + (p.tremble ?? 0) * 0.35)} fill="#ffe9b8" />
      {isDarma && <path d="M164 99 L192 97" stroke="#ffe9b8" strokeWidth="6" strokeLinecap="round" />}
      {isJalil && <path d="M162 100 L190 103" stroke="rgba(240,240,230,0.9)" strokeWidth="5" strokeLinecap="round" />}
      {isIbu && <path d="M166 101 Q179 94 191 100" stroke="#ffe9b8" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
      {/* mulut bergerak saat bicara (tertutup kain bila kain=2) */}
      {kain !== 2 && <ellipse cx="191" cy="146" rx="5" ry={mouthOpen} fill="rgba(255,233,184,0.9)" />}
      {isDarma && kain !== 2 && (
        /* janggut tipis di dagu */
        <path d="M172 168 L190 160 L188 178 C180 188 168 186 164 178 Z" fill={INK} stroke="rgba(255,205,110,0.35)" strokeWidth="1.5" />
      )}
      {isJalil && (
        /* kumis putih TEBAL */
        <path d="M176 134 C190 128 206 132 208 140 C200 150 182 150 174 144 Z" fill="#f2efe4" />
      )}
      {/* rambut / penutup kepala */}
      {isDarma && kain !== 1 && (
        /* ikal pendek belah samping: tonjolan ikal + belahan */
        <g fill={INK} stroke="rgba(255,205,110,0.4)" strokeWidth="1.6">
          <circle cx="124" cy="88" r="12" /><circle cx="142" cy="76" r="13" /><circle cx="163" cy="73" r="12" />
          <circle cx="182" cy="82" r="10" /><circle cx="116" cy="106" r="10" /><circle cx="194" cy="96" r="8" />
        </g>
      )}
      {isDarma && kain === 1 && (
        /* kain kotak di kepala (wujud 1) + ikal menyembul di tengkuk */
        <g>
          <circle cx="112" cy="118" r="12" fill={INK} />
          <KainKotak x={106} y={62} w={98} h={40} rot={-3} />
          <path d="M102 100 Q152 84 206 100 L202 116 Q152 102 106 116 Z" fill="#b83a2e" />
          <circle cx="104" cy="104" r="10" fill="#b83a2e" />
        </g>
      )}
      {isJalil && (
        /* kopiah hitam */
        <g>
          <path d="M110 84 L116 44 L188 40 L196 82 C170 70 136 70 110 84 Z" fill={INK} stroke={rim} strokeWidth="2.5" />
          <path d="M116 52 L190 48" stroke="rgba(255,205,110,0.35)" strokeWidth="3" />
        </g>
      )}
      {isIbu && (
        /* sanggul rendah di belakang + rambut disisir */
        <g>
          <circle cx="110" cy="122" r="17" fill={INK} stroke={rim} strokeWidth="2" />
          <path d="M112 92 C122 62 166 54 186 76 C170 66 132 68 120 92 Z" fill={INK} />
          <path d="M118 84 C140 66 172 66 188 80" stroke={rim} strokeWidth="2.5" fill="none" />
        </g>
      )}
      {kain === 2 && (
        /* kain basah menutup hidung-mulut (wujud 2) + tali ke belakang kepala */
        <g>
          <path d="M150 122 L196 116 L200 152 L188 172 L156 166 Z" fill="#cbb9a0" />
          <KainKotak x={152} y={118} w={46} h={48} rot={3} wet />
          <path d="M152 128 L112 116 M154 158 L116 150" stroke="#8e2f26" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
    </g>
  );

  const torso = isIbu ? (
    /* kebaya + kain panjang: siluet segitiga lembut sampai mata kaki */
    <path d="M118 196 C140 182 176 184 188 204 L196 300 L214 528 L104 528 L112 310 Z" fill={INK} />
  ) : isJalil ? (
    /* baju koko tegak + sarung kotak */
    <>
      <path d="M112 196 C138 180 178 182 192 202 L198 344 L108 344 Z" fill={INK} />
      <path d="M108 344 L198 344 L204 520 L104 520 Z" fill={INK} />
      {[372, 404, 436, 468].map((y) => <path key={y} d={`M106 ${y} L202 ${y}`} stroke="rgba(255,205,110,0.22)" strokeWidth="3" />)}
      {[128, 154, 180].map((x) => <path key={x} d={`M${x} 346 L${x + 4} 518`} stroke="rgba(255,205,110,0.18)" strokeWidth="3" />)}
    </>
  ) : (
    /* kemeja Darma + celana digulung betis (garis gulungan) */
    <path d="M112 196 C138 180 178 182 192 202 L198 356 L108 356 Z" fill={INK} />
  );

  return (
    <div style={{
      position: 'absolute', left: p.x, top: ground - width * (560 / 300),
      width, height: width * (560 / 300), opacity: p.opacity ?? 1,
      transform: p.flip ? 'scaleX(-1)' : undefined,
      filter: 'drop-shadow(0 0 7px rgba(255,190,90,0.30))',
    }}>
      <svg viewBox="0 0 300 560" style={{width: '100%', height: '100%', overflow: 'visible'}}>
        <defs>
          <radialGradient id="lampglow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,205,110,0.55)" />
            <stop offset="45%" stopColor="rgba(255,180,70,0.20)" />
            <stop offset="100%" stopColor="rgba(255,170,60,0)" />
          </radialGradient>
        </defs>
        <g transform={`translate(${shake} ${bob + breathe}) rotate(${lean} 152 356)`}>
          {/* kaki (ibu tertutup kain panjang; jalil sarung) */}
          {!isIbu && (
            <>
              <g transform={`rotate(${thigh2} 146 356)`}>
                <path d="M146 356 L150 448" stroke={INK} strokeWidth={36 * slim} strokeLinecap="round" />
                <g transform={`rotate(${-knee2} 150 448)`}><path d="M150 448 L146 536" stroke={INK} strokeWidth={27 * slim} strokeLinecap="round" /></g>
              </g>
              <g transform={`rotate(${thigh1} 158 356)`}>
                <path d="M158 356 L162 448" stroke={INK} strokeWidth={36 * slim} strokeLinecap="round" />
                <g transform={`rotate(${-knee1} 162 448)`}><path d="M162 448 L158 536" stroke={INK} strokeWidth={27 * slim} strokeLinecap="round" /></g>
              </g>
              {isDarma && <path d="M132 492 L186 492" stroke={rim} strokeWidth="4" />}
              <g transform={`translate(${a2x} ${a2y}) rotate(${walking ? footAngle(ph, false) * walkAmt : 0})`}>
                <path d="M-18 0 L32 0 L37 5 L32 10 L-16 10 Z" fill={INK} />
              </g>
              <g transform={`translate(${a1x} ${a1y}) rotate(${walking ? footAngle(ph, true) * walkAmt : 0})`}>
                <path d="M-18 0 L32 0 L37 5 L32 10 L-16 10 Z" fill={INK} />
              </g>
            </>
          )}
          {isIbu && <path d="M128 528 L196 528 L204 540 L120 540 Z" fill={INK} />}
          {/* lengan belakang */}
          <path d={`M130 206 L${bex} ${bey}`} stroke={INK} strokeWidth={36 * slim} strokeLinecap="round" />
          <path d={`M${bex} ${bey} L${bx} ${by}`} stroke={INK} strokeWidth={isDarma ? 24 : 28 * slim} strokeLinecap="round" />
          <circle cx={bx} cy={by} r="13" fill={INK} />
          {torso}
          <path d="M188 206 L196 340" stroke={rim} strokeWidth="4" strokeLinecap="round" fill="none" />
          {isDarma && <path d="M150 196 L176 250" stroke="rgba(255,205,110,0.3)" strokeWidth="3.5" />}
          {head}
          {/* selendang gendong + bayi (ibu) */}
          {isIbu && p.bayi && (
            <g transform={`rotate(${cradleSway * 0.7} 160 240)`}>
              <path d="M132 206 L230 322 L208 344 L112 232 Z" fill="#5a4030" stroke={rim} strokeWidth="2.5" />
              <ellipse cx="218" cy="334" rx="44" ry="32" transform="rotate(-24 212 326)" fill="#241a12" stroke={rim} strokeWidth="3" />
              <path d="M182 306 Q212 292 240 314" stroke="rgba(255,225,160,0.65)" strokeWidth="3.5" fill="none" />
              {/* kepala bayi profil jelas di atas buntalan, menghadap ibu */}
              <circle cx="226" cy="266" r="25" fill={INK} stroke={rim} strokeWidth="3" />
              <path d="M206 268 L193 276 L206 281" fill={INK} stroke={rim} strokeWidth="2" />
              <path d="M214 264 Q221 259 228 264" stroke="#ffe9b8" strokeWidth="3" fill="none" />
              <ellipse cx="212" cy="281" rx="4" ry="3" fill="rgba(255,233,184,0.9)" />
              <path d="M210 246 C220 236 236 236 246 246" stroke={rim} strokeWidth="3" fill="none" />
            </g>
          )}
          {/* lengan depan: Darma lengan digulung (lengan bawah lebih ramping + manset) */}
          <path d={`M176 206 L${ex} ${ey}`} stroke={INK} strokeWidth={38 * slim} strokeLinecap="round" />
          <path d={`M${ex} ${ey} L${hx} ${hy}`} stroke={INK} strokeWidth={isDarma ? 24 : 29 * slim} strokeLinecap="round" />
          <path d={`M180 210 L${ex + 3} ${ey}`} stroke="rgba(255,205,110,0.35)" strokeWidth="5" strokeLinecap="round" fill="none" />
          {isDarma && <circle cx={mix(ex, hx, 0.35)} cy={mix(ey, hy, 0.35)} r="17" fill={INK} stroke={rim} strokeWidth="2.5" />}
          <circle cx={hx} cy={hy} r="14" fill={INK} />
          <path d={`M${hx - 9} ${hy - 8} A12 12 0 0 1 ${hx + 10} ${hy - 6}`} stroke="rgba(255,225,160,0.5)" strokeWidth="2.5" fill="none" />
          {/* prop nempel genggaman (R64) */}
          {(arm === 'lamp' || arm === 'lampHigh') && (
            <g transform={`translate(${hx} ${hy})`}><LampuKelotok frame={frame} scale={1.15} /></g>
          )}
          {arm === 'row' && (
            /* dayung dua tangan (R64): poros = garis rowTop->bilah lewat
               persis kedua genggaman rowB & rowH; bilah searah poros,
               masuk air fase tarik (dip->1), keluar fase angkat (dip->0) */
            <g>
              {rowDip > 0.55 && rowTip[1] > 652 && (
                /* riak di titik poros menembus garis air (dasar lambung y=652 lokal) */
                <g opacity={(rowDip - 0.55) / 0.45}>
                  <ellipse cx={rowB[0] + (652 - rowB[1]) * Math.tan(rowPhi)} cy="652" rx="46" ry="11" fill="none" stroke="rgba(255,240,200,0.55)" strokeWidth="4" />
                  <ellipse cx={rowB[0] + (652 - rowB[1]) * Math.tan(rowPhi)} cy="652" rx="74" ry="17" fill="none" stroke="rgba(255,240,200,0.30)" strokeWidth="4" />
                </g>
              )}
              <path d={`M${rowTop[0]} ${rowTop[1]} L${rowB[0] + 372 * rowU[0]} ${rowB[1] + 372 * rowU[1]}`} stroke="#33241a" strokeWidth="13" strokeLinecap="round" />
              <path d={`M${rowTop[0] + 4.5 * rowU[1]} ${rowTop[1] - 4.5 * rowU[0]} L${rowB[0] + 372 * rowU[0] + 4.5 * rowU[1]} ${rowB[1] + 372 * rowU[1] - 4.5 * rowU[0]}`} stroke="rgba(255,205,110,0.55)" strokeWidth="3.5" strokeLinecap="round" />
              <ellipse cx={rowBlade[0]} cy={rowBlade[1]} rx="18" ry="58" transform={`rotate(${-rowPhiDeg} ${rowBlade[0]} ${rowBlade[1]})`} fill="#241a12" stroke={rim} strokeWidth="2.5" />
              <circle cx={rowTop[0]} cy={rowTop[1]} r="9" fill="#241a12" stroke={rim} strokeWidth="2" />
              {/* genggaman digambar ulang DI ATAS poros, pusatnya di poros */}
              <circle cx={hx} cy={hy} r="14" fill={INK} /><circle cx={bx} cy={by} r="13" fill={INK} />
              <path d={`M${hx - 9} ${hy - 8} A12 12 0 0 1 ${hx + 10} ${hy - 6}`} stroke="rgba(255,225,160,0.6)" strokeWidth="2.5" fill="none" />
              <path d={`M${bx - 8} ${by - 8} A11 11 0 0 1 ${bx + 9} ${by - 6}`} stroke="rgba(255,225,160,0.6)" strokeWidth="2.5" fill="none" />
            </g>
          )}
          {p.obat && (
            /* bungkusan obat di dada/tangan */
            <g transform={`translate(${arm === 'holdChest' ? 216 : hx} ${arm === 'holdChest' ? 300 : hy})`}>
              <path d="M-30 -6 L30 -14 L38 34 L-24 42 Z" fill="#e8dcc4" stroke="rgba(90,60,30,0.6)" strokeWidth="2.5" />
              <path d="M-28 8 L34 0 M2 -12 L6 40" stroke="#b83a2e" strokeWidth="5" />
              <circle cx="4" cy="-16" r="8" fill="#b83a2e" />
            </g>
          )}
          {kain === 3 && (
            /* kain basah di tangan (wujud 3, baris 23) */
            <g><KainKotak x={hx - 34} y={hy - 6} w={72} h={58} rot={8} wet /></g>
          )}
          {arm === 'wash' && kain === 1 && (
            /* membasahi kain: kain masih di tangan menuju air (transisi 8b awal) */
            <g><KainKotak x={hx - 30} y={hy - 4} w={66} h={52} rot={6} wet /></g>
          )}
        </g>
      </svg>
    </div>
  );
};

export const Darma: React.FC<Omit<FigureProps, 'variant' | 'speaker'>> = (p) => <Figure {...p} variant="darma" speaker="DARMA" />;
export const PakJalil: React.FC<Omit<FigureProps, 'variant' | 'speaker'>> = (p) => <Figure {...p} variant="jalil" speaker="PAK JALIL" />;
export const IbuMuda: React.FC<Omit<FigureProps, 'variant' | 'speaker'>> = (p) => <Figure {...p} variant="ibu" speaker="IBU MUDA" />;
