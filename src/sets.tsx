import React from 'react';

/* ---------------- set bersama: KUBURAN / BERANDA / INTERIOR / GANG ----------------
   Koordinat SVG 1080x1920, garis lantai y=1460 (DIKUNCI, R06).
   Geometri DIKUNCI: nisan Karmin x=180, Sarta x=820; NISAN BARU
   x=440-640 y=1150-1460 (posisi TETAP Shot 19-25); pohon kamboja kiri;
   pagar bambu rendah; jalan tanah dari kanan bawah. Bulan merah GELAP
   (#7d1109, R49). R65: SEMUA glow/kabut = radial gradient memudar —
   JANGAN elips fill seragam bertepi keras. */

export type KuburTime = 'magrib' | 'malam' | 'pagi';

const SKY: Record<KuburTime, [string, string, string]> = {
  magrib: ['#c96a2e', '#8a4a22', '#3a2412'],
  malam: ['#04060e', '#070a1c', '#0d0f1e'],
  pagi: ['#7a9cc6', '#a8bdd4', '#d8d5c6'],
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

/* Kabut di lantai — radial gradient memudar (R65). */
export const FogBank: React.FC<{frame: number; x?: number; y?: number; w?: number; h?: number; opacity?: number}> = ({frame, x = 540, y = 1500, w = 900, h = 260, opacity = 0.5}) => {
  const drift = Math.sin(frame * 0.008) * 24;
  return (
    <div style={{position: 'absolute', left: x - w / 2 + drift, top: y - h / 2, width: w, height: h, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(200,215,230,0.16) 0%, rgba(200,215,230,0) 70%)', opacity, filter: 'blur(14px)', pointerEvents: 'none'}} />
  );
};

/* ---------------- NISAN TUA (posisi DIKUNCI antar shot kuburan) ---------------- */
const NisanTua: React.FC<{x: number; y: number; w: number; h: number; name?: string; dim?: number}> = ({x, y, w, h, name, dim = 1}) => (
  <g transform={`translate(${x} ${y})`} opacity={dim}>
    <ellipse cx={w / 2} cy={h} rx={w * 0.75} ry="12" fill="#2e2010" />
    <path d={`M0 ${h} L0 ${w * 0.35} A${w / 2} ${w / 2} 0 0 1 ${w} ${w * 0.35} L${w} ${h} Z`} fill="#1c1408" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
    {name && (
      <text x={w / 2} y={h * 0.55} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={700} fontSize={Math.max(14, w * 0.16)} letterSpacing="2" fill="rgba(232,220,200,0.55)">{name}</text>
    )}
  </g>
);

/* ---------------- POHON KAMBOJA (kiri frame kuburan) ---------------- */
const Kamboja: React.FC<{frame: number; x?: number; y?: number; scale?: number}> = ({frame, x = 60, y = 1460, scale = 1}) => {
  const sway = Math.sin(frame * 0.02) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M40 0 L30 -260 L44 -300 L58 -260 L70 -40 Z" fill="#120c05" stroke="rgba(255,214,130,0.3)" strokeWidth="2" />
      <path d="M38 -240 L-30 -330 M44 -260 L110 -350 M40 -200 L120 -260" stroke="#120c05" strokeWidth="14" strokeLinecap="round" fill="none" />
      <path d="M38 -240 L-30 -330 M44 -260 L110 -350" stroke="rgba(255,214,130,0.25)" strokeWidth="2" fill="none" />
      {[[ -28, -336], [112, -356], [118, -266], [60, -300]].map(([px, py], i) => (
        <g key={i} transform={`translate(${px + sway * (i % 2 ? 1 : -1)} ${py})`}>
          <circle cx="0" cy="0" r="9" fill="#e8ddc0" opacity="0.85" />
          <circle cx="-8" cy="4" r="6" fill="#e8b4d0" opacity="0.8" />
          <circle cx="8" cy="4" r="6" fill="#f2ead0" opacity="0.8" />
        </g>
      ))}
      {[0, 1].map((i) => {
        const fall = ((frame * (0.6 + i * 0.3) + i * 400) % 900);
        return (
          <ellipse key={i} cx={140 + i * 60 + Math.sin(frame * 0.03 + i) * 20} cy={-420 + fall} rx="7" ry="4" fill="#e8ddc0" opacity="0.7" transform={`rotate(${frame * 0.4 + i * 40} ${140 + i * 60} ${-420 + fall})`} />
        );
      })}
    </g>
  );
};

/* ---------------- PAGAR BAMBU RENDAH ---------------- */
const PagarBambu: React.FC<{x?: number; y?: number; w?: number}> = ({x = 0, y = 1380, w = 1080}) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({length: Math.floor(w / 64)}, (_, i) => (
      <g key={i} transform={`translate(${i * 64 + 12} 0)`}>
        <rect x="0" y="0" width="10" height="80" rx="4" fill="#241708" stroke="rgba(255,214,130,0.35)" strokeWidth="1.5" />
        <path d="M0 26 L10 26 M0 54 L10 54" stroke="rgba(255,214,130,0.3)" strokeWidth="1.5" />
      </g>
    ))}
    <rect x="0" y="20" width={w} height="8" fill="#2e2010" />
    <rect x="0" y="52" width={w} height="8" fill="#2e2010" />
  </g>
);

/* ---------------- KUBURAN TUA (set utama) ---------------- */
export const KuburanSet: React.FC<{frame: number; time?: KuburTime; fog?: number; moonShow?: number; showNew?: boolean; newForm?: 'A' | 'B'}> = ({frame, time = 'malam', fog = 0.5, moonShow = 1, showNew = false, newForm = 'A'}) => {
  const [c0, c1, c2] = SKY[time];
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="kb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c0} /><stop offset="55%" stopColor={c1} /><stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id="kb-moonglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(125,17,9,0.55)" /><stop offset="55%" stopColor="rgba(125,17,9,0.18)" /><stop offset="100%" stopColor="rgba(125,17,9,0)" />
        </radialGradient>
        <radialGradient id="kb-lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.55)" /><stop offset="45%" stopColor="rgba(255,180,70,0.20)" /><stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <radialGradient id="kb-lampglow-ground" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,200,100,0.30)" /><stop offset="60%" stopColor="rgba(255,180,70,0.10)" /><stop offset="100%" stopColor="rgba(255,180,70,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1460" fill="url(#kb-sky)" />
      <g opacity={moonShow}>
        <circle cx="540" cy="330" r="260" fill="url(#kb-moonglow)" />
        <circle cx="540" cy="330" r="150" fill="#7d1109" />
        <circle cx="490" cy="290" r="22" fill="rgba(0,0,0,0.35)" />
        <circle cx="590" cy="370" r="16" fill="rgba(0,0,0,0.3)" />
        <circle cx="560" cy="260" r="12" fill="rgba(0,0,0,0.28)" />
      </g>
      {time === 'magrib' && <rect x="0" y="1180" width="1080" height="280" fill="rgba(201,106,46,0.18)" />}
      <NisanTua x={60} y={1180} w={110} h={220} dim={0.75} />
      <NisanTua x={300} y={1240} w={90} h={180} dim={0.7} />
      <NisanTua x={700} y={1200} w={100} h={200} dim={0.75} />
      <NisanTua x={940} y={1260} w={90} h={180} dim={0.7} />
      <Kamboja frame={frame} />
      <PagarBambu y={1400} w={1080} />
      <rect x="0" y="1460" width="1080" height="460" fill="#241708" />
      <g stroke="rgba(0,0,0,0.4)" strokeWidth="3">
        <path d="M0 1520 L1080 1520 M0 1640 L1080 1640 M0 1780 L1080 1780" />
      </g>
      <rect x="0" y="1460" width="1080" height="10" fill="rgba(255,214,130,0.22)" />
      <path d="M1080 1460 L860 1460 L760 1920 L1080 1920 Z" fill="#2e2010" opacity="0.8" />
      <NisanTua x={150} y={1150} w={170} h={310} name="KARMIN" />
      <NisanTua x={800} y={1150} w={170} h={310} name="SARTA" />
      {showNew && <NisanBaru x={440} y={1150} form={newForm} frame={frame} />}
      {fog > 0 && (
        <g opacity={fog}>
          <ellipse cx={540 + Math.sin(frame * 0.008) * 24} cy="1560" rx="520" ry="90" fill="rgba(200,215,230,0.10)" />
          <ellipse cx={540 - Math.sin(frame * 0.006) * 30} cy="1700" rx="560" ry="110" fill="rgba(190,205,225,0.08)" />
        </g>
      )}
    </svg>
  );
};

/* ---------------- NISAN BARU — SATU objek, DUA wujud (R69) ----------------
   Wujud A = batu polos tanpa nama; wujud B = batu yang SAMA PERSIS +
   ukiran "DADAN". Swap frame-exact = satu threshold yang sama di Video
   (form A hilang di frame yang sama form B muncul). */
export const NisanBaru: React.FC<{x?: number; y?: number; form?: 'A' | 'B'; frame?: number}> = ({x = 440, y = 1150, form = 'A'}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="100" cy="308" rx="150" ry="26" fill="#2e2010" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
    <ellipse cx="100" cy="300" rx="110" ry="16" fill="#241708" />
    <path d="M20 310 L20 110 A80 80 0 0 1 180 110 L180 310 Z" fill="#241a10" stroke="rgba(255,214,130,0.6)" strokeWidth="3" />
    <path d="M24 306 L24 112 A76 76 0 0 1 176 112" stroke="rgba(255,214,130,0.45)" strokeWidth="4" fill="none" />
    <path d="M180 110 A80 80 0 0 1 180 310" stroke="rgba(255,205,110,0.5)" strokeWidth="3" fill="none" />
    {form === 'B' && (
      <text x="100" y="225" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={900} fontSize="46" letterSpacing="6" fill="rgba(255,214,130,0.9)" stroke="rgba(120,70,0,0.55)" strokeWidth="1">DADAN</text>
    )}
  </g>
);

/* ---------------- KEMBANG DI ATAS NISAN (statis, sudah mendarat) ---------------- */
export const KembangDiNisan: React.FC<{x?: number; y?: number; scale?: number}> = ({x = 540, y = 1230, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <circle cx="-24" cy="0" r="10" fill="#e8ddc0" opacity="0.95" />
    <circle cx="6" cy="-8" r="10" fill="#e8b4d0" opacity="0.95" />
    <circle cx="28" cy="2" r="9" fill="#f2ead0" opacity="0.95" />
    <circle cx="-4" cy="8" r="8" fill="#c98a2e" opacity="0.9" />
    <circle cx="18" cy="10" r="6" fill="#e8ddc0" opacity="0.9" />
  </g>
);

/* ---------------- KEMBANG JATUH (Shot 21: jatuh lalu mendarat di nisan) ---------------- */
export const KembangJatuh: React.FC<{p: number; x?: number; yTop?: number; yLand?: number}> = ({p, x = 540, yTop = 1000, yLand = 1230}) => {
  const y = yTop + (yLand - yTop) * p;
  const drift = Math.sin(p * 9) * 14 * (1 - p);
  return (
    <g transform={`translate(${x + drift} ${y})`} opacity={0.95}>
      <circle cx="-24" cy="0" r="10" fill="#e8ddc0" opacity="0.95" />
      <circle cx="6" cy="-8" r="10" fill="#e8b4d0" opacity="0.95" />
      <circle cx="28" cy="2" r="9" fill="#f2ead0" opacity="0.95" />
      <circle cx="-4" cy="8" r="8" fill="#c98a2e" opacity="0.9" />
      <circle cx="18" cy="10" r="6" fill="#e8ddc0" opacity="0.9" />
    </g>
  );
};

/* ---------------- LENTERA DI TANAH (Shot 21-23: SATU wujud, R77) ----------------
   Lentera ditaruh di tanah di samping nisan; dim 0..1 = api mengecil
   sampai padam (Shot 22). Glow radial memudar bersama api. */
export const LenteraLantai: React.FC<{frame: number; dim?: number; x?: number; y?: number; scale?: number}> = ({frame, dim = 0, x = 300, y = 1460, scale = 1}) => {
  const flick = (0.94 + 0.06 * Math.sin(frame * 0.55) * Math.sin(frame * 0.21 + 1.3)) * (1 - dim * 0.9);
  const flame = (0.85 + 0.15 * Math.sin(frame * 2.3)) * (1 - dim);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={Math.max(0.3, flick)}>
      {/* F6: lantai opasitas 0,3 (dari 0,15) — lentera padam tetap samar
          terlihat di Shot 23, bukan hilang total */}
      <circle cx="0" cy="-30" r="150" fill="url(#kb-lampglow)" opacity={1 - dim * 0.85} />
      <ellipse cx="0" cy="6" rx="170" ry="30" fill="url(#kb-lampglow-ground)" opacity={1 - dim * 0.85} />
      <ellipse cx="0" cy="-14" rx="30" ry="20" fill="#04060a" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
      <rect x="-8" y="-38" width="26" height="18" rx="4" fill="#04060a" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
      {flame > 0.05 && (
        <>
          <ellipse cx="6" cy={-48 * flame} rx={8 * flame} ry={13 * flame} fill="#ffe9a8" opacity="0.95" />
          <ellipse cx="6" cy={-46 * flame} rx={4 * flame} ry={7 * flame} fill="#fffbe8" opacity="0.95" />
        </>
      )}
      <path d="M-28 -20 A15 15 0 0 1 -28 -4" stroke="#04060a" strokeWidth="6" fill="none" />
    </g>
  );
};

/* ---------------- BERANDA RUMAH DADAN (Shot 05-09) ----------------
   Rumah kampung Sunda: dinding anyaman, pintu di belakang Ibu
   (x=380-680), lampu gantung beranda (cahaya hangat), beranda kayu
   y=1460, tangga 2 anak ke halaman, pagar halaman. Geometri DIKUNCI. */
export const BerandaSet: React.FC<{frame: number; time?: KuburTime; lampOn?: number}> = ({frame, time = 'magrib', lampOn = 1}) => {
  const [c0, c1, c2] = SKY[time];
  const flick = 0.94 + 0.06 * Math.sin(frame * 0.55) * Math.sin(frame * 0.21 + 1.3);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="br-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c0} /><stop offset="55%" stopColor={c1} /><stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id="br-lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.55)" /><stop offset="45%" stopColor="rgba(255,180,70,0.20)" /><stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1460" fill="url(#br-sky)" />
      {/* langit magrib + kuburan gelap di kejauhan kanan */}
      <rect x="780" y="900" width="300" height="560" fill="rgba(0,0,0,0.5)" />
      <path d="M820 1460 L820 1300 L860 1300 L860 1460 Z M940 1460 L940 1320 L980 1320 L980 1460 Z" fill="#0a0805" opacity="0.8" />
      {/* dinding rumah (anyaman/bata) */}
      <rect x="60" y="300" width="960" height="1160" fill="#2a1c08" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
      <g stroke="rgba(0,0,0,0.35)" strokeWidth="3">
        {Array.from({length: 11}, (_, i) => (
          <path key={i} d={`M${60 + i * 96} 300 L${60 + i * 96} 1460`} />
        ))}
      </g>
      {/* atap genting */}
      <path d="M20 320 L540 140 L1060 320 L1020 340 L540 190 L60 340 Z" fill="#1c1206" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
      {/* pintu rumah di belakang Ibu */}
      <g transform="translate(380 560)">
        <rect x="-18" y="-18" width="336" height="918" fill="#1a1206" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
        <rect x="0" y="0" width="300" height="900" fill="#2e2010" stroke="rgba(255,214,130,0.55)" strokeWidth="3" />
        <path d="M24 24 L276 24 L276 426 L24 426 Z M24 474 L276 474 L276 876 L24 876 Z" stroke="rgba(255,214,130,0.28)" strokeWidth="2.5" fill="none" />
        <circle cx="266" cy="450" r="12" fill="#0a0805" stroke="rgba(255,214,130,0.7)" strokeWidth="2.5" />
        <path d="M2 0 L2 900" stroke="rgba(255,214,130,0.55)" strokeWidth="4" />
      </g>
      {/* jendela kiri rumah */}
      <g transform="translate(90 700)">
        <rect x="0" y="0" width="180" height="260" fill="#1a1206" stroke="rgba(255,214,130,0.45)" strokeWidth="3" />
        <rect x="10" y="10" width="160" height="240" fill="#04060e" />
        <path d="M90 10 L90 250 M10 130 L170 130" stroke="#1a1206" strokeWidth="8" />
      </g>
      {/* lampu gantung beranda (cahaya utama) */}
      <g opacity={lampOn * flick}>
        <circle cx="540" cy="420" r="280" fill="url(#br-lampglow)" />
        <path d="M540 300 L540 380" stroke="#0a0805" strokeWidth="8" />
        <ellipse cx="540" cy="400" rx="26" ry="18" fill="#04060a" stroke="rgba(255,214,130,0.65)" strokeWidth="2" />
        <ellipse cx="540" cy="382" rx="8" ry="13" fill="#ffe9a8" opacity="0.95" />
        <ellipse cx="540" cy="384" rx="4" ry="7" fill="#fffbe8" opacity="0.95" />
      </g>
      {/* lantai beranda kayu + tangga 2 anak */}
      <rect x="0" y="1460" width="1080" height="120" fill="#2a1c08" />
      <g stroke="rgba(0,0,0,0.4)" strokeWidth="3">
        <path d="M0 1500 L1080 1500 M0 1540 L1080 1540" />
      </g>
      <rect x="0" y="1460" width="1080" height="10" fill="rgba(255,214,130,0.25)" />
      <rect x="330" y="1580" width="420" height="40" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" />
      <rect x="360" y="1620" width="360" height="40" fill="#1c1206" stroke="rgba(255,214,130,0.35)" strokeWidth="2.5" />
      {/* halaman + pagar */}
      <rect x="0" y="1660" width="1080" height="260" fill="#241708" />
      <PagarBambu y={1680} w={1080} />
    </svg>
  );
};

/* ---------------- INTERIOR RUMAH DADAN (Shot 10-17) ----------------
   Ruang tengah kecil: tikar, meja kecil + lampu minyak, JENDELA kanan
   (transisi waktu: gelap malam -> pagi kebiruan Shot 14). */
export const InteriorSet: React.FC<{frame: number; time?: KuburTime; fog?: number}> = ({frame, time = 'malam', fog = 0.4}) => {
  const [c0, c1, c2] = SKY[time];
  const flick = 0.94 + 0.06 * Math.sin(frame * 0.55) * Math.sin(frame * 0.21 + 1.3);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="in-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c0} /><stop offset="55%" stopColor={c1} /><stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id="in-lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.55)" /><stop offset="45%" stopColor="rgba(255,180,70,0.20)" /><stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
      </defs>
      {/* dinding dalam gelap */}
      <rect x="0" y="0" width="1080" height="1460" fill="#0d0a06" />
      <g stroke="rgba(0,0,0,0.5)" strokeWidth="3">
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d={`M${i * 96 + 20} 0 L${i * 96 + 20} 1460`} />
        ))}
      </g>
      {/* pintu ruang tengah (kiri, ambang tempat Ibu berdiri) */}
      <g transform="translate(60 560)">
        <rect x="0" y="0" width="200" height="900" fill="#1a1206" stroke="rgba(255,214,130,0.45)" strokeWidth="3" />
        <rect x="14" y="14" width="172" height="872" fill="#04060e" />
        <circle cx="180" cy="450" r="10" fill="#0a0805" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
      </g>
      {/* jendela kanan (cahaya pagi kebiruan Shot 14) */}
      <g transform="translate(800 520)">
        <rect x="0" y="0" width="220" height="400" fill="#1a1206" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
        <rect x="16" y="16" width="188" height="368" fill="url(#in-sky)" />
        {time === 'pagi' && (
          <g fill="rgba(255,255,255,0.5)">
            <circle cx="150" cy="90" r="24" />
            <circle cx="110" cy="130" r="16" />
          </g>
        )}
        {time === 'malam' && (
          <>
            <circle cx="110" cy="110" r="90" fill="rgba(125,17,9,0.35)" />
            <circle cx="110" cy="110" r="42" fill="#7d1109" opacity="0.8" />
          </>
        )}
        <path d="M110 16 L110 384 M16 200 L204 200" stroke="#1a1206" strokeWidth="10" />
      </g>
      {/* tumpahan cahaya jendela di lantai */}
      {time === 'pagi' && <rect x="700" y="1460" width="380" height="160" fill="rgba(122,156,198,0.16)" />}
      {/* tikar tengah */}
      <rect x="190" y="1460" width="700" height="160" fill="#3a2a12" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
      <g stroke="rgba(255,214,130,0.22)" strokeWidth="2" fill="none">
        <path d="M190 1500 L890 1500 M190 1540 L890 1540 M190 1580 L890 1580" />
        <path d="M330 1460 L330 1620 M540 1460 L540 1620 M750 1460 L750 1620" />
      </g>
      {/* lantai kayu */}
      <rect x="0" y="1620" width="1080" height="300" fill="#1c1206" />
      {/* meja kecil + lampu minyak (sumber utama interior) */}
      <g opacity={flick}>
        <circle cx="270" cy="1300" r="230" fill="url(#in-lampglow)" />
        <path d="M180 1330 L360 1330 L352 1460 L188 1460 Z" fill="#241708" stroke="rgba(255,214,130,0.5)" strokeWidth="2.5" />
        <path d="M180 1330 L360 1330" stroke="rgba(255,214,130,0.55)" strokeWidth="3" />
        <ellipse cx="270" cy="1316" rx="30" ry="20" fill="#04060a" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        <rect x="262" y="1292" width="26" height="18" rx="4" fill="#04060a" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
        <ellipse cx="276" cy={1282} rx="8" ry="13" fill="#ffe9a8" opacity="0.95" />
        <ellipse cx="276" cy={1284} rx="4" ry="7" fill="#fffbe8" opacity="0.95" />
      </g>
      {fog > 0 && (
        <g opacity={fog * 0.7}>
          <ellipse cx={540} cy="1560" rx="520" ry="90" fill="rgba(200,215,230,0.08)" />
        </g>
      )}
    </svg>
  );
};

/* ---------------- GANG KAMPUNG (Shot 02, 18) ----------------
   Jalan tanah y=1460 diapit pagar bambu + rumah kampung kiri-kanan. */
export const GangSet: React.FC<{frame: number; time?: KuburTime; fog?: number}> = ({frame, time = 'magrib', fog = 0.4}) => {
  const [c0, c1, c2] = SKY[time];
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="gg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c0} /><stop offset="55%" stopColor={c1} /><stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id="gg-moonglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(125,17,9,0.55)" /><stop offset="55%" stopColor="rgba(125,17,9,0.18)" /><stop offset="100%" stopColor="rgba(125,17,9,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1460" fill="url(#gg-sky)" />
      {time === 'malam' && (
        <g>
          <circle cx="820" cy="300" r="200" fill="url(#gg-moonglow)" />
          <circle cx="820" cy="300" r="110" fill="#7d1109" />
        </g>
      )}
      {/* rumah kampung kiri + kanan (siluet gelap, atap genting) */}
      <g>
        <rect x="-40" y="700" width="360" height="760" fill="#1c1206" stroke="rgba(255,214,130,0.3)" strokeWidth="2.5" />
        <path d="M-70 720 L140 560 L350 720 L320 740 L140 600 L-40 740 Z" fill="#120c05" stroke="rgba(255,214,130,0.3)" strokeWidth="2" />
        <rect x="90" y="900" width="120" height="180" fill="#04060e" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
      </g>
      <g>
        <rect x="780" y="760" width="340" height="700" fill="#1c1206" stroke="rgba(255,214,130,0.3)" strokeWidth="2.5" />
        <path d="M750 780 L950 620 L1150 780 L1120 800 L950 660 L780 800 Z" fill="#120c05" stroke="rgba(255,214,130,0.3)" strokeWidth="2" />
        <rect x="880" y="940" width="120" height="180" fill="#04060e" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
      </g>
      {/* pagar bambu kiri-kanan jalan */}
      <PagarBambu x={0} y={1380} w={300} />
      <PagarBambu x={780} y={1380} w={300} />
      {/* jalan tanah */}
      <path d="M300 1460 L780 1460 L860 1920 L220 1920 Z" fill="#2e2010" />
      <path d="M300 1460 L780 1460 L800 1560 L280 1560 Z" fill="rgba(255,214,130,0.08)" />
      <rect x="0" y="1460" width="1080" height="460" fill="#241708" opacity="0.35" />
      <rect x="0" y="1460" width="1080" height="10" fill="rgba(255,214,130,0.22)" />
      {fog > 0 && (
        <g opacity={fog}>
          <ellipse cx={540 + Math.sin(frame * 0.008) * 24} cy="1560" rx="520" ry="90" fill="rgba(200,215,230,0.10)" />
          <ellipse cx={540 - Math.sin(frame * 0.006) * 30} cy="1700" rx="560" ry="110" fill="rgba(190,205,225,0.08)" />
        </g>
      )}
    </svg>
  );
};

/* ---------------- INSERT CLOSE-UP JARI (Shot 10, 14) ----------------
   Tangan kanan Dadan BESAR di frame: telapak + 3 jari menekuk + telunjuk
   3 segmen. bend 0..1 = kaku (lurus) -> bengkok ke bawah ~90° di sendi
   tengah (transisi bertahap, bukan snap). tremble = getar ujung jari.
   light: 'lamp' (lampu minyak amber) | 'pagi' (cahaya jendela kebiruan). */
export const JariCloseup: React.FC<{frame: number; bend?: number; tremble?: number; light?: 'lamp' | 'pagi'}> = ({frame, bend = 0, tremble = 0, light = 'lamp'}) => {
  const trem = tremble > 0 ? Math.sin(frame * 7.7) * 3 * tremble : 0;
  // telunjuk: pangkal (520,1080) -> sendi1 (700,1060) -> sendi2 (bengkok ke bawah) -> ujung
  const j1x = 700;
  const j1y = 1060;
  const ang = (bend * 88 * Math.PI) / 180; // 0 lurus -> ~88° ke bawah
  const d2x = Math.cos(ang);
  const d2y = Math.sin(ang);
  const j2x = j1x + d2x * 150;
  const j2y = j1y + d2y * 150;
  const tipx = j2x + d2x * 120;
  const tipy = j2y + d2y * 120 + trem;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <radialGradient id="jc-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={light === 'pagi' ? 'rgba(150,180,220,0.5)' : 'rgba(255,205,110,0.55)'} /><stop offset="45%" stopColor={light === 'pagi' ? 'rgba(150,180,220,0.18)' : 'rgba(255,180,70,0.20)'} /><stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
      </defs>
      {/* latar: meja/tikar gelap + glow sumber cahaya */}
      <rect x="0" y="0" width="1080" height="1920" fill={light === 'pagi' ? '#101623' : '#0d0a06'} />
      <circle cx="620" cy="1050" r="420" fill="url(#jc-glow)" />
      {/* jendela pagi (Shot 14) di kanan atas */}
      {light === 'pagi' && (
        <g transform="translate(800 300)">
          <rect x="0" y="0" width="220" height="400" fill="#1a1206" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
          <rect x="16" y="16" width="188" height="368" fill="#7a9cc6" />
          <path d="M110 16 L110 384 M16 200 L204 200" stroke="#1a1206" strokeWidth="10" />
        </g>
      )}
      {/* meja kayu bawah */}
      <rect x="0" y="1460" width="1080" height="460" fill="#1c1206" />
      <rect x="0" y="1460" width="1080" height="10" fill="rgba(255,214,130,0.25)" />
      {/* kelopak kamboja di lantai (Shot 14, set dressing) */}
      {light === 'pagi' && (
        <g transform="translate(880 1520)">
          <circle cx="0" cy="0" r="10" fill="#e8ddc0" opacity="0.9" />
          <circle cx="14" cy="6" r="8" fill="#e8b4d0" opacity="0.9" />
        </g>
      )}
      {/* pergelangan + telapak tangan dari kiri bawah */}
      <path d="M-40 1180 L420 1120 L470 1230 L60 1340 Z" fill="#04060a" />
      <path d="M-40 1180 L420 1120" stroke="rgba(255,214,130,0.5)" strokeWidth="4" fill="none" />
      <ellipse cx="480" cy="1170" rx="120" ry="105" fill="#04060a" />
      <path d="M380 1090 A120 105 0 0 1 560 1080" stroke="rgba(255,214,130,0.55)" strokeWidth="4" fill="none" />
      {/* 3 jari menekuk ke telapak (tonjolan di bawah telunjuk) */}
      <path d="M520 1240 L600 1330 M580 1255 L660 1340 M640 1260 L720 1330" stroke="#04060a" strokeWidth="34" strokeLinecap="round" fill="none" />
      <path d="M520 1240 L600 1330 M580 1255 L660 1340" stroke="rgba(255,214,130,0.3)" strokeWidth="3" fill="none" />
      {/* TELUNJUK 3 segmen: pangkal -> sendi1 -> sendi2 -> ujung + kuku */}
      <path d={`M520 1080 L${j1x} ${j1y} L${j2x} ${j2y} L${tipx} ${tipy}`} stroke="#04060a" strokeWidth="52" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M520 1052 L${j1x} ${j1y - 26} L${j2x} ${j2y - 26 * Math.cos(ang)}`} stroke="rgba(255,214,130,0.5)" strokeWidth="4" fill="none" />
      {/* kuku di ujung jari */}
      <ellipse cx={tipx - d2x * 8} cy={tipy - d2y * 8} rx="16" ry="12" fill="rgba(232,220,200,0.75)" transform={`rotate(${(bend * 88).toFixed(1)} ${tipx} ${tipy})`} />
      {/* sendi tengah (ruas jari) */}
      <circle cx={j1x} cy={j1y} r="10" fill="rgba(255,214,130,0.35)" />
      <circle cx={j2x} cy={j2y} r="9" fill="rgba(255,214,130,0.3)" />
    </svg>
  );
};

/* ---------------- TANGAN MENYENTUH UKIRAN (Shot 24, insert) ----------------
   Ukiran "DADAN" BESAR di tengah frame; tangan Dadan masuk dari kanan,
   telunjuk menyentuh huruf D pertama (ujung jari DI BATU, R70). */
export const SentuhUkiran: React.FC<{frame: number; tremble?: number}> = ({frame, tremble = 0.4}) => {
  const tr = Math.sin(frame * 7.7) * 2.5 * tremble;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <radialGradient id="su-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(125,17,9,0.4)" /><stop offset="55%" stopColor="rgba(125,17,9,0.14)" /><stop offset="100%" stopColor="rgba(125,17,9,0)" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="#070a1c" />
      <circle cx="540" cy="900" r="420" fill="url(#su-glow)" />
      {/* batu nisan besar memenuhi frame */}
      <path d="M140 1700 L140 500 A400 400 0 0 1 940 500 L940 1700 Z" fill="#241a10" stroke="rgba(255,214,130,0.6)" strokeWidth="4" />
      <path d="M150 1690 L150 510 A390 390 0 0 1 930 510" stroke="rgba(255,214,130,0.4)" strokeWidth="5" fill="none" />
      {/* ukiran DADAN besar — huruf D pertama di x~297-383, bawah huruf y~900 */}
      <text x="540" y="900" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={900} fontSize="120" letterSpacing="14" fill="rgba(255,214,130,0.92)" stroke="rgba(120,70,0,0.55)" strokeWidth="2">DADAN</text>
      {/* kembang di tepi bawah batu (di atas subtitle) */}
      <g transform="translate(540 1420)">
        <circle cx="-24" cy="0" r="12" fill="#e8ddc0" opacity="0.95" />
        <circle cx="6" cy="-8" r="12" fill="#e8b4d0" opacity="0.95" />
        <circle cx="28" cy="2" r="10" fill="#f2ead0" opacity="0.95" />
      </g>
      {/* tangan kanan masuk dari kanan-bawah, telunjuk menunjuk naik ke
          kiri dan menyentuh BAWAH huruf D pertama (ujung jari DI BATU,
          x~340 y~895 — jari lewat DI BAWAH teks, tidak menutupi nama) */}
      <g transform={`translate(${tr} 0)`}>
        <path d="M1080 1350 L640 1120 L600 1200 L1080 1450 Z" fill="#04060a" />
        <path d="M1080 1350 L640 1120" stroke="rgba(255,214,130,0.5)" strokeWidth="4" fill="none" />
        <ellipse cx="620" cy="1100" rx="70" ry="60" fill="#04060a" />
        <path d="M620 1060 L360 880 L330 905 L600 1135 Z" fill="#04060a" strokeLinejoin="round" />
        <path d="M620 1062 L360 882" stroke="rgba(255,214,130,0.5)" strokeWidth="4" fill="none" />
        <circle cx="345" cy="892" r="17" fill="#04060a" />
        <ellipse cx="340" cy="890" rx="11" ry="8" fill="rgba(232,220,200,0.8)" transform="rotate(-31 340 890)" />
      </g>
    </svg>
  );
};
