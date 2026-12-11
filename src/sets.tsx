import React from 'react';
import {INK} from './characters/rig';
import {KainKotak, LampuKelotok} from './characters/Figure';

/* SET KABUT S1-S5 (R80/R81) — sungai Mentaya, dermaga ulin, kelotok,
   rumah lanting, pos tambat. DILARANG template pintu kayu panel/jendela
   kotak 4 kaca/lampu gantung amber ruangan/bulan merah/kuburan.
   Palet jam waktu: siang asap kuning belerang -> senja oranye pekat ->
   kabut putih-kuning total -> pagi biru pucat. Glow radial memudar (R65).
   Semua gerak deterministik dari frame (seed indeks, tanpa Math.random). */

export type TimeOfDay = 'siang' | 'senja' | 'kabut' | 'pagi';
const PAL: Record<TimeOfDay, {sky1: string; sky2: string; water: string; water2: string; fog: string; sun: string}> = {
  siang: {sky1: '#c9a84c', sky2: '#e8d189', water: '#6b4e2e', water2: '#8a6a3e', fog: 'rgba(240,222,160,', sun: 'rgba(255,246,200,0.85)'},
  senja: {sky1: '#8a3d16', sky2: '#e07a2e', water: '#4e3420', water2: '#7a4e26', fog: 'rgba(245,200,150,', sun: 'rgba(255,190,110,0.9)'},
  kabut: {sky1: '#d8c690', sky2: '#efe3bc', water: '#7a6238', water2: '#97804e', fog: 'rgba(250,242,210,', sun: 'rgba(255,250,220,0.5)'},
  pagi: {sky1: '#7d97b5', sky2: '#c3d2de', water: '#4e5e66', water2: '#6d828c', fog: 'rgba(215,228,238,', sun: 'rgba(240,248,255,0.8)'},
};

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>{children}</svg>
);

export const SkyRiver: React.FC<{frame: number; time: TimeOfDay; horizon?: number; sunX?: number; sunY?: number}> = ({frame, time, horizon = 1010, sunX = 760, sunY = 430}) => {
  const pal = PAL[time];
  const ripples = [];
  for (let i = 0; i < 26; i++) {
    const seed = Math.sin(i * 12.9898) * 43758.5453; const fx = seed - Math.floor(seed);
    const y = horizon + 60 + fx * (1880 - horizon);
    const x = ((fx * 1300 + frame * (0.25 + fx * 0.5)) % 1250) - 120;
    ripples.push(<path key={i} d={`M${x} ${y} q40 -7 84 0 q44 7 88 0`} stroke="rgba(255,240,200,0.20)" strokeWidth="4" fill="none" strokeLinecap="round" />);
  }
  return (
    <Svg>
      <defs>
        <linearGradient id={`sky-${time}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.sky1} /><stop offset="100%" stopColor={pal.sky2} />
        </linearGradient>
        <linearGradient id={`wat-${time}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.water2} /><stop offset="100%" stopColor={pal.water} />
        </linearGradient>
        <radialGradient id="sunglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={pal.sun} /><stop offset="35%" stopColor={`${pal.fog}0.35)`} /><stop offset="100%" stopColor={`${pal.fog}0)`} />
        </radialGradient>
        <radialGradient id="fogblob" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${pal.fog}0.55)`} /><stop offset="70%" stopColor={`${pal.fog}0.22)`} /><stop offset="100%" stopColor={`${pal.fog}0)`} />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height={horizon} fill={`url(#sky-${time})`} />
      {/* matahari pucat tertutup asap (bukan bulan) */}
      <circle cx={sunX} cy={sunY} r="330" fill="url(#sunglow)" />
      <circle cx={sunX} cy={sunY} r="86" fill={pal.sun} opacity="0.75" />
      {/* garis hutan nipah samar di seberang */}
      <path d={`M0 ${horizon} L0 ${horizon - 34} ${Array.from({length: 14}, (_, i) => `Q${i * 80 + 40} ${horizon - 92 - ((i * 37) % 36)} ${i * 80 + 80} ${horizon - 36}`).join(' ')} L1080 ${horizon} Z`}
        fill={time === 'pagi' ? 'rgba(52,72,84,0.45)' : 'rgba(70,52,26,0.42)'} />
      <rect x="0" y={horizon} width="1080" height={1920 - horizon} fill={`url(#wat-${time})`} />
      {ripples}
    </Svg>
  );
};

/* Kabut bergerak: blob radial memudar drift pelan (R65). */
export const FogDrift: React.FC<{frame: number; time?: TimeOfDay; opacity?: number; dense?: number}> = ({frame, time = 'kabut', opacity = 1, dense = 1}) => {
  const pal = PAL[time];
  const blobs = [];
  const n = Math.round(7 * dense);
  for (let i = 0; i < n; i++) {
    const seed = Math.sin(i * 78.233) * 12543.1234; const fy = seed - Math.floor(seed);
    const x = ((i * 260 + frame * (0.35 + fy * 0.5)) % 1500) - 260;
    const y = 260 + fy * 1350;
    blobs.push(
      <div key={i} style={{
        position: 'absolute', left: x - 420, top: y - 190, width: 840, height: 380, borderRadius: '50%',
        background: `radial-gradient(ellipse, ${pal.fog}0.42) 0%, ${pal.fog}0.16) 55%, ${pal.fog}0) 78%)`,
        filter: 'blur(24px)', pointerEvents: 'none',
      }} />,
    );
  }
  return <div style={{position: 'absolute', inset: 0, opacity, pointerEvents: 'none'}}>{blobs}</div>;
};

/* Tiang pancang ulin — PENGGARIS: jumlah terbaca (5/4/3/1). */
export const TiangRow: React.FC<{count: number; y?: number; x0?: number; gap?: number; h?: number; fadeLast?: number}> = ({count, y = 1470, x0 = 90, gap = 190, h = 560, fadeLast = 0}) => (
  <Svg>
    {Array.from({length: count}, (_, i) => {
      const x = x0 + i * gap;
      const op = i === count - 1 && fadeLast > 0 ? 1 - fadeLast * 0.75 : 1 - i * 0.07;
      return (
        <g key={i} opacity={op}>
          <rect x={x - 17} y={y - h} width="34" height={h + 260} rx="8" fill="#2a1c10" />
          <rect x={x - 17} y={y - h} width="9" height={h + 260} fill="rgba(255,205,110,0.28)" />
          <ellipse cx={x} cy={y - h} rx="19" ry="8" fill="#4a341e" />
          <path d={`M${x - 52} ${y + 150} q52 -12 104 0`} stroke="rgba(255,240,200,0.35)" strokeWidth="5" fill="none" />
        </g>
      );
    })}
  </Svg>
);

/* Dermaga papan ulin (dek y=1460) + tiang penyangga ke air. */
export const Dermaga: React.FC<{y?: number}> = ({y = 1460}) => (
  <Svg>
    {[70, 300, 540, 780, 1000].map((x) => <rect key={x} x={x - 15} y={y} width="30" height="330" fill="#241708" />)}
    <rect x="-40" y={y} width="1160" height="34" fill="#3a2812" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${i * 140 - 30} ${y} L${i * 140 - 30} ${y + 34}`} stroke="rgba(0,0,0,0.5)" strokeWidth="5" />)}
    <rect x="-40" y={y} width="1160" height="7" fill="rgba(255,205,110,0.4)" />
  </Svg>
);

/* Kelotok panjang beratap seng; lampu di buritan opsional + kain terlipat. */
export const Kelotok: React.FC<{x: number; y: number; scale?: number; flip?: boolean; frame: number; lampOn?: boolean; kainFold?: boolean; motorSmoke?: number}> = ({x, y, scale = 1, flip, frame, lampOn, kainFold, motorSmoke = 0}) => {
  const bob = Math.sin(frame * 0.05) * 5;
  return (
    <div style={{position: 'absolute', left: x, top: y + bob, width: 760 * scale, height: 430 * scale, transform: flip ? 'scaleX(-1)' : undefined}}>
      <svg viewBox="0 0 760 430" style={{width: '100%', height: '100%', overflow: 'visible'}}>
        <defs>
          <radialGradient id="lampglow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,205,110,0.55)" /><stop offset="45%" stopColor="rgba(255,180,70,0.20)" /><stop offset="100%" stopColor="rgba(255,170,60,0)" />
          </radialGradient>
        </defs>
        {/* atap seng melengkung di tiang */}
        <path d="M146 122 Q380 52 616 122 L634 164 Q380 100 128 164 Z" fill="#57493a" stroke="rgba(255,225,160,0.5)" strokeWidth="3" />
        {[180, 300, 420, 540].map((px) => <path key={px} d={`M${px} ${118 - Math.abs(px - 380) * 0.08} L${px} 300`} stroke="#2a1c10" strokeWidth="11" />)}
        {/* lambung panjang */}
        <path d="M22 296 L706 296 L640 408 L158 408 L52 344 Z" fill={INK} />
        <path d="M28 300 L700 300" stroke="rgba(255,205,110,0.65)" strokeWidth="6" />
        <path d="M90 348 L640 348" stroke="rgba(255,205,110,0.25)" strokeWidth="5" />
        <path d="M700 300 L742 252 L716 300 Z" fill={INK} />
        {/* mesin kelotok di buritan + asap knalpot */}
        <rect x="52" y="238" width="72" height="66" rx="10" fill={INK} stroke="rgba(255,205,110,0.4)" strokeWidth="2.5" />
        <path d="M88 304 L64 372" stroke={INK} strokeWidth="13" strokeLinecap="round" />
        {motorSmoke > 0.05 && [0, 1, 2].map((i) => {
          const t = ((frame * 0.02 + i / 3) % 1);
          return <circle key={i} cx={60 - t * 90} cy={232 - t * 110} r={16 + t * 34} fill={`rgba(60,52,44,${0.4 * motorSmoke * (1 - t)})`} />;
        })}
        {/* papan duduk + jeriken */}
        <rect x="300" y="282" width="190" height="18" fill="#3a2812" />
        <rect x="540" y="238" width="44" height="62" rx="8" fill="#7a3b22" stroke="rgba(255,225,160,0.45)" strokeWidth="2.5" />
        {lampOn && (
          <g transform="translate(668 196)">
            <path d="M0 104 L0 26" stroke="#2a1c10" strokeWidth="9" />
            <LampuKelotok frame={frame} scale={0.95} />
            {kainFold && <KainKotak x={-42} y={-34} w={84} h={36} fold />}
          </g>
        )}
      </svg>
    </div>
  );
};

/* Rumah lanting (mengapung di batang kayu) — cat baru vs lama. */
export const RumahLanting: React.FC<{x: number; y: number; scale?: number; newPaint?: boolean}> = ({x, y, scale = 1, newPaint}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 520 * scale, height: 460 * scale}}>
    <svg viewBox="0 0 520 460" style={{width: '100%', height: '100%', overflow: 'visible'}}>
      <path d="M26 186 L260 40 L494 186 L448 214 L260 104 L72 214 Z" fill="#4a3826" stroke="rgba(255,225,160,0.45)" strokeWidth="3" />
      <rect x="92" y="188" width="336" height="176" fill={newPaint ? '#6e4a26' : '#3d2c1a'} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M92 ${216 + i * 28} L428 ${216 + i * 28}`} stroke="rgba(0,0,0,0.4)" strokeWidth="4" />)}
      {/* bukaan lebar menghadap sungai (bukan jendela kotak 4 kaca) */}
      <path d="M150 364 L150 248 Q260 214 370 248 L370 364 Z" fill="#160f08" stroke={newPaint ? 'rgba(255,214,130,0.85)' : 'rgba(255,205,110,0.4)'} strokeWidth="4" />
      <rect x="70" y="364" width="380" height="22" fill="#3a2812" />
      {/* batang lanting mengapung */}
      {[110, 210, 310, 400].map((lx) => <ellipse key={lx} cx={lx} cy={400} rx="66" ry="17" fill="#241708" stroke="rgba(255,205,110,0.3)" strokeWidth="2.5" />)}
      {newPaint && <path d="M92 200 L428 200" stroke="#c8552e" strokeWidth="10" />}
    </svg>
  </div>
);

/* S2 pos tambat semi-terbuka: atap seng miring, bangku, papan BERHENTI. */
export const PosTambat: React.FC<{frame: number}> = () => (
  <Svg>
    <path d="M60 560 L1020 430 L1040 500 L80 640 Z" fill="#57493a" stroke="rgba(255,225,160,0.55)" strokeWidth="4" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${130 + i * 140} ${548 - i * 18} L${150 + i * 140} ${622 - i * 18}`} stroke="rgba(0,0,0,0.35)" strokeWidth="5" />)}
    {[120, 960].map((x) => <rect key={x} x={x - 14} y={600} width="28" height="866" fill="#2a1c10" />)}
    {/* bangku panjang */}
    <rect x="120" y="1330" width="430" height="26" fill="#3a2812" />
    {[160, 480].map((x) => <rect key={x} x={x} y="1356" width="24" height="104" fill="#241708" />)}
    {/* papan jadwal feri BERHENTI */}
    <g transform="rotate(-2 800 820)">
      <rect x="640" y="716" width="346" height="204" rx="10" fill="#e8dcc4" stroke="#3a2812" strokeWidth="8" />
      <text x="813" y="778" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="44" fill="#3a2812">JADWAL FERI</text>
      <text x="813" y="864" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="56" fill="#b83a2e">BERHENTI</text>
    </g>
    {/* jeriken + gulungan tali tambat */}
    <rect x="872" y="1352" width="62" height="108" rx="10" fill="#7a3b22" stroke="rgba(255,225,160,0.5)" strokeWidth="3" />
    <circle cx="640" cy="1408" r="46" fill="none" stroke="#8a6a3e" strokeWidth="13" />
    <circle cx="640" cy="1408" r="24" fill="none" stroke="#6e532e" strokeWidth="10" />
  </Svg>
);

/* Papan nama desa + 1998 BESAR (reveal terbaca tanpa suara).
   hideYear (revisi QC minor M-1): sebelum reveal shot 22, angka tahun
   tertutup pita kabut/asap radial senja yang drift pelan — nama desa
   tetap terbaca, tahun TIDAK terbaca. Shot 22+ tanpa hideYear. */
export const PapanNama: React.FC<{x: number; y: number; scale?: number; opacity?: number; hideYear?: boolean; frame?: number}> = ({x, y, scale = 1, opacity = 1, hideYear, frame = 0}) => {
  const drift = Math.sin(frame * 0.02) * 20;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 640 * scale, height: 520 * scale, opacity}}>
      <svg viewBox="0 0 640 520" style={{width: '100%', height: '100%', overflow: 'visible'}}>
        <defs>
          <radialGradient id="papanfog" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(250,220,178,0.98)" />
            <stop offset="55%" stopColor="rgba(248,212,165,0.94)" />
            <stop offset="82%" stopColor="rgba(245,200,150,0.62)" />
            <stop offset="100%" stopColor="rgba(245,200,150,0)" />
          </radialGradient>
        </defs>
        <rect x="96" y="300" width="34" height="220" fill="#2a1c10" />
        <rect x="510" y="300" width="34" height="220" fill="#2a1c10" />
        <rect x="20" y="30" width="600" height="290" rx="14" fill="#e8dcc4" stroke="#3a2812" strokeWidth="12" />
        <rect x="44" y="54" width="552" height="242" fill="none" stroke="#b83a2e" strokeWidth="5" />
        <text x="320" y="138" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="54" letterSpacing="2" fill="#3a2812">DESA SEBERANG</text>
        <text x="320" y="282" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="150" letterSpacing="10" fill="#b83a2e">1998</text>
        {hideYear && (
          <g>
            <ellipse cx={150 + drift} cy="238" rx="205" ry="84" fill="url(#papanfog)" />
            <ellipse cx={330 - drift} cy="228" rx="225" ry="90" fill="url(#papanfog)" />
            <ellipse cx={505 + drift * 0.6} cy="242" rx="200" ry="82" fill="url(#papanfog)" />
            <ellipse cx={320 + drift * 0.4} cy="262" rx="300" ry="66" fill="url(#papanfog)" />
          </g>
        )}
      </svg>
    </div>
  );
};

export const ContactShadow: React.FC<{x: number; y?: number; w?: number; opacity?: number}> = ({x, y = 1462, w = 300, opacity = 0.45}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - 18, width: w, height: 40, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 70%)', opacity}} />
);

export const TitleSmall: React.FC = () => (
  <div style={{
    position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center',
    fontFamily: 'Georgia, serif', fontWeight: 'bold', fontSize: 33, letterSpacing: 2, whiteSpace: 'nowrap',
    color: '#fff3d6', textShadow: '0 3px 14px rgba(0,0,0,0.75)',
  }}>
    JANGAN MENYEBERANG SAAT KABUT ASAP TURUN
  </div>
);

export const EndCard: React.FC<{frame: number}> = ({frame}) => {
  const glow = 0.85 + 0.15 * Math.sin(frame * 0.08);
  return (
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 90% 60% at 50% 42%, #4a3418 0%, #17100a 62%, #0a0705 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 80px'}}>
      <div style={{fontFamily: 'Georgia, serif', fontSize: 44, letterSpacing: 8, color: '#e8c98a', marginBottom: 34}}>SILUET MALAM STORIES</div>
      <div style={{fontFamily: 'Georgia, serif', fontWeight: 'bold', fontSize: 84, lineHeight: 1.22, color: '#fff3d6', textShadow: `0 0 ${34 * glow}px rgba(255,190,90,0.55)`}}>
        JANGAN MENYEBERANG<br />SAAT KABUT ASAP TURUN
      </div>
      <div style={{fontFamily: 'Georgia, serif', fontSize: 46, color: '#f0d9a8', marginTop: 52, lineHeight: 1.45}}>
        Follow Siluet Malam Stories —<br />satu video, satu larangan.
      </div>
      <div style={{fontFamily: 'Georgia, serif', fontSize: 40, color: '#cbb98f', marginTop: 36}}>
        Bagikan ke yang suka memaksa pulang.
      </div>
    </div>
  );
};
