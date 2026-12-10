import React from 'react';

/* ---------------- set bersama: RUMAH SANTI-EDO ----------------
   Koordinat SVG 1080x1920, garis lantai y=1460 (DIKUNCI, R06).
   Layout DIKUNCI: pintu kamar kosong tengah lorong x=390-690
   y=560-1460; foto Santi di dinding ruang tengah x=440-640 y=560-860;
   jendela kanan ruang tengah x=800-1020 y=520-920; tikar tengah
   x=190-890 y=1460-1620; meja lampu ruang tengah x=180-360;
   ranjang kamar Tata x=280-800 y=1280-1460.
   R65: SEMUA glow/kabut = radial gradient memudar — JANGAN elips fill
   seragam bertepi keras. Santi TIDAK PERNAH figur utuh: hanya foto,
   bayangan tangan/rambut, ketukan. */

export type RumahTime = 'sore' | 'malam' | 'pagi';
export type RumahRoom = 'tengah' | 'lorong' | 'kamarTata' | 'jendela';

const SKY: Record<RumahTime, [string, string, string]> = {
  sore: ['#c96a2e', '#8a4a22', '#3a2412'],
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

/* ---------------- FOTO SANTI (satu-satunya wajah Santi yang jelas) ----------------
   Bingkai kayu + perempuan muda rambut panjang, wajah tenang.
   bruise 0..1 = lebam gelap samar di sekitar mata (Shot 04). */
export const FotoSanti: React.FC<{x?: number; y?: number; w?: number; h?: number; bruise?: number}> = ({x = 440, y = 560, w = 200, h = 300, bruise = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-14" y="-14" width={w + 28} height={h + 28} rx="6" fill="#2a1c08" stroke="rgba(255,214,130,0.65)" strokeWidth="3" />
    <rect x="0" y="0" width={w} height={h} fill="#1a1410" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
    {/* wajah tenang: rambut panjang membingkai wajah */}
    <path d={`M${w / 2 - 52} ${h - 40} C${w / 2 - 62} ${h * 0.42} ${w / 2 - 48} ${h * 0.18} ${w / 2} ${h * 0.14} C${w / 2 + 48} ${h * 0.18} ${w / 2 + 62} ${h * 0.42} ${w / 2 + 52} ${h - 40} L${w / 2 + 34} ${h - 40} C${w / 2 + 40} ${h * 0.55} ${w / 2 + 30} ${h * 0.34} ${w / 2} ${h * 0.30} C${w / 2 - 30} ${h * 0.34} ${w / 2 - 40} ${h * 0.55} ${w / 2 - 34} ${h - 40} Z`} fill="#04060a" />
    <ellipse cx={w / 2} cy={h * 0.44} rx="34" ry="42" fill="#0a0805" />
    <path d={`M${w / 2 + 26} ${h * 0.44 - 26} A34 42 0 0 1 ${w / 2 + 30} ${h * 0.44 + 30}`} stroke="rgba(255,214,130,0.55)" strokeWidth="3" fill="none" />
    {/* mata tenang + lebam (Shot 04) */}
    <ellipse cx={w / 2 - 13} cy={h * 0.42} rx="5" ry="6" fill="rgba(255,240,200,0.9)" />
    <ellipse cx={w / 2 + 13} cy={h * 0.42} rx="5" ry="6" fill="rgba(255,240,200,0.9)" />
    <g opacity={bruise}>
      <ellipse cx={w / 2 - 13} cy={h * 0.42} rx="11" ry="13" fill="rgba(20,8,20,0.85)" />
      <ellipse cx={w / 2 + 13} cy={h * 0.42} rx="11" ry="13" fill="rgba(20,8,20,0.85)" />
      <ellipse cx={w / 2 - 13} cy={h * 0.42} rx="5" ry="6" fill="rgba(255,240,200,0.9)" />
      <ellipse cx={w / 2 + 13} cy={h * 0.42} rx="5" ry="6" fill="rgba(255,240,200,0.9)" />
    </g>
    <path d={`M${w / 2 - 6} ${h * 0.56} Q${w / 2} ${h * 0.58} ${w / 2 + 6} ${h * 0.56}`} stroke="rgba(255,240,200,0.7)" strokeWidth="2" fill="none" />
    {/* bahu + baju */}
    <path d={`M${w / 2 - 44} ${h} C${w / 2 - 40} ${h * 0.72} ${w / 2 - 22} ${h * 0.66} ${w / 2} ${h * 0.66} C${w / 2 + 22} ${h * 0.66} ${w / 2 + 40} ${h * 0.72} ${w / 2 + 44} ${h} Z`} fill="#04060a" />
    <path d={`M${w / 2 - 40} ${h * 0.78} L${w / 2} ${h * 0.70} L${w / 2 + 40} ${h * 0.78}`} stroke="rgba(255,214,130,0.35)" strokeWidth="2" fill="none" />
  </g>
);

/* ---------------- BAYANGAN SANTI (bukan figur utuh) ----------------
   Rambut panjang samar bergoyang di celah gelap — harus kebaca sebagai
   rambut, bukan gumpalan (R66). Hanya helai + tepi amber samar. */
export const SantiHairShadow: React.FC<{frame: number; x?: number; y?: number; opacity?: number; scale?: number}> = ({frame, x = 540, y = 700, opacity = 0.6, scale = 1}) => {
  const sway = Math.sin(frame * 0.05) * 6;
  return (
    <g transform={`translate(${x + sway} ${y}) scale(${scale})`} opacity={opacity}>
      <path d="M-46 -120 C-70 -40 -58 60 -40 140 C-30 90 -20 40 -8 0 C-4 -30 4 -30 8 0 C20 40 30 90 40 140 C58 60 70 -40 46 -120 C30 -150 -30 -150 -46 -120 Z" fill="#04060a" />
      <path d="M-40 -100 C-52 -30 -44 50 -32 120" stroke="rgba(255,214,130,0.30)" strokeWidth="2.5" fill="none" />
      <path d="M-12 -110 C-18 -40 -12 50 -4 120" stroke="rgba(255,214,130,0.22)" strokeWidth="2" fill="none" />
      <path d="M16 -110 C22 -40 16 50 8 120" stroke="rgba(255,214,130,0.22)" strokeWidth="2" fill="none" />
      <path d="M40 -100 C52 -30 44 50 32 120" stroke="rgba(255,214,130,0.30)" strokeWidth="2.5" fill="none" />
    </g>
  );
};

/* Bayangan jari menekan dari celah bawah pintu (Shot 01/26) — hanya
   bayangan, tanpa tangan jelas. */
export const KnockShadow: React.FC<{frame: number; x?: number; y?: number; opacity?: number; fromTop?: boolean}> = ({frame, x = 540, y = 1420, opacity = 0.7, fromTop = false}) => {
  const press = 0.6 + 0.4 * Math.abs(Math.sin(frame * 0.35));
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity * press}>
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx={(i - 1.5) * 26} cy={fromTop ? -8 : 8} rx="9" ry={fromTop ? 22 : 26} fill="#04060a" />
      ))}
      <ellipse cx="0" cy={fromTop ? -26 : 26} rx="62" ry="14" fill="rgba(0,0,0,0.5)" />
    </g>
  );
};

/* ---------------- PINTU KAMAR (motif simetris Shot 01 = Shot 26) ----------------
   Daun pintu kayu x=390-690 y=560-1460. shake = getar pelan (ketukan),
   open 0..1 = terbuka sendiri (celah gelap + kabut keluar). */
export const DoorG: React.FC<{frame: number; shake?: number; open?: number; x?: number; y?: number; w?: number; h?: number; ribbon?: boolean}> = ({frame, shake = 0, open = 0, x = 390, y = 560, w = 300, h = 900, ribbon = false}) => {
  const vib = shake > 0 ? Math.sin(frame * 1.1) * 4 * shake + Math.sin(frame * 2.3) * 2 * shake : 0;
  const openX = open * w * 0.55;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* kusen */}
      <rect x="-18" y="-18" width={w + 36} height={h + 18} fill="#1a1206" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
      {/* celah gelap di balik pintu (terlihat saat terbuka) */}
      <rect x="0" y="0" width={w} height={h} fill="#000000" />
      <ellipse cx={w / 2} cy={h * 0.85} rx={w * 0.42} ry="60" fill="rgba(200,215,230,0.10)" />
      {/* daun pintu (bergeser saat terbuka) */}
      <g transform={`translate(${openX + vib} 0)`}>
        <rect x="0" y="0" width={w} height={h} fill="#2e2010" stroke="rgba(255,214,130,0.55)" strokeWidth="3" />
        <g stroke="rgba(255,214,130,0.28)" strokeWidth="2.5" fill="none">
          <path d={`M24 24 L${w - 24} 24 L${w - 24} ${h / 2 - 24} L24 ${h / 2 - 24} Z`} />
          <path d={`M24 ${h / 2 + 24} L${w - 24} ${h / 2 + 24} L${w - 24} ${h - 24} L24 ${h - 24} Z`} />
        </g>
        <path d={`M0 ${h * 0.28} L${w} ${h * 0.28} M0 ${h * 0.72} L${w} ${h * 0.72}`} stroke="rgba(0,0,0,0.35)" strokeWidth="3" />
        {/* gagang pintu */}
        <circle cx={w - 34} cy={h * 0.52} r="12" fill="#0a0805" stroke="rgba(255,214,130,0.7)" strokeWidth="2.5" />
        {/* rim light amber di tepi kusen (sisi lampu) */}
        <path d={`M2 0 L2 ${h}`} stroke="rgba(255,214,130,0.55)" strokeWidth="4" />
      </g>
      {/* jepit/pita kecil Tata di gagang (Shot 26 — pintu kamar Tata) */}
      {ribbon && (
        <g transform={`translate(${w - 34} ${h * 0.52 + 26})`}>
          <path d="M0 0 L-14 18 L0 12 L14 18 Z" fill="#FFD666" stroke="rgba(120,70,0,0.6)" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="5" fill="#FFD666" />
        </g>
      )}
    </g>
  );
};

/* ---------------- LAMPU MINYAK DI MEJA (satu-satunya, R17) ----------------
   Glow radial amber (R49/R65) + api nempel di badan lampu. */
export const LampTable: React.FC<{frame: number; x?: number; y?: number; scale?: number}> = ({frame, x = 220, y = 1330, scale = 1}) => {
  const flick = 0.94 + 0.06 * Math.sin(frame * 0.55) * Math.sin(frame * 0.21 + 1.3);
  const flame = 0.85 + 0.15 * Math.sin(frame * 2.3);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={flick}>
      <circle cx="0" cy="-30" r="190" fill="url(#rm-lampglow)" />
      <ellipse cx="0" cy="130" rx="220" ry="42" fill="url(#rm-lampglow-ground)" />
      {/* meja kecil */}
      <path d="M-90 0 L90 0 L82 130 L-82 130 Z" fill="#241708" stroke="rgba(255,214,130,0.5)" strokeWidth="2.5" />
      <path d="M-90 0 L90 0" stroke="rgba(255,214,130,0.55)" strokeWidth="3" />
      {/* badan lampu */}
      <ellipse cx="0" cy="-14" rx="30" ry="20" fill="#04060a" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
      <rect x="-8" y="-38" width="26" height="18" rx="4" fill="#04060a" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
      <ellipse cx="6" cy={-48 * flame} rx="8" ry={13 * flame} fill="#ffe9a8" opacity="0.95" />
      <ellipse cx="6" cy={-46 * flame} rx="4" ry={7 * flame} fill="#fffbe8" opacity="0.95" />
      <path d="M-28 -20 A15 15 0 0 1 -28 -4" stroke="#04060a" strokeWidth="6" fill="none" />
    </g>
  );
};

/* ---------------- EDO TERGELETAK (Shot 17, R20) ----------------
   Seluruh badan di frame, tidak tertutup prop lain. Telentang,
   kepala kiri, kaki kanan, tangan di sisi badan, mata tertutup. */
export const LyingEdo: React.FC<{x?: number; y?: number; scale?: number}> = ({x = 260, y = 1470, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {/* bayangan tubuh di lantai */}
    <ellipse cx="290" cy="52" rx="300" ry="26" fill="rgba(0,0,0,0.55)" />
    {/* kaki (kanan) + sandal lepas satu */}
    <path d="M520 30 L560 38 L556 58 L516 52 Z" fill="#04060a" />
    <path d="M520 52 L558 60 L554 78 L518 72 Z" fill="#04060a" />
    {/* celana rumah + kaos: badan telentang */}
    <path d="M120 18 L520 18 L520 78 L120 78 Z" fill="#04060a" />
    <path d="M120 18 L520 18" stroke="rgba(255,214,130,0.45)" strokeWidth="4" />
    <path d="M120 78 L520 78" stroke="rgba(255,214,130,0.25)" strokeWidth="3" />
    {/* lengan di sisi badan */}
    <path d="M150 78 L150 108 M170 78 L170 108" stroke="#04060a" strokeWidth="22" strokeLinecap="round" />
    <path d="M440 78 L440 108 M460 78 L460 108" stroke="#04060a" strokeWidth="22" strokeLinecap="round" />
    {/* kepala (kiri) + rambut berantakan */}
    <circle cx="78" cy="48" r="46" fill="#04060a" />
    <path d="M78 2 L86 26 M58 12 L70 32 M98 12 L88 32" stroke="rgba(255,225,160,0.5)" strokeWidth="2.5" fill="none" />
    <path d="M78 2 C100 -22 124 -18 132 2 C126 -14 112 -18 96 -12 C86 -8 80 -2 78 2 Z" fill="#04060a" />
    {/* rim light tepi atas badan (sisi lampu) */}
    <path d="M120 18 L520 18" stroke="rgba(255,214,130,0.55)" strokeWidth="3" />
    <path d="M40 20 A46 46 0 0 1 78 2" stroke="rgba(255,214,130,0.5)" strokeWidth="3.5" fill="none" />
    {/* mata tertutup */}
    <path d="M58 44 L74 44 M58 56 L74 56" stroke="rgba(255,240,200,0.6)" strokeWidth="2" fill="none" />
  </g>
);

/* ---------------- TIGA BENDA RITUAL DI TIKAR (Shot 18) ----------------
   Foto kecil + sesaji kembang + surat amplop, berjajar BESAR di tikar.
   Posisi: foto (x0), sesaji (x0+260), surat (x0+520). */
export const RitualTrio: React.FC<{x?: number; y?: number; scale?: number}> = ({x = 190, y = 1500, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {/* FOTO SANTI kecil berbingkai */}
    <g transform="translate(0 0)">
      <rect x="-12" y="-110" width="150" height="190" rx="6" fill="#2a1c08" stroke="rgba(255,214,130,0.7)" strokeWidth="3" />
      <rect x="0" y="-98" width="126" height="166" fill="#1a1410" />
      <path d="M18 60 C10 0 24 -60 63 -66 C102 -60 116 0 108 60 L96 60 C102 10 96 -30 63 -34 C30 -30 24 10 30 60 Z" fill="#04060a" />
      <ellipse cx="63" cy="-6" rx="26" ry="32" fill="#0a0805" />
      <path d="M86 -30 A26 32 0 0 1 88 22" stroke="rgba(255,214,130,0.55)" strokeWidth="3" fill="none" />
      <ellipse cx="52" cy="-8" rx="4" ry="5" fill="rgba(255,240,200,0.9)" />
      <ellipse cx="74" cy="-8" rx="4" ry="5" fill="rgba(255,240,200,0.9)" />
      <path d="M30 68 L96 68" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
    </g>
    {/* SESAJI berisi kembang (nampan + kembang pucat + kemenyan utuh) */}
    <g transform="translate(260 0)">
      <ellipse cx="63" cy="66" rx="110" ry="26" fill="#14260f" stroke="rgba(255,214,130,0.75)" strokeWidth="3" />
      <ellipse cx="63" cy="58" rx="96" ry="20" fill="#1d3315" />
      <circle cx="30" cy="44" r="16" fill="#e8ddc0" opacity="0.9" />
      <circle cx="60" cy="36" r="14" fill="#e8b4d0" opacity="0.9" />
      <circle cx="90" cy="46" r="15" fill="#f2ead0" opacity="0.9" />
      <circle cx="46" cy="52" r="10" fill="#c98a2e" />
      <circle cx="78" cy="56" r="8" fill="#d94f4f" />
      {/* kemenyan utuh, TIDAK menyala */}
      <rect x="14" y="8" width="8" height="34" rx="3" fill="#3a2a12" stroke="rgba(255,214,130,0.5)" strokeWidth="1.5" transform="rotate(-12 18 25)" />
      <rect x="104" y="10" width="8" height="34" rx="3" fill="#3a2a12" stroke="rgba(255,214,130,0.5)" strokeWidth="1.5" transform="rotate(10 108 27)" />
    </g>
    {/* SURAT amplop putih (tertutup) */}
    <g transform="translate(520 0)">
      <rect x="0" y="-96" width="150" height="110" rx="4" fill="#efe8d2" stroke="rgba(255,214,130,0.7)" strokeWidth="2.5" />
      <path d="M0 -96 L75 -30 L150 -96" stroke="rgba(120,90,40,0.4)" strokeWidth="2" fill="none" />
      <path d="M0 14 L58 -30 L150 14" stroke="rgba(120,90,40,0.3)" strokeWidth="2" fill="none" />
      <circle cx="75" cy="-32" r="10" fill="#8a1f1f" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
    </g>
  </g>
);

/* Sesaji saja (Shot 22/24 close-up) — nampan besar di tengah tikar. */
export const SesajiClose: React.FC<{x?: number; y?: number; scale?: number}> = ({x = 540, y = 1560, scale = 1.6}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx="0" cy="0" rx="190" ry="46" fill="#14260f" stroke="rgba(255,214,130,0.8)" strokeWidth="4" />
    <ellipse cx="0" cy="-10" rx="168" ry="36" fill="#1d3315" />
    <circle cx="-70" cy="-24" r="28" fill="#e8ddc0" opacity="0.9" />
    <circle cx="0" cy="-34" r="24" fill="#e8b4d0" opacity="0.9" />
    <circle cx="70" cy="-22" r="26" fill="#f2ead0" opacity="0.9" />
    <circle cx="-30" cy="-14" r="16" fill="#c98a2e" />
    <circle cx="40" cy="-10" r="14" fill="#d94f4f" />
    <rect x="-120" y="-60" width="10" height="48" rx="4" fill="#3a2a12" stroke="rgba(255,214,130,0.5)" strokeWidth="2" transform="rotate(-12 -115 -36)" />
    <rect x="112" y="-58" width="10" height="48" rx="4" fill="#3a2a12" stroke="rgba(255,214,130,0.5)" strokeWidth="2" transform="rotate(10 117 -34)" />
  </g>
);

/* Bayangan Edo samar di dinding (Shot 21-23, memudar) — bukan sosok hidup. */
export const EdoShadow: React.FC<{x?: number; y?: number; opacity?: number; scale?: number}> = ({x = 850, y = 1460, opacity = 0.35, scale = 1.5}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
    <ellipse cx="0" cy="-260" rx="30" ry="34" fill="#04060a" />
    <path d="M-34 -228 L34 -228 L28 -90 L-28 -90 Z" fill="#04060a" />
    <path d="M-28 -90 L28 -90 L20 0 L-20 0 Z" fill="#04060a" />
    <path d="M-34 -220 L-58 -150 M34 -220 L58 -150" stroke="#04060a" strokeWidth="16" strokeLinecap="round" />
  </g>
);

/* ---------------- RUMAH SET (satu geometri, semua adegan) ---------------- */
export const RumahSet: React.FC<{
  frame: number; time?: RumahTime; room?: RumahRoom; fog?: number;
  doorShake?: number; doorOpen?: number; photoHide?: boolean; bruise?: number;
  hairShadow?: number; knockShadow?: number; knockFromTop?: boolean;
  lampAt?: 'tengah' | 'lorong' | 'tata' | 'none';
  windowPhase?: number; // Shot 25: 0 pagi, 0.5 sore, 1 malam
  moonShow?: number; // bulan merah gelap di jendela lorong
  doorRibbon?: boolean; // jepit/pita Tata di gagang pintu (pintu kamar Tata)
}> = ({frame, time = 'malam', room = 'tengah', fog = 0.5, doorShake = 0, doorOpen = 0, photoHide = false, bruise = 0, hairShadow = 0, knockShadow = 0, knockFromTop = false, lampAt = 'tengah', windowPhase = 0, moonShow = 0, doorRibbon = false}) => {
  const [c0, c1, c2] = SKY[time];
  const lampFlick = 0.94 + 0.06 * Math.sin(frame * 0.55) * Math.sin(frame * 0.21 + 1.3);
  const isJendela = room === 'jendela';
  const winTime: RumahTime = windowPhase < 0.33 ? 'pagi' : windowPhase < 0.66 ? 'sore' : 'malam';
  const [w0, w1, w2] = SKY[winTime];
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="rm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c0} /><stop offset="55%" stopColor={c1} /><stop offset="100%" stopColor={c2} />
        </linearGradient>
        <linearGradient id="rm-win" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={w0} /><stop offset="55%" stopColor={w1} /><stop offset="100%" stopColor={w2} />
        </linearGradient>
        <radialGradient id="rm-lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.55)" /><stop offset="45%" stopColor="rgba(255,180,70,0.20)" /><stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <radialGradient id="rm-lampglow-ground" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,200,100,0.30)" /><stop offset="60%" stopColor="rgba(255,180,70,0.10)" /><stop offset="100%" stopColor="rgba(255,180,70,0)" />
        </radialGradient>
        <radialGradient id="rm-moonglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(125,17,9,0.55)" /><stop offset="55%" stopColor="rgba(125,17,9,0.18)" /><stop offset="100%" stopColor="rgba(125,17,9,0)" />
        </radialGradient>
      </defs>
      {/* langit/dinding latar */}
      <rect x="0" y="0" width="1080" height="1460" fill="url(#rm-sky)" />
      {/* dinding kayu: papan vertikal */}
      <g stroke="rgba(0,0,0,0.35)" strokeWidth="3">
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d={`M${i * 96 + 20} 0 L${i * 96 + 20} 1460`} />
        ))}
      </g>
      {/* tumpahan cahaya jendela di dinding (sore/pagi) */}
      {time !== 'malam' && !isJendela && (
        <rect x="700" y="480" width="380" height="980" fill={time === 'sore' ? 'rgba(201,106,46,0.10)' : 'rgba(122,156,198,0.12)'} />
      )}
      {room === 'tengah' && (
        <>
          {/* tikar tengah */}
          <rect x="190" y="1460" width="700" height="160" fill="#3a2a12" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
          <g stroke="rgba(255,214,130,0.22)" strokeWidth="2" fill="none">
            <path d="M190 1500 L890 1500 M190 1540 L890 1540 M190 1580 L890 1580" />
            <path d="M330 1460 L330 1620 M540 1460 L540 1620 M750 1460 L750 1620" />
          </g>
          {/* foto Santi di dinding */}
          {!photoHide && <FotoSanti bruise={bruise} />}
          {/* jendela kanan */}
          <g>
            <rect x="800" y="520" width="220" height="400" fill="#1a1206" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
            <rect x="816" y="536" width="188" height="368" fill="url(#rm-sky)" />
            {time === 'malam' && (
              <>
                <circle cx="910" cy="640" r="120" fill="url(#rm-moonglow)" />
                <circle cx="910" cy="640" r="52" fill="#7d1109" />
                <circle cx="892" cy="624" r="10" fill="rgba(0,0,0,0.35)" />
                <circle cx="926" cy="656" r="7" fill="rgba(0,0,0,0.3)" />
              </>
            )}
            <path d="M910 536 L910 904 M816 720 L1004 720" stroke="#1a1206" strokeWidth="10" />
          </g>
          {/* kursi/tikar duduk kanan */}
          <rect x="860" y="1380" width="160" height="80" rx="8" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" />
        </>
      )}
      {room === 'lorong' && (
        <>
          {/* dinding lorong kiri-kanan lebih gelap */}
          <rect x="0" y="0" width="180" height="1460" fill="rgba(0,0,0,0.45)" />
          <rect x="900" y="0" width="180" height="1460" fill="rgba(0,0,0,0.45)" />
          {/* jendela ujung lorong: bulan merah gelap */}
          <g opacity={moonShow}>
            <rect x="470" y="180" width="140" height="200" fill="#1a1206" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" />
            <circle cx="540" cy="280" r="90" fill="url(#rm-moonglow)" />
            <circle cx="540" cy="280" r="38" fill="#7d1109" />
          </g>
          {/* pintu kamar kosong tengah */}
          <DoorG frame={frame} shake={doorShake} open={doorOpen} ribbon={doorRibbon} />
          {/* bayangan rambut Santi di celah pintu */}
          {hairShadow > 0 && <SantiHairShadow frame={frame} x={540 + doorOpen * 60} y={760} opacity={hairShadow * 0.55} scale={0.9} />}
          {/* bayangan jari mengetuk: dari celah bawah (dalam, Shot 01) atau celah atas (luar, Shot 26) */}
          {knockShadow > 0 && <KnockShadow frame={frame} x={540} y={knockFromTop ? 640 : 1430} opacity={knockShadow} fromTop={knockFromTop} />}
          {/* pintu kamar Tata di sisi kanan lorong */}
          <g transform="translate(880 700)">
            <rect x="0" y="0" width="150" height="760" fill="#241708" stroke="rgba(255,214,130,0.45)" strokeWidth="3" />
            <path d="M12 12 L138 12 L138 370 L12 370 Z M12 390 L138 390 L138 748 L12 748 Z" stroke="rgba(255,214,130,0.25)" strokeWidth="2" fill="none" />
            <circle cx="18" cy="380" r="9" fill="#0a0805" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
          </g>
        </>
      )}
      {room === 'kamarTata' && (
        <>
          {/* ranjang kecil */}
          <g>
            <rect x="280" y="1300" width="520" height="60" rx="10" fill="#241708" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
            <rect x="280" y="1240" width="520" height="60" rx="10" fill="#3a2a12" stroke="rgba(255,214,130,0.45)" strokeWidth="2.5" />
            {/* selimut kecil */}
            <path d="M300 1240 L560 1240 L560 1300 L300 1300 Z" fill="#1d3315" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
            <path d="M280 1360 L300 1460 M780 1360 L800 1460" stroke="#241708" strokeWidth="14" strokeLinecap="round" />
          </g>
          {/* pintu kamar Tata */}
          <g transform="translate(880 700)">
            <rect x="0" y="0" width="150" height="760" fill="#241708" stroke="rgba(255,214,130,0.45)" strokeWidth="3" />
            <circle cx="18" cy="380" r="9" fill="#0a0805" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
          </g>
          {/* meja kecil + lampu minyak kamar Tata */}
          {lampAt === 'tata' && <LampTable frame={frame} x={900} y={1180} scale={0.8} />}
        </>
      )}
      {isJendela && (
        <>
          {/* JENDELA BESAR — transisi waktu Shot 25 lewat cahaya */}
          <g>
            <rect x="240" y="480" width="600" height="720" fill="#1a1206" stroke="rgba(255,214,130,0.55)" strokeWidth="4" />
            <rect x="264" y="504" width="552" height="672" fill="url(#rm-win)" />
            {winTime === 'malam' && (
              <>
                <circle cx="540" cy="700" r="200" fill="url(#rm-moonglow)" />
                <circle cx="540" cy="700" r="86" fill="#7d1109" />
                <circle cx="512" cy="676" r="14" fill="rgba(0,0,0,0.35)" />
                <circle cx="566" cy="724" r="10" fill="rgba(0,0,0,0.3)" />
              </>
            )}
            {winTime === 'pagi' && (
              <g fill="rgba(255,255,255,0.5)">
                <circle cx="700" cy="600" r="26" />
                <circle cx="740" cy="640" r="18" />
              </g>
            )}
            <path d="M540 504 L540 1176 M264 840 L816 840" stroke="#1a1206" strokeWidth="14" />
          </g>
          {/* tumpahan cahaya jendela di lantai */}
          <rect x="300" y="1460" width="480" height="160" fill={winTime === 'pagi' ? 'rgba(122,156,198,0.16)' : winTime === 'sore' ? 'rgba(201,106,46,0.14)' : 'rgba(125,17,9,0.10)'} />
          {/* pintu kamar Tata (malam, lorong) */}
          {windowPhase >= 0.66 && <DoorG frame={frame} shake={doorShake} open={0} ribbon />}
        </>
      )}
      {/* lantai kayu */}
      <rect x="0" y="1460" width="1080" height="460" fill="#1c1206" />
      <g stroke="rgba(0,0,0,0.4)" strokeWidth="3">
        {Array.from({length: 8}, (_, i) => (
          <path key={i} d={`M0 ${1500 + i * 52} L1080 ${1500 + i * 52}`} />
        ))}
      </g>
      <rect x="0" y="1460" width="1080" height="10" fill="rgba(255,214,130,0.25)" />
      {/* lampu minyak di meja (satu-satunya per frame, R17) */}
      {lampAt === 'tengah' && room === 'tengah' && <LampTable frame={frame} x={270} y={1330} />}
      {lampAt === 'lorong' && room === 'lorong' && <LampTable frame={frame} x={240} y={1330} scale={0.9} />}
      {/* glow amber lembut di sekitar lampu (hanya bila lampu memang digambar) */}
      {((lampAt === 'tengah' && room === 'tengah') || (lampAt === 'lorong' && room === 'lorong') || (lampAt === 'tata' && room === 'kamarTata')) && (
        <circle cx={lampAt === 'tata' ? 900 : lampAt === 'lorong' ? 240 : 270} cy={lampAt === 'tata' ? 1150 : 1300} r="260" fill="url(#rm-lampglow)" opacity={lampFlick * 0.8} />
      )}
      {/* kabut tipis di lantai (R65) */}
      {fog > 0 && (
        <g opacity={fog}>
          <ellipse cx={540 + Math.sin(frame * 0.008) * 24} cy="1560" rx="520" ry="90" fill="rgba(200,215,230,0.10)" />
          <ellipse cx={540 - Math.sin(frame * 0.006) * 30} cy="1700" rx="560" ry="110" fill="rgba(190,205,225,0.08)" />
        </g>
      )}
    </svg>
  );
};

/* ================= SET MEMOTRET: GANG JAKARTA + RUMAH KOSONG =================
   Koordinat SVG 1080x1920, garis lantai gang y=1460 (DIKUNCI, R06).
   Layout DIKUNCI: dinding gang kiri x=0-180, kanan x=900-1080; rumah kosong
   tengah x=340-740 y=420-1460 (dua lantai); jendela lantai atas x=470-610
   y=560-760 (SATU jendela menyala, lainnya gelap); pintu rumah x=480-600
   y=1000-1460; lampu jalan kiri x=120 y=1100-1460; rumah Bu Minah kiri
   x=40-300 y=700-1460 (jendela hangat menyala). Bulan merah gelap di langit.
   R65: SEMUA glow/kabut = radial gradient memudar — JANGAN elips fill
   seragam bertepi keras. */

export type GangTime = 'magrib' | 'malam' | 'siang' | 'pagi';

const GANG_SKY: Record<GangTime, [string, string, string]> = {
  magrib: ['#c96a2e', '#8a4a22', '#3a2412'],
  malam: ['#04060e', '#070a1c', '#0d0f1e'],
  siang: ['#c98a4e', '#a8bdd4', '#d8d5c6'],
  pagi: ['#7a9cc6', '#a8bdd4', '#d8d5c6'],
};

export const GangSet: React.FC<{
  frame: number; time?: GangTime; fog?: number;
  windowLit?: number; // 0 gelap .. 1 menyala (Shot 14: lebih terang = 1.4)
  windowRaka?: number; // 0..1 siluet Raka berdiri di jendela (Shot 25-26)
  houseWarm?: number; // 0..1 jendela rumah Bu Minah hangat menyala
  moonShow?: number; // bulan merah gelap di langit
  flash?: number; // kilat kamera: 0..1 flash putih sesaat (Shot 19)
}> = ({frame, time = 'magrib', fog = 0.5, windowLit = 1, windowRaka = 0, houseWarm = 0, moonShow = 0, flash = 0}) => {
  const [c0, c1, c2] = GANG_SKY[time];
  const pulse = 0.92 + 0.08 * Math.sin(frame * 0.4);
  const lit = Math.max(0, Math.min(1.4, windowLit)) * pulse;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="mg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c0} /><stop offset="55%" stopColor={c1} /><stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id="mg-winglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,200,100,0.75)" /><stop offset="45%" stopColor="rgba(255,180,70,0.28)" /><stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <radialGradient id="mg-lampglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,205,110,0.55)" /><stop offset="45%" stopColor="rgba(255,180,70,0.20)" /><stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
        <radialGradient id="mg-moonglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(125,17,9,0.55)" /><stop offset="55%" stopColor="rgba(125,17,9,0.18)" /><stop offset="100%" stopColor="rgba(125,17,9,0)" />
        </radialGradient>
        <radialGradient id="mg-warmglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,190,90,0.5)" /><stop offset="50%" stopColor="rgba(255,170,60,0.15)" /><stop offset="100%" stopColor="rgba(255,170,60,0)" />
        </radialGradient>
      </defs>
      {/* langit */}
      <rect x="0" y="0" width="1080" height="1460" fill="url(#mg-sky)" />
      {/* bulan merah gelap */}
      {moonShow > 0 && (
        <g opacity={moonShow}>
          <circle cx="850" cy="220" r="170" fill="url(#mg-moonglow)" />
          <circle cx="850" cy="220" r="72" fill="#7d1109" />
          <circle cx="828" cy="200" r="12" fill="rgba(0,0,0,0.35)" />
          <circle cx="872" cy="238" r="9" fill="rgba(0,0,0,0.3)" />
        </g>
      )}
      {/* kabel listrik di atas gang */}
      <g stroke="rgba(0,0,0,0.6)" strokeWidth="4" fill="none">
        <path d="M0 300 Q270 340 540 310 Q810 280 1080 320" />
        <path d="M0 340 Q270 380 540 350 Q810 320 1080 360" />
      </g>
      {/* dinding gang kiri-kanan (bata gelap) */}
      <rect x="0" y="0" width="180" height="1460" fill="#241708" />
      <rect x="900" y="0" width="180" height="1460" fill="#241708" />
      <g stroke="rgba(0,0,0,0.4)" strokeWidth="2.5">
        {Array.from({length: 10}, (_, i) => (
          <path key={i} d={`M0 ${140 + i * 140} L180 ${140 + i * 140} M900 ${140 + i * 140} L1080 ${140 + i * 140}`} />
        ))}
      </g>
      {/* RUMAH BU MINAH (kiri, berpenghuni — jendela hangat) */}
      <g opacity={0.95}>
        <rect x="40" y="700" width="260" height="760" fill="#2e2010" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
        <rect x="90" y="820" width="110" height="140" fill="#1a1206" stroke="rgba(255,214,130,0.45)" strokeWidth="2.5" />
        {houseWarm > 0 && (
          <>
            <circle cx="145" cy="890" r="110" fill="url(#mg-warmglow)" opacity={houseWarm} />
            <rect x="90" y="820" width="110" height="140" fill="rgba(255,190,90,0.85)" opacity={houseWarm} />
            <path d="M145 820 L145 960 M90 890 L200 890" stroke="#1a1206" strokeWidth="8" opacity={houseWarm} />
          </>
        )}
        <rect x="120" y="1100" width="100" height="360" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="2.5" />
        <circle cx="205" cy="1280" r="8" fill="#0a0805" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
      </g>
      {/* RUMAH KOSONG ujung gang (tengah, dua lantai, cat mengelupas) */}
      <g>
        <rect x="340" y="420" width="400" height="1040" fill="#241708" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
        {/* cat mengelupas + debu */}
        <g fill="rgba(0,0,0,0.35)">
          <path d="M360 500 L420 480 L410 560 L360 580 Z" />
          <path d="M680 640 L730 620 L720 700 L680 720 Z" />
          <path d="M380 900 L450 880 L440 960 L380 980 Z" />
          <path d="M640 1080 L700 1060 L690 1140 L640 1160 Z" />
        </g>
        <path d="M340 420 L740 420" stroke="rgba(255,214,130,0.5)" strokeWidth="4" />
        {/* lantai 2: jendela kiri + kanan GELAP, tengah MENYALA */}
        <rect x="370" y="560" width="70" height="110" fill="#0a0805" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
        <rect x="640" y="560" width="70" height="110" fill="#0a0805" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
        <path d="M370 615 L440 615 M640 615 L710 615" stroke="rgba(255,214,130,0.2)" strokeWidth="2" />
        {/* JENDELA MENYALA lantai atas (tengah) — fokus utama episode */}
        <g>
          <rect x="470" y="560" width="140" height="200" fill="#1a1206" stroke="rgba(255,214,130,0.6)" strokeWidth="3" />
          {lit > 0.02 && (
            <>
              <circle cx="540" cy="660" r="170" fill="url(#mg-winglow)" opacity={Math.min(1, lit)} />
              <rect x="470" y="560" width="140" height="200" fill={`rgba(255,190,90,${0.55 + 0.35 * Math.min(1, lit)})`} />
              <path d="M540 560 L540 760 M470 660 L610 660" stroke="#1a1206" strokeWidth="10" />
            </>
          )}
          {lit <= 0.02 && <path d="M540 560 L540 760 M470 660 L610 660" stroke="#1a1206" strokeWidth="10" />}
          {/* siluet Raka di jendela (Shot 25-26) */}
          {windowRaka > 0 && (
            <g opacity={windowRaka}>
              {/* R74: jambul spiky Raka Memotret — siluet di jendela harus
                  orang yang sama dengan Raka di gang */}
              <path d="M528 596 L534 580 L540 594 Z" fill="#04060a" />
              <path d="M544 592 L550 576 L556 594 Z" fill="#04060a" />
              <ellipse cx="540" cy="620" rx="26" ry="30" fill="#04060a" />
              <path d="M516 650 L564 650 L560 760 L520 760 Z" fill="#04060a" />
              <rect x="556" y="640" width="34" height="22" rx="3" fill="#0d0a06" stroke="rgba(255,214,130,0.7)" strokeWidth="2" />
              <circle cx="573" cy="651" r="7" fill="#1a2436" stroke="rgba(255,214,130,0.7)" strokeWidth="1.5" />
            </g>
          )}
        </g>
        {/* lantai 1: pintu tertutup + jendela gelap */}
        <rect x="480" y="1000" width="120" height="460" fill="#1c1206" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
        <path d="M492 1012 L588 1012 L588 1240 L492 1240 Z M492 1252 L588 1252 L588 1448 L492 1448 Z" stroke="rgba(255,214,130,0.25)" strokeWidth="2" fill="none" />
        <circle cx="576" cy="1230" r="9" fill="#0a0805" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        <rect x="380" y="1060" width="70" height="110" fill="#0a0805" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
        <rect x="630" y="1060" width="70" height="110" fill="#0a0805" stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
      </g>
      {/* lampu jalan kiri */}
      <g opacity={time === 'siang' || time === 'pagi' ? 0.35 : 1}>
        <path d="M120 1460 L120 1120" stroke="#0d0805" strokeWidth="10" strokeLinecap="round" />
        <path d="M120 1120 L180 1120" stroke="#0d0805" strokeWidth="8" strokeLinecap="round" />
        <circle cx="188" cy="1120" r="130" fill="url(#mg-lampglow)" />
        <ellipse cx="188" cy="1096" rx="22" ry="14" fill="#ffe9a8" opacity="0.95" />
        <rect x="176" y="1108" width="24" height="18" rx="4" fill="#04060a" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        <ellipse cx="188" cy="1470" rx="150" ry="26" fill="rgba(255,200,100,0.16)" />
      </g>
      {/* lantai gang */}
      <rect x="0" y="1460" width="1080" height="460" fill="#1c1206" />
      <g stroke="rgba(0,0,0,0.4)" strokeWidth="3">
        {Array.from({length: 8}, (_, i) => (
          <path key={i} d={`M0 ${1500 + i * 52} L1080 ${1500 + i * 52}`} />
        ))}
      </g>
      <rect x="0" y="1460" width="1080" height="10" fill="rgba(255,214,130,0.25)" />
      {/* kabut tipis di lantai gang (R65) */}
      {fog > 0 && (
        <g opacity={fog}>
          <ellipse cx={540 + Math.sin(frame * 0.008) * 24} cy="1560" rx="520" ry="90" fill="rgba(200,215,230,0.10)" />
          <ellipse cx={540 - Math.sin(frame * 0.006) * 30} cy="1700" rx="560" ry="110" fill="rgba(190,205,225,0.08)" />
        </g>
      )}
      {/* kilat kamera: flash putih sesaat (Shot 19) */}
      {flash > 0 && <rect x="0" y="0" width="1080" height="1920" fill="#ffffff" opacity={flash} />}
    </svg>
  );
};

/* ---------------- KAMAR GELAP RAKA ----------------
   Safelight merah (glow radial merah, R65) + meja + nampan cairan +
   tali jemuran foto. Geometri DIKUNCI: meja x=180-900 y=1300-1460,
   tali foto y=560-700, safelight x=880 y=420. Lantai y=1460. */
export const DarkroomSet: React.FC<{
  frame: number; photos?: number; // jumlah foto di tali (Shot 09-10)
  photo37?: number; // 0..1 foto ke-37 terpisah di meja (Shot 11)
  trayGlow?: number; // 0..1 gambar muncul di cairan (Shot 10, 22)
}> = ({frame, photos = 0, photo37 = 0, trayGlow = 0}) => {
  const flick = 0.94 + 0.06 * Math.sin(frame * 0.5);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <radialGradient id="mg-redglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(200,60,60,0.5)" /><stop offset="45%" stopColor="rgba(160,40,40,0.18)" /><stop offset="100%" stopColor="rgba(160,40,40,0)" />
        </radialGradient>
        <radialGradient id="mg-redground" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(200,60,60,0.25)" /><stop offset="60%" stopColor="rgba(160,40,40,0.08)" /><stop offset="100%" stopColor="rgba(160,40,40,0)" />
        </radialGradient>
      </defs>
      {/* dinding kamar gelap */}
      <rect x="0" y="0" width="1080" height="1460" fill="#120608" />
      <g stroke="rgba(0,0,0,0.4)" strokeWidth="3">
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d={`M${i * 96 + 20} 0 L${i * 96 + 20} 1460`} />
        ))}
      </g>
      {/* SAFELIGHT MERAH (satu-satunya cahaya kamar gelap) */}
      <g opacity={flick}>
        <circle cx="880" cy="420" r="280" fill="url(#mg-redglow)" />
        <ellipse cx="880" cy="1460" rx="300" ry="60" fill="url(#mg-redground)" />
        <rect x="850" y="380" width="60" height="80" rx="8" fill="#04060a" stroke="rgba(255,120,120,0.6)" strokeWidth="2.5" />
        <ellipse cx="880" cy="428" rx="18" ry="24" fill="#ff6a5e" opacity="0.95" />
        <ellipse cx="880" cy="428" rx="8" ry="12" fill="#ffd0c8" opacity="0.95" />
        <path d="M880 380 L880 340" stroke="#0d0805" strokeWidth="8" strokeLinecap="round" />
      </g>
      {/* tali jemuran foto */}
      <path d="M120 600 L960 600" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
      {Array.from({length: photos}, (_, i) => {
        const px = 170 + i * 170;
        const sway = Math.sin(frame * 0.05 + i * 1.2) * 3;
        return (
          <g key={i} transform={`translate(${px + sway} 600)`}>
            <rect x="-8" y="-6" width="16" height="12" rx="2" fill="#8a1f1f" />
            <rect x="-62" y="0" width="124" height="150" rx="4" fill="#efe8d2" stroke="rgba(255,214,130,0.6)" strokeWidth="2.5" />
            <rect x="-52" y="10" width="104" height="100" fill="#1a1208" />
            <path d="M-42 70 L-10 40 L22 70 Z" fill="#0d0805" />
            <rect x="-38" y="70" width="76" height="40" fill="#0d0805" />
            <rect x="-6" y="78" width="14" height="20" fill="#f5a623" />
            <rect x="-52" y="118" width="104" height="22" fill="#efe8d2" />
          </g>
        );
      })}
      {/* meja + nampan cairan */}
      <rect x="180" y="1300" width="720" height="160" fill="#241708" stroke="rgba(255,214,130,0.45)" strokeWidth="3" />
      <ellipse cx="540" cy="1330" rx="260" ry="34" fill="#1d2f45" stroke="rgba(255,120,120,0.5)" strokeWidth="3" />
      <ellipse cx="540" cy="1330" rx="220" ry="24" fill="#24405a" opacity={0.7 + 0.3 * trayGlow} />
      {/* gambar muncul di cairan (Shot 10, 22): rumah + jendela menyala samar */}
      {trayGlow > 0 && (
        <g opacity={trayGlow}>
          <path d="M470 1330 L540 1290 L610 1330 Z" fill="#0d0805" />
          <rect x="480" y="1330" width="120" height="20" fill="#0d0805" />
          <rect x="528" y="1306" width="24" height="24" fill="#f5a623" />
        </g>
      )}
      {/* rol film + kamera di meja.
          C2 (audit ulang v1): rol di meja DIGAMBAR ULANG sebagai SILINDER
          (tutup elips + pita label) + lidah film berlubang — tanpa
          lingkaran lensa, supaya tidak terbaca sebagai kamera kedua. */}
      <g transform="translate(240 1240)">
        <rect x="-16" y="-20" width="32" height="44" rx="6" fill="#2a2a2e" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
        <ellipse cx="0" cy="-20" rx="16" ry="5" fill="#4a4a52" stroke="rgba(255,214,130,0.5)" strokeWidth="1.5" />
        <rect x="-16" y="-2" width="32" height="8" fill="#8a7a4a" />
        <path d="M-7 24 L-10 52 L10 52 L7 24 Z" fill="#c9b896" />
        <g fill="rgba(60,45,20,0.7)">
          <rect x="-8" y="30" width="3" height="3.5" /><rect x="5" y="30" width="3" height="3.5" />
          <rect x="-8" y="40" width="3" height="3.5" /><rect x="5" y="40" width="3" height="3.5" />
        </g>
      </g>
      <g transform="translate(820 1230)">
        <rect x="-38" y="-20" width="68" height="40" rx="6" fill="#0d0a06" stroke="rgba(255,214,130,0.6)" strokeWidth="2.5" />
        <circle cx="14" cy="0" r="13" fill="#1a2436" stroke="rgba(255,214,130,0.7)" strokeWidth="2" />
        <circle cx="14" cy="0" r="5" fill="#3a5a7a" />
      </g>
      {/* foto ke-37 terpisah di ujung meja (Shot 11)
          R73 frame-check f1590: posisi lama (840,1420) keluar frame kanan
          + tertutup subtitle — PINDAH ke ujung kiri meja (210,1350),
          terbaca penuh di frame Shot 11, jauh dari nampan/rol/Raka */}
      {photo37 > 0 && (
        <g opacity={photo37} transform="translate(210 1350) rotate(-8)">
          <rect x="0" y="0" width="110" height="132" rx="4" fill="#efe8d2" stroke="rgba(255,214,130,0.8)" strokeWidth="2.5" />
          <rect x="8" y="8" width="94" height="90" fill="#1a1208" />
          <path d="M18 66 L40 44 L62 66 Z" fill="#0d0805" />
          <rect x="22" y="66" width="66" height="32" fill="#0d0805" />
          <rect x="46" y="72" width="12" height="18" fill="#f5a623" />
        </g>
      )}
      {/* lantai kamar */}
      <rect x="0" y="1460" width="1080" height="460" fill="#1c1206" />
      <g stroke="rgba(0,0,0,0.4)" strokeWidth="3">
        {Array.from({length: 8}, (_, i) => (
          <path key={i} d={`M0 ${1500 + i * 52} L1080 ${1500 + i * 52}`} />
        ))}
      </g>
      <rect x="0" y="1460" width="1080" height="10" fill="rgba(255,120,120,0.25)" />
    </svg>
  );
};

/* ---------------- FOTO CETAK BESAR (close-up Shot 12, 22, 24) ----------------
   Kertas foto memenuhi frame; gambar di dalam foto BERBEDA per kind:
   - 'jendela': rumah + jendela menyala (foto biasa, Shot 10)
   - 'dariDalam': sudut DARI DALAM jendela melihat keluar ke gang + Raka
     berdiri di jendela (foto ke-37, Shot 12)
   - 'kosong': jendela KOSONG gelap, tidak ada siapa-siapa (Shot 22)
   - 'rakaDiJendela': jendela + Raka berdiri di dalamnya (payoff, Shot 24)
   R70: gambar penuh terbaca, jangan tertutup tangan — komponen ini
   digambar sendiri (bukan di tangan figure) di close-up. */
export type FotoKind = 'jendela' | 'dariDalam' | 'kosong' | 'rakaDiJendela';
export const FotoCetak: React.FC<{frame: number; kind?: FotoKind; pushIn?: number; reveal?: number}> = ({frame, kind = 'jendela', pushIn = 0, reveal = 1}) => {
  const scale = 1 + pushIn * 0.08;
  const sway = Math.sin(frame * 0.05) * 2;
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
      <div style={{transform: `scale(${scale}) rotate(${sway * 0.3}deg)`}}>
        <svg viewBox="0 0 760 940" style={{width: 760, height: 940}}>
          <defs>
            <radialGradient id="mg-winglow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,200,100,0.75)" /><stop offset="45%" stopColor="rgba(255,180,70,0.28)" /><stop offset="100%" stopColor="rgba(255,170,60,0)" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="760" height="940" rx="10" fill="#efe8d2" stroke="rgba(255,214,130,0.8)" strokeWidth="4" />
          <rect x="30" y="30" width="700" height="760" fill="#1a1208" />
          {kind === 'jendela' && (
            <g>
              <rect x="130" y="180" width="500" height="560" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
              <rect x="290" y="260" width="180" height="260" fill="#1a1206" stroke="rgba(255,214,130,0.6)" strokeWidth="3" />
              <circle cx="380" cy="390" r="200" fill="url(#mg-winglow)" />
              <rect x="290" y="260" width="180" height="260" fill="rgba(255,190,90,0.85)" />
              <path d="M380 260 L380 520 M290 390 L470 390" stroke="#1a1206" strokeWidth="12" />
              <rect x="240" y="620" width="280" height="120" fill="#1c1206" />
            </g>
          )}
          {kind === 'dariDalam' && (
            <g>
              {/* M3 (audit ulang v1): sudut DARI DALAM jendela DIGAMBAR ULANG.
                  Versi lama: Raka TERLALU BESAR menutupi hampir seluruh
                  jendela + "rumah seberang" hanya 2 kotak cokelat abstrak —
                  tidak terbaca sebagai gang. Sekarang: Raka DIPERKECIL
                  (0,62x) + digeser ke KANAN, gang + rumah seberang + lampu
                  jalan terbaca jelas di 2/3 kiri frame. Urutan: langit/gang/
                  rumah -> kusen jendela -> Raka (paling depan, di jendela). */}
              <rect x="30" y="30" width="700" height="760" fill="#3a2a1a" />
              {/* langit malam di atas gang */}
              <rect x="90" y="120" width="580" height="200" fill="#0d0f1e" />
              {/* tanah gang */}
              <rect x="90" y="320" width="580" height="280" fill="#1c1206" />
              {/* rumah-rumah seberang: atap segitiga + dinding + jendela menyala */}
              <g>
                <path d="M110 420 L170 360 L230 420 Z" fill="#0d0805" />
                <rect x="120" y="420" width="100" height="70" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
                <rect x="140" y="435" width="20" height="26" fill="#f5a623" />
                <rect x="180" y="435" width="16" height="20" fill="#f5a623" opacity="0.7" />
                <path d="M270 420 L330 355 L390 420 Z" fill="#0d0805" />
                <rect x="280" y="420" width="100" height="70" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
                <rect x="300" y="435" width="20" height="26" fill="#f5a623" />
                <rect x="340" y="435" width="16" height="20" fill="#f5a623" opacity="0.7" />
                <path d="M430 420 L490 360 L550 420 Z" fill="#0d0805" />
                <rect x="440" y="420" width="100" height="70" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
                <rect x="460" y="435" width="20" height="26" fill="#f5a623" />
              </g>
              {/* jalan gang + garis tengah */}
              <rect x="90" y="490" width="580" height="110" fill="#241708" />
              <path d="M90 545 L670 545" stroke="rgba(255,214,130,0.35)" strokeWidth="4" strokeDasharray="24 18" />
              {/* lampu jalan di celah rumah 1-2 + genangan cahaya */}
              <circle cx="250" cy="372" r="70" fill="url(#mg-winglow)" opacity="0.55" />
              <path d="M250 490 L250 380" stroke="#0d0805" strokeWidth="8" strokeLinecap="round" />
              <circle cx="250" cy="372" r="10" fill="#f5a623" />
              <ellipse cx="250" cy="545" rx="70" ry="14" fill="url(#mg-winglow)" opacity="0.5" />
              {/* kusen jendela (bingkai + palang) di depan pemandangan */}
              <g stroke="rgba(255,214,130,0.55)" strokeWidth="5" fill="none">
                <path d="M90 120 L670 120 M90 600 L670 600 M90 120 L90 600 M670 120 L670 600" />
                <path d="M380 120 L380 600 M90 360 L670 360" />
              </g>
              {/* Raka berdiri di jendela (di dalam foto) — DIPERKECIL +
                  digeser kanan supaya gang terbaca; helai rambut + rim
                  light supaya figur terbaca sekali lirik */}
              <g transform="translate(317 180) scale(0.62)">
                {/* R74: jambul spiky Raka Memotret di atas kepala */}
                <path d="M356 178 L364 158 L372 176 Z" fill="#04060a" stroke="rgba(255,214,130,0.5)" strokeWidth="1.5" />
                <path d="M384 176 L392 156 L400 176 Z" fill="#04060a" stroke="rgba(255,214,130,0.5)" strokeWidth="1.5" />
                <ellipse cx="380" cy="240" rx="58" ry="66" fill="#04060a" />
                <path d="M330 190 Q380 165 430 190" stroke="rgba(255,214,130,0.9)" strokeWidth="3" fill="none" />
                <path d="M344 182 Q360 168 372 176" stroke="rgba(255,214,130,0.7)" strokeWidth="2" fill="none" />
                <path d="M416 182 Q400 168 388 176" stroke="rgba(255,214,130,0.7)" strokeWidth="2" fill="none" />
                <path d="M332 300 L428 300 L420 520 L340 520 Z" fill="#04060a" />
                <path d="M428 300 L420 520" stroke="rgba(255,214,130,0.85)" strokeWidth="3" />
                <rect x="418" y="326" width="76" height="48" rx="6" fill="#0d0a06" stroke="rgba(255,214,130,0.85)" strokeWidth="3" />
                <circle cx="456" cy="350" r="15" fill="#1a2436" stroke="rgba(255,214,130,0.85)" strokeWidth="2.5" />
                <circle cx="456" cy="350" r="5" fill="#3a5a7a" />
                <path d="M330 300 L300 240" stroke="#04060a" strokeWidth="10" strokeLinecap="round" />
              </g>
            </g>
          )}
          {kind === 'kosong' && (
            <g>
              {/* R73 frame-check f3210: foto terlalu gelap/muddy — kaca
                  jendela + kusen DITERANGKAN sedikit supaya bentuk jendela
                  kosong terbaca sekali lirik (tetap gelap, bukan menyala) */}
              <rect x="130" y="180" width="500" height="560" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
              <rect x="290" y="260" width="180" height="260" fill="#101a2a" stroke="rgba(255,214,130,0.7)" strokeWidth="3" />
              <path d="M380 260 L380 520 M290 390 L470 390" stroke="rgba(255,214,130,0.55)" strokeWidth="8" />
              <rect x="240" y="620" width="280" height="120" fill="#1c1206" />
            </g>
          )}
          {kind === 'rakaDiJendela' && (
            <g>
              <rect x="130" y="180" width="500" height="560" fill="#241708" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
              {/* R76: dasar = jendela KOSONG gelap (foto yang SAMA seperti
                  Shot 22 sebelum reveal) + kusen */}
              <rect x="290" y="260" width="180" height="260" fill="#101a2a" stroke="rgba(255,214,130,0.7)" strokeWidth="3" />
              <path d="M380 260 L380 520 M290 390 L470 390" stroke="#1a1206" strokeWidth="12" />
              {/* R76: reveal — jendela menyala + Raka muncul (opacity 0→1
                  selama f3510-3550, tepat saat narasi "kini berdiri dirinya
                  sendiri" + boom di mix) */}
              <g opacity={reveal}>
                <circle cx="380" cy="390" r="200" fill="url(#mg-winglow)" />
                <rect x="290" y="260" width="180" height="260" fill="rgba(255,190,90,0.7)" />
                {/* Raka berdiri di jendela */}
                <g>
                  {/* R74: jambul spiky Raka Memotret di atas kepala */}
                  <path d="M366 302 L372 288 L378 300 Z" fill="#04060a" stroke="rgba(255,214,130,0.5)" strokeWidth="1.5" />
                  <path d="M384 300 L390 286 L396 300 Z" fill="#04060a" stroke="rgba(255,214,130,0.5)" strokeWidth="1.5" />
                  <ellipse cx="380" cy="340" rx="34" ry="40" fill="#04060a" />
                  <path d="M352 380 L408 380 L404 520 L356 520 Z" fill="#04060a" />
                  <rect x="404" y="400" width="44" height="30" rx="4" fill="#0d0a06" stroke="rgba(255,214,130,0.7)" strokeWidth="2.5" />
                  <circle cx="426" cy="415" r="10" fill="#1a2436" stroke="rgba(255,214,130,0.7)" strokeWidth="2" />
                </g>
              </g>
              <rect x="240" y="620" width="280" height="120" fill="#1c1206" />
            </g>
          )}
          <rect x="30" y="820" width="700" height="90" fill="#efe8d2" />
          <rect x="60" y="850" width="300" height="10" rx="5" fill="rgba(60,45,20,0.35)" />
          <rect x="60" y="872" width="200" height="10" rx="5" fill="rgba(60,45,20,0.25)" />
        </svg>
      </div>
    </div>
  );
};

/* ---------------- BINGKAI VIEWFINDER (POV lensa Shot 07, 17) ----------------
   Garis bingkai tipis + bracket fokus di tengah — jangan menutupi jendela. */
export const Viewfinder: React.FC<{frame: number}> = ({frame}) => {
  const blink = frame % 60 < 30 ? 1 : 0.35;
  const shakeX = Math.sin(frame * 0.9) * 2;
  const shakeY = Math.cos(frame * 0.7) * 2;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', transform: `translate(${shakeX}px, ${shakeY}px)`}}>
      <div style={{position: 'absolute', inset: 40, border: '3px solid rgba(255,240,200,0.55)', borderRadius: 8}} />
      <div style={{position: 'absolute', left: '50%', top: '50%', width: 180, height: 180, transform: 'translate(-50%,-50%)', opacity: blink}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 44, height: 44, borderLeft: '4px solid rgba(255,240,200,0.9)', borderTop: '4px solid rgba(255,240,200,0.9)'}} />
        <div style={{position: 'absolute', right: 0, top: 0, width: 44, height: 44, borderRight: '4px solid rgba(255,240,200,0.9)', borderTop: '4px solid rgba(255,240,200,0.9)'}} />
        <div style={{position: 'absolute', left: 0, bottom: 0, width: 44, height: 44, borderLeft: '4px solid rgba(255,240,200,0.9)', borderBottom: '4px solid rgba(255,240,200,0.9)'}} />
        <div style={{position: 'absolute', right: 0, bottom: 0, width: 44, height: 44, borderRight: '4px solid rgba(255,240,200,0.9)', borderBottom: '4px solid rgba(255,240,200,0.9)'}} />
      </div>
      <div style={{position: 'absolute', left: 60, bottom: 60, fontFamily: 'Arial, sans-serif', fontSize: 26, fontWeight: 700, letterSpacing: 3, color: 'rgba(255,240,200,0.8)'}}>36 EXP • f/2.8 • 1/125</div>
    </div>
  );
};
