import React from 'react';

/* ---------------- set OJEK ONLINE ----------------
   Koordinat SVG 1080x1920, garis lantai jalan y=1500.
   R65: SEMUA glow/kabut = radial gradient memudar ke transparan —
   JANGAN PERNAH elips/bidang fill seragam bertepi keras.
   Semua deterministik (seed dari sin, tanpa Math.random).
   Geometri motor (roadY=1500, seatX=S):
   - roda r62, pusat y=1438; jok atas y=1285; pijakan y=1405.
   - Raka duduk (pose sit, ground=1417): pinggul y=1293, tangan grip
     di (S+110, 1193). Ratna di jok belakang (ground=1400, x=S-251):
     pinggul y=1284, telapak 17 px di atas pijakan (menggantung).
   - Berdiri: ground = lantai+12 supaya telapak tepat di garis lantai
     (sole = ground-12). Ratna berdiri: ground = lantai+4 -> telapak
     8 px di atas lantai (melayang tipis). */

const sr = (i: number, salt = 0) => {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export const ContactShadow: React.FC<{x: number; y?: number; rx?: number; ry?: number; opacity?: number}> = ({x, y = 1500, rx = 90, ry = 15, opacity = 0.55}) => (
  <div style={{position: 'absolute', left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 70%)', opacity, pointerEvents: 'none'}} />
);

export const TitleCard: React.FC<{frame: number; lines: string[]; small?: string; show?: number}> = ({frame, lines, small, show = 1}) => {
  const shimmer = 0.85 + 0.15 * Math.sin(frame * 0.05);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: '32%', textAlign: 'center', opacity: show, pointerEvents: 'none'}}>
      {small && <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 8, color: 'rgba(255,225,160,0.75)', textShadow: '0 2px 0 #000, 0 0 16px rgba(0,0,0,0.9)', marginBottom: 26}}>{small}</div>}
      {lines.map((ln, i) => (
        <div key={i} style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 76, lineHeight: 1.12, letterSpacing: 4, color: `rgba(255,214,90,${shimmer})`, textShadow: '0 4px 0 #000, 0 0 34px rgba(255,190,80,0.45), 0 0 12px rgba(0,0,0,0.9)'}}>{ln}</div>
      ))}
    </div>
  );
};

/* ---------------- JALAN KOTA MALAM / PAGI BUTA ----------------
   Langit + ruko gelap kiri-kanan + jalan aspal + lampu jalan amber
   berderet (parallax: shift px, dua kedalaman) + pantulan basah.
   time: malam (amber gelap) | pagi (kebiruan). flicker 0..1 = satu
   lampu dekat berkedip (baris 11 / 26). */
export const CityStreetSet: React.FC<{frame: number; time?: 'malam' | 'pagi'; fog?: number; shift?: number; flicker?: number}> = ({frame, time = 'malam', fog = 0.5, shift = 0, flicker = 0}) => {
  const night = time === 'malam';
  const lampsFar: number[] = [];
  const lampsNear: number[] = [];
  for (let i = -1; i < 5; i++) {
    lampsFar.push(((i * 360 - shift * 0.45) % 1440 + 1440) % 1440 - 180);
    lampsNear.push(((i * 420 - shift) % 1680 + 1680) % 1680 - 300);
  }
  const flick = 1 - flicker * (Math.sin(frame * 0.55) > 0.2 ? 0.85 : 0.12); // REVISI v2: kedip kotak jelas (on/off), bukan sinus halus yang tak terbaca di still
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={night ? '#04060e' : '#1c2739'} />
          <stop offset="55%" stopColor={night ? '#0a0c1e' : '#46586c'} />
          <stop offset="100%" stopColor={night ? '#141020' : '#7a8896'} />
        </linearGradient>
        <radialGradient id="cs-moonglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={night ? 'rgba(255,205,110,0.40)' : 'rgba(220,232,244,0.50)'} />
          <stop offset="55%" stopColor={night ? 'rgba(255,200,110,0.12)' : 'rgba(220,232,244,0.14)'} />
          <stop offset="100%" stopColor="rgba(255,200,110,0)" />
        </radialGradient>
        <radialGradient id="cs-lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.55)" />
          <stop offset="45%" stopColor="rgba(255,180,70,0.20)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <radialGradient id="cs-pool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,200,100,0.28)" />
          <stop offset="60%" stopColor="rgba(255,180,70,0.10)" />
          <stop offset="100%" stopColor="rgba(255,180,70,0)" />
        </radialGradient>
        <radialGradient id="cs-fog" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={night ? 'rgba(200,212,228,0.20)' : 'rgba(220,228,236,0.26)'} />
          <stop offset="60%" stopColor={night ? 'rgba(200,212,228,0.07)' : 'rgba(220,228,236,0.10)'} />
          <stop offset="100%" stopColor="rgba(200,212,228,0)" />
        </radialGradient>
        <linearGradient id="cs-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={night ? '#1a1a20' : '#4a5058'} />
          <stop offset="100%" stopColor={night ? '#0c0c12' : '#33383f'} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#cs-sky)" />
      {/* bulan / cahaya pagi di cakrawala — REVISI v2: bulan pagi diredupkan
          (r54, opasitas 0,35) supaya langit pagi-buta tak kebaca siang + bulan purnama */}
      <circle cx="540" cy={night ? 330 : 260} r="300" fill="url(#cs-moonglow)" opacity={night ? 1 : 0.4} />
      <circle cx="540" cy={night ? 330 : 260} r={night ? 64 : 54} fill={night ? '#ffdf9e' : '#e8f0f8'} opacity={night ? 0.9 : 0.35} />
      {/* ruko gelap kiri-kanan */}
      <g fill={night ? '#0a0812' : '#2e3844'}>
        <rect x="0" y="620" width="150" height="880" />
        <rect x="0" y="560" width="110" height="940" />
        <rect x="930" y="640" width="150" height="860" />
        <rect x="970" y="580" width="110" height="920" />
        <path d="M0 620 L150 620 L150 560 L0 560 Z" />
        <path d="M930 640 L1080 640 L1080 580 L930 580 Z" />
      </g>
      {/* jendela ruko: sebagian remang amber, sebagian gelap */}
      <g>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={28 + i * 44} y={700 + i * 130} width="26" height="40" fill={i === 1 ? 'rgba(255,196,92,0.35)' : 'rgba(0,0,0,0.6)'} stroke="rgba(255,214,130,0.25)" strokeWidth="2" />
        ))}
        {[0, 1, 2].map((i) => (
          <rect key={i} x={1000 - i * 44} y={720 + i * 130} width="26" height="40" fill={i === 0 ? 'rgba(255,196,92,0.28)' : 'rgba(0,0,0,0.6)'} stroke="rgba(255,214,130,0.25)" strokeWidth="2" />
        ))}
      </g>
      {/* jalan aspal (perspektif menyempit ke atas) */}
      <path d="M150 1500 L430 980 L650 980 L930 1500 L1080 1920 L0 1920 Z" fill="url(#cs-road)" />
      <path d="M150 1500 L430 980 M930 1500 L650 980" stroke={night ? 'rgba(255,225,160,0.18)' : 'rgba(220,230,240,0.25)'} strokeWidth="4" fill="none" />
      {/* marka tengah bergerak dengan parallax — REVISI v2: hanya di atas
          aspal (y 1000-1470); sebelumnya marka ikut tampil di langit */}
      <g stroke={night ? 'rgba(255,225,160,0.35)' : 'rgba(230,238,244,0.4)'} strokeWidth="8">
        {[-2, -1, 0, 1, 2, 3].map((i) => {
          const y = 1050 + i * 160 + ((shift * 0.9) % 160);
          if (y < 1000 || y > 1470) return null;
          return <line key={i} x1="540" y1={y} x2="540" y2={y + 70} />;
        })}
      </g>
      {/* lampu jalan jauh (kecil, parallax lambat) */}
      {lampsFar.map((x, i) => (
        <g key={i} opacity="0.75">
          <circle cx={x} cy="1010" r="90" fill="url(#cs-lampglow)" />
          <rect x={x - 3} y="960" width="6" height="130" fill="#0a0812" />
          <ellipse cx={x} cy="1012" rx="16" ry="8" fill="#ffe9a8" />
        </g>
      ))}
      {/* lampu jalan dekat (besar, parallax penuh) — lampu ke-2 berkedip */}
      {lampsNear.map((x, i) => (
        <g key={i} opacity={i === 2 ? flick : 1}>
          <circle cx={x} cy="1150" r="170" fill="url(#cs-lampglow)" />
          <ellipse cx={x} cy="1500" rx="150" ry="26" fill="url(#cs-pool)" />
          <rect x={x - 5} y="1020" width="10" height="330" fill="#0a0812" />
          <path d={`M${x} 1020 L${x + 60} 1020`} stroke="#0a0812" strokeWidth="8" />
          <ellipse cx={x + 60} cy="1024" rx="24" ry="12" fill="#ffe9a8" />
          <circle cx={x + 60} cy="1024" r="6" fill="#fffbe8" />
        </g>
      ))}
      {/* kabut tipis di atas aspal — R65 radial */}
      <g opacity={fog}>
        <ellipse cx={540 + Math.sin(frame * 0.011) * 60} cy="1420" rx="560" ry="52" fill="url(#cs-fog)" />
        <ellipse cx={540 - Math.sin(frame * 0.009 + 1) * 80} cy="1560" rx="600" ry="58" fill="url(#cs-fog)" />
      </g>
      {/* trotoar bawah */}
      <rect x="0" y="1500" width="1080" height="420" fill={night ? '#14101c' : '#3c444c'} />
      <rect x="0" y="1500" width="1080" height="10" fill={night ? 'rgba(255,225,160,0.15)' : 'rgba(220,230,240,0.25)'} />
    </svg>
  );
};

/* ---------------- RUMAH TUA KENANGA 27 + GERBANG ----------------
   Rumah gelap total, gerbang besi, halaman gelap. doorClose 0..1:
   0 = pintu sedikit terbuka (celah gelap + tumpahan cahaya tipis),
   1 = pintu tertutup rapat. gate = gerbang penjemputan (lebih terang,
   satu lampu jalan di ujung gang) vs house = tujuan (gelap total). */
export const OldHouseSet: React.FC<{frame: number; doorClose?: number; variant?: 'gate' | 'house'}> = ({frame, doorClose = 1, variant = 'house'}) => {
  const isGate = variant === 'gate';
  const gap = (1 - doorClose) * 70; // REVISI v2: celah pintu 70 px (dulu 26) supaya buka-tutup terbaca
  const flick = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="oh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#04060e" />
          <stop offset="60%" stopColor="#0a0c1e" />
          <stop offset="100%" stopColor="#100e1c" />
        </linearGradient>
        <radialGradient id="oh-lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.55)" />
          <stop offset="45%" stopColor="rgba(255,180,70,0.20)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <radialGradient id="oh-fog" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(200,212,228,0.18)" />
          <stop offset="60%" stopColor="rgba(200,212,228,0.06)" />
          <stop offset="100%" stopColor="rgba(200,212,228,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#oh-sky)" />
      {/* bulan — REVISI v2: DISAMAKAN dengan CityStreetSet (cx540 cy300 r64
          #ffdf9e + glow r300); v1 di sini kecil abu-abu kanan-atas, putus kontinuitas */}
      <circle cx="540" cy="300" r="300" fill="url(#oh-lampglow)" opacity="0.8" />
      <circle cx="540" cy="300" r="64" fill="#ffdf9e" opacity="0.9" />
      {/* rumah tua: massa gelap + atap limas */}
      <g fill="#070509">
        <rect x="240" y="760" width="600" height="740" />
        <path d="M200 770 L540 560 L880 770 Z" />
        <rect x="180" y="700" width="60" height="800" />
      </g>
      <path d="M240 760 L840 760" stroke="rgba(255,214,130,0.22)" strokeWidth="3" fill="none" />
      {/* REVISI v2: tekstur rumah tua — papan dinding + retakan (v1 kebaca kardus datar) */}
      <g stroke="rgba(255,214,130,0.10)" strokeWidth="2" fill="none">
        <path d="M240 900 L840 900 M240 1040 L840 1040 M240 1300 L840 1300" />
      </g>
      <g stroke="rgba(0,0,0,0.6)" strokeWidth="3" fill="none">
        <path d="M420 780 L440 860 L425 920" />
        <path d="M600 1240 L585 1330 L600 1400" />
      </g>
      {/* jendela: SEMUA gelap, tidak satu pun menyala */}
      <g fill="#02030a" stroke="rgba(255,214,130,0.18)" strokeWidth="3">
        <rect x="300" y="860" width="90" height="120" />
        <rect x="690" y="860" width="90" height="120" />
        <rect x="300" y="1060" width="90" height="120" />
        <rect x="690" y="1060" width="90" height="120" />
      </g>
      <g stroke="rgba(0,0,0,0.7)" strokeWidth="4">
        <path d="M345 860 L345 980 M300 920 L390 920" />
        <path d="M735 860 L735 980 M690 920 L780 920" />
      </g>
      {/* pintu depan: REVISI v2 dipindah ke SISI KANAN fasad (x700-840) supaya
          tidak tertutup Raka/motor (v1 di x470-610, tak pernah terlihat);
          celah mengecil saat doorClose 0->1. Isi pintu lebih terang + outline
          lebih tegas + cahaya hangat dari celah (v1 pintu hitam-di-atas-hitam) */}
      <g>
        {gap > 1 && <rect x={840 - gap} y="1180" width={gap} height="320" fill="rgba(255,190,90,0.28)" />}
        <rect x={700 - gap} y="1180" width="140" height="320" fill="#0e0b14" stroke="rgba(255,214,130,0.6)" strokeWidth="4" />
        <path d={`M${700 - gap} 1180 L${840 - gap} 1180`} stroke="rgba(255,214,130,0.45)" strokeWidth="3" />
        <path d={`M${770 - gap} 1180 L${770 - gap} 1500`} stroke="rgba(255,214,130,0.35)" strokeWidth="3" />
        <path d={`M${700 - gap} 1340 L${840 - gap} 1340`} stroke="rgba(255,214,130,0.25)" strokeWidth="3" />
        <circle cx={822 - gap} cy="1350" r="8" fill="rgba(255,214,130,0.8)" />
        {/* tumpahan cahaya tipis dari celah pintu saat masih terbuka */}
        <ellipse cx="770" cy="1500" rx="120" ry="16" fill="url(#oh-lampglow)" opacity={(1 - doorClose) * 0.7} />
      </g>
      {/* pagar besi + gerbang di depan rumah */}
      <g stroke="#0a0812" strokeWidth="10" strokeLinecap="round">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <line key={i} x1={60 + i * 88} y1="1180" x2={60 + i * 88} y2="1500" />
        ))}
        <line x1="40" y1="1220" x2="1040" y2="1220" />
        <line x1="40" y1="1400" x2="1040" y2="1400" />
      </g>
      {/* pilar gerbang */}
      <g fill="#0d0a08" stroke="rgba(255,214,130,0.3)" strokeWidth="3">
        <rect x="28" y="1120" width="56" height="380" />
        <rect x="996" y="1120" width="56" height="380" />
        <ellipse cx="56" cy="1112" rx="32" ry="12" fill="#0d0a08" />
        <ellipse cx="1024" cy="1112" rx="32" ry="12" fill="#0d0a08" />
      </g>
      {/* lampu jalan di ujung gang (hanya varian gerbang penjemputan) */}
      {isGate && (
        <g opacity={flick}>
          <circle cx="950" cy="1080" r="160" fill="url(#oh-lampglow)" />
          <rect x="944" y="960" width="12" height="300" fill="#0a0812" />
          <ellipse cx="950" cy="1064" rx="26" ry="12" fill="#ffe9a8" />
        </g>
      )}
      {/* halaman gelap + kabut */}
      <rect x="0" y="1500" width="1080" height="420" fill="#0c0a10" />
      <ellipse cx={540 + Math.sin(frame * 0.011) * 60} cy="1520" rx="560" ry="48" fill="url(#oh-fog)" />
      {/* pohon mati di samping rumah — REVISI v2: dipindah ke x1020 dengan
          cabang hanya ke kanan (v1 di x920 menempel tiang lampu x944, kebaca ranting lampu) */}
      <g stroke="#050308" strokeWidth="12" strokeLinecap="round" fill="none">
        <path d="M1020 1500 L1020 1180 M1020 1330 L1078 1240 M1020 1280 L1078 1200 M1020 1230 L1062 1120" />
      </g>
    </svg>
  );
};

/* ---------------- WARUNG KOPI ----------------
   Lampu gantung hangat = sumber cahaya utama adegan. Meja kayu,
   bangku, gerobak kopi di samping, gelas-gelas di meja. */
export const CoffeeStallSet: React.FC<{frame: number}> = ({frame}) => {
  const flick = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="ws-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a0812" />
          <stop offset="55%" stopColor="#17100a" />
          <stop offset="100%" stopColor="#241708" />
        </linearGradient>
        <radialGradient id="ws-lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.60)" />
          <stop offset="45%" stopColor="rgba(255,180,70,0.22)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <radialGradient id="ws-pool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,200,100,0.32)" />
          <stop offset="60%" stopColor="rgba(255,180,70,0.10)" />
          <stop offset="100%" stopColor="rgba(255,180,70,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#ws-sky)" />
      {/* atap warung + dinding belakang gelap */}
      <path d="M60 900 L1020 900 L1080 980 L0 980 Z" fill="#120c06" />
      <rect x="60" y="980" width="960" height="520" fill="#0d0906" />
      <g stroke="rgba(255,214,130,0.15)" strokeWidth="3">
        <path d="M60 1100 L1020 1100 M60 1250 L1020 1250" fill="none" />
      </g>
      {/* lampu gantung hangat di tengah warung */}
      <g opacity={flick}>
        <circle cx="540" cy="1000" r="420" fill="url(#ws-lampglow)" />
        <line x1="540" y1="880" x2="540" y2="960" stroke="#0a0805" strokeWidth="6" />
        <path d="M505 960 L575 960 L560 1010 L520 1010 Z" fill="#0a0805" stroke="rgba(255,214,130,0.6)" strokeWidth="2.5" />
        <ellipse cx="540" cy="1024" rx="30" ry="12" fill="#ffe9a8" />
        <ellipse cx="540" cy="1022" rx="14" ry="6" fill="#fffbe8" />
        <ellipse cx="540" cy="1500" rx="340" ry="40" fill="url(#ws-pool)" />
      </g>
      {/* meja kayu panjang */}
      <g>
        <rect x="180" y="1330" width="720" height="34" rx="8" fill="#2a1c0e" stroke="rgba(255,214,130,0.35)" strokeWidth="3" />
        <rect x="220" y="1364" width="26" height="136" fill="#1a1208" />
        <rect x="834" y="1364" width="26" height="136" fill="#1a1208" />
      </g>
      {/* gelas-gelas di meja — REVISI v2: satu gelas dipindah ke x880
          (depan tangan Pakde yang mengelap; v1 gelas jauh dari tangannya) */}
      <g fill="rgba(255,220,150,0.5)" stroke="rgba(255,214,130,0.5)" strokeWidth="2">
        <rect x="640" y="1290" width="26" height="40" rx="4" />
        <rect x="880" y="1292" width="26" height="34" rx="4" />
        <rect x="250" y="1294" width="26" height="36" rx="4" />
      </g>
      {/* bangku kayu (tempat Raka duduk) — REVISI v2: garis tepi lebih terang + papan kedua */}
      <g>
        <rect x="180" y="1388" width="260" height="26" rx="8" fill="#241809" stroke="rgba(255,214,130,0.55)" strokeWidth="2.5" />
        <path d="M180 1401 L440 1401" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
        <rect x="200" y="1414" width="20" height="86" fill="#1a1208" />
        <rect x="400" y="1414" width="20" height="86" fill="#1a1208" />
      </g>
      {/* gerobak kopi di kanan */}
      <g>
        <rect x="880" y="1280" width="160" height="220" rx="10" fill="#120c06" stroke="rgba(255,214,130,0.3)" strokeWidth="3" />
        <circle cx="920" cy="1520" r="26" fill="#0a0805" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
        <circle cx="1000" cy="1520" r="26" fill="#0a0805" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
        <rect x="900" y="1230" width="120" height="50" rx="8" fill="#0a0805" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" />
      </g>
      {/* lantai warung */}
      <rect x="0" y="1500" width="1080" height="420" fill="#1c1206" />
      {/* jalan gelap di depan warung (motor terparkir di sini) */}
      <rect x="0" y="1500" width="1080" height="60" fill="#0c0a10" />
    </svg>
  );
};

/* Depan meja warung (zona Pakde, x 560-900) — digambar SETELAH Pakde
   supaya kakinya tersembunyi di balik meja; Raka (x 230-530) tidak tertutup. */
export const CounterFront: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    <rect x="560" y="1330" width="340" height="34" rx="8" fill="#2a1c0e" stroke="rgba(255,214,130,0.35)" strokeWidth="3" />
    <rect x="560" y="1364" width="340" height="136" fill="#241809" />
    <rect x="580" y="1400" width="300" height="6" rx="3" fill="rgba(255,214,130,0.15)" />
  </svg>
);

/* ---------------- MOTOR MATIC OJOL ----------------
   Profil samping menghadap kanan. seatX = tengah jok, roadY = tanah
   (roda menyentuh). spin = sudut putar jari-jari roda (radian).
   phoneGlow = layar HP di holder menyala; helmetHang = helm penumpang
   tergantung di setang; bob = getaran mesin (px). */
export const OjolBike: React.FC<{frame: number; seatX: number; roadY?: number; scale?: number; spin?: number; phoneGlow?: number; helmetHang?: number; bob?: number; headlight?: number}> = ({frame, seatX, roadY = 1500, scale = 1, spin = 0, phoneGlow = 1, helmetHang = 1, bob = 0, headlight = 1}) => {
  const S = seatX;
  const R = roadY;
  const flick = 0.94 + 0.06 * Math.sin(frame * 1.7) * Math.sin(frame * 0.53);
  const spinDeg = (spin * 180) / Math.PI;
  const wheel = (cx: number) => (
    <g>
      <circle cx={cx} cy={R - 70} r="70" fill="#050308" stroke="rgba(255,214,130,0.35)" strokeWidth="3" />
      <circle cx={cx} cy={R - 70} r="46" fill="#0a0812" stroke="rgba(255,214,130,0.25)" strokeWidth="2" />
      <g transform={`rotate(${spinDeg} ${cx} ${R - 70})`} stroke="rgba(255,225,160,0.45)" strokeWidth="4">
        <line x1={cx} y1={R - 70} x2={cx} y2={R - 112} />
        <line x1={cx} y1={R - 70} x2={cx + 39} y2={R - 46} />
        <line x1={cx} y1={R - 70} x2={cx - 39} y2={R - 46} />
        <line x1={cx} y1={R - 70} x2={cx + 24} y2={R - 108} />
        <line x1={cx} y1={R - 70} x2={cx - 24} y2={R - 108} />
      </g>
      <circle cx={cx} cy={R - 70} r="12" fill="#0a0812" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
    </g>
  );
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id="ob-headglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.55)" />
          <stop offset="45%" stopColor="rgba(255,180,70,0.20)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <linearGradient id="ob-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,225,160,0.28)" />
          <stop offset="100%" stopColor="rgba(255,225,160,0)" />
        </linearGradient>
        <radialGradient id="ob-beamrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,225,160,0.30)" />
          <stop offset="60%" stopColor="rgba(255,205,110,0.12)" />
          <stop offset="100%" stopColor="rgba(255,205,110,0)" />
        </radialGradient>
      </defs>
      <g transform={`translate(0 ${bob}) translate(${S} ${R}) scale(${scale}) translate(${-S} ${-R})`} opacity="1">
        {/* bayangan motor di aspal */}
        <ellipse cx={S + 20} cy={R + 6} rx="230" ry="16" fill="rgba(0,0,0,0.55)" />
        {/* roda */}
        {wheel(S - 150)}
        {wheel(S + 190)}
        {/* bodi matic: dek bawah + tameng depan + jok */}
        <path d={`M${S - 210} ${R - 200} L${S - 190} ${R - 130} L${S - 120} ${R - 100} Q${S + 10} ${R - 150} ${S + 110} ${R - 100} L${S + 150} ${R - 160} L${S + 170} ${R - 210} L${S + 120} ${R - 215} L${S - 60} ${R - 215} Z`} fill="#0a0812" stroke="rgba(255,214,130,0.35)" strokeWidth="3" />
        {/* jok (hitam, tepi amber) */}
        <path d={`M${S - 160} ${R - 215} L${S + 20} ${R - 215} L${S + 16} ${R - 190} L${S - 156} ${R - 190} Z`} fill="#050308" stroke="rgba(255,214,130,0.55)" strokeWidth="3" />
        {/* pijakan kaki */}
        <rect x={S - 40} y={R - 100} width="150" height="12" rx="6" fill="#050308" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
        {/* tameng depan + stang */}
        <path d={`M${S + 110} ${R - 215} L${S + 150} ${R - 300} L${S + 130} ${R - 310} L${S + 90} ${R - 220} Z`} fill="#0a0812" stroke="rgba(255,214,130,0.3)" strokeWidth="2.5" />
        {/* REVISI v2: garpu depan (dulu setang melayang tanpa sambungan ke roda) */}
        <line x1={S + 140} y1={R - 290} x2={S + 185} y2={R - 78} stroke="#0a0812" strokeWidth="9" strokeLinecap="round" />
        <line x1={S + 140} y1={R - 290} x2={S + 185} y2={R - 78} stroke="rgba(255,214,130,0.35)" strokeWidth="2" strokeLinecap="round" />
        {/* REVISI v2: tangki bahan bakar (dulu bodi trapesium rata kebaca bak gerobak) */}
        <ellipse cx={S + 55} cy={R - 205} rx="58" ry="20" fill="#0d0a12" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" />
        <line x1={S + 130} y1={R - 310} x2={S + 110} y2={R - 307} stroke="#0a0812" strokeWidth="10" strokeLinecap="round" />
        {/* spion — REVISI v2: tangkai lebih tebal + cermin lebih dekat ke setang (dulu lolipop melayang) */}
        <line x1={S + 140} y1={R - 308} x2={S + 158} y2={R - 338} stroke="#0a0812" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx={S + 160} cy={R - 344} rx="15" ry="9" fill="#0a0812" stroke="rgba(255,214,130,0.5)" strokeWidth="2" transform={`rotate(-20 ${S + 160} ${R - 344})`} />
        {/* lampu depan + sorot amber — REVISI v2: sorot jadi elips radial lembut
            (dulu poligon segitiga bertepi keras) */}
        <g opacity={headlight * flick}>
          <circle cx={S + 195} cy={R - 240} r="130" fill="url(#ob-headglow)" />
          <ellipse cx={S + 330} cy={R - 190} rx="180" ry="55" fill="url(#ob-beamrad)" />
          <ellipse cx={S + 188} cy={R - 240} rx="16" ry="20" fill="#ffe9a8" />
          <ellipse cx={S + 188} cy={R - 240} rx="9" ry="12" fill="#fffbe8" />
        </g>
        {/* knalpot — REVISI v2: diperkecil (dulu pelat panjang kebaca papan) */}
        <path d={`M${S - 200} ${R - 105} L${S - 150} ${R - 100} L${S - 150} ${R - 82} L${S - 198} ${R - 86} Z`} fill="#0a0812" stroke="rgba(255,214,130,0.3)" strokeWidth="2" />
        {/* holder HP di setang + layar menyala — REVISI v2: lengan mount dari
            setang ke HP (dulu HP melayang tanpa sambungan) */}
        <line x1={S + 128} y1={R - 308} x2={S + 108} y2={R - 338} stroke="#0a0812" strokeWidth="7" strokeLinecap="round" />
        <g transform={`translate(${S + 105} ${R - 340}) rotate(-8)`} opacity={phoneGlow}>
          <rect x="-20" y="-34" width="42" height="68" rx="8" fill="#0a0812" stroke="rgba(255,214,130,0.6)" strokeWidth="2.5" />
          <rect x="-15" y="-29" width="32" height="58" rx="5" fill="#ffe9a8" opacity={0.95} />
          <rect x="-12" y="-24" width="26" height="6" rx="3" fill="#c9701e" />
          <rect x="-12" y="-14" width="26" height="4" rx="2" fill="#8a5a20" />
          <rect x="-12" y="-7" width="18" height="4" rx="2" fill="#8a5a20" />
          <circle cx="1" cy="22" r="7" fill="#c9701e" />
        </g>
        {/* helm penumpang tergantung di setang */}
        {helmetHang > 0.05 && (
          <g opacity={helmetHang} transform={`translate(${S + 118} ${R - 268}) scale(0.55)`}>
            <PassengerHelmet x={0} y={0} />
          </g>
        )}
      </g>
    </svg>
  );
};

/* ---------------- HELM PENUMPANG (properti ritual) ----------------
   <g> koordinat lokal, asal di tengah dasar helm. Warna terang
   (krem) + aksen amber supaya terbaca sekali lirik di latar gelap. */
export const PassengerHelmet: React.FC<{x: number; y: number; scale?: number; straps?: boolean}> = ({x, y, scale = 1, straps = true}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx="0" cy="4" rx="78" ry="10" fill="rgba(0,0,0,0.5)" />
    <path d="M-72 0 A72 72 0 0 1 72 0 L72 -6 L-72 -6 Z" fill="#e8e0c8" stroke="rgba(255,214,130,0.7)" strokeWidth="3" />
    <path d="M-72 0 A72 72 0 0 1 72 0 Z" fill="#e8e0c8" />
    <path d="M-72 -2 A72 72 0 0 1 72 -2" stroke="rgba(255,214,130,0.8)" strokeWidth="4" fill="none" />
    <path d="M-14 -70 A72 72 0 0 1 14 -70" stroke="#c9701e" strokeWidth="10" fill="none" />
    <path d="M-72 0 L72 0 L66 22 L-66 22 Z" fill="#1a1408" />
    <path d="M-40 -58 A60 60 0 0 1 10 -68" stroke="rgba(255,255,255,0.6)" strokeWidth="5" fill="none" strokeLinecap="round" />
    <ellipse cx="18" cy="-22" rx="34" ry="13" fill="#1a1408" opacity="0.9" transform="rotate(-8 18 -22)" />
    <ellipse cx="18" cy="-24" rx="26" ry="8" fill="rgba(255,240,200,0.25)" transform="rotate(-8 18 -24)" />
    {/* REVISI v2: straps opsional — helm yang diletakkan di tanah tanpa tali
        (dulu dua garis tali kebaca "kaki", helm jadi bangku/kura-kura) */}
    {straps && <path d="M-52 22 L-58 58 M52 22 L58 58" stroke="#0a0812" strokeWidth="6" strokeLinecap="round" />}
  </g>
);

/* ---------------- UANG PAS LEMBARAN LAMA (properti ritual) ----------------
   <g> koordinat lokal, asal di tengah lembaran. Warna pudar + seri lama
   + cap "SERI LAMA" supaya terbaca sekali lirik. */
export const OldBanknote: React.FC<{x: number; y: number; scale?: number; rotate?: number; opacity?: number; flat?: boolean}> = ({x, y, scale = 1, rotate = 0, opacity = 1, flat = false}) => (
  // REVISI v2: flat = lembaran tergeletak di tanah (dipipihkan vertikal 0,38)
  // — v1 uang "berdiri tegak seperti papan reklame" di klimaks S6.
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})${flat ? ' scale(1 0.38)' : ''}`} opacity={opacity}>
    <ellipse cx="0" cy="8" rx="290" ry="14" fill="rgba(0,0,0,0.5)" />
    <rect x="-280" y="-130" width="560" height="260" rx="12" fill="#8a7a5a" stroke="rgba(255,214,130,0.75)" strokeWidth="4" />
    <rect x="-264" y="-114" width="528" height="228" rx="8" fill="none" stroke="rgba(60,45,20,0.6)" strokeWidth="2.5" />
    <circle cx="-200" cy="0" r="52" fill="none" stroke="rgba(60,45,20,0.6)" strokeWidth="4" />
    <circle cx="-200" cy="0" r="34" fill="rgba(60,45,20,0.25)" />
    <text x="30" y="24" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="64" fill="#3a2c14">50.000</text>
    <text x="-250" y="-88" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="24" letterSpacing="3" fill="#4a3a1c">BANK INDONESIA</text>
    <text x="30" y="84" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="26" letterSpacing="2" fill="#4a3a1c">AA 1987 042</text>
    <text x="105" y="-88" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="24" letterSpacing="2" fill="rgba(160,40,20,0.85)" transform="rotate(-8 105 -88)">SERI LAMA</text>
  </g>
);

/* ---------------- INSERT LAYAR HP — ORDERAN APLIKASI ----------------
   Overlay HTML besar di tengah frame (satu fokus per shot). Teks layar
   HARUS terbaca: ejaan "Jalan Kenanga 27" + "Dibuat 7 hari lalu".
   REVISI v2: kartu diperkecil (660->560) + bisa dipindah ke atas (y) —
   v1 kartu menutupi kepala kedua karakter (S1, S5, S6). */
export const OrderPhoneInsert: React.FC<{title: string; lines: string[]; button?: string; sub?: string; show?: number; y?: number}> = ({title, lines, button, sub, show = 1, y}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: y !== undefined ? 'flex-start' : 'center', justifyContent: 'center', opacity: show, pointerEvents: 'none', paddingTop: y}}>
    <div style={{width: 560, borderRadius: 44, background: '#0a0d12', border: '4px solid rgba(255,214,130,0.65)', boxShadow: '0 0 60px rgba(255,190,80,0.35), 0 0 0 10px #05070a', padding: '36px 32px 32px', textAlign: 'center'}}>
      <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 34, letterSpacing: 3, color: '#ffd666', textShadow: '0 2px 0 #000', marginBottom: 22, whiteSpace: 'nowrap'}}>{title}</div>
      {lines.map((ln, i) => (
        <div key={i} style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 36, lineHeight: 1.35, color: '#fffbe8', textShadow: '0 2px 0 #000', marginBottom: 10}}>{ln}</div>
      ))}
      {sub && <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 32, color: '#ffb15a', marginTop: 14}}>{sub}</div>}
      {button && <div style={{marginTop: 24, display: 'inline-block', background: '#c9701e', borderRadius: 18, padding: '14px 30px', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 32, color: '#fffbe8', boxShadow: '0 0 24px rgba(255,180,70,0.5)'}}>{button}</div>}
    </div>
  </div>
);

/* Lapisan SVG generik untuk prop di tanah (helm/uang butuh <svg>). */
export const PropLayer: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    {children}
  </svg>
);
