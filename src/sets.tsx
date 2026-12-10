import React from 'react';

/* ---------------- set bersama: kebun teh pegunungan Jawa Barat ----------------
   Koordinat SVG 1080x1920, garis lantai (jalan tanah antar barisan) y=1460.
   Waktu cerita: sore keemasan (s1-s2) -> malam berkabut, lentera satu-satunya
   titik hangat (s3-s5) -> pagi kebiruan (s6) -> siang (baris 25).
   R65: SEMUA glow/kabut = radial gradient memudar ke transparan di tepi —
   JANGAN PERNAH elips/bidang fill seragam bertepi keras.
   Semua deterministik (seed dari sin, tanpa Math.random). */

const sr = (i: number, salt = 0) => {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export type TeaTime = 'sore' | 'malam' | 'pagi' | 'siang';

const SKY: Record<TeaTime, [string, string, string, string]> = {
  sore: ['#141028', '#33203a', '#5c2c26', '#8a4a20'],
  malam: ['#04060e', '#070a1c', '#0d0f1e', '#0a0a12'],
  pagi: ['#5a6e80', '#8fa0ac', '#bcc4c6', '#d8d5c6'],
  siang: ['#6a8296', '#9db0bc', '#c8d0cc', '#ddd8c4'],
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

/* Satu baris semak teh terasering: punggung barisan + gerumbul daun
   (busur-busur berulang). y = garis dasar barisan, h = tinggi barisan,
   tone = warna daun, rim = intensitas rim amber di pucuk daun. */
const TeaRow: React.FC<{y: number; h: number; tone: string; rim: number; seed: number; dark?: boolean}> = ({y, h, tone, rim, seed, dark = false}) => {
  const bumps = [];
  const n = 16;
  for (let i = 0; i < n; i++) {
    const cx = (i + 0.5) * (1080 / n) + (sr(i, seed) - 0.5) * 30;
    const r = 46 + sr(i, seed + 5) * 26;
    bumps.push(<ellipse key={i} cx={cx} cy={y - h * 0.55} rx={r} ry={h * 0.62} fill={tone} />);
  }
  return (
    <g>
      <path d={`M0 ${y} L0 ${y - h} Q540 ${y - h * 1.35} 1080 ${y - h} L1080 ${y} Z`} fill={tone} />
      {bumps}
      {/* pucuk daun: titik-titik hijau muda di punggung barisan */}
      <g fill={dark ? 'rgba(120,160,90,0.20)' : 'rgba(150,200,110,0.30)'}>
        {Array.from({length: 26}).map((_, i) => (
          <ellipse key={i} cx={(sr(i, seed + 11) * 1080)} cy={y - h * (0.85 + sr(i, seed + 13) * 0.35)} rx={5 + sr(i, seed + 17) * 5} ry={3 + sr(i, seed + 19) * 3} />
        ))}
      </g>
      {/* rim amber di pucuk barisan (sisi cahaya) */}
      <path d={`M0 ${y - h} Q540 ${y - h * 1.35} 1080 ${y - h}`} stroke={`rgba(255,205,110,${rim})`} strokeWidth="4" fill="none" />
    </g>
  );
};

/* Gubuk timbang kecil di ujung barisan: dinding kayu + atap + jendela
   bercahaya hangat (sore/malam) + lentera gantung di depan. x = tengah gubuk. */
const WeighHut: React.FC<{x: number; frame: number; time: TeaTime}> = ({x, frame, time}) => {
  const flick = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
  const lit = time === 'sore' || time === 'malam';
  return (
    <g transform={`translate(${x} 0)`}>
      {/* badan gubuk */}
      <path d="M-110 1460 L-110 1290 L110 1290 L110 1460 Z" fill={time === 'pagi' || time === 'siang' ? '#4a3a28' : '#0d0805'} />
      <path d="M-130 1290 L0 1220 L130 1290 Z" fill={time === 'pagi' || time === 'siang' ? '#3a2c1c' : '#080503'} />
      {/* papan dinding */}
      <g stroke={time === 'pagi' || time === 'siang' ? 'rgba(40,30,16,0.6)' : 'rgba(0,0,0,0.55)'} strokeWidth="3">
        <path d="M-110 1340 L110 1340 M-110 1400 L110 1400" fill="none" />
      </g>
      {/* jendela bercahaya hangat — shot jendela untuk transisi waktu */}
      <rect x="-58" y="1330" width="52" height="62" fill={lit ? `rgba(255,196,92,${0.55 * flick})` : 'rgba(160,180,200,0.25)'} stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
      <path d="M-32 1330 L-32 1392 M-58 1361 L-6 1361" stroke="rgba(0,0,0,0.6)" strokeWidth="3" />
      {/* pintu */}
      <rect x="30" y="1360" width="52" height="100" fill="#080503" stroke="rgba(255,214,130,0.25)" strokeWidth="2" />
      {/* lentera gantung di depan gubuk */}
      {lit && (
        <g>
          <path d="M0 1290 L0 1318" stroke="#0a0805" strokeWidth="5" />
          <ellipse cx="0" cy="1362" rx="64" ry="20" fill="rgba(255,196,92,0.14)" opacity={flick} />
          <path d="M-16 1318 L16 1318 L10 1340 L-10 1340 Z" fill="#0a0805" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
          <ellipse cx="0" cy="1346" rx="24" ry="10" fill="rgba(255,214,130,0.9)" opacity={flick} />
        </g>
      )}
      {/* timbangan gantung kecil di samping pintu (gubuk timbang) */}
      <g stroke="rgba(255,214,130,0.35)" strokeWidth="2.5" fill="none">
        <path d="M88 1290 L88 1330" />
        <path d="M66 1330 L110 1330" />
        <path d="M66 1330 L58 1352 M110 1330 L118 1352" />
      </g>
      <ellipse cx="58" cy="1356" rx="14" ry="4" fill="#0a0805" stroke="rgba(255,214,130,0.3)" strokeWidth="2" />
      <ellipse cx="118" cy="1356" rx="14" ry="4" fill="#0a0805" stroke="rgba(255,214,130,0.3)" strokeWidth="2" />
    </g>
  );
};

/* ---------------- KEBUN TEH TERASERING (semua adegan) ----------------
   Langit + pegunungan jauh (2 lapis) + 4 baris teh terasering berlapis
   (parallax jauh/dekat) + jalan tanah antar barisan + kabut (R65 radial)
   + gubuk timbang (hut 0..1). time = sore | malam | pagi | siang.
   Garis lantai y=1460. */
export const TeaGardenSet: React.FC<{frame: number; time?: TeaTime; fog?: number; hut?: number; push?: number; sunX?: number}> = ({frame, time = 'sore', fog = 0.5, hut = 0, push = 1, sunX = 540}) => {
  const [c0, c1, c2, c3] = SKY[time];
  const flick = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
  const sunGlow = time === 'sore' ? 0.5 : time === 'pagi' ? 0.35 : time === 'siang' ? 0.45 : 0.12;
  const rowTone = time === 'pagi' || time === 'siang' ? ['#3a4a30', '#2e3d26', '#24301e', '#1a2416'] : ['#1a2a16', '#14220f', '#0e1a0c', '#0a1408'];
  const rim = time === 'malam' ? 0.18 : 0.32;
  const drift = Math.sin(frame * 0.008) * 24;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="tg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c0} />
          <stop offset="45%" stopColor={c1} />
          <stop offset="75%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        {/* R65: semua glow/kabut radial gradient memudar ke transparan */}
        <radialGradient id="tg-sunglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={time === 'pagi' || time === 'siang' ? 'rgba(255,240,200,0.55)' : 'rgba(255,200,110,0.55)'} />
          <stop offset="55%" stopColor="rgba(255,200,110,0.16)" />
          <stop offset="100%" stopColor="rgba(255,200,110,0)" />
        </radialGradient>
        <radialGradient id="tg-fogfar" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={time === 'pagi' || time === 'siang' ? 'rgba(220,228,236,0.30)' : 'rgba(200,212,228,0.22)'} />
          <stop offset="60%" stopColor={time === 'pagi' || time === 'siang' ? 'rgba(220,228,236,0.12)' : 'rgba(200,212,228,0.08)'} />
          <stop offset="100%" stopColor="rgba(200,212,228,0)" />
        </radialGradient>
        <radialGradient id="tg-fognear" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={time === 'pagi' || time === 'siang' ? 'rgba(225,232,238,0.26)' : 'rgba(205,216,232,0.18)'} />
          <stop offset="60%" stopColor={time === 'pagi' || time === 'siang' ? 'rgba(225,232,238,0.10)' : 'rgba(205,216,232,0.07)'} />
          <stop offset="100%" stopColor="rgba(205,216,232,0)" />
        </radialGradient>
        <linearGradient id="tg-path" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={time === 'pagi' || time === 'siang' ? '#7a6a50' : '#3a2c18'} />
          <stop offset="100%" stopColor={time === 'pagi' || time === 'siang' ? '#5a4a34' : '#241c10'} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#tg-sky)" />
      {/* matahari rendah / cahaya sore-pagi di cakrawala */}
      <g opacity={sunGlow * flick}>
        <circle cx={sunX} cy={time === 'sore' ? 880 : 780} r="300" fill="url(#tg-sunglow)" />
        <circle cx={sunX} cy={time === 'sore' ? 880 : 780} r="72" fill={time === 'pagi' || time === 'siang' ? '#ffe9b0' : '#ffcf7a'} opacity={time === 'malam' ? 0 : 0.9} />
      </g>
      {/* pegunungan jauh — dua lapis siluet */}
      <g transform={`translate(${drift * 0.3} 0)`} fill={time === 'pagi' || time === 'siang' ? '#5a6a72' : '#161226'}>
        <path d="M0 980 L80 880 L160 940 L260 850 L360 930 L470 870 L580 940 L700 860 L820 930 L920 880 L1080 950 L1080 1000 L0 1000 Z" />
      </g>
      <g transform={`translate(${drift * 0.6} 0)`} fill={time === 'pagi' || time === 'siang' ? '#3a4a52' : '#0a0812'}>
        <path d="M0 1000 L60 940 L140 990 L240 920 L340 980 L460 930 L580 985 L700 925 L830 980 L940 935 L1080 985 L1080 1030 L0 1030 Z" />
      </g>
      {/* barisan teh terasering — 4 lapis, jauh ke dekat */}
      <g transform={`translate(${drift * 0.4} 0)`}>
        <TeaRow y={1060} h={110} tone={rowTone[0]} rim={rim * 0.6} seed={3} dark={time === 'malam'} />
      </g>
      <g transform={`translate(${-drift * 0.5} 0)`}>
        <TeaRow y={1180} h={130} tone={rowTone[1]} rim={rim * 0.8} seed={7} dark={time === 'malam'} />
      </g>
      <TeaRow y={1320} h={150} tone={rowTone[2]} rim={rim} seed={11} dark={time === 'malam'} />
      {/* jalan tanah antar barisan (tengah, perspektif menyempit ke atas) */}
      <path d="M470 1460 L520 1060 L560 1060 L610 1460 Z" fill="url(#tg-path)" />
      <g stroke={time === 'pagi' || time === 'siang' ? 'rgba(60,50,30,0.4)' : 'rgba(0,0,0,0.4)'} strokeWidth="3">
        <path d="M500 1100 L490 1440 M560 1100 L575 1440" fill="none" />
      </g>
      {/* barisan teh dekat (depan, kiri-kanan jalan) */}
      <TeaRow y={1470} h={170} tone={rowTone[3]} rim={rim} seed={17} dark={time === 'malam'} />
      {/* kabut di antara barisan — R65 radial, bergerak pelan */}
      <g opacity={fog}>
        <ellipse cx={540 + Math.sin(frame * 0.011) * 60} cy="1080" rx="560" ry="52" fill="url(#tg-fogfar)" />
        <ellipse cx={540 - Math.sin(frame * 0.009 + 1) * 80} cy="1260" rx="600" ry="58" fill="url(#tg-fognear)" />
        <ellipse cx={540 + Math.sin(frame * 0.013 + 2) * 70} cy="1420" rx="580" ry="48" fill="url(#tg-fogfar)" />
      </g>
      {/* gubuk timbang di ujung barisan (kanan) */}
      {hut > 0 && (
        <g opacity={hut}>
          <WeighHut x={860} frame={frame} time={time} />
        </g>
      )}
      {/* tanah depan (bawah frame) */}
      <rect x="0" y="1460" width="1080" height="460" fill={time === 'pagi' || time === 'siang' ? '#6a6250' : '#241c10'} />
      <rect x="0" y="1460" width="1080" height="120" fill={time === 'pagi' || time === 'siang' ? 'rgba(120,130,140,0.25)' : 'rgba(0,0,0,0.35)'} />
      <g stroke={time === 'pagi' || time === 'siang' ? 'rgba(60,70,80,0.28)' : 'rgba(255,225,160,0.10)'} strokeWidth="3">
        {[60, 240, 420, 660, 840, 1020].map((bx) => (
          <path key={bx} d={`M540 1460 L${bx} 1920`} fill="none" />
        ))}
      </g>
      {/* semak teh dekat di tepi bawah (foreground gelap) */}
      <g fill={time === 'pagi' || time === 'siang' ? '#1c2416' : '#060a04'}>
        <ellipse cx="80" cy="1880" rx="180" ry="90" />
        <ellipse cx="1000" cy="1880" rx="180" ry="90" />
        <ellipse cx="180" cy="1800" rx="120" ry="60" />
        <ellipse cx="900" cy="1800" rx="120" ry="60" />
      </g>
    </svg>
  );
};

/* ---------------- KERANJANG ANYAMAN (properti ritual) ----------------
   Bentuk mengembang ke atas + anyaman + tali selempang — HARUS terbaca
   sebagai keranjang pemetik, bukan ember. flip 0..1 = dibalikkan (mulut
   menghadap tanah). full 0..1 = penuh pucuk teh (pagi, s6 baris 22).
   x,y = tengah dasar keranjang di tanah. */
export const Basket: React.FC<{x: number; y?: number; flip?: number; full?: number; scale?: number}> = ({x, y = 1460, flip = 0, full = 0, scale = 1}) => {
  const rot = flip * 180;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="4" rx="86" ry="12" fill="rgba(0,0,0,0.55)" />
      <g transform={`rotate(${rot} 0 -52)`}>
        {/* badan keranjang: mengembang ke atas */}
        <path d="M-58 -104 L58 -104 L72 -8 L-72 -8 Z" fill="#2a1c08" stroke="rgba(255,214,130,0.6)" strokeWidth="3" />
        {/* anyaman: garis horizontal + vertikal */}
        <g stroke="rgba(255,214,130,0.35)" strokeWidth="2.5" fill="none">
          <path d="M-62 -80 L62 -80 M-66 -56 L66 -56 M-69 -32 L69 -32" />
          <path d="M-30 -104 L-36 -8 M0 -104 L0 -8 M30 -104 L36 -8" />
        </g>
        {/* bibir keranjang */}
        <ellipse cx="0" cy="-104" rx="60" ry="12" fill="#0a0805" stroke="rgba(255,214,130,0.65)" strokeWidth="3" />
        {/* pucuk teh di dalam (saat penuh) */}
        <g opacity={full}>
          <ellipse cx="-24" cy="-118" rx="26" ry="14" fill="#2c4a1e" stroke="rgba(150,200,110,0.5)" strokeWidth="2" />
          <ellipse cx="10" cy="-124" rx="28" ry="14" fill="#33551f" stroke="rgba(150,200,110,0.5)" strokeWidth="2" />
          <ellipse cx="34" cy="-114" rx="20" ry="11" fill="#2c4a1e" stroke="rgba(150,200,110,0.5)" strokeWidth="2" />
        </g>
        {/* tali selempang */}
        <path d="M-58 -100 C-90 -60 -96 -20 -88 8" stroke="rgba(255,214,130,0.45)" strokeWidth="4" fill="none" />
      </g>
    </g>
  );
};

/* ---------------- SEGENGAM PUCUK TEH (properti ritual) ----------------
   Segenggam daun pucuk — HARUS terbaca sebagai pucuk teh, bukan dedaunan
   acak. x,y = posisi di tanah/tangan. */
export const TeaShoots: React.FC<{x: number; y?: number; scale?: number; opacity?: number}> = ({x, y = 1460, scale = 1, opacity = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
    <ellipse cx="0" cy="0" rx="40" ry="8" fill="rgba(0,0,0,0.4)" />
    <g stroke="rgba(150,200,110,0.55)" strokeWidth="2" fill="#2c4a1e">
      <path d="M-28 -4 C-34 -22 -26 -38 -12 -40 C-6 -26 -12 -12 -28 -4 Z" />
      <path d="M-6 -6 C-8 -26 2 -42 16 -44 C20 -28 12 -12 -6 -6 Z" />
      <path d="M14 -4 C16 -20 28 -32 40 -30 C38 -14 28 -4 14 -4 Z" />
      <path d="M-18 -2 C-14 -14 -4 -20 6 -18 C2 -8 -8 -2 -18 -2 Z" />
    </g>
    <path d="M-28 -4 L-12 -40 M-6 -6 L16 -44 M14 -4 L40 -30" stroke="rgba(200,230,160,0.5)" strokeWidth="1.5" fill="none" />
  </g>
);

/* ---------------- LENTERA MINYAK DI TANAH (properti) ----------------
   Self-contained (defs sendiri) — dipakai saat lentera ditaruh di tanah
   (s1/s3) atau jauh di kejauhan (closing). dim 0..1 = nyala meredup. */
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
        <ellipse cx="6" cy={-64 * flame} rx="3.5" ry={6 * flame} fill="#fffbe8" opacity="0.95" />
        <path d="M-18 -42 A14 14 0 0 1 -18 -26" stroke="#04060a" strokeWidth="6" fill="none" />
      </g>
    </svg>
  );
};

/* ---------------- KABUT/HALIMUN BERGERAK + BERGETAR (ancaman) ----------------
   Kabut di depan Deden menebal + bergetar halus saat suara memanggil
   (baris 14, 16) — BUKAN sosok. R65: radial gradient memudar.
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
