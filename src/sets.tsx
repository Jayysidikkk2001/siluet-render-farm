import React from 'react';

/* ---------------- set bersama: halaman sumur tua, Klaten ----------------
   Koordinat SVG 1080x1920, garis lantai (tanah halaman) y=1460.
   Waktu cerita: magrib jingga (opening-s2) -> malam, lampu minyak
   satu-satunya titik hangat (s3-s5) -> pagi kebiruan (s6).
   R65: SEMUA glow/kabut = radial gradient memudar ke transparan di tepi —
   JANGAN PERNAH elips/bidang fill seragam bertepi keras.
   Semua deterministik (seed dari sin, tanpa Math.random).
   Ancaman TIDAK PERNAH tampil jelas: wajah di dalam air hanya refleksi
   samar (elips radial gradient memudar, bukan sosok, bukan wajah jelas). */

const sr = (i: number, salt = 0) => {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export type WellTime = 'magrib' | 'malam' | 'pagi';

const SKY: Record<WellTime, [string, string, string, string]> = {
  magrib: ['#1a1028', '#3a2036', '#6a3226', '#8a4a20'],
  malam: ['#04060e', '#070a1c', '#0d0f1e', '#0a0a12'],
  pagi: ['#5a6e80', '#8fa0ac', '#bcc4c6', '#d8d5c6'],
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

/* ---------------- RUMAH JOGLO KECIL + JENDELA BERCAHAYA ----------------
   Rumah di belakang sumur (shot jendela untuk transisi waktu magrib ->
   malam -> pagi). x = tengah rumah, baseY = garis tanah rumah. */
export const JogloSet: React.FC<{x?: number; baseY?: number; frame: number; time?: WellTime; scale?: number}> = ({x = 780, baseY = 1240, frame, time = 'magrib', scale = 1}) => {
  const flick = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
  const lit = time === 'magrib' || time === 'malam';
  const wall = time === 'pagi' ? '#4a3a28' : '#0d0805';
  const roof = time === 'pagi' ? '#3a2c1c' : '#080503';
  return (
    <g transform={`translate(${x} ${baseY}) scale(${scale})`}>
      {/* badan rumah */}
      <path d="M-150 0 L-150 -190 L150 -190 L150 0 Z" fill={wall} />
      {/* atap joglo: dua tingkat */}
      <path d="M-185 -190 L0 -300 L185 -190 Z" fill={roof} />
      <path d="M-110 -300 L0 -360 L110 -300 Z" fill={roof} />
      <path d="M-185 -190 L0 -300 L185 -190" stroke="rgba(255,214,130,0.3)" strokeWidth="4" fill="none" />
      <path d="M-110 -300 L0 -360 L110 -300" stroke="rgba(255,214,130,0.3)" strokeWidth="3" fill="none" />
      {/* tiang-tiang joglo */}
      <g stroke={time === 'pagi' ? 'rgba(40,30,16,0.6)' : 'rgba(0,0,0,0.55)'} strokeWidth="4">
        <path d="M-110 -190 L-110 0 M-40 -190 L-40 0 M40 -190 L40 0 M110 -190 L110 0" fill="none" />
      </g>
      {/* jendela bercahaya hangat — shot jendela untuk transisi waktu */}
      <rect x="-88" y="-150" width="56" height="66" fill={lit ? `rgba(255,196,92,${0.55 * flick})` : 'rgba(160,180,200,0.25)'} stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
      <path d="M-60 -150 L-60 -84 M-88 -117 L-32 -117" stroke="rgba(0,0,0,0.6)" strokeWidth="3" />
      <rect x="34" y="-150" width="56" height="66" fill={lit ? `rgba(255,196,92,${0.45 * flick})` : 'rgba(160,180,200,0.22)'} stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
      <path d="M62 -150 L62 -84 M34 -117 L90 -117" stroke="rgba(0,0,0,0.6)" strokeWidth="3" />
      {/* pintu */}
      <rect x="-24" y="-110" width="48" height="110" fill="#080503" stroke="rgba(255,214,130,0.25)" strokeWidth="2" />
      {/* lentera gantung di depan rumah */}
      {lit && (
        <g>
          <path d="M0 -190 L0 -162" stroke="#0a0805" strokeWidth="5" />
          <ellipse cx="0" cy="-118" rx="24" ry="10" fill="rgba(255,214,130,0.9)" opacity={flick} />
          <path d="M-16 -162 L16 -162 L10 -140 L-10 -140 Z" fill="#0a0805" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
        </g>
      )}
    </g>
  );
};

/* ---------------- PAGAR BAMBU (tepi halaman) ----------------
   Deret bambu vertikal + 2 rel horizontal. y = garis tanah pagar. */
export const BambooFence: React.FC<{y?: number; fromX?: number; toX?: number; frame?: number; time?: WellTime}> = ({y = 1460, fromX = 0, toX = 1080, frame = 0, time = 'magrib'}) => {
  const tone = time === 'pagi' ? '#5a4a30' : '#241a0c';
  const poles = [];
  const n = Math.floor((toX - fromX) / 46);
  for (let i = 0; i <= n; i++) {
    const px = fromX + i * 46 + (sr(i, 3) - 0.5) * 10;
    const h = 150 + sr(i, 7) * 40;
    poles.push(
      <g key={i}>
        <rect x={px - 7} y={y - h} width="14" height={h} rx="6" fill={tone} stroke="rgba(255,214,130,0.18)" strokeWidth="1.5" />
        <path d={`M${px - 7} ${y - h * 0.55} L${px + 7} ${y - h * 0.55} M${px - 7} ${y - h * 0.25} L${px + 7} ${y - h * 0.25}`} stroke="rgba(0,0,0,0.5)" strokeWidth="2" />
      </g>
    );
  }
  return (
    <g>
      {poles}
      <path d={`M${fromX} ${y - 60} L${toX} ${y - 60} M${fromX} ${y - 120} L${toX} ${y - 120}`} stroke={tone} strokeWidth="10" strokeLinecap="round" />
    </g>
  );
};

/* ---------------- TIMBA KAYU (di sumur — standalone) ----------------
   Timba sumur kayu dengan tali: HARUS terbaca sebagai timba sumur,
   bukan ember seng. x,y = tengah bibir timba. */
export const Bucket: React.FC<{x: number; y: number; scale?: number; tilt?: number; opacity?: number}> = ({x, y, scale = 1, tilt = 0, opacity = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt})`} opacity={opacity}>
    <path d="M-52 -34 L52 -34 L42 62 L-42 62 Z" fill="#2a1c08" stroke="rgba(255,214,130,0.7)" strokeWidth="4" />
    <g stroke="rgba(255,214,130,0.4)" strokeWidth="3" fill="none">
      <path d="M-49 -8 L49 -8 M-46 20 L46 20" />
      <path d="M-18 -34 L-20 62 M18 -34 L20 62" />
    </g>
    <ellipse cx="0" cy="-34" rx="52" ry="13" fill="#0a0805" stroke="rgba(255,214,130,0.7)" strokeWidth="4" />
    <ellipse cx="0" cy="-34" rx="38" ry="8" fill="#1d2f45" opacity="0.9" />
    <path d="M-52 -34 C-70 -90 -40 -110 0 -112 C40 -110 70 -90 52 -34" stroke="#6b4a22" strokeWidth="7" fill="none" />
  </g>
);

/* ---------------- EMBER SENG (di tanah — standalone) ----------------
   Silinder logam + pegangan kawat. HARUS terbaca sebagai ember logam,
   bukan timba. x,y = tengah dasar ember di tanah. full 0..1 = air penuh. */
export const EmberSeng: React.FC<{x: number; y?: number; scale?: number; full?: number; opacity?: number}> = ({x, y = 1460, scale = 1, full = 0, opacity = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
    <ellipse cx="0" cy="4" rx="72" ry="10" fill="rgba(0,0,0,0.55)" />
    <path d="M-52 -96 L52 -96 L46 0 L-46 0 Z" fill="#3a4048" stroke="rgba(255,214,130,0.65)" strokeWidth="3.5" />
    <ellipse cx="0" cy="-96" rx="52" ry="14" fill="#565e68" stroke="rgba(255,214,130,0.65)" strokeWidth="3.5" />
    <ellipse cx="0" cy="-96" rx="40" ry="9" fill="#7fa8c9" opacity={0.25 + full * 0.65} />
    <path d="M-50 -48 L50 -48" stroke="rgba(255,255,255,0.25)" strokeWidth="3" />
    {/* pegangan kawat */}
    <path d="M-52 -96 C-70 -150 -40 -168 0 -170 C40 -168 70 -150 52 -96" stroke="rgba(220,225,235,0.8)" strokeWidth="4" fill="none" />
  </g>
);

/* ---------------- AIR SUMUR + WAJAH SAMAR (close-up) ----------------
   Permukaan air di dalam sumur: elips besar gelap + pantulan lampu
   (radial gradient memudar, R65) + wajah SAMAR di air (face 0..1):
   hanya oval pucat + dua kilau mata + riak halus — BUKAN sosok, BUKAN
   wajah jelas. ripple 0..1 = air beriak saat suara memanggil. */
export const WellWater: React.FC<{frame: number; x?: number; y?: number; rx?: number; ry?: number; face?: number; ripple?: number; lampGlow?: number; smile?: number}> = ({frame, x = 540, y = 1150, rx = 430, ry = 270, face = 0, ripple = 0, lampGlow = 0.7, smile = 0}) => {
  const rip = ripple > 0 ? (frame * 0.9) % 60 : 0;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id="ww-water" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0e1a24" />
          <stop offset="70%" stopColor="#060a10" />
          <stop offset="100%" stopColor="#030507" />
        </radialGradient>
        <radialGradient id="ww-lamp" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.5)" />
          <stop offset="55%" stopColor="rgba(255,190,90,0.14)" />
          <stop offset="100%" stopColor="rgba(255,190,90,0)" />
        </radialGradient>
        <radialGradient id="ww-face" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(215,222,232,0.34)" />
          <stop offset="60%" stopColor="rgba(215,222,232,0.12)" />
          <stop offset="100%" stopColor="rgba(215,222,232,0)" />
        </radialGradient>
      </defs>
      <g>
        <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#ww-water)" />
        <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke="rgba(255,214,130,0.35)" strokeWidth="3" />
        {/* pantulan lampu minyak di air */}
        <ellipse cx={x - rx * 0.25} cy={y - ry * 0.3} rx={rx * 0.45} ry={ry * 0.4} fill="url(#ww-lamp)" opacity={lampGlow} />
        {/* wajah samar di air — hanya refleksi, tanpa tubuh */}
        <g opacity={face}>
          <ellipse cx={x} cy={y + 10} rx={rx * 0.34} ry={ry * 0.42} fill="url(#ww-face)" />
          {/* dua kilau mata */}
          <ellipse cx={x - rx * 0.13} cy={y - ry * 0.08} rx={16} ry={9} fill="rgba(235,240,248,0.55)" />
          <ellipse cx={x + rx * 0.13} cy={y - ry * 0.08} rx={16} ry={9} fill="rgba(235,240,248,0.55)" />
          {/* senyum samar — hanya saat wajah tersenyum (baris 16), bukan saat baru muncul */}
          <path d={`M${x - rx * 0.12} ${y + ry * 0.22} Q${x} ${y + ry * 0.34} ${x + rx * 0.12} ${y + ry * 0.22}`} stroke="rgba(220,228,238,0.4)" strokeWidth="4" fill="none" opacity={smile} />
        </g>
        {/* riak halus saat suara memanggil */}
        {ripple > 0 && (
          <g opacity={ripple}>
            <ellipse cx={x} cy={y} rx={rx * (0.3 + rip / 90)} ry={ry * (0.3 + rip / 90)} fill="none" stroke="rgba(215,222,232,0.35)" strokeWidth="3" />
            <ellipse cx={x} cy={y} rx={rx * (0.5 + rip / 120)} ry={ry * (0.5 + rip / 120)} fill="none" stroke="rgba(215,222,232,0.2)" strokeWidth="2.5" />
          </g>
        )}
      </g>
    </svg>
  );
};

/* ---------------- SUMUR TUA BATU BATA (semua adegan) ----------------
   Langit + pohon pisang latar + joglo + pagar bambu + tanah halaman +
   sumur bundar (bibir bata, katrol kayu, tiang, tali, timba).
   wellX = tengah sumur. bucketPos 0..1 = timba di dalam sumur (0,
   tersembunyi di air) s.d. di bibir sumur (1, terangkat ke atas).
   bucketFree 0..1 = timba naik SENDIRI (tanpa tangan). face 0..1 =
   wajah samar di air. ropeSway 0..1 = tali bergoyang sendiri.
   house/fence 0..1 = joglo/pagar terlihat. */
export const WellSet: React.FC<{
  frame: number; time?: WellTime; fog?: number; wellX?: number;
  bucketPos?: number; bucketFree?: number; face?: number; ripple?: number;
  ropeSway?: number; house?: number; fence?: number; lampOnWell?: number; faceSmile?: number;
}> = ({frame, time = 'magrib', fog = 0.5, wellX = 540, bucketPos = 0, bucketFree = 0, face = 0, ripple = 0, ropeSway = 0, house = 1, fence = 1, lampOnWell = 1, faceSmile = 0}) => {
  const [c0, c1, c2, c3] = SKY[time];
  const flick = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
  const sunGlow = time === 'magrib' ? 0.55 : time === 'pagi' ? 0.35 : 0.12;
  const drift = Math.sin(frame * 0.008) * 24;
  const sway = ropeSway > 0 ? Math.sin(frame * 0.11) * 10 * ropeSway : 0;
  const bucketY = 1160 - bucketPos * 220 - bucketFree * 40;
  const rimY = 1180;
  const brick = time === 'pagi' ? '#5a4030' : '#2a1a12';
  const brickDark = time === 'pagi' ? '#3a2a1e' : '#1c110a';
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="ws-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c0} />
          <stop offset="45%" stopColor={c1} />
          <stop offset="75%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <radialGradient id="ws-sunglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={time === 'pagi' ? 'rgba(255,240,200,0.55)' : 'rgba(255,200,110,0.55)'} />
          <stop offset="55%" stopColor="rgba(255,200,110,0.16)" />
          <stop offset="100%" stopColor="rgba(255,200,110,0)" />
        </radialGradient>
        <radialGradient id="ws-fogfar" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={time === 'pagi' ? 'rgba(220,228,236,0.30)' : 'rgba(200,212,228,0.22)'} />
          <stop offset="60%" stopColor={time === 'pagi' ? 'rgba(220,228,236,0.12)' : 'rgba(200,212,228,0.08)'} />
          <stop offset="100%" stopColor="rgba(200,212,228,0)" />
        </radialGradient>
        <radialGradient id="ws-water" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0e1a24" />
          <stop offset="70%" stopColor="#060a10" />
          <stop offset="100%" stopColor="#030507" />
        </radialGradient>
        <radialGradient id="ws-lampref" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.45)" />
          <stop offset="55%" stopColor="rgba(255,190,90,0.12)" />
          <stop offset="100%" stopColor="rgba(255,190,90,0)" />
        </radialGradient>
        <radialGradient id="ws-face" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(215,222,232,0.55)" />
          <stop offset="60%" stopColor="rgba(215,222,232,0.22)" />
          <stop offset="100%" stopColor="rgba(215,222,232,0)" />
        </radialGradient>
        <linearGradient id="ws-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={time === 'pagi' ? '#7a6a50' : '#3a2c18'} />
          <stop offset="100%" stopColor={time === 'pagi' ? '#5a4a34' : '#241c10'} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#ws-sky)" />
      {/* matahari rendah / cahaya pagi di cakrawala */}
      <g opacity={sunGlow * flick}>
        <circle cx="540" cy={time === 'magrib' ? 880 : 780} r="300" fill="url(#ws-sunglow)" />
        <circle cx="540" cy={time === 'magrib' ? 880 : 780} r="72" fill={time === 'pagi' ? '#ffe9b0' : '#ffcf7a'} opacity={time === 'malam' ? 0 : 0.9} />
      </g>
      {/* pohon pisang latar (parallax jauh) */}
      <g transform={`translate(${drift * 0.4} 0)`} fill={time === 'pagi' ? '#3a4a30' : '#0e1a0c'}>
        <path d="M60 1250 C40 1100 90 1000 150 950 C120 1050 140 1150 170 1250 Z" />
        <path d="M150 1250 C170 1080 230 980 300 940 C260 1060 250 1160 240 1250 Z" />
        <path d="M1020 1250 C1040 1100 990 1000 930 950 C960 1050 940 1150 910 1250 Z" />
        <path d="M930 1250 C910 1080 850 980 780 940 C820 1060 830 1160 840 1250 Z" />
      </g>
      {/* rumah joglo di belakang sumur */}
      {house > 0 && (
        <g opacity={house}>
          <JogloSet x={800} baseY={1260} frame={frame} time={time} scale={0.9} />
        </g>
      )}
      {/* tanah halaman */}
      <rect x="0" y="1460" width="1080" height="460" fill="url(#ws-ground)" />
      <rect x="0" y="1460" width="1080" height="120" fill={time === 'pagi' ? 'rgba(120,130,140,0.25)' : 'rgba(0,0,0,0.35)'} />
      <g stroke={time === 'pagi' ? 'rgba(60,70,80,0.28)' : 'rgba(255,225,160,0.10)'} strokeWidth="3">
        {[60, 240, 420, 660, 840, 1020].map((bx) => (
          <path key={bx} d={`M540 1460 L${bx} 1920`} fill="none" />
        ))}
      </g>
      {/* pagar bambu di tepi halaman */}
      {fence > 0 && (
        <g opacity={fence}>
          <BambooFence y={1460} fromX={0} toX={300} frame={frame} time={time} />
          <BambooFence y={1460} fromX={780} toX={1080} frame={frame} time={time} />
        </g>
      )}
      {/* kabut di halaman — R65 radial, bergerak pelan */}
      <g opacity={fog}>
        <ellipse cx={540 + Math.sin(frame * 0.011) * 60} cy="1080" rx="560" ry="52" fill="url(#ws-fogfar)" />
        <ellipse cx={540 - Math.sin(frame * 0.009 + 1) * 80} cy="1300" rx="600" ry="58" fill="url(#ws-fogfar)" />
      </g>
      {/* tiang sumur + katrol kayu */}
      <g>
        <rect x={wellX - 250} y={860} width="26" height="600" fill={time === 'pagi' ? '#4a3420' : '#1c1206'} stroke="rgba(255,214,130,0.25)" strokeWidth="2" />
        <rect x={wellX + 224} y={860} width="26" height="600" fill={time === 'pagi' ? '#4a3420' : '#1c1206'} stroke="rgba(255,214,130,0.25)" strokeWidth="2" />
        <rect x={wellX - 262} y={848} width="524" height="26" rx="6" fill={time === 'pagi' ? '#5a4028' : '#241708'} stroke="rgba(255,214,130,0.3)" strokeWidth="2" />
        {/* katrol (roda kayu) */}
        <circle cx={wellX} cy={880} r="34" fill={time === 'pagi' ? '#5a4028' : '#241708'} stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
        <circle cx={wellX} cy={880} r="12" fill={time === 'pagi' ? '#3a2a18' : '#120a04'} stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
        {/* atap kecil di atas katrol */}
        <path d={`M${wellX - 300} 860 L${wellX} 780 L${wellX + 300} 860 Z`} fill={time === 'pagi' ? '#3a2c1c' : '#080503'} stroke="rgba(255,214,130,0.25)" strokeWidth="2" />
      </g>
      {/* bibir sumur bundar batu bata */}
      <g>
        <path d={`M${wellX - 260} ${rimY} L${wellX - 260} 1460 L${wellX + 260} 1460 L${wellX + 260} ${rimY} Z`} fill={brick} />
        {/* susunan bata: garis horizontal + sambungan vertikal */}
        <g stroke={brickDark} strokeWidth="4">
          <path d={`M${wellX - 260} 1240 L${wellX + 260} 1240 M${wellX - 260} 1310 L${wellX + 260} 1310 M${wellX - 260} 1380 L${wellX + 260} 1380`} fill="none" />
        </g>
        <g stroke={brickDark} strokeWidth="3">
          <path d={`M${wellX - 170} ${rimY} L${wellX - 170} 1240 M${wellX - 60} 1240 L${wellX - 60} 1310 M${wellX + 50} ${rimY} L${wellX + 50} 1240 M${wellX + 160} 1240 L${wellX + 160} 1310 M${wellX - 110} 1310 L${wellX - 110} 1380 M${wellX + 10} 1310 L${wellX + 10} 1380 M${wellX + 120} 1380 L${wellX + 120} 1460 M${wellX - 200} 1380 L${wellX - 200} 1460`} fill="none" />
        </g>
        {/* rim light amber di tepi bibir sumur (sisi lampu) */}
        <path d={`M${wellX - 260} ${rimY} A260 70 0 0 1 ${wellX + 260} ${rimY}`} stroke="rgba(255,214,130,0.5)" strokeWidth="4" fill="none" />
        {/* permukaan air di dalam sumur */}
        <ellipse cx={wellX} cy={rimY} rx={228} ry={56} fill="url(#ws-water)" />
        <ellipse cx={wellX - 60} cy={rimY - 8} rx={110} ry={26} fill="url(#ws-lampref)" opacity={time === 'malam' ? 0.8 : 0.4} />
        {/* wajah samar di air (hanya refleksi) — digeser ke kanan (faceX)
            supaya tidak tertutup badan/lengan Bagas yang memegang tali di
            tengah sumur; air terbuka di kanan tali. */}
        <g opacity={face}>
          <ellipse cx={wellX + 150} cy={rimY + 4} rx={84} ry={30} fill="url(#ws-face)" />
          <ellipse cx={wellX + 150 - 26} cy={rimY - 4} rx={9} ry={5} fill="rgba(235,240,248,0.75)" />
          <ellipse cx={wellX + 150 + 26} cy={rimY - 4} rx={9} ry={5} fill="rgba(235,240,248,0.75)" />
          <path d={`M${wellX + 150 - 24} ${rimY + 14} Q${wellX + 150} ${rimY + 22} ${wellX + 150 + 24} ${rimY + 14}`} stroke="rgba(220,228,238,0.65)" strokeWidth="4" fill="none" opacity={faceSmile} />
        </g>
        {/* riak halus */}
        {ripple > 0 && (
          <ellipse cx={wellX} cy={rimY} rx={120 + ((frame * 0.9) % 60)} ry={30 + ((frame * 0.9) % 60) * 0.25} fill="none" stroke="rgba(215,222,232,0.3)" strokeWidth="2.5" opacity={ripple} />
        )}
        {/* bibir sumur: batu bata atas */}
        <ellipse cx={wellX} cy={rimY} rx={262} ry={72} fill="none" stroke={brick} strokeWidth="22" />
        <ellipse cx={wellX} cy={rimY} rx={262} ry={72} fill="none" stroke="rgba(255,214,130,0.45)" strokeWidth="3" />
      </g>
      {/* tali tambang: dari katrol ke timba (bergoyang sendiri saat ditarik dari bawah) */}
      <g>
        <path d={`M${wellX + sway * 0.4} 880 L${wellX + sway} ${bucketY - 30}`} stroke="#6b4a22" strokeWidth="8" strokeLinecap="round" />
        <path d={`M${wellX + sway * 0.4} 880 L${wellX + sway} ${bucketY - 30}`} stroke="rgba(255,225,160,0.35)" strokeWidth="2" strokeDasharray="6 8" />
      </g>
      {/* timba di tali (naik-turun di dalam sumur) */}
      {bucketPos > 0.02 && (
        <Bucket x={wellX + sway} y={bucketY} scale={1.15} opacity={Math.min(1, bucketPos * 3)} />
      )}
      {/* lampu minyak di bibir sumur (titik hangat di malam) */}
      {lampOnWell > 0 && time !== 'pagi' && (
        <g opacity={lampOnWell} transform={`translate(${wellX + 300} ${rimY - 6})`}>
          <ellipse cx="0" cy="10" rx="150" ry="30" fill="url(#ws-lampref)" />
          <ellipse cx="0" cy="-30" rx="24" ry="16" fill="#04060a" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
          <rect x="-6" y="-50" width="22" height="14" rx="4" fill="#04060a" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
          <ellipse cx="4" cy={-58 * (0.85 + 0.15 * Math.sin(frame * 2.3))} rx="6" ry={11 * (0.85 + 0.15 * Math.sin(frame * 2.3))} fill="#ffe9a8" opacity="0.95" />
        </g>
      )}
    </svg>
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
        <ellipse cx="6" cy={-64 * flame} rx="3.5" ry={6 * flame} fill="#fffbe8" opacity="0.95" />
        <path d="M-18 -42 A14 14 0 0 1 -18 -26" stroke="#04060a" strokeWidth="6" fill="none" />
      </g>
    </svg>
  );
};

/* ---------------- KABUT/HALIMUN BERGERAK + BERGETAR (ancaman) ----------------
   Kabut di depan sumur menebal + bergetar halus saat suara memanggil —
   BUKAN sosok. R65: radial gradient memudar.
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
