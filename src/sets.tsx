import React from 'react';

/* ---------------- set bersama: PASAR YANG BUKA TENGAH MALAM ----------------
   Koordinat SVG 1080x1920, garis lantai y=1460.
   Waktu cerita: tengah malam gelap + lentera lapak hangat (s1-s5) ->
   subuh kebiruan dari jendela/pintu (s6) -> malam gelap lagi (s6 akhir).
   R65: SEMUA glow/kabut = radial gradient memudar ke transparan di tepi —
   JANGAN PERNAH elips/bidang fill seragam bertepi keras.
   Semua deterministik (seed dari sin, tanpa Math.random). */

const sr = (i: number, salt = 0) => {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/* Bayangan kontak lembut di tanah (HTML div, radial-gradient). */
export const ContactShadow: React.FC<{x: number; y?: number; rx?: number; ry?: number; opacity?: number}> = ({x, y = 1460, rx = 90, ry = 15, opacity = 0.55}) => (
  <div style={{position: 'absolute', left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 70%)', opacity, pointerEvents: 'none'}} />
);

/* Kartu judul / penutup — teks amber gaya kelir, tengah frame. */
export const TitleCard: React.FC<{frame: number; lines: string[]; small?: string; show?: number}> = ({frame, lines, small, show = 1}) => {
  const shimmer = 0.85 + 0.15 * Math.sin(frame * 0.05);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: '34%', textAlign: 'center', opacity: show, pointerEvents: 'none'}}>
      {small && <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 8, color: 'rgba(255,225,160,0.75)', textShadow: '0 2px 0 #000, 0 0 16px rgba(0,0,0,0.9)', marginBottom: 26}}>{small}</div>}
      {lines.map((ln, i) => (
        <div key={i} style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 92, lineHeight: 1.12, letterSpacing: 4, color: `rgba(255,214,90,${shimmer})`, textShadow: '0 4px 0 #000, 0 0 34px rgba(255,190,80,0.45), 0 0 12px rgba(0,0,0,0.9)'}}>{ln}</div>
      ))}
    </div>
  );
};

/* Pohon pinus pegunungan (siluet berlapis): batang + 3 tingkat tajuk. */
const Pine: React.FC<{x: number; y: number; s?: number; tone?: string}> = ({x, y, s = 1, tone = '#0a1208'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={tone}>
    <rect x="-7" y="-60" width="14" height="60" />
    <path d="M0 -260 L58 -140 L28 -140 L72 -50 L-72 -50 L-28 -140 L-58 -140 Z" />
    <path d="M0 -300 L44 -200 L-44 -200 Z" />
  </g>
);

/* Pagar bambu di tepi jalan desa. */
const BambooFence: React.FC<{x0: number; x1: number; y: number}> = ({x0, x1, y}) => {
  const posts = [];
  const n = Math.floor((x1 - x0) / 46);
  for (let i = 0; i <= n; i++) {
    posts.push(<rect key={i} x={x0 + i * 46 - 4} y={y - 74} width="8" height="74" fill="#14100a" />);
  }
  return (
    <g>
      {posts}
      <rect x={x0} y={y - 62} width={x1 - x0} height="7" fill="#1a1408" />
      <rect x={x0} y={y - 30} width={x1 - x0} height="7" fill="#1a1408" />
    </g>
  );
};

/* Satu lapak pasar: meja kayu + atap + lentera gantung + dagangan.
   x = tengah lapak, y = garis tanah lapak. dim 0..1 = lentera meredup.
   goods: 'fruit' | 'cake' | 'veg' | 'none'. */
export const Stall: React.FC<{x: number; y?: number; frame: number; dim?: number; goods?: 'fruit' | 'cake' | 'veg' | 'none'; scale?: number; vendor?: boolean}> = ({x, y = 1460, frame, dim = 0, goods = 'fruit', scale = 1, vendor = true}) => {
  const flick = (0.92 + 0.08 * Math.sin(frame * 0.9 + x * 0.01) * Math.sin(frame * 0.37)) * (1 - dim * 0.85);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* glow lentera (R65 radial) */}
      <circle cx="0" cy="-330" r="190" fill="url(#mk-lampglow)" opacity={flick} />
      <ellipse cx="0" cy="6" rx="200" ry="34" fill="url(#mk-lampglow-ground)" opacity={flick * 0.8} />
      {/* tiang + atap lapak */}
      <rect x="-118" y="-420" width="10" height="420" fill="#0d0805" />
      <rect x="108" y="-420" width="10" height="420" fill="#0d0805" />
      <path d="M-150 -420 L0 -500 L150 -420 Z" fill="#080503" stroke="rgba(255,214,130,0.25)" strokeWidth="2" />
      {/* meja lapak */}
      <path d="M-130 -120 L130 -120 L118 0 L-118 0 Z" fill="#120c05" stroke="rgba(255,214,130,0.3)" strokeWidth="2.5" />
      <path d="M-130 -120 L130 -120" stroke="rgba(255,214,130,0.45)" strokeWidth="3" />
      <g stroke="rgba(0,0,0,0.5)" strokeWidth="2.5">
        <path d="M-130 -80 L130 -80 M-130 -40 L130 -40" fill="none" />
      </g>
      {/* lentera gantung */}
      <g opacity={flick}>
        <path d="M0 -420 L0 -392" stroke="#0a0805" strokeWidth="5" />
        <path d="M-18 -392 L18 -392 L12 -362 L-12 -362 Z" fill="#0a0805" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
        <ellipse cx="0" cy="-376" rx="9" ry="13" fill="#ffe9a8" />
        <ellipse cx="0" cy="-374" rx="4.5" ry="7" fill="#fffbe8" />
      </g>
      {/* dagangan di atas meja */}
      {goods === 'fruit' && (
        <g>
          <ellipse cx="-58" cy="-132" rx="26" ry="18" fill="#8a2f1a" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
          <ellipse cx="-14" cy="-138" rx="28" ry="19" fill="#c98a2e" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
          <ellipse cx="34" cy="-132" rx="24" ry="17" fill="#7a9a3a" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
          <ellipse cx="72" cy="-136" rx="20" ry="14" fill="#8a2f1a" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
          <path d="M-14 -156 Q-8 -166 2 -158 M34 -148 Q40 -158 48 -150" stroke="rgba(150,200,110,0.6)" strokeWidth="2.5" fill="none" />
          <ellipse cx="-14" cy="-146" rx="8" ry="4" fill="rgba(255,240,200,0.5)" />
          <ellipse cx="34" cy="-140" rx="7" ry="4" fill="rgba(255,240,200,0.5)" />
        </g>
      )}
      {goods === 'cake' && (
        <g>
          <ellipse cx="-52" cy="-130" rx="30" ry="14" fill="#c9a86a" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
          <ellipse cx="8" cy="-134" rx="32" ry="15" fill="#b98a4a" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
          <ellipse cx="66" cy="-130" rx="26" ry="13" fill="#c9a86a" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
          <path d="M-52 -142 L-52 -138 M8 -146 L8 -142 M66 -141 L66 -137" stroke="rgba(255,240,200,0.5)" strokeWidth="2" />
        </g>
      )}
      {goods === 'veg' && (
        <g>
          <ellipse cx="-56" cy="-132" rx="26" ry="13" fill="#2c4a1e" stroke="rgba(150,200,110,0.5)" strokeWidth="2" />
          <ellipse cx="0" cy="-136" rx="30" ry="14" fill="#33551f" stroke="rgba(150,200,110,0.5)" strokeWidth="2" />
          <ellipse cx="58" cy="-132" rx="24" ry="12" fill="#2c4a1e" stroke="rgba(150,200,110,0.5)" strokeWidth="2" />
          <path d="M-56 -144 L-48 -158 M0 -148 L8 -162 M58 -142 L66 -156" stroke="rgba(150,200,110,0.6)" strokeWidth="2.5" fill="none" />
        </g>
      )}
      {/* penjual: HANYA siluet menunduk di balik lapak, wajah tidak jelas */}
      {vendor && (
        <g>
          <path d="M-52 -120 C-56 -190 -44 -240 -20 -258 C0 -268 40 -260 52 -240 C60 -200 56 -160 52 -120 Z" fill="#04060a" />
          <circle cx="0" cy="-272" r="34" fill="#04060a" />
          <path d="M-30 -300 C-10 -318 30 -318 44 -296" stroke="rgba(255,214,130,0.28)" strokeWidth="3" fill="none" />
        </g>
      )}
    </g>
  );
};

/* Defs bersama untuk set pasar (dipakai Stall + VillageRoadSet). */
const MarketDefs: React.FC = () => (
  <defs>
    <radialGradient id="mk-lampglow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(255,205,110,0.55)" />
      <stop offset="45%" stopColor="rgba(255,180,70,0.20)" />
      <stop offset="100%" stopColor="rgba(255,170,60,0)" />
    </radialGradient>
    <radialGradient id="mk-lampglow-ground" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(255,200,100,0.30)" />
      <stop offset="60%" stopColor="rgba(255,180,70,0.10)" />
      <stop offset="100%" stopColor="rgba(255,180,70,0)" />
    </radialGradient>
    <radialGradient id="mk-fogfar" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(200,212,228,0.22)" />
      <stop offset="60%" stopColor="rgba(200,212,228,0.08)" />
      <stop offset="100%" stopColor="rgba(200,212,228,0)" />
    </radialGradient>
    <radialGradient id="mk-fognear" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(205,216,232,0.18)" />
      <stop offset="60%" stopColor="rgba(205,216,232,0.07)" />
      <stop offset="100%" stopColor="rgba(205,216,232,0)" />
    </radialGradient>
  </defs>
);

/* ---------------- JALAN DESA KAKI LAWU (s1/s6) ----------------
   Jalan tanah membentang ke kabut, pagar bambu, pinus berlapis,
   pegunungan Lawu jauh, lapak-lapak berlentera di ujung jalan.
   Garis lantai y=1460. */
export const VillageRoadSet: React.FC<{frame: number; fog?: number; marketGlow?: number; dawn?: number}> = ({frame, fog = 0.5, marketGlow = 1, dawn = 0}) => {
  const drift = Math.sin(frame * 0.008) * 24;
  const flick = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <MarketDefs />
      <defs>
        <linearGradient id="vr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={dawn > 0.5 ? '#3a4a5c' : '#03050c'} />
          <stop offset="55%" stopColor={dawn > 0.5 ? '#5a6e80' : '#070a1c'} />
          <stop offset="100%" stopColor={dawn > 0.5 ? '#8fa0ac' : '#0d0f1e'} />
        </linearGradient>
        <linearGradient id="vr-path" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a2c18" />
          <stop offset="100%" stopColor="#241c10" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#vr-sky)" />
      {/* bintang-bintang redup */}
      <g fill="rgba(255,255,255,0.5)">
        {Array.from({length: 40}).map((_, i) => (
          <circle key={i} cx={sr(i, 3) * 1080} cy={sr(i, 5) * 620} r={1 + sr(i, 7) * 1.6} opacity={0.3 + sr(i, 9) * 0.5} />
        ))}
      </g>
      {/* pegunungan Lawu — dua lapis siluet */}
      <g transform={`translate(${drift * 0.3} 0)`} fill="#161226">
        <path d="M0 980 L90 860 L180 940 L300 830 L420 930 L540 860 L660 940 L780 850 L900 930 L990 880 L1080 950 L1080 1010 L0 1010 Z" />
      </g>
      <g transform={`translate(${drift * 0.6} 0)`} fill="#0a0812">
        <path d="M0 1010 L70 940 L150 990 L250 920 L350 985 L470 930 L590 988 L710 925 L840 985 L950 935 L1080 988 L1080 1040 L0 1040 Z" />
      </g>
      {/* pinus berlapis kiri-kanan */}
      <g transform={`translate(${drift * 0.4} 0)`}>
        <Pine x={90} y={1080} s={1.5} tone="#0e1a0c" />
        <Pine x={220} y={1120} s={1.2} tone="#0c160a" />
        <Pine x={990} y={1080} s={1.5} tone="#0e1a0c" />
        <Pine x={870} y={1120} s={1.2} tone="#0c160a" />
      </g>
      <Pine x={40} y={1300} s={1.9} tone="#060a04" />
      <Pine x={1040} y={1300} s={1.9} tone="#060a04" />
      <Pine x={150} y={1380} s={1.4} tone="#080d06" />
      <Pine x={930} y={1380} s={1.4} tone="#080d06" />
      {/* pagar bambu di tepi jalan */}
      <BambooFence x0={180} x1={420} y={1420} />
      <BambooFence x0={660} x1={900} y={1420} />
      {/* jalan tanah (tengah, perspektif menyempit ke atas) */}
      <path d="M430 1460 L505 1020 L575 1020 L650 1460 Z" fill="url(#vr-path)" />
      <g stroke="rgba(0,0,0,0.4)" strokeWidth="3">
        <path d="M505 1060 L480 1440 M575 1060 L600 1440" fill="none" />
      </g>
      {/* lapak-lapak berlentera di ujung jalan (kecil, jauh) */}
      <g opacity={marketGlow * flick}>
        <circle cx="540" cy="1000" r="260" fill="url(#mk-lampglow)" />
        <g transform="translate(470 1010) scale(0.32)"><Stall x={0} y={0} frame={frame} goods="fruit" vendor={false} /></g>
        <g transform="translate(610 1010) scale(0.32)"><Stall x={0} y={0} frame={frame} goods="cake" vendor={false} /></g>
        <g transform="translate(540 1000) scale(0.28)"><Stall x={0} y={0} frame={frame} goods="veg" vendor={false} /></g>
      </g>
      {/* kabut pegunungan di antara pepohonan — R65 radial */}
      <g opacity={fog}>
        <ellipse cx={540 + Math.sin(frame * 0.011) * 60} cy="1060" rx="560" ry="52" fill="url(#mk-fogfar)" />
        <ellipse cx={540 - Math.sin(frame * 0.009 + 1) * 80} cy="1240" rx="600" ry="58" fill="url(#mk-fognear)" />
        <ellipse cx={540 + Math.sin(frame * 0.013 + 2) * 70} cy="1400" rx="580" ry="48" fill="url(#mk-fogfar)" />
      </g>
      {/* tanah depan */}
      <rect x="0" y="1460" width="1080" height="460" fill="#241c10" />
      <rect x="0" y="1460" width="1080" height="120" fill="rgba(0,0,0,0.35)" />
      <g stroke="rgba(255,225,160,0.10)" strokeWidth="3">
        {[60, 240, 420, 660, 840, 1020].map((bx) => (
          <path key={bx} d={`M540 1460 L${bx} 1920`} fill="none" />
        ))}
      </g>
      {/* semak dekat di tepi bawah (foreground gelap) */}
      <g fill="#060a04">
        <ellipse cx="80" cy="1880" rx="180" ry="90" />
        <ellipse cx="1000" cy="1880" rx="180" ry="90" />
        <ellipse cx="180" cy="1800" rx="120" ry="60" />
        <ellipse cx="900" cy="1800" rx="120" ry="60" />
      </g>
    </svg>
  );
};

/* ---------------- LAPANGAN PASAR GAIB (s2-s5) ----------------
   Lapak-lapak kayu berderet + lentera hangat di tiap lapak + kabut.
   dim 0..1 = lentera lapak meredup satu-satu (klimaks s5).
   closeIn 0..1 = lapak-lapak merapat mengelilingi Bagas (s4).
   showFruitStall = lapak buah (timbangan + buku) di tengah. */
export const MarketSet: React.FC<{frame: number; fog?: number; dim?: number; closeIn?: number; showFruitStall?: boolean; mbokStall?: boolean}> = ({frame, fog = 0.6, dim = 0, closeIn = 0, showFruitStall = true, mbokStall = false}) => {
  const drift = Math.sin(frame * 0.008) * 20;
  const shift = closeIn * 60;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <MarketDefs />
      <defs>
        <linearGradient id="mk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#04060e" />
          <stop offset="55%" stopColor="#070a1c" />
          <stop offset="100%" stopColor="#0d0f1e" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#mk-sky)" />
      {/* baris lapak jauh (siluet kecil, kabut) */}
      <g transform={`translate(${drift * 0.3} 0)`} opacity={0.85}>
        <g transform="translate(200 1080) scale(0.55)"><Stall x={0} y={0} frame={frame} dim={dim} goods="cake" vendor={false} /></g>
        <g transform="translate(540 1060) scale(0.55)"><Stall x={0} y={0} frame={frame} dim={dim} goods="veg" vendor={false} /></g>
        <g transform="translate(880 1080) scale(0.55)"><Stall x={0} y={0} frame={frame} dim={dim} goods="fruit" vendor={false} /></g>
      </g>
      {/* baris lapak tengah kiri-kanan (merapat saat closeIn) */}
      <g transform={`translate(${-shift} 0)`}>
        <g transform="translate(180 1290) scale(0.8)"><Stall x={0} y={0} frame={frame} dim={dim} goods="veg" vendor /></g>
      </g>
      <g transform={`translate(${shift} 0)`}>
        <g transform="translate(900 1290) scale(0.8)"><Stall x={0} y={0} frame={frame} dim={dim} goods="cake" vendor /></g>
      </g>
      {/* lapak Mbok Sarmi paling ujung (kiri, lentera kecil + sayuran) */}
      {mbokStall && (
        <g transform="translate(240 1330) scale(0.85)"><Stall x={0} y={0} frame={frame} dim={0} goods="veg" vendor={false} /></g>
      )}
      {/* lapak buah — lapak Penjual Gaib (tengah, timbangan + buku) */}
      {showFruitStall && (
        <g transform="translate(540 1380) scale(1.05)"><Stall x={0} y={0} frame={frame} dim={dim} goods="fruit" vendor /></g>
      )}
      {/* kabut di antara lapak — R65 radial */}
      <g opacity={fog}>
        <ellipse cx={540 + Math.sin(frame * 0.011) * 60} cy="1120" rx="560" ry="52" fill="url(#mk-fogfar)" />
        <ellipse cx={540 - Math.sin(frame * 0.009 + 1) * 80} cy="1300" rx="620" ry="60" fill="url(#mk-fognear)" />
        <ellipse cx={540 + Math.sin(frame * 0.013 + 2) * 70} cy="1460" rx="600" ry="50" fill="url(#mk-fogfar)" />
      </g>
      {/* tanah lapangan */}
      <rect x="0" y="1460" width="1080" height="460" fill="#241c10" />
      <rect x="0" y="1460" width="1080" height="120" fill="rgba(0,0,0,0.35)" />
      <g stroke="rgba(255,225,160,0.10)" strokeWidth="3">
        {[60, 240, 420, 660, 840, 1020].map((bx) => (
          <path key={bx} d={`M540 1460 L${bx} 1920`} fill="none" />
        ))}
      </g>
    </svg>
  );
};

/* ---------------- RUMAH BAGAS, MENJELANG SUBUH (s6) ----------------
   Rumah desa + jendela kecil bercahaya subuh kebiruan + pintu terbuka
   + teras. Shot jendela untuk transisi waktu tengah malam -> subuh. */
export const HouseSet: React.FC<{frame: number; fog?: number; doorOpen?: number}> = ({frame, fog = 0.35, doorOpen = 1}) => {
  const drift = Math.sin(frame * 0.008) * 16;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <MarketDefs />
      <defs>
        <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a3648" />
          <stop offset="55%" stopColor="#5a6e80" />
          <stop offset="100%" stopColor="#8fa0ac" />
        </linearGradient>
        <radialGradient id="hs-dawnglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(170,200,230,0.50)" />
          <stop offset="55%" stopColor="rgba(170,200,230,0.16)" />
          <stop offset="100%" stopColor="rgba(170,200,230,0)" />
        </radialGradient>
        <linearGradient id="hs-spill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(170,200,230,0.35)" />
          <stop offset="100%" stopColor="rgba(170,200,230,0)" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#hs-sky)" />
      {/* cahaya subuh di cakrawala */}
      <circle cx="540" cy="900" r="420" fill="url(#hs-dawnglow)" />
      {/* pegunungan jauh */}
      <g transform={`translate(${drift * 0.3} 0)`} fill="#3a4a52">
        <path d="M0 980 L90 880 L180 940 L300 860 L420 930 L540 870 L660 940 L780 860 L900 930 L990 880 L1080 950 L1080 1010 L0 1010 Z" />
      </g>
      <Pine x={90} y={1080} s={1.4} tone="#1c2a20" />
      <Pine x={990} y={1080} s={1.4} tone="#1c2a20" />
      {/* rumah desa */}
      <g>
        <path d="M250 1460 L250 1080 L830 1080 L830 1460 Z" fill="#3a2c1c" />
        <path d="M210 1080 L540 940 L870 1080 Z" fill="#2a2012" stroke="rgba(255,225,160,0.2)" strokeWidth="2" />
        <g stroke="rgba(20,14,8,0.6)" strokeWidth="3">
          <path d="M250 1180 L830 1180 M250 1280 L830 1280 M250 1380 L830 1380" fill="none" />
        </g>
        {/* jendela kecil bercahaya subuh kebiruan */}
        <rect x="300" y="1160" width="110" height="130" fill="rgba(170,205,235,0.75)" stroke="rgba(220,235,250,0.6)" strokeWidth="4" />
        <path d="M355 1160 L355 1290 M300 1225 L410 1225" stroke="rgba(30,50,70,0.7)" strokeWidth="4" />
        <circle cx="355" cy="1225" r="150" fill="url(#hs-dawnglow)" opacity="0.7" />
        {/* pintu terbuka — ruang luar + tumpahan cahaya di lantai teras */}
        <g opacity={doorOpen}>
          <rect x="600" y="1180" width="130" height="280" fill="#0a1420" stroke="rgba(220,235,250,0.5)" strokeWidth="3" />
          <path d="M600 1180 L730 1180 L730 1460 L600 1460 Z" fill="url(#hs-spill)" />
          <path d="M600 1460 L560 1620 L780 1620 L730 1460 Z" fill="url(#hs-spill)" />
        </g>
        {/* atap jerami */}
        <path d="M210 1080 L540 940 L870 1080" stroke="rgba(255,225,160,0.25)" strokeWidth="4" fill="none" />
      </g>
      {/* pagar bambu depan rumah */}
      <BambooFence x0={120} x1={240} y={1440} />
      <BambooFence x0={840} x1={960} y={1440} />
      {/* kabut pagi tipis */}
      <g opacity={fog}>
        <ellipse cx={540 + Math.sin(frame * 0.011) * 50} cy="1240" rx="580" ry="46" fill="url(#mk-fogfar)" />
      </g>
      {/* tanah + teras */}
      <rect x="0" y="1460" width="1080" height="460" fill="#5a4a34" />
      <rect x="240" y="1460" width="600" height="60" fill="#6a5a40" />
      <g stroke="rgba(60,70,80,0.28)" strokeWidth="3">
        {[60, 240, 420, 660, 840, 1020].map((bx) => (
          <path key={bx} d={`M540 1460 L${bx} 1920`} fill="none" />
        ))}
      </g>
    </svg>
  );
};

/* ---------------- KERANJANG BELANJA ANYAMAN DI TANAH (properti ritual) ----------------
   LEBIH LEBAR dari keranjang pemetik Bersiul, pegangan atas, tanpa tali
   selempang — HARUS terbaca sebagai keranjang belanja. flip 0..1 =
   dibalikkan (mulut menghadap tanah). full 0..1 = berisi buah.
   x,y = tengah dasar keranjang di tanah. */
export const Basket: React.FC<{x: number; y?: number; flip?: number; full?: number; scale?: number}> = ({x, y = 1460, flip = 0, full = 0, scale = 1}) => {
  const rot = flip * 180;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="4" rx="96" ry="13" fill="rgba(0,0,0,0.55)" />
      <g transform={`rotate(${rot} 0 -60)`}>
        <path d="M-66 -118 L66 -118 L82 -8 L-82 -8 Z" fill="#2a1c08" stroke="rgba(255,214,130,0.6)" strokeWidth="3" />
        <g stroke="rgba(255,214,130,0.35)" strokeWidth="2.5" fill="none">
          <path d="M-70 -92 L70 -92 M-74 -64 L74 -64 M-78 -36 L78 -36" />
          <path d="M-34 -118 L-40 -8 M0 -118 L0 -8 M34 -118 L40 -8" />
        </g>
        <ellipse cx="0" cy="-118" rx="68" ry="13" fill="#0a0805" stroke="rgba(255,214,130,0.65)" strokeWidth="3" />
        <g opacity={full}>
          <ellipse cx="-28" cy="-132" rx="26" ry="15" fill="#c94f2e" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
          <ellipse cx="12" cy="-138" rx="28" ry="15" fill="#d8a94e" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
          <ellipse cx="40" cy="-130" rx="20" ry="12" fill="#7a9a3a" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
        </g>
        {/* pegangan atas */}
        <path d="M-66 -118 Q0 -190 66 -118" stroke="#2a1c08" strokeWidth="8" fill="none" />
        <path d="M-66 -118 Q0 -190 66 -118" stroke="rgba(255,214,130,0.5)" strokeWidth="2.5" fill="none" />
      </g>
    </g>
  );
};

/* ---------------- TIMBANGAN PASAR TUA (properti ritual) ----------------
   Timbangan duduk kuningan + piringan + jarum — HARUS terbaca sebagai
   timbangan pasar. needle = sudut jarum (-40 kiri .. 0 tengah .. +40 kanan).
   x,y = tengah dasar timbangan. scale untuk close-up. */
export const MarketScale: React.FC<{x: number; y?: number; needle?: number; scale?: number}> = ({x, y = 1340, needle = 0, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx="0" cy="6" rx="120" ry="14" fill="rgba(0,0,0,0.55)" />
    {/* alas + tiang kuningan */}
    <path d="M-90 0 L90 0 L70 -18 L-70 -18 Z" fill="#6a4a12" stroke="rgba(255,214,130,0.6)" strokeWidth="2.5" />
    <rect x="-8" y="-150" width="16" height="132" fill="#8a6a1a" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
    {/* piringan timbang (kiri) + beban (kanan) */}
    <path d="M-100 -150 L-100 -168" stroke="#8a6a1a" strokeWidth="4" />
    <ellipse cx="-100" cy="-162" rx="52" ry="12" fill="#a8822a" stroke="rgba(255,225,160,0.7)" strokeWidth="2.5" />
    <path d="M100 -150 L100 -168" stroke="#8a6a1a" strokeWidth="4" />
    <ellipse cx="100" cy="-162" rx="40" ry="10" fill="#a8822a" stroke="rgba(255,225,160,0.7)" strokeWidth="2.5" />
    {/* kepala timbangan: dial + jarum */}
    <circle cx="0" cy="-196" r="52" fill="#e8ddc0" stroke="#8a6a1a" strokeWidth="5" />
    <circle cx="0" cy="-196" r="44" fill="#f4ecd4" />
    <g stroke="rgba(60,40,10,0.7)" strokeWidth="2.5">
      <path d="M0 -240 L0 -232 M-30 -226 L-26 -220 M30 -226 L26 -220 M-40 -196 L-32 -196 M40 -196 L32 -196" fill="none" />
    </g>
    <g transform={`rotate(${needle} 0 -196)`}>
      <path d="M0 -196 L0 -234" stroke="#8a1f1f" strokeWidth="5" strokeLinecap="round" />
    </g>
    <circle cx="0" cy="-196" r="7" fill="#8a1f1f" stroke="rgba(255,225,160,0.6)" strokeWidth="2" />
    {/* buah di piringan saat ditimbang */}
    <ellipse cx="-100" cy="-176" rx="20" ry="13" fill="#c94f2e" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
    <ellipse cx="-76" cy="-172" rx="16" ry="11" fill="#d8a94e" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
  </g>
);

/* ---------------- BUKU CATATAN PENJUAL (properti ritual) ----------------
   Buku tebal bersampul gelap + halaman tempat "BAGAS" tertulis.
   open 0..1 = buku terbuka; torn 0..1 = halaman dirobek (sisa robekan).
   x,y = tengah buku. scale untuk close-up insert. */
export const LedgerBook: React.FC<{x: number; y?: number; open?: number; torn?: number; scale?: number; showName?: number}> = ({x, y = 1340, open = 1, torn = 0, scale = 1, showName = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx="0" cy="8" rx="150" ry="14" fill="rgba(0,0,0,0.55)" />
    {/* sampul gelap */}
    <rect x="-150" y="-70" width="300" height="140" rx="8" fill="#1a1208" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
    {/* halaman terbuka */}
    <g opacity={open}>
      <rect x="-138" y="-58" width="132" height="116" rx="4" fill="#e8ddc0" />
      <rect x="6" y="-58" width="132" height="116" rx="4" fill="#f4ecd4" />
      <g stroke="rgba(60,40,10,0.4)" strokeWidth="2">
        <path d="M-124 -30 L-20 -30 M-124 -8 L-20 -8 M-124 14 L-60 14" fill="none" />
        <path d="M20 -30 L124 -30 M20 -8 L124 -8" fill="none" />
      </g>
      {/* tulisan "BAGAS" di halaman kanan */}
      <g opacity={showName * (1 - torn)}>
        <text x="72" y="34" fontFamily="Arial, Helvetica, sans-serif" fontWeight={900} fontSize="30" letterSpacing="3" fill="#2a1a08" textAnchor="middle">BAGAS</text>
        <path d="M24 44 L120 44" stroke="rgba(60,40,10,0.5)" strokeWidth="2" />
      </g>
      {/* sisa robekan (halaman dirobek) */}
      <g opacity={torn}>
        <path d="M6 -58 L40 -20 L14 20 L6 58 L6 -58 Z" fill="#f4ecd4" stroke="rgba(120,90,40,0.6)" strokeWidth="1.5" />
        <path d="M6 -58 L40 -20 L14 20" stroke="rgba(120,90,40,0.7)" strokeWidth="2" fill="none" strokeDasharray="5 3" />
      </g>
    </g>
    {/* pensil di samping buku */}
    <g transform="translate(168 20) rotate(24)">
      <rect x="-5" y="-46" width="10" height="46" fill="#d8a94e" />
      <path d="M-5 -46 L0 -58 L5 -46 Z" fill="#e8ddc0" />
    </g>
  </g>
);

/* ---------------- TANGAN PENJUAL GAIB (ancaman — tanpa wajah) ----------------
   Hanya lengan + tangan siluet dari balik lapak. gesture:
   'offer' = mengulurkan buah; 'place' = meletakkan buku;
   'close' = menutup buku. x,y = pangkal lengan di balik lapak. */
export const VendorHand: React.FC<{x: number; y?: number; gesture?: 'offer' | 'place' | 'close'; opacity?: number}> = ({x, y = 1360, gesture = 'offer', opacity = 1}) => {
  // Lengan PENDEK, target di ketinggian pinggang/tangan Bagas (bukan dada),
  // supaya terbaca lengan mengulurkan, bukan papan melintang (cacat f1900).
  const reach = gesture === 'offer' ? 120 : gesture === 'place' ? 100 : 90;
  const hy = gesture === 'offer' ? -130 : gesture === 'place' ? -110 : -120;
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {/* lengan dari balik lapak — dua segmen, siku terlihat, rim amber */}
      <path d={`M-40 0 L${reach - 60} ${hy + 30}`} stroke="#04060a" strokeWidth="30" strokeLinecap="round" />
      <path d={`M${reach - 60} ${hy + 30} L${reach} ${hy}`} stroke="#04060a" strokeWidth="24" strokeLinecap="round" />
      <path d={`M-40 0 L${reach - 60} ${hy + 30}`} stroke="rgba(255,205,110,0.25)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx={reach} cy={hy} r="13" fill="#04060a" />
      <path d={`M${reach - 10} ${hy - 7} A12 12 0 0 1 ${reach + 10} ${hy - 5}`} stroke="rgba(255,225,160,0.4)" strokeWidth="2.5" fill="none" />
      {gesture === 'offer' && (
        <g transform={`translate(${reach} ${hy - 24})`}>
          <ellipse cx="0" cy="0" rx="22" ry="16" fill="#c94f2e" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
          <ellipse cx="0" cy="-5" rx="7" ry="3.5" fill="rgba(255,240,200,0.5)" />
          <path d="M0 -14 Q4 -24 12 -26" stroke="rgba(150,200,110,0.7)" strokeWidth="2.5" fill="none" />
        </g>
      )}
      {gesture === 'place' && (
        <g transform={`translate(${reach} ${hy - 8})`}>
          <rect x="-48" y="-12" width="96" height="26" rx="4" fill="#1a1208" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
          <rect x="-42" y="-7" width="84" height="15" rx="2" fill="#e8ddc0" />
        </g>
      )}
    </g>
  );
};

/* ---------------- LENTERA MINYAK DI TANAH (properti) ----------------
   Self-contained (defs sendiri) — dipakai saat lentera ditaruh di tanah
   atau jauh di kejauhan (closing). dim 0..1 = nyala meredup. */
export const GroundLantern: React.FC<{frame: number; x: number; y?: number; scale?: number; dim?: number}> = ({frame, x, y = 1460, scale = 1, dim = 0}) => {
  const flick = (0.94 + 0.06 * Math.sin(frame * 0.55) * Math.sin(frame * 0.21 + 1.3)) * (1 - dim * 0.75);
  const flame = 0.85 + 0.15 * Math.sin(frame * 2.3);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id="gl-lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.55)" />
          <stop offset="45%" stopColor="rgba(255,180,70,0.20)" />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <radialGradient id="gl-lampglow-ground" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,200,100,0.30)" />
          <stop offset="60%" stopColor="rgba(255,180,70,0.10)" />
          <stop offset="100%" stopColor="rgba(255,180,70,0)" />
        </radialGradient>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={flick}>
        <ellipse cx="60" cy="-6" rx="190" ry="40" fill="url(#gl-lampglow-ground)" />
        <circle cx="6" cy="-60" r="150" fill="url(#gl-lampglow)" />
        <ellipse cx="6" cy="-34" rx="26" ry="18" fill="#04060a" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        <rect x="-6" y="-56" width="24" height="16" rx="4" fill="#04060a" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
        <ellipse cx="6" cy={-66 * flame} rx="7" ry={12 * flame} fill="#ffe9a8" opacity="0.95" />
        <ellipse cx="6" cy={-64 * flame} rx="3.5" ry={6 * flame} fill="#fffbe8" opacity={0.95} />
        <path d="M-18 -42 A14 14 0 0 1 -18 -26" stroke="#04060a" strokeWidth="6" fill="none" />
      </g>
    </svg>
  );
};

/* ---------------- KABUT BERGERAK + BERGETAR (ancaman) ----------------
   Kabut di depan Bagas menebal + bergetar halus saat suara memanggil
   (baris 14, 27) — BUKAN sosok. R65: radial gradient memudar.
   vibrate 0..1 = getar halus (suara gaib memanggil). */
export const FogBank: React.FC<{frame: number; x?: number; y?: number; w?: number; h?: number; opacity?: number; vibrate?: number}> = ({frame, x = 540, y = 1150, w = 700, h = 320, opacity = 0.8, vibrate = 0}) => {
  const vib = vibrate > 0 ? Math.sin(frame * 1.9) * 5 * vibrate : 0;
  const drift = Math.sin(frame * 0.01) * 30;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id="fb-fogfar" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(205,216,232,0.22)" />
          <stop offset="60%" stopColor="rgba(205,216,232,0.08)" />
          <stop offset="100%" stopColor="rgba(205,216,232,0)" />
        </radialGradient>
        <radialGradient id="fb-fognear" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(210,220,235,0.18)" />
          <stop offset="60%" stopColor="rgba(210,220,235,0.07)" />
          <stop offset="100%" stopColor="rgba(210,220,235,0)" />
        </radialGradient>
      </defs>
      <g opacity={opacity} transform={`translate(${x + drift + vib} ${y + vib * 0.4})`}>
        <ellipse cx="0" cy="0" rx={w / 2} ry={h / 2} fill="url(#fb-fogfar)" />
        <ellipse cx={-w * 0.18} cy={h * 0.14} rx={w * 0.32} ry={h * 0.3} fill="url(#fb-fognear)" />
        <ellipse cx={w * 0.2} cy={-h * 0.12} rx={w * 0.3} ry={h * 0.28} fill="url(#fb-fognear)" />
      </g>
    </svg>
  );
};
