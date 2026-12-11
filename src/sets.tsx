import React from 'react';
import {INK} from './characters/rig';

/* ---------------- set KAMBOJA ----------------
   Koordinat SVG 1080x1920, garis lantai y=1460 (DIKUNCI, sama dgn Sendang).
   Kuburan Jawa Klaten: nisan Jawa pipih + cungkup bata tua + pagar bata
   + pohon kamboja BESAR sebagai poros. TANPA nama terukir di nisan
   (itu perangkat Kuburan v3). R65: SEMUA glow/kabut/asap = radial
   gradient memudar — JANGAN elips fill seragam bertepi keras.
   R81: S2/S3 DILARANG pintu kayu panel / jendela kotak 4 kaca / lampu
   gantung amber / ruangan amber. Pintu terbuka = backlight/frame;
   bukaan kamar = jalusi/lubang angin. */

export type KambojaTime = 'subuh1' | 'sore' | 'pagi' | 'malam' | 'subuh2' | 'senja' | 'subuh3';

const SKY: Record<KambojaTime, [string, string, string]> = {
  subuh1: ['#7a5a34', '#c98f4e', '#f2c96a'],
  sore: ['#5e3a22', '#a85f2e', '#e89a4a'],
  pagi: ['#8a7a5e', '#c9b896', '#efe3c2'],
  malam: ['#03040c', '#0a1226', '#1c2a4a'],
  subuh2: ['#6a6a72', '#b0a488', '#e8d5a0'],
  senja: ['#2e1a4a', '#6a3a72', '#c96a8a'],
  subuh3: ['#5a5a60', '#a89878', '#e8cf96'],
};

/* Bayangan kontak lembut di tanah (HTML div, radial-gradient). */
export const ContactShadow: React.FC<{x: number; y?: number; rx?: number; ry?: number; opacity?: number}> = ({x, y = 1460, rx = 90, ry = 15, opacity = 0.55}) => (
  <div style={{position: 'absolute', left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 70%)', opacity, pointerEvents: 'none'}} />
);

/* Kartu judul / penutup — teks amber, tengah frame. */
export const TitleCard: React.FC<{frame: number; lines: string[]; small?: string; show?: number; size?: number; top?: string}> = ({frame, lines, small, show = 1, size = 92, top = '30%'}) => {
  const shimmer = 0.85 + 0.15 * Math.sin(frame * 0.05);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: show, pointerEvents: 'none'}}>
      {small && <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 8, color: 'rgba(255,225,160,0.75)', textShadow: '0 2px 0 #000, 0 0 16px rgba(0,0,0,0.9)', marginBottom: 26}}>{small}</div>}
      {lines.map((ln, i) => (
        <div key={i} style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: size, lineHeight: 1.12, letterSpacing: 4, color: `rgba(255,214,90,${shimmer})`, textShadow: '0 4px 0 #000, 0 0 34px rgba(255,190,80,0.45), 0 0 12px rgba(0,0,0,0.9)'}}>{ln}</div>
      ))}
    </div>
  );
};

/* Kabut tipis radial (R65) — HTML div. */
export const FogThin: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 0.6}) => {
  const x1 = Math.sin(frame * 0.008) * 30;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity}}>
      <div style={{position: 'absolute', bottom: 380, left: -100, width: 1300, height: 300, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(232,228,216,0.16) 0%, rgba(232,228,216,0) 70%)', transform: `translateX(${x1}px)`, filter: 'blur(24px)'}} />
      <div style={{position: 'absolute', bottom: 120, left: -100, width: 1300, height: 260, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(232,228,216,0.12) 0%, rgba(232,228,216,0) 70%)', transform: `translateX(${-x1}px)`, filter: 'blur(24px)'}} />
    </div>
  );
};

/* ---------- POHON KAMBOJA BESAR (poros komposisi S1) ----------
   Batang bercabang + kuntum putih. mekar: 1 = biasa, 2 = lebih lebat,
   3 = PALING lebat (bookend). Kuntum = titik putih deterministik. */
export const PohonKamboja: React.FC<{x?: number; y?: number; scale?: number; mekar?: number; frame?: number}> = ({x = 780, y = 1460, scale = 1, mekar = 1, frame = 0}) => {
  const sway = Math.sin((frame ?? 0) * 0.01) * 3;
  const spots: [number, number, number][] = [];
  const n = mekar === 3 ? 46 : mekar === 2 ? 32 : 20;
  for (let i = 0; i < n; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453; const fx = s1 - Math.floor(s1);
    const s2 = Math.sin(i * 78.233) * 12543.1234; const fy = s2 - Math.floor(s2);
    spots.push([(fx - 0.5) * 520, -fy * 560 - 60, 7 + (i % 3) * 3]);
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(${sway} 0)`}>
      <path d="M-30 0 C-36 -220 -28 -420 -10 -560 L26 -560 C20 -420 30 -220 34 0 Z" fill="#0d0a06" />
      <path d="M-8 -480 C-90 -560 -180 -580 -260 -540" stroke="#0d0a06" strokeWidth="26" strokeLinecap="round" fill="none" />
      <path d="M10 -500 C80 -590 170 -610 250 -570" stroke="#0d0a06" strokeWidth="24" strokeLinecap="round" fill="none" />
      <path d="M-4 -420 C-70 -470 -130 -460 -180 -420" stroke="#0d0a06" strokeWidth="18" strokeLinecap="round" fill="none" />
      <path d="M8 -440 C70 -500 130 -490 180 -450" stroke="#0d0a06" strokeWidth="16" strokeLinecap="round" fill="none" />
      <g fill="#0e1a0c">
        <ellipse cx="-120" cy="-560" rx="190" ry="90" />
        <ellipse cx="120" cy="-580" rx="200" ry="95" />
        <ellipse cx="0" cy="-640" rx="210" ry="100" />
      </g>
      {spots.map(([sx, sy, r], i) => (
        <g key={i}>
          <circle cx={sx} cy={sy} r={r + 5} fill="rgba(255,236,190,0.18)" />
          <circle cx={sx} cy={sy} r={r} fill="#f2ede0" stroke="rgba(255,214,130,0.7)" strokeWidth="1.5" />
          <circle cx={sx} cy={sy} r={r * 0.35} fill="#e8a83a" />
        </g>
      ))}
      <path d="M26 -560 C20 -420 30 -220 34 0" stroke="rgba(255,205,110,0.5)" strokeWidth="4" fill="none" />
    </g>
  );
};

/* ---------- NISAN JAWA PIPIH (tanpa nama terukir) ---------- */
export const NisanJawa: React.FC<{x?: number; y?: number; scale?: number; flowers?: number}> = ({x = 540, y = 1460, scale = 1, flowers = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {/* gundukan tanah makam di bawah nisan */}
    <ellipse cx="0" cy="2" rx="86" ry="14" fill="#1a1208" stroke="rgba(255,214,130,0.3)" strokeWidth="2" />
    <path d="M-46 0 L-46 -150 Q-46 -196 0 -196 Q46 -196 46 -150 L46 0 Z" fill="#171208" stroke="rgba(255,214,130,0.6)" strokeWidth="3" />
    {/* finial kecil di puncak + garis tengah (bukan pintu) */}
    <circle cx="0" cy="-196" r="10" fill="#241c12" stroke="rgba(255,214,130,0.6)" strokeWidth="2.5" />
    <path d="M0 -188 L0 -20" stroke="rgba(255,214,130,0.28)" strokeWidth="2" fill="none" />
    <ellipse cx="0" cy="0" rx="70" ry="12" fill="#0d0a06" />
    {flowers > 0 && (
      <g>
        <circle cx="-24" cy="-8" r="9" fill="#f2ede0" /><circle cx="0" cy="-12" r="10" fill="#f2ede0" /><circle cx="24" cy="-8" r="9" fill="#f2ede0" />
        <circle cx="-12" cy="-4" r="8" fill="#f2ede0" /><circle cx="12" cy="-4" r="8" fill="#f2ede0" />
      </g>
    )}
  </g>
);

/* ---------- CUNGKUP BATA TUA ---------- */
export const CungkupBata: React.FC<{x?: number; y?: number; scale?: number}> = ({x = 180, y = 1460, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x="-110" y="-260" width="220" height="260" fill="#2a1a10" stroke="rgba(255,214,130,0.35)" strokeWidth="3" />
    <path d="M-130 -260 L0 -360 L130 -260 Z" fill="#1c1108" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
    <g stroke="rgba(255,214,130,0.22)" strokeWidth="2" fill="none">
      <path d="M-110 -200 L110 -200 M-110 -140 L110 -140 M-110 -80 L110 -80" />
      <path d="M-55 -260 L-55 0 M0 -260 L0 0 M55 -260 L55 0" />
    </g>
    <rect x="-34" y="-120" width="68" height="120" fill="#0d0805" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" />
  </g>
);

/* ---------- PAGAR BATA TUA (ritme vertikal) ---------- */
export const PagarBata: React.FC<{y?: number; h?: number}> = ({y = 1180, h = 280}) => (
  <g>
    <rect x="0" y={y} width="1080" height={h} fill="#241609" />
    <g fill="#2e1e0e">
      {[60, 200, 340, 480, 620, 760, 900, 1020].map((px) => (
        <rect key={px} x={px} y={y - 40} width="34" height={h + 40} />
      ))}
    </g>
    <g stroke="rgba(255,214,130,0.28)" strokeWidth="2" fill="none">
      <path d={`M0 ${y + 60} L1080 ${y + 60} M0 ${y + 140} L1080 ${y + 140} M0 ${y + 220} L1080 ${y + 220}`} />
    </g>
    <path d={`M0 ${y} L1080 ${y}`} stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
  </g>
);

/* ---------- KERANJANG ANYAMAN DI TANAH ---------- */
export const KeranjangDiTanah: React.FC<{x?: number; y?: number; filled?: number; scale?: number}> = ({x = 540, y = 1460, filled = 0, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx="0" cy="0" rx="72" ry="12" fill="rgba(0,0,0,0.5)" />
    <path d="M-64 0 L64 0 L52 -78 L-52 -78 Z" fill="#a8845a" stroke="rgba(255,214,130,0.7)" strokeWidth="2.5" />
    <path d="M-62 -26 L62 -26 M-58 -52 L58 -52" stroke="rgba(90,60,20,0.55)" strokeWidth="2.5" fill="none" />
    <path d="M-32 0 L-30 -78 M0 0 L0 -78 M32 0 L30 -78" stroke="rgba(90,60,20,0.4)" strokeWidth="2" fill="none" />
    <ellipse cx="0" cy="-78" rx="64" ry="12" fill="#0a0805" stroke="rgba(255,214,130,0.6)" strokeWidth="2.5" />
    <path d="M-52 -78 A60 60 0 0 1 52 -78" stroke="#8a6a35" strokeWidth="7" fill="none" strokeLinecap="round" />
    {filled > 0 && (
      <g>
        {[-36, -12, 12, 36, -24, 0, 24].map((fx, i) => (
          <circle key={i} cx={fx} cy={-86 - (i % 2) * 8} r="11" fill="#f2ede0" stroke="rgba(255,214,130,0.7)" strokeWidth="1.5" />
        ))}
      </g>
    )}
  </g>
);

/* ---------- BUNGA KAMBOJA BESAR (objek kunci, tengah frame) ---------- */
export const BungaBesar: React.FC<{x?: number; y?: number; scale?: number; count?: number}> = ({x = 540, y = 1000, scale = 1, count = 5}) => {
  const pos: [number, number][] = [[0, 0], [-90, 40], [90, 40], [-50, -70], [55, -65], [0, 90], [-120, -20], [120, -15]];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="0" cy="0" r="150" fill="rgba(255,236,190,0.12)" />
      {pos.slice(0, count).map(([px, py], i) => (
        <g key={i} transform={`translate(${px} ${py})`}>
          <g fill="#f2ede0" stroke="rgba(255,214,130,0.85)" strokeWidth="2">
            <ellipse cx="0" cy="-20" rx="11" ry="19" />
            <ellipse cx="19" cy="-6" rx="18" ry="11" transform="rotate(72 19 -6)" />
            <ellipse cx="12" cy="15" rx="18" ry="11" transform="rotate(144 12 15)" />
            <ellipse cx="-12" cy="15" rx="18" ry="11" transform="rotate(-144 -12 15)" />
            <ellipse cx="-19" cy="-6" rx="18" ry="11" transform="rotate(-72 -19 -6)" />
          </g>
          <circle cx="0" cy="0" r="8" fill="#e8a83a" />
          <circle cx="0" cy="0" r="3" fill="#fff3c8" />
        </g>
      ))}
    </g>
  );
};

/* ---------- PITA MERAH TERIKAT DI MAKAM (reveal R76) ---------- */
export const PitaDiMakam: React.FC<{x?: number; y?: number; scale?: number}> = ({x = 540, y = 1380, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <circle cx="0" cy="0" r="120" fill="rgba(255,60,80,0.10)" />
    <path d="M0 -10 L-90 -70 L-78 10 Z" fill="#c8102e" stroke="rgba(255,120,120,0.8)" strokeWidth="3" />
    <path d="M0 -10 L90 -70 L78 10 Z" fill="#c8102e" stroke="rgba(255,120,120,0.8)" strokeWidth="3" />
    <path d="M0 -10 L-70 60 L-40 70 L-6 6 Z" fill="#a80e26" stroke="rgba(255,120,120,0.6)" strokeWidth="2" />
    <path d="M0 -10 L70 60 L40 70 L6 6 Z" fill="#a80e26" stroke="rgba(255,120,120,0.6)" strokeWidth="2" />
    <circle cx="0" cy="-8" r="18" fill="#e02040" stroke="rgba(255,150,150,0.9)" strokeWidth="3" />
    <circle cx="0" cy="-8" r="7" fill="#ff8090" />
  </g>
);

/* ---------- ASAP DUPA (radial R65, berbelok ke arah Wulan) ---------- */
export const AsapDupa: React.FC<{frame: number; x?: number; y?: number; bend?: number; thin?: number; scale?: number}> = ({frame, x = 540, y = 1300, bend = 0, thin = 0, scale = 1}) => {
  const drift = Math.sin(frame * 0.02) * 8;
  const op = (1 - thin * 0.7);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id="asap-rad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(220,220,225,0.48)" />
          <stop offset="60%" stopColor="rgba(220,220,225,0.16)" />
          <stop offset="100%" stopColor="rgba(220,220,225,0)" />
        </radialGradient>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={op}>
        <ellipse cx={bend * 40 + drift} cy="-60" rx="46" ry="70" fill="url(#asap-rad)" />
        <ellipse cx={bend * 90 + drift * 1.4} cy="-170" rx="60" ry="90" fill="url(#asap-rad)" />
        <ellipse cx={bend * 140 + drift * 1.8} cy="-300" rx="76" ry="110" fill="url(#asap-rad)" />
        <ellipse cx={bend * 180 + drift * 2} cy="-440" rx="90" ry="120" fill="url(#asap-rad)" />
      </g>
    </svg>
  );
};

/* ---------- DUPA TERTANCAP DI MAKAM (satu titik amber, Shot 24) ---------- */
export const DupaTertancap: React.FC<{x?: number; y?: number; glow?: number}> = ({x = 540, y = 1460, glow = 1}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="0" cy="0" rx="26" ry="6" fill="rgba(0,0,0,0.5)" />
    <path d="M0 0 L4 -70" stroke="#4a2c14" strokeWidth="6" strokeLinecap="round" />
    <circle cx="4" cy="-72" r="7" fill="#ff9a3a" opacity={glow} />
    <circle cx="4" cy="-72" r="3.5" fill="#fff3c8" opacity={glow} />
    <circle cx="4" cy="-72" r="18" fill="rgba(255,170,60,0.25)" opacity={glow} />
  </g>
);

/* ---------------- S1: KUBURAN TUA KLATEN ---------------- */
export const KuburanSet: React.FC<{frame: number; time?: KambojaTime; mekar?: number; moonShow?: number; dark?: number}> = ({frame, time = 'subuh1', mekar = 1, moonShow = 0, dark = 0}) => {
  const [c1, c2, c3] = SKY[time];
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="kub-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="55%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <radialGradient id="kub-horizon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(245,200,110,0.20)" />
          <stop offset="100%" stopColor="rgba(245,200,110,0)" />
        </radialGradient>
        <radialGradient id="kub-fog" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(232,228,216,0.20)" />
          <stop offset="70%" stopColor="rgba(232,228,216,0.05)" />
          <stop offset="100%" stopColor="rgba(232,228,216,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1460" fill="url(#kub-sky)" />
      <ellipse cx="540" cy="1000" rx="620" ry="240" fill="url(#kub-horizon)" />
      {moonShow > 0 && (
        <g opacity={moonShow * 0.5}>
          <circle cx="880" cy="220" r="26" fill="#e8e4d8" />
          <circle cx="880" cy="220" r="48" fill="url(#kub-fog)" />
        </g>
      )}
      {/* bukit jauh + pepohonan latar */}
      <g fill="#0a120c">
        <path d="M0 1180 L0 900 L120 820 L220 920 L320 840 L420 940 L420 1180 Z" />
        <path d="M660 1180 L660 880 L760 800 L860 900 L960 820 L1080 920 L1080 1180 Z" />
      </g>
      <PagarBata y={1180} h={280} />
      <CungkupBata x={170} y={1460} scale={0.9} />
      <PohonKamboja x={800} y={1460} scale={1} mekar={mekar} frame={frame} />
      {/* nisan-nisan pipih berjajar */}
      <NisanJawa x={330} y={1460} scale={0.8} />
      <NisanJawa x={480} y={1460} scale={0.65} />
      <NisanJawa x={960} y={1460} scale={0.75} />
      {/* makam tanpa nama — gundukan tanah di bawah pohon */}
      <ellipse cx="640" cy="1460" rx="170" ry="26" fill="#1a1208" stroke="rgba(255,214,130,0.3)" strokeWidth="2" />
      <ellipse cx="640" cy="1452" rx="120" ry="16" fill="#241a0c" />
      {/* jalan setapak tanah */}
      <path d="M380 1920 L480 1460 L620 1460 L760 1920 Z" fill="#2a1e10" />
      <path d="M480 1460 L620 1460" stroke="rgba(255,196,92,0.3)" strokeWidth="3" />
      {/* tanah foreground */}
      <path d="M0 1460 L0 1920 L1080 1920 L1080 1460 C900 1436 760 1470 620 1450 C480 1432 340 1470 200 1450 C120 1440 60 1452 0 1460 Z" fill="#120d06" />
      {/* kabut tipis radial di atas tanah */}
      <ellipse cx={420 + Math.sin(frame * 0.008) * 24} cy="1380" rx="420" ry="110" fill="url(#kub-fog)" />
      <ellipse cx={760 - Math.sin(frame * 0.006) * 20} cy="1420" rx="380" ry="90" fill="url(#kub-fog)" />
      {dark > 0 && <rect x="0" y="0" width="1080" height="1920" fill="#000" opacity={dark} />}
    </svg>
  );
};

/* ---------------- S6: MAKAM IBU WULAN (terawat, di dalam S1) ---------------- */
export const MakamIbuSet: React.FC<{frame: number; time?: KambojaTime}> = ({frame, time = 'subuh1'}) => {
  const [c1, c2, c3] = SKY[time];
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="ibu-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="55%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <radialGradient id="ibu-fog" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(232,228,216,0.18)" />
          <stop offset="100%" stopColor="rgba(232,228,216,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1460" fill="url(#ibu-sky)" />
      <g fill="#0a120c">
        <path d="M0 1180 L0 920 L140 840 L260 940 L260 1180 Z" />
        <path d="M820 1180 L820 900 L940 820 L1080 920 L1080 1180 Z" />
      </g>
      <PagarBata y={1180} h={280} />
      {/* pohon kamboja kecil di sisi (bukan poros) */}
      <PohonKamboja x={900} y={1460} scale={0.55} mekar={1} frame={frame} />
      {/* makam ibu: terawat, nisan lebih besar + taburan kamboja segar */}
      <ellipse cx="480" cy="1460" rx="220" ry="30" fill="#1c1408" stroke="rgba(255,214,130,0.35)" strokeWidth="2.5" />
      <ellipse cx="480" cy="1450" rx="170" ry="20" fill="#2a1e0e" />
      <NisanJawa x={480} y={1460} scale={1.15} flowers={1} />
      {/* taburan kamboja segar di atas makam */}
      <g>
        {[-140, -90, -40, 10, 60, 110, 150, -120, 40, 90].map((fx, i) => (
          <circle key={i} cx={480 + fx} cy={1442 + (i % 3) * 8} r="10" fill="#f2ede0" stroke="rgba(255,214,130,0.7)" strokeWidth="1.5" />
        ))}
      </g>
      {/* kendi kecil di samping makam */}
      <g transform="translate(700 1460)">
        <ellipse cx="0" cy="0" rx="30" ry="7" fill="rgba(0,0,0,0.5)" />
        <ellipse cx="0" cy="-26" rx="24" ry="28" fill="#7a5a38" stroke="rgba(255,214,130,0.7)" strokeWidth="2" />
        <path d="M-4 -50 L-2 -68 L12 -68 L10 -50 Z" fill="#7a5a38" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
      </g>
      <path d="M0 1460 L0 1920 L1080 1920 L1080 1460 C900 1436 760 1470 620 1450 C480 1432 340 1470 200 1450 C120 1440 60 1452 0 1460 Z" fill="#120d06" />
      <ellipse cx="540" cy="1400" rx="420" ry="100" fill="url(#ibu-fog)" />
    </svg>
  );
};

/* ---------------- S2: DAPUR RUMAH WULAN ----------------
   Dapur Jawa siang/sore: tungku tanah + asap tipis, dinding GEDEK,
   rak anyaman bambu, kendi + periuk. Cahaya masuk dari PINTU TERBUKA
   (backlight terang, BUKAN pintu kayu panel). Jendela = JALUSI.
   DILARANG: pintu kayu panel / jendela kotak 4 kaca / lampu gantung
   amber / ruangan amber. */
export const DapurSet: React.FC<{frame: number; time?: 'sore' | 'pagi'; flowers?: number}> = ({frame, time = 'sore', flowers = 1}) => {
  const warm = time === 'sore';
  const wall = warm ? '#3a2412' : '#7a6a48';
  const floor = warm ? '#241708' : '#54452c';
  const smoke = Math.sin(frame * 0.02) * 6;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <radialGradient id="dapur-door" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={warm ? 'rgba(255,190,90,0.85)' : 'rgba(240,225,190,0.8)'} />
          <stop offset="70%" stopColor={warm ? 'rgba(255,170,60,0.25)' : 'rgba(240,225,190,0.2)'} />
          <stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <radialGradient id="dapur-smoke" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(220,220,225,0.22)" />
          <stop offset="100%" stopColor="rgba(220,220,225,0)" />
        </radialGradient>
      </defs>
      {/* dinding gedek (anyaman bambu horizontal) */}
      <rect x="0" y="0" width="1080" height="1460" fill={wall} />
      <g stroke="rgba(255,214,130,0.14)" strokeWidth="3" fill="none">
        {[120, 260, 400, 540, 680, 820, 960, 1100, 1240, 1380].map((y) => (
          <path key={y} d={`M0 ${y} L1080 ${y}`} />
        ))}
      </g>
      <g stroke="rgba(255,214,130,0.10)" strokeWidth="2" fill="none">
        {[140, 320, 500, 680, 860].map((x) => (
          <path key={x} d={`M${x} 0 L${x} 1460`} />
        ))}
      </g>
      {/* PINTU TERBUKA di kanan: bukaan terang = backlight/frame */}
      <rect x="820" y="420" width="220" height="1040" fill="#0d0805" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
      <rect x="836" y="436" width="188" height="1008" fill="url(#dapur-door)" />
      {/* siluet pohon + jalan di balik pintu terbuka */}
      <g fill="#1c2a12" opacity="0.85">
        <path d="M860 1444 L860 900 L900 860 L930 910 L960 870 L1000 920 L1000 1444 Z" />
      </g>
      <path d="M860 1444 L1000 1444 L980 1200 L880 1200 Z" fill="#2a1e10" opacity="0.9" />
      {/* jendela JALUSI di kiri (bilah horizontal, bukan kotak 4 kaca) */}
      <g transform="translate(90 520)">
        <rect x="0" y="0" width="200" height="260" fill="#0d0805" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
        {[20, 55, 90, 125, 160, 195, 230].map((y) => (
          <rect key={y} x="6" y={y} width="188" height="14" fill="#3a2a16" stroke="rgba(255,214,130,0.35)" strokeWidth="1.5" />
        ))}
        <rect x="0" y="0" width="200" height="260" fill="rgba(240,225,190,0.08)" />
      </g>
      {/* rak anyaman bambu di dinding */}
      <g transform="translate(90 900)">
        <rect x="0" y="0" width="280" height="14" fill="#3a2a16" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
        <rect x="0" y="90" width="280" height="14" fill="#3a2a16" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
        <g stroke="rgba(255,214,130,0.3)" strokeWidth="2" fill="none">
          <path d="M20 0 L20 104 M140 0 L140 104 M260 0 L260 104" />
        </g>
        <ellipse cx="60" cy="-22" rx="26" ry="30" fill="#7a5a38" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        <ellipse cx="170" cy="-20" rx="34" ry="24" fill="#8a6a35" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        <circle cx="240" cy="-18" r="18" fill="#5a4020" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
      </g>
      {/* tungku tanah + asap tipis */}
      <g transform="translate(620 1460)">
        <ellipse cx="0" cy="0" rx="150" ry="22" fill="#1a1006" />
        <path d="M-110 0 L-100 -90 L100 -90 L110 0 Z" fill="#3a2412" stroke="rgba(255,214,130,0.45)" strokeWidth="2.5" />
        <ellipse cx="0" cy="-90" rx="110" ry="16" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
        <ellipse cx="-30" cy="-96" rx="34" ry="12" fill="#0d0805" />
        <ellipse cx="40" cy="-96" rx="28" ry="10" fill="#0d0805" />
        {/* bara api di tungku */}
        <ellipse cx="-30" cy="-94" rx="16" ry="5" fill="#ff9a3a" opacity="0.9" />
        <ellipse cx="40" cy="-94" rx="12" ry="4" fill="#ff9a3a" opacity="0.7" />
        {/* asap tipis radial */}
        <ellipse cx={smoke} cy="-180" rx="40" ry="70" fill="url(#dapur-smoke)" />
        <ellipse cx={smoke * 1.5} cy="-300" rx="56" ry="90" fill="url(#dapur-smoke)" />
      </g>
      {/* periuk + kendi di lantai */}
      <g transform="translate(180 1460)">
        <ellipse cx="0" cy="0" rx="60" ry="12" fill="rgba(0,0,0,0.5)" />
        <ellipse cx="0" cy="-40" rx="48" ry="50" fill="#2a1c0e" stroke="rgba(255,214,130,0.5)" strokeWidth="2.5" />
        <ellipse cx="0" cy="-88" rx="30" ry="10" fill="#0d0805" />
      </g>
      <g transform="translate(330 1460)">
        <ellipse cx="0" cy="0" rx="40" ry="8" fill="rgba(0,0,0,0.5)" />
        <ellipse cx="0" cy="-26" rx="26" ry="30" fill="#7a5a38" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        <path d="M-5 -52 L-3 -70 L13 -70 L11 -52 Z" fill="#7a5a38" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
      </g>
      {/* lantai tanah */}
      <rect x="0" y="1460" width="1080" height="460" fill={floor} />
      <path d="M0 1460 L1080 1460" stroke="rgba(255,196,92,0.3)" strokeWidth="3" />
      {/* meja sembahyang + bunga segar */}
      <g transform="translate(480 1460)">
        <rect x="-140" y="-150" width="280" height="20" fill="#3a2a16" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
        <rect x="-120" y="-130" width="14" height="130" fill="#2a1c0e" />
        <rect x="106" y="-130" width="14" height="130" fill="#2a1c0e" />
        {flowers > 0 && (
          <g>
            <circle cx="-40" cy="-172" r="13" fill="#f2ede0" /><circle cx="0" cy="-180" r="14" fill="#f2ede0" /><circle cx="40" cy="-172" r="13" fill="#f2ede0" />
            <circle cx="-20" cy="-160" r="11" fill="#f2ede0" /><circle cx="20" cy="-160" r="11" fill="#f2ede0" />
            <ellipse cx="0" cy="-168" rx="70" ry="10" fill="rgba(255,236,190,0.14)" />
          </g>
        )}
      </g>
      {/* genangan cahaya pintu terbuka di lantai */}
      <ellipse cx="880" cy="1520" rx="260" ry="60" fill="url(#dapur-door)" opacity="0.55" />
    </svg>
  );
};

/* ---------------- S3: KAMAR WULAN (malam, biru dingin) ----------------
   Kasur tikar + bantal, bukaan JALUSI/lubang angin, kelopak jatuh di
   lantai, cahaya malam kebiruan. BUKAN kamar amber + jendela kotak. */
export const KamarSet: React.FC<{frame: number; petals?: number}> = ({frame, petals = 1}) => {
  const fall = (frame * 1.2) % 300;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <radialGradient id="kamar-moon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(160,190,230,0.30)" />
          <stop offset="100%" stopColor="rgba(160,190,230,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1460" fill="#0a1226" />
      {/* dinding gedek malam (anyaman samar, biru dingin) */}
      <g stroke="rgba(160,190,230,0.10)" strokeWidth="3" fill="none">
        {[160, 320, 480, 640, 800, 960, 1120, 1280].map((y) => (
          <path key={y} d={`M0 ${y} L1080 ${y}`} />
        ))}
      </g>
      {/* lubang angin (deret lubang kecil di atas dinding) */}
      <g fill="rgba(160,190,230,0.28)">
        {[120, 200, 280, 360, 440, 520, 600, 680, 760, 840, 920].map((x) => (
          <circle key={x} cx={x} cy="90" r="10" />
        ))}
      </g>
      {/* jendela JALUSI (bilah horizontal) — cahaya bulan biru masuk */}
      <g transform="translate(820 420)">
        <rect x="0" y="0" width="190" height="300" fill="#05080f" stroke="rgba(160,190,230,0.5)" strokeWidth="3" />
        {[18, 52, 86, 120, 154, 188, 222, 256].map((y) => (
          <rect key={y} x="6" y={y} width="178" height="13" fill="#141c2e" stroke="rgba(160,190,230,0.35)" strokeWidth="1.5" />
        ))}
        <rect x="0" y="0" width="190" height="300" fill="url(#kamar-moon)" opacity="0.5" />
      </g>
      <ellipse cx="915" cy="700" rx="180" ry="120" fill="url(#kamar-moon)" opacity="0.6" />
      {/* kasur tikar + bantal */}
      <g transform="translate(200 1460)">
        <rect x="0" y="-40" width="560" height="40" rx="8" fill="#241c0c" stroke="rgba(160,190,230,0.35)" strokeWidth="2" />
        <g stroke="rgba(160,190,230,0.22)" strokeWidth="2" fill="none">
          <path d="M20 -28 L540 -28 M20 -14 L540 -14" />
          <path d="M80 -40 L80 0 M200 -40 L200 0 M320 -40 L320 0 M440 -40 L440 0" />
        </g>
        <rect x="20" y="-86" width="130" height="46" rx="12" fill="#1c2416" stroke="rgba(160,190,230,0.35)" strokeWidth="2" />
      </g>
      <rect x="0" y="1460" width="1080" height="460" fill="#0a0d18" />
      <path d="M0 1460 L1080 1460" stroke="rgba(160,190,230,0.3)" strokeWidth="3" />
      {/* kelopak kamboja jatuh di lantai (1-2 nyata, putih samar) */}
      {petals > 0 && (
        <g fill="#e8e2d0" opacity="0.9">
          <ellipse cx="420" cy={1500 + (fall % 60)} rx="14" ry="7" transform={`rotate(${fall * 0.4} 420 1520)`} />
          <ellipse cx="620" cy="1560" rx="13" ry="6" transform="rotate(24 620 1560)" />
          <ellipse cx="520" cy="1620" rx="12" ry="6" transform="rotate(-18 520 1620)" />
        </g>
      )}
    </svg>
  );
};

/* ---------------- LAYAR BAYANGAN (Shot 11) ----------------
   Dinding gedek = LAYAR; HANYA bayangan Wulan + bayangan kelopak jatuh
   yang bercerita. Wulan fisik nyaris tak terlihat. */
export const ShadowWall: React.FC<{frame: number}> = ({frame}) => {
  const sway = Math.sin(frame * 0.03) * 6;
  const petalY = 500 + ((frame * 2.4) % 700);
  const petalY2 = 400 + ((frame * 2.0 + 300) % 700);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <rect x="0" y="0" width="1080" height="1460" fill="#0d1428" />
      <g stroke="rgba(160,190,230,0.08)" strokeWidth="3" fill="none">
        {[160, 320, 480, 640, 800, 960, 1120, 1280].map((y) => (
          <path key={y} d={`M0 ${y} L1080 ${y}`} />
        ))}
      </g>
      {/* cahaya bulan biru dari jalusi (kanan) */}
      <g opacity="0.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x="700" y={480 + i * 34} width="380" height="10" fill="rgba(160,190,230,0.14)" />
        ))}
      </g>
      {/* BAYANGAN WULAN di dinding: siluet besar — kepala PROPORSIONAL,
          kepang + pita merah TERBACA, badan + 2 lengan (satu meraih ke
          atas, satu ke bawah), kaki menyatu ke lantai bayangan. */}
      <g transform={`translate(${540 + sway} 980) scale(1.35)`} opacity="0.92">
        {/* kepala (lebih kecil dari v1 — bukan balon) */}
        <circle cx="0" cy="-300" r="42" fill="#02040a" />
        <path d="M-42 -296 C-50 -360 -24 -392 0 -392 C24 -392 50 -360 42 -296 C32 -322 16 -332 0 -332 C-16 -332 -32 -322 -42 -296 Z" fill="#02040a" />
        {/* hidung profil bayangan */}
        <path d="M38 -306 L56 -296 L38 -288 Z" fill="#02040a" />
        {/* kepang bayangan jatuh ke bahu belakang + PITA MERAH besar */}
        <path d="M-40 -310 C-62 -260 -64 -210 -56 -168 L-36 -172 C-42 -218 -40 -268 -32 -306 Z" fill="#02040a" />
        <path d="M-46 -168 L-78 -188 L-70 -156 Z" fill="#a80e26" />
        <path d="M-46 -168 L-14 -188 L-22 -156 Z" fill="#a80e26" />
        <circle cx="-46" cy="-168" r="8" fill="#c8102e" />
        {/* leher + badan membungkuk */}
        <path d="M-14 -262 L-10 -220 L10 -220 L14 -262 Z" fill="#02040a" />
        <path d="M-58 40 C-68 -50 -58 -150 -18 -208 C12 -228 48 -196 58 -130 L64 40 Z" fill="#02040a" />
        {/* lengan kanan meraih ke atas (ke kelopak) */}
        <path d="M38 -180 C88 -230 128 -240 158 -220" stroke="#02040a" strokeWidth="26" strokeLinecap="round" fill="none" />
        <circle cx="160" cy="-220" r="13" fill="#02040a" />
        {/* lengan kiri turun ke bawah */}
        <path d="M-48 -160 C-88 -130 -98 -90 -88 -50" stroke="#02040a" strokeWidth="24" strokeLinecap="round" fill="none" />
        <circle cx="-88" cy="-48" r="12" fill="#02040a" />
        {/* kaki bayangan menyatu ke lantai */}
        <path d="M-58 40 L-58 120 L-20 120 L-16 40 Z" fill="#02040a" />
        <path d="M16 40 L20 120 L58 120 L58 40 Z" fill="#02040a" />
      </g>
      {/* bayangan kelopak jatuh satu-satu (3 ukuran) */}
      <ellipse cx={420 + Math.sin(frame * 0.05) * 20} cy={petalY} rx="26" ry="12" fill="#02040a" opacity="0.9" transform={`rotate(20 ${420} ${petalY})`} />
      <ellipse cx={660 - Math.sin(frame * 0.04) * 18} cy={petalY2} rx="20" ry="10" fill="#02040a" opacity="0.85" transform={`rotate(-24 ${660} ${petalY2})`} />
      <ellipse cx={540 + Math.sin(frame * 0.06) * 14} cy={petalY2 - 220} rx="15" ry="8" fill="#02040a" opacity="0.8" transform={`rotate(12 ${540} ${petalY2 - 220})`} />
      {/* kelopak nyata di lantai (1-2, putih samar) */}
      <ellipse cx="420" cy="1520" rx="14" ry="7" fill="#e8e2d0" opacity="0.85" />
      <ellipse cx="620" cy="1580" rx="13" ry="6" fill="#e8e2d0" opacity="0.8" />
      <rect x="0" y="1460" width="1080" height="460" fill="#080b16" />
      <path d="M0 1460 L1080 1460" stroke="rgba(160,190,230,0.25)" strokeWidth="3" />
    </svg>
  );
};

/* ---------------- S4: SELOKAN BETON ---------------- */
export const SelokanSet: React.FC<{frame: number; flowers?: number}> = ({frame, flowers = 1}) => {
  const flow = (frame * 3) % 120;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="sel-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6a6a72" />
          <stop offset="100%" stopColor="#b0a488" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1460" fill="url(#sel-sky)" />
      {/* jalan desa + pagar bata latar */}
      <g fill="#0a120c">
        <path d="M0 1180 L0 940 L140 860 L260 960 L260 1180 Z" />
        <path d="M820 1180 L820 920 L940 840 L1080 940 L1080 1180 Z" />
      </g>
      <PagarBata y={1120} h={180} />
      {/* selokan beton: dua dinding + air mengalir */}
      <g>
        <rect x="0" y="1300" width="1080" height="160" fill="#3a3a38" />
        <rect x="0" y="1300" width="1080" height="18" fill="#4a4a46" />
        <rect x="0" y="1380" width="1080" height="80" fill="#16242a" />
        {/* riak air mengalir pelan */}
        <g stroke="rgba(200,230,235,0.45)" strokeWidth="3" fill="none">
          <path d={`M${-40 + flow} 1400 Q200 1392 ${440 + flow} 1400 Q680 1408 ${920 + flow} 1400`} />
          <path d={`M${-80 + flow} 1430 Q160 1422 ${400 + flow} 1430 Q640 1438 ${880 + flow} 1430`} opacity="0.7" />
        </g>
        <g stroke="rgba(200,230,235,0.3)" strokeWidth="2" fill="none">
          <path d={`M${-20 + flow} 1415 Q220 1408 ${460 + flow} 1415`} />
        </g>
        {/* bunga putih mengapung lalu hilang (putih di air gelap) */}
        {flowers > 0 && (
          <g transform={`translate(${300 + flow} 1418)`}>
            <circle cx="0" cy="0" r="16" fill="#f2ede0" stroke="rgba(255,214,130,0.8)" strokeWidth="2" />
            <circle cx="0" cy="0" r="6" fill="#e8a83a" />
            <circle cx="70" cy="8" r="13" fill="#f2ede0" opacity="0.9" />
            <circle cx="-70" cy="6" r="12" fill="#f2ede0" opacity="0.8" />
          </g>
        )}
        <rect x="0" y="1460" width="1080" height="14" fill="#2e2e2a" />
      </g>
      {/* tanah + rumput tepi */}
      <rect x="0" y="1474" width="1080" height="446" fill="#1c160c" />
      <g stroke="#0e1a0c" strokeWidth="5" strokeLinecap="round">
        <path d="M120 1474 L110 1420 M160 1474 L170 1424 M200 1474 L190 1422" />
        <path d="M880 1474 L890 1422 M920 1474 L910 1420 M960 1474 L970 1424" />
      </g>
    </svg>
  );
};

/* ---------------- S5: JALAN SETAPAK DESA ---------------- */
export const JalanSet: React.FC<{frame: number; time?: KambojaTime}> = ({frame, time = 'subuh1'}) => {
  const [c1, c2, c3] = SKY[time];
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="jln-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="55%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <radialGradient id="jln-fog" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(232,228,216,0.16)" />
          <stop offset="100%" stopColor="rgba(232,228,216,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1460" fill="url(#jln-sky)" />
      <g fill="#0a120c">
        <path d="M0 1180 L0 900 L120 820 L220 920 L320 840 L420 940 L420 1180 Z" />
      </g>
      <PohonKamboja x={920} y={1460} scale={0.8} mekar={1} frame={frame} />
      <PohonKamboja x={140} y={1460} scale={0.55} mekar={1} frame={frame} />
      <PagarBata y={1180} h={280} />
      {/* jalan tanah sebagai leading line */}
      <path d="M300 1920 L460 1460 L640 1460 L820 1920 Z" fill="#2a1e10" />
      <path d="M460 1460 L640 1460" stroke="rgba(255,196,92,0.3)" strokeWidth="3" />
      <g stroke="rgba(255,196,92,0.18)" strokeWidth="2" fill="none">
        <path d="M420 1700 L700 1700 M380 1850 L740 1850" />
      </g>
      <path d="M0 1460 L0 1920 L1080 1920 L1080 1460 C900 1436 760 1470 620 1450 C480 1432 340 1470 200 1450 C120 1440 60 1452 0 1460 Z" fill="#120d06" />
      <ellipse cx="540" cy="1400" rx="420" ry="100" fill="url(#jln-fog)" />
    </svg>
  );
};

/* ---------------- HITUNGAN 10 vs 11 (Shot 15, ECU keranjang) ----------------
   11 kuntum tersusun rapi di keranjang, dihitung satu-satu; kuntum
   ke-11 terpisah sedikit + bernomor — angka HARUS TERLIHAT di frame. */
export const KuntumCount: React.FC<{frame: number; countTo?: number}> = ({frame, countTo = 11}) => {
  const cells: [number, number][] = [
    [300, 700], [460, 700], [620, 700], [780, 700],
    [300, 900], [460, 900], [620, 900], [780, 900],
    [380, 1100], [540, 1100], [700, 1100],
  ];
  const prog = Math.min(11, Math.floor(((frame - 2155) / 18)) + 1);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <radialGradient id="cnt-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,236,190,0.16)" />
          <stop offset="100%" stopColor="rgba(255,236,190,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="#241708" />
      <ellipse cx="540" cy="920" rx="480" ry="460" fill="url(#cnt-glow)" />
      {/* anyaman keranjang sebagai bingkai */}
      <ellipse cx="540" cy="920" rx="460" ry="420" fill="none" stroke="rgba(255,214,130,0.55)" strokeWidth="10" />
      <ellipse cx="540" cy="920" rx="420" ry="380" fill="none" stroke="rgba(255,214,130,0.3)" strokeWidth="4" />
      <g stroke="rgba(255,214,130,0.25)" strokeWidth="3" fill="none">
        <path d="M120 920 L960 920 M540 500 L540 1340" />
        <path d="M220 620 L860 1220 M860 620 L220 1220" />
      </g>
      {cells.map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx} ${cy})`}>
          <g fill="#f2ede0" stroke="rgba(255,214,130,0.85)" strokeWidth="2.5">
            <ellipse cx="0" cy="-24" rx="13" ry="23" />
            <ellipse cx="23" cy="-7" rx="22" ry="13" transform="rotate(72 23 -7)" />
            <ellipse cx="14" cy="18" rx="22" ry="13" transform="rotate(144 14 18)" />
            <ellipse cx="-14" cy="18" rx="22" ry="13" transform="rotate(-144 -14 18)" />
            <ellipse cx="-23" cy="-7" rx="22" ry="13" transform="rotate(-72 -23 -7)" />
          </g>
          <circle cx="0" cy="0" r="9" fill="#e8a83a" />
          {/* nomor hitung di bawah tiap kuntum */}
          <text x="0" y="62" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="34" fill={i + 1 <= prog ? '#FFD600' : 'rgba(255,255,255,0.55)'}>{i + 1}</text>
          {i === 10 && (
            <circle cx="0" cy="0" r="52" fill="none" stroke="#FFD600" strokeWidth="4" strokeDasharray="8 6" />
          )}
        </g>
      ))}
      {/* jari menunjuk kuntum yang sedang dihitung */}
      <g transform={`translate(${cells[Math.min(prog - 1, 10)][0] + 70} ${cells[Math.min(prog - 1, 10)][1] - 46})`}>
        <path d="M0 0 L46 -34" stroke={INK} strokeWidth="18" strokeLinecap="round" />
        <path d="M0 0 L46 -34" stroke="rgba(255,214,130,0.75)" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cx="50" cy="-38" r="12" fill={INK} stroke="rgba(255,214,130,0.8)" strokeWidth="3" />
      </g>
    </svg>
  );
};
