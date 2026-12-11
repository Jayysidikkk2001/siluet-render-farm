import React from 'react';
import {LampG} from './atmosphere';
import {INK} from './characters/rig';

/* ---------------- set SENDANG ----------------
   Koordinat SVG 1080x1920, garis batu tepi sendang y=1460 (DIKUNCI).
   Panel LAYAR AIR x=180-900, y=1080-1460 (tengah-bawah frame) — air
   adalah LAYAR cerita (R79): bayangan Bimo mandi terbaca DI DALAMNYA.
   Air terjun latar kiri x=0-260. Jalan setapak masuk dari kanan.
   R65: SEMUA glow/kabut = radial gradient memudar — JANGAN elips fill
   seragam bertepi keras. TANPA bulan merah besar — bulan hanya kecil
   pucat samar di balik kabut (moonShow), atau tidak tampil. */

export type SendangTime = 'senja' | 'malam' | 'subuh';

const SKY: Record<SendangTime, [string, string, string]> = {
  senja: ['#4a2a5e', '#8a4a72', '#e8823a'],
  malam: ['#02040a', '#071018', '#0d2226'],
  subuh: ['#5a7ba6', '#9ab4cc', '#d8d5c6'],
};

/* Bayangan kontak lembut di tanah/batu (HTML div, radial-gradient). */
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

/* Kabut tebal di atas air — radial gradient memudar (R65). */
export const FogWater: React.FC<{frame: number; x?: number; y?: number; w?: number; h?: number; opacity?: number}> = ({frame, x = 540, y = 1180, w = 1100, h = 420, opacity = 0.6}) => {
  const drift = Math.sin(frame * 0.008) * 26;
  return (
    <div style={{position: 'absolute', left: x - w / 2 + drift, top: y - h / 2, width: w, height: h, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(220,225,232,0.20) 0%, rgba(220,225,232,0) 70%)', opacity, filter: 'blur(16px)', pointerEvents: 'none'}} />
  );
};

/* ---------------- SENDANG SET (S1/S3/S4) ---------------- */
export const SendangSet: React.FC<{frame: number; time?: SendangTime; fog?: number; moonShow?: number}> = ({frame, time = 'senja', fog = 0.6, moonShow = 0}) => {
  const [c1, c2, c3] = SKY[time];
  const ripple1 = Math.sin(frame * 0.05) * 8;
  const ripple2 = Math.sin(frame * 0.05 + 2.1) * 10;
  const fall = (frame * 6) % 90;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="sendang-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="55%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <linearGradient id="sendang-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={time === 'subuh' ? '#2a4a58' : '#0e2a22'} />
          <stop offset="60%" stopColor={time === 'subuh' ? '#1c3642' : '#081a14'} />
          <stop offset="100%" stopColor={time === 'subuh' ? '#12242e' : '#04100c'} />
        </linearGradient>
        <radialGradient id="sendang-horizon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={time === 'senja' ? 'rgba(245,166,35,0.18)' : time === 'subuh' ? 'rgba(216,213,198,0.16)' : 'rgba(255,196,92,0.10)'} />
          <stop offset="100%" stopColor="rgba(255,196,92,0)" />
        </radialGradient>
        <radialGradient id="fog-white" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(220,225,232,0.22)" />
          <stop offset="70%" stopColor="rgba(220,225,232,0.05)" />
          <stop offset="100%" stopColor="rgba(220,225,232,0)" />
        </radialGradient>
      </defs>
      {/* langit */}
      <rect x="0" y="0" width="1080" height="1180" fill="url(#sendang-sky)" />
      <ellipse cx="540" cy="1020" rx="620" ry="260" fill="url(#sendang-horizon)" />
      {/* bulan KECIL pucat samar di balik kabut — BUKAN bulan merah besar (R79) */}
      {moonShow > 0 && (
        <g opacity={moonShow * 0.5}>
          <circle cx="860" cy="240" r="30" fill="#e8e4d8" />
          <circle cx="860" cy="240" r="52" fill="url(#fog-white)" />
        </g>
      )}
      {/* pepohonan + rumpun bambu di tepi jauh */}
      <g fill="#0a120c">
        <path d="M0 1080 L0 760 L60 700 L110 780 L150 720 L210 800 L260 740 L300 820 L300 1080 Z" />
        <path d="M780 1080 L780 800 L830 720 L880 800 L920 730 L970 810 L1020 740 L1080 820 L1080 1080 Z" />
      </g>
      {/* bambu ramping di kanan jauh */}
      <g stroke="#0a120c" strokeWidth="7" strokeLinecap="round">
        <path d="M840 1080 L850 760" />
        <path d="M880 1080 L872 780" />
        <path d="M920 1080 L932 800" />
      </g>
      {/* AIR TERJUN kecil di latar kiri */}
      <g>
        <path d="M30 1080 L30 560 L250 560 L250 1080 Z" fill="#1a2f2a" />
        <g stroke="rgba(220,235,225,0.55)" strokeWidth="5" strokeLinecap="round">
          <path d={`M70 560 L66 ${640 + fall} M110 560 L112 ${680 + fall} M150 560 L146 ${620 + fall} M190 560 L194 ${660 + fall} M225 560 L222 ${640 + fall}`} />
        </g>
        <g stroke="rgba(220,235,225,0.45)" strokeWidth="8" strokeLinecap="round">
          <path d="M90 560 L88 900 M170 560 L172 920 M210 560 L208 880" />
        </g>
        <g stroke="rgba(235,245,238,0.35)" strokeWidth="3" strokeLinecap="round">
          <path d="M52 560 L50 760 M130 560 L132 820 M205 560 L202 780" />
        </g>
        {/* buih di kaki air terjun */}
        <ellipse cx="140" cy="1075" rx="130" ry="26" fill="rgba(220,235,225,0.28)" />
        <ellipse cx="140" cy="1085" rx="90" ry="16" fill="rgba(220,235,225,0.18)" />
      </g>
      {/* batu-batu tepi jauh */}
      <g fill="#131a12">
        <ellipse cx="330" cy="1090" rx="120" ry="34" />
        <ellipse cx="620" cy="1100" rx="150" ry="30" />
        <ellipse cx="980" cy="1095" rx="110" ry="30" />
      </g>
      {/* PERMUKAAN AIR — kolam sendang */}
      <rect x="0" y="1080" width="1080" height="380" fill="url(#sendang-water)" />
      {/* riak amber di air (garis melengkung, bergerak pelan) */}
      <g stroke="rgba(255,196,92,0.35)" strokeWidth="3" fill="none">
        <path d={`M240 ${1180 + ripple1} Q420 ${1168 + ripple1} 600 ${1180 + ripple1} Q780 ${1192 + ripple1} 900 ${1180 + ripple1}`} />
        <path d={`M180 ${1290 + ripple2} Q400 ${1278 + ripple2} 640 ${1290 + ripple2} Q840 ${1302 + ripple2} 960 ${1290 + ripple2}`} opacity="0.7" />
        <path d={`M300 ${1400 - ripple1} Q520 ${1388 - ripple1} 760 ${1400 - ripple1}`} opacity="0.5" />
      </g>
      <g stroke="rgba(220,235,225,0.28)" strokeWidth="2.5" fill="none">
        <path d={`M120 ${1230 - ripple2} Q360 ${1220 - ripple2} 600 ${1230 - ripple2}`} />
        <path d={`M420 ${1350 + ripple1} Q660 ${1340 + ripple1} 900 ${1350 + ripple1}`} opacity="0.6" />
      </g>
      {/* pantulan senja di air */}
      {time === 'senja' && <ellipse cx="540" cy="1180" rx="420" ry="60" fill="rgba(245,166,35,0.06)" />}
      {time === 'subuh' && <ellipse cx="540" cy="1180" rx="420" ry="60" fill="rgba(216,213,198,0.07)" />}
      {/* kabut tebal di atas air (R65: radial, bukan elips keras) */}
      <g opacity={fog}>
        <ellipse cx={420 + Math.sin(frame * 0.008) * 24} cy="1120" rx="420" ry="120" fill="url(#fog-white)" />
        <ellipse cx={760 - Math.sin(frame * 0.006) * 20} cy="1180" rx="380" ry="100" fill="url(#fog-white)" />
        <ellipse cx="540" cy="1080" rx="520" ry="90" fill="url(#fog-white)" />
      </g>
      {/* batu-batu tepi dekat (foreground bawah) */}
      <g fill="#0d120c">
        <path d="M0 1460 L0 1920 L1080 1920 L1080 1460 C900 1430 760 1470 620 1450 C480 1430 340 1470 200 1450 C120 1440 60 1450 0 1460 Z" />
        <ellipse cx="180" cy="1470" rx="130" ry="26" fill="#141c12" />
        <ellipse cx="820" cy="1465" rx="150" ry="28" fill="#141c12" />
      </g>
      {/* garis tepi air (batu basah mengilap) */}
      <path d="M0 1460 C300 1444 760 1472 1080 1458" stroke="rgba(255,196,92,0.30)" strokeWidth="3" fill="none" />
    </svg>
  );
};

/* ---------------- LAYAR AIR (dimensi R79) ----------------
   Panel air x=180-900, y=1080-1460. Di dalamnya: bayangan Bimo mandi
   (siluet gelap, tanpa muka). withSelendang = reveal baris 22 (SATU
   threshold di Video.tsx, R69). glow 0..1 = petak air menyala pucat
   amber-putih di reveal. Bimo TIDAK PERNAH menutupi panel ini (R70). */
export const WaterScreen: React.FC<{frame: number; glow?: number; withSelendang?: boolean; x?: number; y?: number; w?: number; h?: number}> = ({frame, glow = 0, withSelendang = false, x = 180, y = 1080, w = 720, h = 380}) => {
  const bob = Math.sin(frame * 0.06) * 4;
  const sway = Math.sin(frame * 0.04) * 3;
  const cx = x + w / 2;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <radialGradient id="screen-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,236,190,0.55)" />
          <stop offset="55%" stopColor="rgba(255,214,130,0.22)" />
          <stop offset="100%" stopColor="rgba(255,214,130,0)" />
        </radialGradient>
      </defs>
      {/* panel air layar — tepi amber SANGAT tipis supaya terbaca sebagai LAYAR tanpa jadi bingkai kaca */}
      <rect x={x} y={y} width={w} height={h} rx="26" fill="rgba(6,20,16,0.45)" stroke="rgba(255,196,92,0.18)" strokeWidth="2" />
      {glow > 0 && <ellipse cx={cx} cy={y + h / 2} rx={w * 0.48} ry={h * 0.55} fill="url(#screen-glow)" opacity={glow} />}
      {/* riak di dalam layar */}
      <g stroke="rgba(255,196,92,0.4)" strokeWidth="2.5" fill="none">
        <path d={`M${x + 60} ${y + 300} Q${cx} ${y + 288} ${x + w - 60} ${y + 300}`} />
        <path d={`M${x + 120} ${y + 340} Q${cx} ${y + 330} ${x + w - 120} ${y + 340}`} opacity="0.6" />
      </g>
      {/* BAYANGAN BIMO mandi di air — siluet gelap, membungkuk, tanpa muka */}
      <g transform={`translate(${cx + sway} ${y + 190 + bob})`}>
        {/* kepala menunduk (tanpa muka) */}
        <circle cx="0" cy="-58" r="26" fill="#020604" />
        {/* badan membungkuk */}
        <path d="M-34 40 C-40 -10 -30 -44 -8 -48 C18 -50 34 -24 34 10 L30 66 L-30 66 Z" fill="#020604" />
        {/* lengan mengusap badan */}
        <path d="M-28 -10 C-52 6 -58 30 -50 52" stroke="#020604" strokeWidth="16" strokeLinecap="round" fill="none" />
        <path d="M28 -6 C48 8 52 30 44 50" stroke="#020604" strokeWidth="16" strokeLinecap="round" fill="none" />
        {/* riak di sekeliling badan */}
        <ellipse cx="0" cy="72" rx="72" ry="12" fill="none" stroke="rgba(255,214,130,0.5)" strokeWidth="2.5" />
        <ellipse cx="0" cy="86" rx="96" ry="12" fill="none" stroke="rgba(255,214,130,0.3)" strokeWidth="2" />
        {/* SELENDANG PUTIH dipakai bayangan (reveal) */}
        {withSelendang && (
          <g>
            <path d="M-34 -30 C-10 -44 22 -42 36 -24 L30 6 C10 -8 -14 -10 -30 2 Z" fill="#f2ede0" stroke="rgba(255,214,130,0.8)" strokeWidth="2" />
            <path d="M-30 0 C-38 22 -36 44 -28 62 L-12 60 C-20 40 -20 20 -14 2 Z" fill="#f2ede0" stroke="rgba(255,214,130,0.7)" strokeWidth="2" />
            <path d="M28 -2 C36 20 34 44 26 62 L12 60 C18 40 18 18 12 0 Z" fill="#f2ede0" stroke="rgba(255,214,130,0.7)" strokeWidth="2" />
          </g>
        )}
      </g>
    </svg>
  );
};

/* ---------------- PEREMPUAN SENDANG (tak pernah jelas) ----------------
   Siluet putih jauh di ujung sendang kiri; wajah TERTUTUP kabut/rambut.
   Hanya S07–S08. */
export const PerempuanSendang: React.FC<{frame: number; x?: number; y?: number; scale?: number}> = ({frame, x = 150, y = 1460, scale = 1}) => {
  const sway = Math.sin(frame * 0.03) * 3;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <g transform={`translate(${x} ${y}) scale(${scale}) translate(${sway} 0)`}>
        {/* gaun putih panjang (siluet jauh, samar) */}
        <path d="M-34 0 C-40 -90 -34 -170 -16 -210 L16 -210 C34 -170 40 -90 34 0 Z" fill="rgba(232,228,216,0.92)" />
        {/* rambut panjang menutupi wajah */}
        <path d="M-22 -210 C-30 -250 -18 -276 0 -276 C18 -276 30 -250 22 -210 C14 -228 -14 -228 -22 -210 Z" fill="rgba(232,228,216,0.92)" />
        {/* lengan di sisi badan */}
        <path d="M-34 -190 C-48 -160 -48 -120 -40 -90" stroke="rgba(232,228,216,0.9)" strokeWidth="12" strokeLinecap="round" fill="none" />
        <path d="M34 -190 C48 -160 48 -120 40 -90" stroke="rgba(232,228,216,0.9)" strokeWidth="12" strokeLinecap="round" fill="none" />
        {/* kabut menutupi kepala/wajah — wajah TIDAK PERNAH terbaca */}
        <ellipse cx="0" cy="-238" rx="52" ry="40" fill="rgba(220,225,232,0.75)" />
        <ellipse cx="0" cy="-210" rx="70" ry="30" fill="rgba(220,225,232,0.45)" />
      </g>
    </svg>
  );
};

/* ---------------- SELENDANG PUTIH DI ATAS BATU (S09) ---------------- */
export const SelendangOnStone: React.FC<{frame: number; x?: number; y?: number}> = ({frame, x = 700, y = 1460}) => {
  const wave = Math.sin(frame * 0.04) * 3;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <g transform={`translate(${x} ${y})`}>
        {/* batu tempat selendang */}
        <ellipse cx="100" cy="0" rx="150" ry="30" fill="#141c12" />
        <ellipse cx="100" cy="-8" rx="120" ry="22" fill="#1a2416" />
        {/* selendang putih BESAR terang — KAIN TERLIPAT di atas batu:
            tumpukan lipatan persegi-panjang + satu sudut terangkat +
            ujung menjuntai ke sisi batu. Bentuk lipatan terbaca kain,
            bukan batu/bantal. */}
        <g transform={`translate(0 ${wave})`}>
          {/* ujung menjuntai ke sisi batu (di belakang tumpukan) */}
          <path d="M150 -60 L196 -52 L188 34 C186 46 174 48 168 38 L158 -30 Z" fill="#e6dfcc" stroke="rgba(255,214,130,0.7)" strokeWidth="2" />
          {/* tumpukan lipatan utama */}
          <path d="M-24 -96 L168 -100 L188 -78 L184 -34 L-28 -30 L-40 -70 Z" fill="#f2ede0" stroke="rgba(255,214,130,0.9)" strokeWidth="3" />
          {/* garis lipatan berlapis */}
          <path d="M-30 -78 L176 -82" stroke="rgba(180,150,90,0.6)" strokeWidth="2.5" fill="none" />
          <path d="M-30 -60 L182 -64" stroke="rgba(180,150,90,0.5)" strokeWidth="2.5" fill="none" />
          <path d="M-28 -44 L184 -48" stroke="rgba(180,150,90,0.4)" strokeWidth="2" fill="none" />
          {/* sudut kiri terangkat (flap segitiga) */}
          <path d="M-24 -96 L-52 -132 L-6 -108 Z" fill="#f7f2e4" stroke="rgba(255,214,130,0.9)" strokeWidth="2.5" />
          <path d="M-40 -116 L-18 -102" stroke="rgba(180,150,90,0.5)" strokeWidth="2" fill="none" />
          {/* bayangan bawah tumpukan */}
          <path d="M-28 -30 L184 -34" stroke="rgba(120,100,60,0.4)" strokeWidth="3" fill="none" />
        </g>
        {/* glow lembut di bawah selendang (subjek paling terang) */}
        <ellipse cx="100" cy="-30" rx="130" ry="50" fill="rgba(255,236,190,0.10)" />
      </g>
    </svg>
  );
};

/* ---------------- SELENDANG MENGAMBANG DI AIR (S18+) ---------------- */
export const SelendangDiAir: React.FC<{frame: number; x?: number; y?: number}> = ({frame, x = 620, y = 1330}) => {
  const bob = Math.sin(frame * 0.05) * 4;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <g transform={`translate(${x} ${y + bob})`}>
        {/* kain mengambang: bentuk memanjang + ujung menjuntai, bukan oval */}
        <path d="M-10 -6 C50 -22 130 -18 172 2 C188 12 184 34 158 42 L140 62 C134 70 124 66 122 56 L112 34 C70 44 20 42 -8 28 C-26 20 -28 4 -10 -6 Z" fill="#f2ede0" stroke="rgba(255,214,130,0.85)" strokeWidth="2.5" />
        <path d="M16 8 C60 14 120 14 156 6" stroke="rgba(180,150,90,0.5)" strokeWidth="2" fill="none" />
        <path d="M8 26 C50 32 110 32 150 22" stroke="rgba(180,150,90,0.4)" strokeWidth="2" fill="none" />
        <path d="M122 34 C128 44 130 54 128 62" stroke="rgba(180,150,90,0.45)" strokeWidth="2" fill="none" />
        <ellipse cx="85" cy="26" rx="110" ry="14" fill="none" stroke="rgba(255,214,130,0.45)" strokeWidth="2" />
      </g>
    </svg>
  );
};

/* ---------------- LENTERA DI ATAS BATU (S01–S10, S14–S23) ---------------- */
export const LenteraBatu: React.FC<{frame: number; x?: number; y?: number; dim?: number}> = ({frame, x = 880, y = 1460, dim = 0}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    <g transform={`translate(${x} ${y})`}>
      {/* batu tatakan lentera */}
      <ellipse cx="0" cy="0" rx="70" ry="16" fill="#141c12" />
      <ellipse cx="0" cy="-6" rx="52" ry="12" fill="#1a2416" />
      <g transform="translate(0 -16)">
        <LampG frame={frame} dim={dim} ground={16} />
      </g>
    </g>
  </svg>
);

/* ---------------- KENDI DI TANAH (S20–S21) ---------------- */
export const KendiDiTanah: React.FC<{x?: number; y?: number; tipped?: number}> = ({x = 620, y = 1460, tipped = 0}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    <g transform={`translate(${x} ${y}) rotate(${tipped * 68})`}>
      <ellipse cx="0" cy="0" rx="34" ry="8" fill="rgba(0,0,0,0.5)" />
      <ellipse cx="0" cy="-34" rx="30" ry="36" fill="#7a5a38" stroke="rgba(255,214,130,0.7)" strokeWidth="2.5" />
      <path d="M-6 -66 L-4 -92 L14 -92 L12 -66 Z" fill="#7a5a38" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
      <ellipse cx="5" cy="-92" rx="10" ry="4" fill="#4a3418" />
      <path d="M-28 -44 C-44 -34 -42 -12 -26 -4" stroke="#7a5a38" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M-20 -30 C0 -20 20 -22 26 -34" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" fill="none" />
    </g>
  </svg>
);

/* ---------------- GAYUNG DI BATU (S20 akhir) ---------------- */
export const GayungDiBatu: React.FC<{x?: number; y?: number}> = ({x = 780, y = 1460}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="0" rx="60" ry="12" fill="#141c12" />
      <path d="M-30 -6 L30 -14" stroke="#8a6a35" strokeWidth="8" strokeLinecap="round" />
      <path d="M-46 -4 A20 18 0 0 0 -12 0 L-16 14 A22 20 0 0 1 -48 10 Z" fill="#a8845a" stroke="rgba(255,214,130,0.7)" strokeWidth="2" />
      <ellipse cx="-30" cy="-4" rx="15" ry="5" fill="#c9a06a" />
    </g>
  </svg>
);

/* ---------------- GENANGAN AIR KENDI DI TANAH (S21) ---------------- */
export const GenanganAir: React.FC<{frame: number; p?: number; x?: number; y?: number}> = ({frame, p = 1, x = 510, y = 1430}) => {
  const flow = Math.sin(frame * 0.09) * 4;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <g opacity={p}>
        <ellipse cx={x} cy={y} rx={150} ry={22} fill="rgba(120,160,170,0.30)" />
        <ellipse cx={x} cy={y} rx={100} ry={14} fill="rgba(160,200,210,0.25)" />
        <path d={`M${x - 140} ${y} Q${x} ${y - 10 + flow} ${x + 140} ${y}`} stroke="rgba(200,230,235,0.5)" strokeWidth="2.5" fill="none" />
        <path d={`M${x - 100} ${y + 8} Q${x} ${y - 2 - flow} ${x + 100} ${y + 8}`} stroke="rgba(200,230,235,0.35)" strokeWidth="2" fill="none" />
      </g>
    </svg>
  );
};

/* ---------------- TERAS TERBUKA RUMAH BIMO (S2) ----------------
   TANPA dinding, TANPA pintu kayu, TANPA jendela kotak — R80.
   Lantai tanah dipadatkan + tikar pandan; tiang bambu; lampu gantung
   bambu dari atas; latar jalan setapak berkabut + rumpun bambu. */
export const TerasSet: React.FC<{frame: number; fog?: number; lampSway?: number}> = ({frame, fog = 0.4, lampSway = 1}) => {
  const sway = Math.sin(frame * 0.03) * 4 * lampSway;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="teras-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#02040a" />
          <stop offset="100%" stopColor="#0a1420" />
        </linearGradient>
        <radialGradient id="lamp-pool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,200,100,0.34)" />
          <stop offset="60%" stopColor="rgba(255,180,70,0.10)" />
          <stop offset="100%" stopColor="rgba(255,180,70,0)" />
        </radialGradient>
        <radialGradient id="teras-fog" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(200,215,230,0.16)" />
          <stop offset="100%" stopColor="rgba(200,215,230,0)" />
        </radialGradient>
      </defs>
      {/* langit malam + latar jalan setapak berkabut */}
      <rect x="0" y="0" width="1080" height="1460" fill="url(#teras-sky)" />
      {/* rumpun bambu latar kiri + kanan */}
      <g stroke="#0a120c" strokeWidth="8" strokeLinecap="round">
        <path d="M60 1460 L80 900 M110 1460 L100 940 M160 1460 L172 980" />
        <path d="M920 1460 L900 920 M970 1460 L980 960 M1020 1460 L1008 1000" />
      </g>
      <g fill="#0a120c">
        <path d="M0 1460 L0 1150 L220 1150 L220 1460 Z" opacity="0.85" />
        <path d="M860 1460 L860 1150 L1080 1150 L1080 1460 Z" opacity="0.85" />
      </g>
      {/* jalan setapak berkabut di latar tengah (di antara tiang) */}
      <path d="M420 1460 L480 1150 L600 1150 L660 1460 Z" fill="#131a12" />
      <g opacity={fog}>
        <ellipse cx="540" cy="1250" rx="300" ry="80" fill="url(#teras-fog)" />
        <ellipse cx="540" cy="1150" rx="380" ry="70" fill="url(#teras-fog)" />
      </g>
      {/* lantai tanah dipadatkan */}
      <rect x="0" y="1460" width="1080" height="460" fill="#1d1710" />
      <path d="M0 1460 L1080 1460" stroke="rgba(255,196,92,0.25)" strokeWidth="3" />
      {/* tikar pandan */}
      <g>
        <rect x="300" y="1500" width="480" height="240" rx="10" fill="#241c0c" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" />
        <g stroke="rgba(255,214,130,0.25)" strokeWidth="2">
          <path d="M320 1540 L760 1540 M320 1590 L760 1590 M320 1640 L760 1640 M320 1690 L760 1690" />
          <path d="M380 1500 L380 1740 M480 1500 L480 1740 M580 1500 L580 1740 M680 1500 L680 1740" />
        </g>
      </g>
      {/* genangan cahaya lampu di lantai (subjek: lantai terang kosong) */}
      <ellipse cx="540" cy="1470" rx="300" ry="70" fill="url(#lamp-pool)" />
      {/* tiang bambu kiri + kanan */}
      <g>
        <rect x="96" y="420" width="26" height="1040" fill="#1c1206" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
        <rect x="958" y="420" width="26" height="1040" fill="#1c1206" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
        <path d="M96 600 L122 600 M96 820 L122 820 M96 1040 L122 1040 M958 600 L984 600 M958 820 L984 820 M958 1040 L984 1040" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
        {/* balok atas (tanpa plafon — teras terbuka) */}
        <rect x="96" y="420" width="888" height="22" fill="#1c1206" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
      </g>
      {/* LAMPU GANTUNG BAMBU — digantung di balok atas, di atas kepala Bimo */}
      <g transform={`translate(${540 + sway} 442) scale(1.3)`}>
        <path d="M0 0 L0 120" stroke="#2a1c08" strokeWidth="6" />
        <circle cx="0" cy="150" r="120" fill="url(#lamp-pool)" opacity="0.9" />
        <ellipse cx="0" cy="132" rx="34" ry="24" fill={INK} stroke="rgba(255,214,130,0.7)" strokeWidth="2.5" />
        <rect x="-8" y="104" width="30" height="20" rx="4" fill={INK} stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        <ellipse cx="7" cy="96" rx="8" ry="13" fill="#ffe9a8" />
        <ellipse cx="7" cy="98" rx="4" ry="7" fill="#fffbe8" />
        <path d="M-24 128 A16 16 0 0 1 -24 148" stroke={INK} strokeWidth="6" fill="none" />
      </g>
    </svg>
  );
};
