import React from 'react';

/* ---------------- set bersama: jalan / rumah panggung / bambu / cermin ----------------
   Koordinat SVG 1080x1920, garis lantai y=1460 (tanah halaman y=1700 di s2).
   Bulan merah darah = cahaya kunci seri. Semua deterministik. */

/* ================= v2 — tekstur prosedural + perspektif =================
   Semua deterministik (seed dari sin, tanpa Math.random) supaya tiap frame
   render identik. Tekstur via pola SVG (murah, tidak menambah ribuan node),
   perspektif via bidang tanah dengan titik lenyap + pita kedalaman +
   atmospheric perspective + bayangan kontak. */

const sr = (i: number, salt = 0) => {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/* Bayangan kontak lembut di tanah (HTML div, radial-gradient). x = tengah
   bayangan, y = garis tanah. Dipakai di Video.tsx di bawah karakter/properti. */
export const ContactShadow: React.FC<{x: number; y?: number; rx?: number; ry?: number; opacity?: number}> = ({x, y = 1460, rx = 90, ry = 15, opacity = 0.55}) => (
  <div style={{position: 'absolute', left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 70%)', opacity, pointerEvents: 'none'}} />
);

/* Bidang tanah dengan perspektif: garis konvergen ke titik lenyap (540,1460),
   pita kedalaman (jarak antar garis membesar ke depan), kerikil, bekas ban,
   genangan. `pid` = prefix unik untuk id pola di SVG pemakai. */
export const GroundPlane: React.FC<{morning?: boolean; pid: string; flick?: number; tracks?: boolean}> = ({morning = false, pid, flick = 1, tracks = true}) => {
  const pebbles = Array.from({length: 22}).map((_, i) => {
    const x = sr(i, 3) * 160;
    const y = sr(i, 7) * 160;
    const r = 2 + sr(i, 11) * 4;
    const c = sr(i, 13) > 0.5 ? 'rgba(255,220,150,0.28)' : 'rgba(0,0,0,0.30)';
    return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill={c} />;
  });
  const ticks = [1530, 1620, 1730, 1860];
  return (
    <g>
      <defs>
        <pattern id={`${pid}-gravel`} width="160" height="160" patternUnits="userSpaceOnUse">
          {pebbles}
        </pattern>
        <linearGradient id={`${pid}-gfade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={morning ? 'rgba(120,130,140,0.35)' : 'rgba(0,0,0,0.45)'} />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </linearGradient>
        <linearGradient id={`${pid}-haze`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(200,210,225,0)" />
          <stop offset="50%" stopColor={morning ? 'rgba(210,220,230,0.20)' : 'rgba(200,210,225,0.18)'} />
          <stop offset="100%" stopColor="rgba(200,210,225,0)" />
        </linearGradient>
      </defs>
      {/* kerikil + gradasi kedalaman */}
      <rect x="0" y="1460" width="1080" height="460" fill={`url(#${pid}-gravel)`} opacity="0.55" />
      <rect x="0" y="1460" width="1080" height="460" fill={`url(#${pid}-gfade)`} />
      {/* garis konvergen ke titik lenyap */}
      <g stroke={morning ? 'rgba(60,70,80,0.28)' : 'rgba(255,225,160,0.13)'} strokeWidth="3">
        {[60, 240, 420, 660, 840, 1020].map((bx) => (
          <path key={bx} d={`M540 1460 L${bx} 1920`} fill="none" />
        ))}
      </g>
      {/* pita kedalaman */}
      <g stroke={morning ? 'rgba(60,70,80,0.22)' : 'rgba(255,225,160,0.09)'} strokeWidth="3">
        {ticks.map((y) => (
          <path key={y} d={`M0 ${y} L1080 ${y}`} fill="none" />
        ))}
      </g>
      {/* bekas ban: dua jalur mengembang ke depan */}
      {tracks && (
        <g fill="rgba(0,0,0,0.26)">
          <path d="M492 1460 L556 1460 L600 1920 L420 1920 Z" />
          <path d="M560 1460 L624 1460 L700 1920 L580 1920 Z" opacity="0.8" />
        </g>
      )}
      {/* genangan: pantulan cahaya */}
      {morning ? (
        <g>
          <ellipse cx="300" cy="1700" rx="180" ry="20" fill="rgba(220,228,236,0.28)" />
          <ellipse cx="800" cy="1830" rx="220" ry="24" fill="rgba(220,228,236,0.22)" />
        </g>
      ) : (
        <g opacity={flick}>
          <ellipse cx="300" cy="1700" rx="180" ry="20" fill="rgba(255,196,92,0.10)" />
          <ellipse cx="800" cy="1830" rx="220" ry="24" fill="rgba(255,196,92,0.08)" />
          <ellipse cx="540" cy="1560" rx="300" ry="26" fill="rgba(255,196,92,0.10)" />
        </g>
      )}
      {/* kabut horizon (atmospheric perspective) */}
      <rect x="0" y="1400" width="1080" height="90" fill={`url(#${pid}-haze)`} />
    </g>
  );
};

/* Bulan merah darah besar — cahaya kunci seri JANGAN MENOLEH.
   v3 (revisi Paduka 9 Des 2026): diredam — merah darah GELAP dan dalam,
   saturasi turun, halo lebih lembut. Identitas bulan darah TETAP, hanya
   intensitas merahnya dikurangi supaya tidak terlihat seperti cakram
   merah menyala (neon). */
export const RedMoon: React.FC<{cx?: number; cy?: number; r?: number; opacity?: number}> = ({cx = 540, cy = 330, r = 130, opacity = 1}) => (
  <g opacity={opacity}>
    <circle cx={cx} cy={cy} r={r * 2.1} fill="rgba(150,30,22,0.08)" />
    <circle cx={cx} cy={cy} r={r * 1.5} fill="rgba(165,36,24,0.12)" />
    <circle cx={cx} cy={cy} r={r} fill="#5e0c04" />
    <circle cx={cx} cy={cy} r={r * 0.92} fill="#7d1109" />
    <circle cx={cx - r * 0.3} cy={cy - r * 0.25} r={r * 0.16} fill="#4e0a03" opacity="0.8" />
    <circle cx={cx + r * 0.35} cy={cy + r * 0.3} r={r * 0.12} fill="#4e0a03" opacity="0.7" />
    <circle cx={cx + r * 0.1} cy={cy - r * 0.45} r={r * 0.09} fill="#4e0a03" opacity="0.6" />
    <path d={`M${cx - r * 0.55} ${cy - r * 0.1} A${r} ${r} 0 0 1 ${cx + r * 0.5} ${cy - r * 0.35}`} stroke="rgba(190,85,65,0.28)" strokeWidth="3" fill="none" />
  </g>
);

/* ---------------- JALAN SETAPAK simetris (s1, s5 — shot pembuka & penutup) ----------------
   Jalan membelah sawah, bulan merah darah di tengah langit, horizon di
   y=900. Jalan: trapesium dari bawah (lebar) ke titik hilang (540, 900). */
export const PathSet: React.FC<{frame: number; moonOpacity?: number}> = ({frame, moonOpacity = 1}) => {
  const flick = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="pt-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a0c1e" />
          <stop offset="45%" stopColor="#1a0f14" />
          <stop offset="70%" stopColor="#241016" />
          <stop offset="100%" stopColor="#120a08" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#pt-sky)" />
      <g fill="rgba(255,255,255,0.45)">
        <circle cx="120" cy="160" r="3" /><circle cx="300" cy="110" r="2.5" /><circle cx="760" cy="140" r="3" />
        <circle cx="960" cy="220" r="2.5" /><circle cx="180" cy="380" r="2.5" /><circle cx="880" cy="420" r="3" />
      </g>
      <RedMoon opacity={moonOpacity} />
      {/* halo merah di horizon (v3: diredam seiring bulan) */}
      <ellipse cx="540" cy="900" rx="520" ry="120" fill="rgba(150,35,25,0.08)" />
      {/* sawah kiri-kanan: petak berlapis ke titik hilang */}
      <g fill="#0c1408">
        <path d="M0 900 L500 900 L340 1460 L0 1460 Z" />
        <path d="M1080 900 L580 900 L740 1460 L1080 1460 Z" />
      </g>
      <g stroke="rgba(120,180,90,0.14)" strokeWidth="3">
        <path d="M0 1000 L480 1000 M0 1140 L440 1140 M0 1300 L390 1300" fill="none" />
        <path d="M1080 1000 L600 1000 M1080 1140 L640 1140 M1080 1300 L690 1300" fill="none" />
      </g>
      <g stroke="rgba(120,180,90,0.10)" strokeWidth="3">
        <path d="M120 900 L340 1460 M260 900 L360 1460 M400 900 L380 1460" fill="none" />
        <path d="M960 900 L740 1460 M820 900 L720 1460 M680 900 L700 1460" fill="none" />
      </g>
      {/* padi muda: rumpun kecil di tepi jalan */}
      <g stroke="rgba(140,200,110,0.28)" strokeWidth="4" strokeLinecap="round">
        {Array.from({length: 8}).map((_, i) => {
          const x = 60 + i * 40;
          return <path key={i} d={`M${x} 1500 L${x - 8} 1440 M${x} 1500 L${x} 1436 M${x} 1500 L${x + 8} 1442`} fill="none" />;
        })}
        {Array.from({length: 8}).map((_, i) => {
          const x = 980 - i * 40;
          return <path key={i} d={`M${x} 1500 L${x - 8} 1440 M${x} 1500 L${x} 1436 M${x} 1500 L${x + 8} 1442`} fill="none" />;
        })}
      </g>
      {/* jalan setapak tanah */}
      <path d="M500 900 L580 900 L760 1460 L320 1460 Z" fill="#1c130a" />
      <path d="M500 900 L580 900 L760 1460 L320 1460 Z" fill="none" stroke="rgba(255,196,92,0.18)" strokeWidth="4" />
      <ellipse cx="540" cy="1460" rx="220" ry="26" fill="rgba(255,196,92,0.10)" opacity={flick} />
      <path d="M520 1000 L560 1000 M510 1150 L570 1150 M500 1300 L580 1300" stroke="rgba(255,225,160,0.10)" strokeWidth="4" />
      {/* tanah bawah frame */}
      <path d="M0 1460 L1080 1460 L1080 1920 L0 1920 Z" fill="#140d06" />
      <path d="M0 1460 L1080 1460 L1080 1492 L0 1492 Z" fill="rgba(255,190,100,0.08)" />
      <g stroke="rgba(255,225,160,0.08)" strokeWidth="4">
        <path d="M40 1560 C300 1548 700 1552 1040 1544" fill="none" />
        <path d="M20 1740 C320 1728 720 1732 1060 1724" fill="none" />
      </g>
      {/* pepohonan jauh di horizon */}
      <g fill="#05080a">
        <path d="M60 900 C40 820 80 760 110 800 C140 760 180 820 160 900 Z" />
        <path d="M920 900 C900 820 940 760 970 800 C1000 760 1040 820 1020 900 Z" />
      </g>
    </svg>
  );
};

/* ---------------- RUMAH PANGGUNG MBAH SARI (s2 — sore menjelang malam) ----------------
   Lantai beranda y=1460 (Mbah Sari duduk, kaki di lantai beranda), tanah
   halaman y=1700 (Raka berdiri di bawah), tangga di kanan, jeriken minyak
   tanah di dekat Raka. Langit sore: pita jingga di horizon. */
export const HouseSet: React.FC<{frame: number}> = ({frame}) => {
  const flick = 0.92 + 0.08 * Math.sin(frame * 1.1) * Math.sin(frame * 0.33);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0d1024" />
          <stop offset="45%" stopColor="#2a1a12" />
          <stop offset="70%" stopColor="#3a2410" />
          <stop offset="100%" stopColor="#1c1208" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#hs-sky)" />
      <rect x="0" y="640" width="1080" height="220" fill="rgba(255,140,60,0.16)" />
      <path d="M880 210 A58 58 0 1 0 880 326 A46 46 0 1 1 880 210 Z" fill="rgba(255,240,200,0.6)" />
      {/* atap rumah panggung */}
      <path d="M120 700 L540 480 L960 700 L900 740 L180 740 Z" fill="#0d0805" />
      <path d="M120 700 L540 480 L960 700" stroke="rgba(255,205,110,0.25)" strokeWidth="4" fill="none" />
      {/* dinding rumah */}
      <rect x="180" y="740" width="720" height="560" fill="#1c150a" />
      <g stroke="rgba(255,225,160,0.08)" strokeWidth="4">
        <path d="M180 860 L900 860 M180 980 L900 980 M180 1100 L900 1100 M180 1220 L900 1220" fill="none" />
      </g>
      <ellipse cx="540" cy="1000" rx="420" ry="200" fill="rgba(255,170,70,0.10)" />
      {/* jendela hangat (kiri) */}
      <g>
        <rect x="240" y="820" width="200" height="300" fill="#241a08" stroke="#2a1c0c" strokeWidth="6" />
        <rect x="258" y="838" width="164" height="264" fill="rgba(255,196,92,0.55)" opacity={flick} />
        <path d="M340 838 L340 1102 M258 970 L422 970" stroke="#241a08" strokeWidth="10" />
      </g>
      {/* pintu rumah (tengah) */}
      <g>
        <rect x="500" y="800" width="220" height="500" fill="#0d0903" stroke="#2a1c0c" strokeWidth="6" />
        <path d="M610 800 L610 1300" stroke="#2a1c0c" strokeWidth="8" />
        <circle cx="690" cy="1060" r="10" fill="#d8a94e" />
      </g>
      {/* lampu gantung beranda */}
      <path d="M540 740 L540 800" stroke="#0a0805" strokeWidth="6" />
      <ellipse cx="540" cy="880" rx="110" ry="36" fill="rgba(255,196,92,0.14)" opacity={flick} />
      <path d="M505 800 L575 800 L562 836 L518 836 Z" fill="#0a0805" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
      <ellipse cx="540" cy="850" rx="46" ry="20" fill="rgba(255,214,130,0.9)" opacity={flick} />
      {/* lantai beranda y=1460 (kayu) + tiang panggung ke tanah 1700 */}
      <rect x="120" y="1300" width="840" height="160" fill="#241a08" />
      <rect x="120" y="1300" width="840" height="14" fill="rgba(255,214,130,0.22)" />
      <g fill="#0d0805">
        <rect x="160" y="1460" width="26" height="240" />
        <rect x="520" y="1460" width="26" height="240" />
        <rect x="880" y="1460" width="26" height="240" />
      </g>
      <path d="M120 1460 L960 1460 L960 1492 L120 1492 Z" fill="rgba(255,190,100,0.10)" />
      {/* tangga turun ke tanah (kanan) */}
      <g fill="#1a1006" stroke="#0a0603" strokeWidth="3">
        <rect x="900" y="1460" width="140" height="36" />
        <rect x="900" y="1500" width="140" height="36" />
        <rect x="900" y="1540" width="140" height="36" />
        <rect x="900" y="1580" width="140" height="36" />
        <rect x="900" y="1620" width="140" height="36" />
      </g>
      {/* tanah halaman y=1700 */}
      <path d="M0 1700 L1080 1700 L1080 1920 L0 1920 Z" fill="#140d06" />
      <ellipse cx="540" cy="1760" rx="380" ry="50" fill="rgba(255,205,110,0.08)" />
      <g stroke="rgba(255,225,160,0.08)" strokeWidth="4">
        <path d="M40 1800 C320 1788 720 1792 1040 1784" fill="none" />
        <path d="M60 1900 C340 1888 740 1892 1020 1884" fill="none" />
      </g>
      {/* jeriken minyak tanah di dekat Raka (kiri bawah) */}
      <g transform="translate(300 1620)">
        <ellipse cx="0" cy="66" rx="52" ry="10" fill="rgba(255,196,92,0.14)" />
        <rect x="-34" y="0" width="68" height="66" rx="8" fill="#1a2a1a" stroke="rgba(255,214,130,0.5)" strokeWidth="3" />
        <path d="M-10 -12 L10 -12 L6 0 L-6 0 Z" fill="#1a2a1a" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
        <rect x="-24" y="22" width="48" height="10" rx="4" fill="rgba(255,214,130,0.35)" />
      </g>
      {/* tanaman di tepi beranda */}
      <g fill="#081008">
        <path d="M60 1700 L76 1300 L96 1700 Z" />
        <path d="M86 1320 C20 1260 0 1180 10 1120 C80 1160 110 1240 96 1320 Z" />
        <path d="M86 1320 C140 1250 200 1220 250 1230 C200 1290 140 1320 96 1320 Z" />
      </g>
    </svg>
  );
};

/* ---------------- RUMPUN BAMBU (s3/s4 — malam, kabut) ----------------
   Batang bambu membingkai kiri-kanan, jalan tanah di tengah, bulan merah
   kecil menembus sela bambu. SecondShadows digambar terpisah di Video. */
export const BambooSet: React.FC<{frame: number}> = ({frame}) => {
  const flick = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.41);
  const sway = Math.sin(frame * 0.018) * 6;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="bb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#080a18" />
          <stop offset="55%" stopColor="#14101a" />
          <stop offset="100%" stopColor="#100a08" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#bb-sky)" />
      <RedMoon cx={540} cy={300} r={86} opacity={0.9} />
      {/* rumpun bambu kiri */}
      <g transform={`rotate(${sway * 0.3} 200 1460)`}>
        {[
          {x: 60, w: 26, h: 1460, lean: -30},
          {x: 130, w: 30, h: 1460, lean: -10},
          {x: 210, w: 24, h: 1460, lean: 20},
          {x: 280, w: 20, h: 1460, lean: 46},
        ].map((b, i) => (
          <g key={i}>
            <path d={`M${b.x} 1460 L${b.x + b.lean} 0`} stroke="#0a1408" strokeWidth={b.w} strokeLinecap="round" />
            <path d={`M${b.x} 1460 L${b.x + b.lean} 0`} stroke="rgba(120,180,90,0.25)" strokeWidth="3" strokeLinecap="round" />
            <path d={`M${b.x + 4} 1200 L${b.x + b.lean + 4} 1000 M${b.x - 4} 900 L${b.x + b.lean - 4} 700 M${b.x + 4} 600 L${b.x + b.lean + 4} 400`} stroke="rgba(120,180,90,0.18)" strokeWidth="3" />
          </g>
        ))}
        {/* daun bambu kiri */}
        <g fill="#0a1808">
          <path d="M90 420 C40 360 20 300 30 240 C90 280 120 350 100 420 Z" />
          <path d="M180 340 C230 280 280 250 330 260 C290 320 230 360 190 340 Z" />
          <path d="M240 560 C190 500 170 440 180 380 C240 420 270 490 250 560 Z" />
        </g>
      </g>
      {/* rumpun bambu kanan */}
      <g transform={`rotate(${-sway * 0.3} 880 1460)`}>
        {[
          {x: 1020, w: 26, h: 1460, lean: 30},
          {x: 950, w: 30, h: 1460, lean: 10},
          {x: 870, w: 24, h: 1460, lean: -20},
          {x: 800, w: 20, h: 1460, lean: -46},
        ].map((b, i) => (
          <g key={i}>
            <path d={`M${b.x} 1460 L${b.x + b.lean} 0`} stroke="#0a1408" strokeWidth={b.w} strokeLinecap="round" />
            <path d={`M${b.x} 1460 L${b.x + b.lean} 0`} stroke="rgba(120,180,90,0.25)" strokeWidth="3" strokeLinecap="round" />
            <path d={`M${b.x + 4} 1200 L${b.x + b.lean + 4} 1000 M${b.x - 4} 900 L${b.x + b.lean - 4} 700 M${b.x + 4} 600 L${b.x + b.lean + 4} 400`} stroke="rgba(120,180,90,0.18)" strokeWidth="3" />
          </g>
        ))}
        <g fill="#0a1808">
          <path d="M990 420 C1040 360 1060 300 1050 240 C990 280 960 350 980 420 Z" />
          <path d="M900 340 C850 280 800 250 750 260 C790 320 850 360 890 340 Z" />
          <path d="M840 560 C890 500 910 440 900 380 C840 420 810 490 830 560 Z" />
        </g>
      </g>
      {/* jalan tanah di tengah */}
      <path d="M420 1460 L660 1460 L600 900 L480 900 Z" fill="#1a1108" />
      <ellipse cx="540" cy="1460" rx="200" ry="24" fill="rgba(255,196,92,0.10)" opacity={flick} />
      {/* daun jatuh berguguran */}
      <g fill="rgba(120,180,90,0.35)">
        {Array.from({length: 6}).map((_, i) => {
          const fx = ((i * 173 + frame * (0.4 + i * 0.1)) % 1080 + 1080) % 1080;
          const fy = 200 + ((i * 251 + frame * (0.9 + i * 0.2)) % 1200);
          return <ellipse key={i} cx={fx} cy={fy} rx="7" ry="3" transform={`rotate(${frame * 0.5 + i * 40} ${fx} ${fy})`} />;
        })}
      </g>
      {/* tanah bawah frame */}
      <path d="M0 1460 L1080 1460 L1080 1920 L0 1920 Z" fill="#120c06" />
      <path d="M0 1460 L1080 1460 L1080 1492 L0 1492 Z" fill="rgba(255,190,100,0.08)" />
      <g stroke="rgba(255,225,160,0.08)" strokeWidth="4">
        <path d="M40 1560 C300 1548 700 1552 1040 1544" fill="none" />
        <path d="M20 1740 C320 1728 720 1732 1060 1724" fill="none" />
      </g>
    </svg>
  );
};

/* ---------------- bayangan langkah kedua di tanah (s3) ----------------
   Dua bayangan kaki gelap di tanah, tepat di belakang Raka, bergerak
   mengikuti irama langkahnya (phase sama, offset ke belakang). Hanya
   bayangan — sosoknya TIDAK PERNAH tampil jelas. */
export const SecondShadows: React.FC<{g: number; x: number; phase: number; amt: number}> = ({g, x, phase, amt}) => {
  if (amt <= 0.01) return null;
  const step = Math.sin(phase);
  const step2 = Math.sin(phase + Math.PI);
  const lift1 = Math.max(0, Math.sin(phase)) * 14;
  const lift2 = Math.max(0, Math.sin(phase + Math.PI)) * 14;
  // y=1415: pejalan kedua berada DI BELAKANG Raka (lebih jauh = lebih
  // tinggi di layar) — dan tetap di atas kotak subtitle.
  return (
    <g opacity={amt * 1.0}>
      {/* v4: glow tanah amber halus di bawah kaki supaya terpisah dari tanah gelap */}
      <ellipse cx={x - 185} cy={1430} rx="70" ry="10" fill="rgba(255,196,92,0.10)" />
      {/* bayangan kaki 1 — rim amber lebih tegas supaya terbaca sebagai kaki */}
      <g transform={`translate(${x - 165 + step * 26} ${1415 - lift1})`}>
        <ellipse cx="0" cy="0" rx="36" ry="12" fill="#010204" />
        <path d="M-36 0 L36 0 L40 8 L-34 8 Z" fill="#010204" />
        <path d="M-34 -2 L34 -2" stroke="rgba(255,214,130,0.6)" strokeWidth="3" strokeLinecap="round" />
      </g>
      {/* bayangan kaki 2 */}
      <g transform={`translate(${x - 205 + step2 * 26} ${1421 - lift2})`}>
        <ellipse cx="0" cy="0" rx="36" ry="12" fill="#010204" />
        <path d="M-36 0 L36 0 L40 8 L-34 8 Z" fill="#010204" />
        <path d="M-34 -2 L34 -2" stroke="rgba(255,214,130,0.6)" strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  );
};

/* ---------------- perempuan berambut panjang (hanya di pantulan cermin) ----------------
   Siluet paling gelap, rambut panjang menutupi SELURUH wajah, tanpa wajah,
   tanpa mata, tanpa mulut. Hanya muncul di dalam kaca cermin (s4). */
export const GhostWoman: React.FC<{frame: number; approach?: number}> = ({frame, approach = 0}) => {
  const sway = Math.sin(frame * 0.04) * 4;
  const closer = approach * 60;
  return (
    <g transform={`translate(0 ${-closer})`}>
      {/* badan gelap */}
      <path d="M-52 260 C-56 180 -54 120 -40 80 C-20 60 20 60 40 80 C54 120 56 180 52 260 L58 420 L-58 420 Z" fill="#010204" />
      {/* rambut panjang menutupi wajah sampai dada */}
      <g transform={`rotate(${sway * 0.3} 0 90)`}>
        <path d="M-46 70 C-58 20 -40 -18 0 -18 C40 -18 58 20 46 70 C52 120 48 170 40 210 C30 170 24 130 20 100 C10 130 4 170 0 200 C-4 170 -10 130 -20 100 C-24 130 -30 170 -40 210 C-48 170 -52 120 -46 70 Z" fill="#010204" />
        <path d="M-30 60 C-38 110 -36 170 -28 220" stroke="rgba(255,120,90,0.25)" strokeWidth="2.5" fill="none" />
        <path d="M30 60 C38 110 36 170 28 220" stroke="rgba(255,120,90,0.25)" strokeWidth="2.5" fill="none" />
        <path d="M-14 80 C-18 130 -16 180 -10 230" stroke="rgba(255,120,90,0.18)" strokeWidth="2" fill="none" />
        <path d="M14 80 C18 130 16 180 10 230" stroke="rgba(255,120,90,0.18)" strokeWidth="2" fill="none" />
      </g>
      {/* ujung rambut bergerak mendekat */}
      <path d={`M-40 ${210 + approach * 40} C-20 ${230 + approach * 40} 20 ${230 + approach * 40} 40 ${210 + approach * 40}`} stroke="#010204" strokeWidth="10" strokeLinecap="round" fill="none" />
    </g>
  );
};

/* ---------------- close-up BESAR cermin kecil (s4 — fokus cliffhanger) ----------------
   Cermin di tengah frame, besar, bingkai amber. Di dalam kaca: pantulan
   bulan merah + siluet perempuan berambut panjang di belakang Raka.
   Rendered sebagai overlay full-frame di Video (opacity ramp). */
export const MirrorClose: React.FC<{frame: number; approach?: number; op?: number; crack?: number}> = ({frame, approach = 0, op = 1, crack = 0}) => {
  if (op <= 0.01) return null;
  const shimmer = 0.85 + 0.15 * Math.sin(frame * 0.7);
  const crackOp = crack; // 0..1: retakan menyebar di kaca (B2 s5) + sehelai rambut keluar dari retakan
  return (
    <div style={{position: 'absolute', inset: 0, opacity: op, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(2,3,6,0.72)'}}>
      <div style={{position: 'relative', width: 620, height: 780}}>
        <div style={{position: 'absolute', inset: -18, borderRadius: 340, border: '6px solid rgba(216,169,78,0.85)', boxShadow: '0 0 60px rgba(255,196,92,0.35), inset 0 0 40px rgba(255,196,92,0.2)'}} />
        <svg viewBox="0 0 620 780" style={{width: '100%', height: '100%'}}>
          <defs>
            <radialGradient id="mir-glass" cx="50%" cy="38%" r="75%">
              <stop offset="0%" stopColor="#2a2438" />
              <stop offset="55%" stopColor="#14101e" />
              <stop offset="100%" stopColor="#07060c" />
            </radialGradient>
          </defs>
          <ellipse cx="310" cy="390" rx="310" ry="390" fill="url(#mir-glass)" />
          {/* pantulan bulan merah di kaca (v3: diredam seiring bulan) */}
          <circle cx="430" cy="170" r="70" fill="#7d1109" opacity={0.65 * shimmer} />
          <circle cx="430" cy="170" r="100" fill="rgba(165,36,24,0.14)" />
          {/* pantulan perempuan berambut panjang DI BELAKANG Raka */}
          <g transform="translate(310 400) scale(1.12)">
            <GhostWoman frame={frame} approach={approach} />
          </g>
          {/* pantulan Raka (bahu + kepala, dari belakang) — DI DEPAN hantu */}
          <g transform="translate(310 660)">
            <path d="M-90 140 C-95 60 -80 10 -40 -10 C-15 -22 15 -22 40 -10 C80 10 95 60 90 140 Z" fill="#03050a" />
            <circle cx="0" cy="-52" r="42" fill="#03050a" />
            <path d="M-38 -60 C-44 -96 -24 -118 0 -118 C24 -118 44 -96 38 -60 C30 -78 16 -86 0 -86 C-16 -86 -30 -78 -38 -60 Z" fill="#03050a" />
            <path d="M38 -90 A42 42 0 0 1 42 -20" stroke="rgba(255,214,130,0.5)" strokeWidth="3" fill="none" />
          </g>
          {/* kilau kaca */}
          <path d="M120 120 L260 60" stroke="rgba(255,255,255,0.35)" strokeWidth="6" strokeLinecap="round" />
          <path d="M140 160 L220 120" stroke="rgba(255,255,255,0.2)" strokeWidth="4" strokeLinecap="round" />
          {/* retakan di kaca (B2 s5): menyebar dari tengah kaca + sehelai rambut keluar dari retakan */}
          {crackOp > 0.01 && (
            <g opacity={crackOp}>
              <path d="M310 330 L270 260 L240 200 M310 330 L360 250 L400 190 M310 330 L310 430 L300 520 M310 330 L230 360 L160 380 M310 330 L390 380 L450 420" stroke="rgba(230,240,255,0.85)" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M270 260 L250 300 M360 250 L380 290 M310 430 L340 460" stroke="rgba(230,240,255,0.6)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              {/* sehelai rambut panjang keluar dari retakan, menjuntai ke bawah */}
              <path d="M310 330 C300 420 320 500 306 590 C300 630 312 660 306 700" stroke="#010204" strokeWidth="12" strokeLinecap="round" fill="none" />
              <path d="M310 330 C300 420 320 500 306 590" stroke="rgba(255,120,90,0.3)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            </g>
          )}
        </svg>
        {/* gagang cermin */}
        <div style={{position: 'absolute', left: '50%', bottom: -110, transform: 'translateX(-50%)', width: 44, height: 120, borderRadius: 20, background: '#d8a94e', boxShadow: '0 0 24px rgba(255,196,92,0.4)'}} />
      </div>
    </div>
  );
};

/* ---------------- kartu judul / penutup ----------------
   Prop opsional `episode`: judul episode sebagai baris kartu di bawah
   judul seri (revisi pembuka Paduka 2026-12-09 13.21 WIB — judul tampil
   sebagai kartu visual di opening, gaya kelir yang sama). Tanpa prop ini
   perilaku TitleCard tidak berubah (B1/closing tidak kena). */
export const TitleCard: React.FC<{frame: number; lines: string[]; small?: string; show?: number; episode?: string}> = ({frame, lines, small, show = 1, episode}) => {
  const rise = 1 - Math.min(1, frame / 24) * 0.06;
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: show, transform: `scale(${rise})`}}>
      {small && (
        <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 30, letterSpacing: 8, color: 'rgba(255,214,130,0.9)', textShadow: '0 2px 0 #000, 0 0 16px rgba(0,0,0,0.9)', marginBottom: 36}}>{small}</div>
      )}
      {lines.map((l, i) => (
        <div key={i} style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 92, lineHeight: 1.15, textAlign: 'center', color: '#FFD98A', textShadow: '0 4px 0 #000, 0 0 34px rgba(255,170,60,0.45), 0 0 14px rgba(0,0,0,0.95)', padding: '0 60px'}}>{l}</div>
      ))}
      {episode && (
        <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 38, letterSpacing: 3, textAlign: 'center', color: '#FFD600', textShadow: '0 3px 0 #000, 0 0 18px rgba(0,0,0,0.95)', marginTop: 40, padding: '0 60px'}}>{episode}</div>
      )}
    </div>
  );
};

/* =================================================================
   SET TUMBAL PROYEK (standalone, TAMAT) — langit malam TANPA bulan
   merah; lampu sorot proyek = sumber cahaya utama (glow radial
   amber, tanpa beam senter tajam). Garis lantai y=1460.
   ================================================================= */

/* ---------------- LOKASI PROYEK (s1/s4/s5/s6) — v2 ----------------
   Tiga lapis parallax (jauh/tengah/depan) + tekstur prosedural +
   perspektif tanah (titik lenyap 540,1460) + atmospheric perspective.
   `dim` 0..1 = lampu sorot meredup (s4). `morning` = pagi (s6).
   `push` = skala push-in scene (1 = diam); lapis jauh bergerak lebih
   lambat, lapis depan lebih cepat — kedalaman nyata saat kamera maju. */
export const ConstructionSet: React.FC<{frame: number; dim?: number; morning?: boolean; hookSwing?: number; push?: number}> = ({frame, dim = 0, morning = false, hookSwing = 0, push = 1}) => {
  const flick = (0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37)) * (1 - dim * 0.7);
  const hookAng = Math.sin(frame * 0.05) * 5 * hookSwing;
  const farS = 1 - (push - 1) * 0.45;
  const midS = 1;
  const nearS = 1 + (push - 1) * 0.45;
  const layer = (s: number): React.CSSProperties => ({position: 'absolute', inset: 0, transform: `scale(${s})`, transformOrigin: '50% 62%'});
  const concreteDots = Array.from({length: 14}).map((_, i) => {
    const x = sr(i, 21) * 140;
    const y = sr(i, 23) * 140;
    const r = 1.5 + sr(i, 29) * 2.5;
    return <circle key={i} cx={x} cy={y} r={r} fill={sr(i, 31) > 0.6 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.22)'} />;
  });
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* ===== LAPIS JAUH: langit, bintang/bulan, skyline jauh, jembatan (pagi) ===== */}
      <div style={layer(farS)}>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <defs>
            <linearGradient id="csf-sky" x1="0" y1="0" x2="0" y2="1">
              {morning ? (
                <>
                  <stop offset="0%" stopColor="#8fa8c0" />
                  <stop offset="55%" stopColor="#b8c4cc" />
                  <stop offset="100%" stopColor="#d8cfc0" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#070a18" />
                  <stop offset="55%" stopColor="#0e1226" />
                  <stop offset="100%" stopColor="#14100c" />
                </>
              )}
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="1080" height="1920" fill="url(#csf-sky)" />
          {morning ? (
            <>
              <circle cx="840" cy="240" r="46" fill="rgba(255,244,214,0.9)" />
              <circle cx="840" cy="240" r="90" fill="rgba(255,240,200,0.18)" />
              {/* awan pagi tipis */}
              <ellipse cx="260" cy="330" rx="180" ry="26" fill="rgba(255,255,255,0.35)" />
              <ellipse cx="620" cy="430" rx="220" ry="30" fill="rgba(255,255,255,0.28)" />
              {/* jembatan JAUH kedua (lebih pudar) */}
              <g fill="#8a9aa8" opacity="0.45">
                <path d="M0 936 L1080 936 L1080 958 L0 958 Z" />
                <path d="M180 936 L180 720 M900 936 L900 720" stroke="#8a9aa8" strokeWidth="12" />
                <path d="M180 720 Q540 830 900 720" stroke="#8a9aa8" strokeWidth="8" fill="none" />
              </g>
              {/* jembatan berdiri di latar (s6) */}
              <g fill="#5a6a78">
                <path d="M0 980 L1080 980 L1080 1010 L0 1010 Z" />
                <path d="M120 980 L120 700 M960 980 L960 700" stroke="#5a6a78" strokeWidth="18" />
                <path d="M120 700 Q540 860 960 700" stroke="#5a6a78" strokeWidth="12" fill="none" />
                <path d="M300 980 L300 800 M540 980 L540 830 M780 980 L780 800" stroke="#5a6a78" strokeWidth="10" />
              </g>
              {/* kabut pagi di atas jembatan (atmospheric perspective) */}
              <rect x="0" y="640" width="1080" height="400" fill="rgba(200,212,220,0.28)" />
            </>
          ) : (
            <>
              <g fill="rgba(255,255,255,0.5)">
                <circle cx="120" cy="160" r="3" /><circle cx="300" cy="110" r="2.5" /><circle cx="880" cy="140" r="3" />
                <circle cx="960" cy="260" r="2.5" /><circle cx="180" cy="380" r="2.5" /><circle cx="760" cy="90" r="2" />
              </g>
              <circle cx="900" cy="220" r="38" fill="rgba(207,212,216,0.5)" />
              <circle cx="900" cy="220" r="70" fill="rgba(207,212,216,0.08)" />
              {/* skyline jauh: siluet bangunan + crane kedua, sangat pudar */}
              <g fill="#0a0e18" opacity="0.55">
                <rect x="60" y="1360" width="120" height="100" />
                <rect x="200" y="1390" width="80" height="70" />
                <rect x="880" y="1370" width="140" height="90" />
                <path d="M860 1460 L870 1240 L880 1240 L890 1460 Z" />
                <path d="M870 1240 L1010 1220 L1010 1232 L870 1252 Z" />
              </g>
            </>
          )}
        </svg>
      </div>
      {/* ===== LAPIS TENGAH: crane, lampu sorot, pancang, tumpukan, pagar, tanah ===== */}
      <div style={layer(midS)}>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <defs>
            <radialGradient id="cs-flood" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,205,110,0.55)" />
              <stop offset="45%" stopColor="rgba(255,180,70,0.20)" />
              <stop offset="100%" stopColor="rgba(255,170,60,0)" />
            </radialGradient>
            <pattern id="csm-concrete" width="140" height="140" patternUnits="userSpaceOnUse">
              {concreteDots}
              <path d="M20 0 L24 140 M90 0 L86 140" stroke="rgba(0,0,0,0.14)" strokeWidth="3" fill="none" />
            </pattern>
            <pattern id="csm-corrug" width="24" height="40" patternUnits="userSpaceOnUse">
              <rect x="0" y="0" width="12" height="40" fill="rgba(255,255,255,0.05)" />
              <rect x="12" y="0" width="12" height="40" fill="rgba(0,0,0,0.16)" />
            </pattern>
            <pattern id="csm-wood" width="120" height="200" patternUnits="userSpaceOnUse">
              <path d="M0 0 L0 200 M60 0 L60 200" stroke="rgba(0,0,0,0.35)" strokeWidth="3" fill="none" />
              <path d="M20 0 C26 60 14 120 22 200 M82 0 C76 70 90 130 84 200" stroke="rgba(0,0,0,0.22)" strokeWidth="2" fill="none" />
            </pattern>
            <linearGradient id="csm-stain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(0,0,0,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.38)" />
            </linearGradient>
            <radialGradient id="csm-shadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(0,0,0,0.6)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          {/* tanah: dasar + bidang perspektif (digambar dulu, objek duduk di atasnya) */}
          <path d="M0 1460 L1080 1460 L1080 1920 L0 1920 Z" fill={morning ? '#9aa4a8' : '#12100c'} />
          <path d="M0 1460 L1080 1460 L1080 1492 L0 1492 Z" fill="rgba(255,190,100,0.10)" />
          <GroundPlane morning={morning} pid="csm" flick={flick} tracks />
          {/* tower crane menjulang di tengah */}
          <g>
            {/* tiang crane (lattice rapat + karat) */}
            <path d="M520 1460 L528 340 L552 340 L560 1460 Z" fill={morning ? '#1a1d22' : '#0a0d14'} />
            <g stroke={morning ? 'rgba(255,214,130,0.35)' : 'rgba(255,214,130,0.28)'} strokeWidth="3">
              {[1300, 1220, 1140, 1060, 980, 900, 820, 740, 660, 580, 500, 420].map((y) => (
                <path key={y} d={`M${524 + (1460 - y) * 0.004} ${y} L${556 - (1460 - y) * 0.004} ${y}`} fill="none" />
              ))}
              <path d="M524 1300 L554 1220 M554 1300 L526 1220 M526 1140 L552 1060 M552 1140 L530 1060 M528 980 L552 900 M552 980 L530 900 M530 820 L550 740 M550 820 L530 740 M531 660 L549 580 M549 660 L531 580 M531 500 L549 420 M549 500 L531 420" fill="none" />
            </g>
            {/* karat di tiang */}
            <g stroke="rgba(140,70,25,0.4)" strokeWidth="5" strokeLinecap="round">
              <path d="M534 900 L532 1120 M548 760 L550 980 M536 1300 L534 1420" fill="none" />
            </g>
            {/* lengan jib (truss) + counter-jib */}
            <path d="M528 340 L940 300 L940 322 L528 362 Z" fill={morning ? '#1a1d22' : '#0a0d14'} />
            <g stroke="rgba(255,214,130,0.32)" strokeWidth="3" fill="none">
              <path d="M528 340 L940 300 M528 362 L940 322 M600 335 L640 358 M700 328 L740 352 M800 320 L840 344" />
            </g>
            <path d="M528 340 L300 368 L300 388 L528 362 Z" fill={morning ? '#1a1d22' : '#0a0d14'} />
            <path d="M300 368 L300 420 L340 420 L340 368 Z" fill={morning ? '#1a1d22' : '#0a0d14'} />
            <path d="M300 368 L340 420 M340 368 L300 420" stroke="rgba(255,214,130,0.35)" strokeWidth="3" fill="none" />
            {/* kabin operator */}
            <rect x="560" y="368" width="64" height="52" rx="6" fill={morning ? '#1a1d22' : '#0a0d14'} stroke="rgba(255,214,130,0.35)" strokeWidth="2" />
            <rect x="570" y="378" width="44" height="22" rx="3" fill="rgba(255,205,110,0.35)" />
            {/* kabel + kait berayun */}
            <g transform={`rotate(${hookAng} 700 310)`}>
              <path d="M700 310 L700 640" stroke="rgba(220,225,230,0.7)" strokeWidth="4" />
              <path d="M688 640 L712 640 L708 690 L692 690 Z" fill="#1c1f24" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
              <path d="M700 690 C712 700 712 716 700 724 C692 716 692 706 698 700" stroke="#1c1f24" strokeWidth="8" fill="none" />
            </g>
            <circle cx="940" cy="312" r="10" fill="rgba(255,214,130,0.9)" opacity={morning ? 0 : flick} />
          </g>
          {/* menara lampu sorot kiri + kanan (glow radial amber) */}
          {!morning && (
            <>
              <g opacity={flick}>
                <circle cx="150" cy="520" r="260" fill="url(#cs-flood)" />
                <circle cx="930" cy="520" r="260" fill="url(#cs-flood)" />
              </g>
              <g>
                <path d="M140 1460 L150 560 L160 1460 Z" fill="#0a0d14" />
                <path d="M142 1300 L158 1300 M144 1100 L156 1100 M146 900 L154 900 M148 720 L152 720" stroke="rgba(255,214,130,0.3)" strokeWidth="3" fill="none" />
                <path d="M140 1460 L160 1300 M160 1460 L140 1300" stroke="rgba(255,214,130,0.22)" strokeWidth="2" fill="none" />
                <rect x="118" y="520" width="64" height="36" rx="8" fill="#0a0d14" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                <circle cx="150" cy="538" r="12" fill="#ffe9a8" opacity={flick} />
                <path d="M920 1460 L930 560 L940 1460 Z" fill="#0a0d14" />
                <path d="M922 1300 L938 1300 M924 1100 L936 1100 M926 900 L934 900 M928 720 L932 720" stroke="rgba(255,214,130,0.3)" strokeWidth="3" fill="none" />
                <path d="M920 1460 L940 1300 M940 1460 L920 1300" stroke="rgba(255,214,130,0.22)" strokeWidth="2" fill="none" />
                <rect x="898" y="520" width="64" height="36" rx="8" fill="#0a0d14" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
                <circle cx="930" cy="538" r="12" fill="#ffe9a8" opacity={flick} />
                {/* pelat dasar menara */}
                <rect x="118" y="1440" width="64" height="20" rx="4" fill="#0a0d14" />
                <rect x="898" y="1440" width="64" height="20" rx="4" fill="#0a0d14" />
              </g>
              <ellipse cx="540" cy="1480" rx="420" ry="46" fill="rgba(255,196,92,0.14)" opacity={flick} />
              <ellipse cx="150" cy="1470" rx="180" ry="30" fill="rgba(255,196,92,0.12)" opacity={flick} />
              <ellipse cx="930" cy="1470" rx="180" ry="30" fill="rgba(255,196,92,0.12)" opacity={flick} />
            </>
          )}
          {/* bayangan kontak di bawah objek besar */}
          <ellipse cx="415" cy="1462" rx="110" ry="12" fill="url(#csm-shadow)" />
          <ellipse cx="540" cy="1462" rx="130" ry="13" fill="url(#csm-shadow)" />
          <ellipse cx="755" cy="1462" rx="110" ry="12" fill="url(#csm-shadow)" />
          <ellipse cx="180" cy="1462" rx="150" ry="12" fill="url(#csm-shadow)" />
          <ellipse cx="920" cy="1462" rx="140" ry="12" fill="url(#csm-shadow)" />
          {/* tumpukan besi tulangan (kiri, lapis JAUH: dasar lebih tinggi, skala lebih kecil) */}
          {/* v2: skala dijangkar di garis tanah (1460) supaya tumpukan tidak melayang */}
          <g transform="translate(0 1460) scale(1 0.94) translate(0 -1460)" opacity="0.92">
            {/* badan tumpukan: trapesium gelap supaya batang terbaca sebagai tumpukan padat */}
            <path d="M36 1454 L324 1454 L262 1300 L98 1300 Z" fill={morning ? '#2a2f38' : '#151920'} />
            <path d="M36 1454 L324 1454" stroke="rgba(255,214,130,0.25)" strokeWidth="3" />
            {[
              {y: 1440, w: 280}, {y: 1418, w: 260}, {y: 1396, w: 240},
              {y: 1374, w: 220}, {y: 1352, w: 200}, {y: 1330, w: 180}, {y: 1308, w: 160},
            ].map((b, i) => (
              <g key={i}>
                <rect x={180 - b.w / 2} y={b.y} width={b.w} height="14" rx="7" fill={morning ? '#1e222a' : '#0d1016'} />
                <path d={`M${180 - b.w / 2 + 6} ${b.y + 3} L${180 + b.w / 2 - 6} ${b.y + 3}`} stroke="rgba(255,214,130,0.30)" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx={180 + b.w / 2 - 4} cy={b.y + 7} r="4" fill="rgba(255,214,130,0.35)" />
              </g>
            ))}
          </g>
          {/* bekisting kayu (kanan, lapis DEKAT: dasar lebih rendah, skala lebih besar) */}
          {/* v2: skala dijangkar di garis tanah (1460) supaya kotak tidak tenggelam */}
          <g transform="translate(0 1460) scale(1 1.03) translate(0 -1460)" opacity="0.98">
            <rect x="780" y="1340" width="280" height="122" fill={morning ? '#2e2820' : '#14100a'} />
            <rect x="780" y="1340" width="280" height="122" fill="url(#csm-wood)" opacity="0.8" />
            <g stroke="rgba(255,214,130,0.3)" strokeWidth="3">
              <path d="M800 1340 L800 1462 M860 1340 L860 1462 M920 1340 L920 1462 M980 1340 L980 1462 M1040 1340 L1040 1462" fill="none" />
            </g>
            <path d="M780 1340 L1060 1340" stroke="rgba(255,214,130,0.45)" strokeWidth="4" fill="none" />
            <g fill="rgba(255,214,130,0.5)">
              <circle cx="800" cy="1360" r="3" /><circle cx="920" cy="1360" r="3" /><circle cx="1040" cy="1360" r="3" />
              <circle cx="800" cy="1440" r="3" /><circle cx="920" cy="1440" r="3" /><circle cx="1040" cy="1440" r="3" />
            </g>
          </g>
          {/* pagar seng di tepi (corrugation + karat bawah) */}
          <g>
            <rect x="0" y="1180" width="90" height="280" fill={morning ? '#241d14' : '#0d0a06'} />
            <rect x="0" y="1180" width="90" height="280" fill="url(#csm-corrug)" />
            <rect x="990" y="1180" width="90" height="280" fill={morning ? '#241d14' : '#0d0a06'} />
            <rect x="990" y="1180" width="90" height="280" fill="url(#csm-corrug)" />
            <g stroke="rgba(140,70,25,0.45)" strokeWidth="5" strokeLinecap="round">
              <path d="M20 1400 L18 1460 M60 1380 L62 1460 M1010 1400 L1008 1460 M1050 1380 L1052 1460" fill="none" />
            </g>
            <path d="M0 1180 L90 1180 M990 1180 L1080 1180" stroke="rgba(255,225,160,0.18)" strokeWidth="3" fill="none" />
          </g>
          {/* 3 tiang pancang beton — yang KETIGA di tengah (objek kunci) */}
          <g>
            {[
              {x: 360, w: 110, y: 1180, h: 280, fill: morning ? '#3a3e46' : '#23262b', rim: 'rgba(255,214,130,0.25)', sw: 3},
              {x: 475, w: 130, y: 1160, h: 300, fill: morning ? '#464a52' : '#2b2e33', rim: 'rgba(255,214,130,0.65)', sw: 4},
              {x: 700, w: 110, y: 1180, h: 280, fill: morning ? '#3a3e46' : '#23262b', rim: 'rgba(255,214,130,0.25)', sw: 3},
            ].map((p, i) => (
              <g key={i}>
                <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="6" fill={p.fill} stroke={p.rim} strokeWidth={p.sw} />
                <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="6" fill="url(#csm-concrete)" opacity="0.55" />
                <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="6" fill="url(#csm-stain)" />
                {/* sambungan bekisting horizontal */}
                <g stroke="rgba(0,0,0,0.28)" strokeWidth="2">
                  {[p.y + 80, p.y + 160, p.y + 240].map((yy) => (
                    <path key={yy} d={`M${p.x + 4} ${yy} L${p.x + p.w - 4} ${yy}`} fill="none" />
                  ))}
                </g>
                {/* retak + serpih tepi atas */}
                <path d={`M${p.x + 20} ${p.y} L${p.x + 26} ${p.y + 26} M${p.x + p.w - 30} ${p.y} L${p.x + p.w - 24} ${p.y + 20}`} stroke="rgba(0,0,0,0.4)" strokeWidth="3" fill="none" />
                <path d={`M${p.x + 8} ${p.y + 6} L${p.x + 30} ${p.y + 6}`} stroke="rgba(0,0,0,0.35)" strokeWidth="4" fill="none" />
              </g>
            ))}
            <path d="M475 1160 L605 1160" stroke="rgba(255,214,130,0.8)" strokeWidth="4" />
          </g>
        </svg>
      </div>
      {/* ===== LAPIS DEPAN: elemen foreground (out-of-focus, bergerak lebih cepat) ===== */}
      <div style={layer(nearS)}>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <defs>
            <linearGradient id="csn-vig" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(0,0,0,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.5)" />
            </linearGradient>
            <pattern id="csn-gravel" width="160" height="160" patternUnits="userSpaceOnUse">
              {Array.from({length: 18}).map((_, i) => (
                <ellipse key={i} cx={sr(i, 41) * 160} cy={sr(i, 43) * 160} rx={3 + sr(i, 47) * 5} ry={2 + sr(i, 53) * 3} fill={sr(i, 59) > 0.5 ? 'rgba(255,220,150,0.2)' : 'rgba(0,0,0,0.28)'} />
              ))}
            </pattern>
          </defs>
          <rect x="-120" y="1760" width="1320" height="220" fill="url(#csn-vig)" />
          <rect x="-120" y="1780" width="1320" height="200" fill="url(#csn-gravel)" opacity="0.5" />
          {/* ujung besi tulangan foreground (kiri bawah) */}
          <g opacity="0.85">
            <rect x="-40" y="1820" width="300" height="26" rx="13" fill="#0a0d12" transform="rotate(-8 -40 1820)" />
            <rect x="-60" y="1860" width="320" height="26" rx="13" fill="#080a0e" transform="rotate(-6 -60 1860)" />
            <path d="M40 1826 L240 1808 M30 1866 L250 1850" stroke="rgba(255,214,130,0.22)" strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* gulungan tali + ujung papan foreground (kanan bawah) */}
          <g opacity="0.8">
            <ellipse cx="980" cy="1880" rx="90" ry="34" fill="none" stroke="#0a0d12" strokeWidth="22" />
            <ellipse cx="980" cy="1880" rx="90" ry="34" fill="none" stroke="rgba(255,214,130,0.18)" strokeWidth="3" />
            <rect x="820" y="1840" width="180" height="30" rx="6" fill="#14100a" transform="rotate(6 820 1840)" />
            <path d="M830 1852 L990 1870" stroke="rgba(255,214,130,0.25)" strokeWidth="2" />
          </g>
        </svg>
      </div>
    </div>
  );
};

/* ---------------- kait crane berayun (s4 — ancaman, overlay) ----------------
   Dipakai bila ConstructionSet dipakai tanpa hookSwing; digambar terpisah
   supaya ayunannya bisa diatur dari Video. */
export const CraneHook: React.FC<{frame: number; x?: number; topY?: number; len?: number; amp?: number}> = ({frame, x = 700, topY = 310, len = 330, amp = 1}) => {
  const ang = Math.sin(frame * 0.05) * 5 * amp;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <g transform={`rotate(${ang} ${x} ${topY})`}>
        <path d={`M${x} ${topY} L${x} ${topY + len}`} stroke="rgba(220,225,230,0.7)" strokeWidth="4" />
        <path d={`M${x - 12} ${topY + len} L${x + 12} ${topY + len} L${x + 8} ${topY + len + 50} L${x - 8} ${topY + len + 50} Z`} fill="#1c1f24" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
        <path d={`M${x} ${topY + len + 50} C${x + 12} ${topY + len + 60} ${x + 12} ${topY + len + 76} ${x} ${topY + len + 84} C${x - 8} ${topY + len + 76} ${x - 8} ${topY + len + 66} ${x - 2} ${topY + len + 60}`} stroke="#1c1f24" strokeWidth="8" fill="none" />
      </g>
    </svg>
  );
};

/* ---------------- WARUNG BU LASTRI (s2/s5 — sore) — v2 ----------------
   Tiga lapis parallax + tekstur kayu/seng/kaca + perspektif tanah +
   bayangan kontak meja/bangku. `push` = skala push-in scene. */
export const WarungSet: React.FC<{frame: number; push?: number; trayTaken?: number}> = ({frame, push = 1, trayTaken = 0}) => {
  const flick = 0.92 + 0.08 * Math.sin(frame * 1.1) * Math.sin(frame * 0.33);
  const farS = 1 - (push - 1) * 0.45;
  const midS = 1;
  const nearS = 1 + (push - 1) * 0.45;
  const layer = (s: number): React.CSSProperties => ({position: 'absolute', inset: 0, transform: `scale(${s})`, transformOrigin: '50% 60%'});
  const woodDots = Array.from({length: 10}).map((_, i) => (
    <circle key={i} cx={sr(i, 61) * 120} cy={sr(i, 67) * 200} r={1.5 + sr(i, 71) * 2.5} fill="rgba(0,0,0,0.25)" />
  ));
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* ===== LAPIS JAUH ===== */}
      <div style={layer(farS)}>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <defs>
            <linearGradient id="wrf-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0d1024" />
              <stop offset="45%" stopColor="#2a1a12" />
              <stop offset="70%" stopColor="#3a2410" />
              <stop offset="100%" stopColor="#1c1208" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="1080" height="1920" fill="url(#wrf-sky)" />
          <rect x="0" y="640" width="1080" height="200" fill="rgba(255,140,60,0.16)" />
          <path d="M880 210 A58 58 0 1 0 880 326 A46 46 0 1 1 880 210 Z" fill="rgba(255,240,200,0.55)" />
          {/* atap rumah jauh di horizon */}
          <g fill="#0a0805" opacity="0.5">
            <path d="M-40 1460 L120 1330 L280 1460 Z" />
            <path d="M820 1460 L960 1340 L1120 1460 Z" />
          </g>
        </svg>
      </div>
      {/* ===== LAPIS TENGAH ===== */}
      <div style={layer(midS)}>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <defs>
            <pattern id="wrm-wood" width="120" height="200" patternUnits="userSpaceOnUse">
              {woodDots}
              <path d="M0 0 L0 200 M60 0 L60 200" stroke="rgba(0,0,0,0.35)" strokeWidth="3" fill="none" />
              <path d="M20 0 C26 60 14 120 22 200 M82 0 C76 70 90 130 84 200" stroke="rgba(0,0,0,0.22)" strokeWidth="2" fill="none" />
            </pattern>
            <pattern id="wrm-corrug" width="24" height="40" patternUnits="userSpaceOnUse">
              <rect x="0" y="0" width="12" height="40" fill="rgba(255,255,255,0.05)" />
              <rect x="12" y="0" width="12" height="40" fill="rgba(0,0,0,0.16)" />
            </pattern>
            <radialGradient id="wrm-shadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(0,0,0,0.6)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          {/* atap warung (seng corrugation) */}
          <path d="M100 760 L540 560 L980 760 L920 800 L160 800 Z" fill="#0d0805" />
          <path d="M100 760 L540 560 L980 760 L920 800 L160 800 Z" fill="url(#wrm-corrug)" opacity="0.7" />
          <path d="M100 760 L540 560 L980 760" stroke="rgba(255,205,110,0.25)" strokeWidth="4" fill="none" />
          <path d="M540 560 L540 580" stroke="rgba(255,205,110,0.4)" strokeWidth="6" strokeLinecap="round" />
          {/* dinding kayu (papan + serat) */}
          <rect x="160" y="800" width="760" height="660" fill="#1c150a" />
          <rect x="160" y="800" width="760" height="660" fill="url(#wrm-wood)" opacity="0.85" />
          <g stroke="rgba(255,225,160,0.16)" strokeWidth="3">
            <path d="M280 800 L280 1460 M400 800 L400 1460 M520 800 L520 1460 M640 800 L640 1460 M760 800 L760 1460" fill="none" />
          </g>
          {/* v4: garis bayangan di bawah atap */}
          <path d="M160 800 L920 800" stroke="rgba(0,0,0,0.35)" strokeWidth="6" fill="none" />
          <ellipse cx="540" cy="1050" rx="420" ry="200" fill="rgba(255,170,70,0.10)" />
          {/* etalase (bingkai kayu + kaca berkilau) */}
          <g>
            <rect x="220" y="880" width="280" height="260" fill="#241a08" stroke="#2a1c0c" strokeWidth="6" />
            <rect x="238" y="898" width="244" height="224" fill="rgba(255,196,92,0.4)" opacity={flick} />
            <path d="M270 1122 L340 898 M310 1122 L390 898" stroke="rgba(255,255,255,0.22)" strokeWidth="10" strokeLinecap="round" />
            <path d="M360 898 L360 1122 M238 1010 L482 1010" stroke="#241a08" strokeWidth="8" />
            {/* toples di etalase */}
            <circle cx="290" cy="960" r="26" fill="#0d0903" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
            <circle cx="420" cy="960" r="26" fill="#0d0903" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
            <circle cx="290" cy="1070" r="26" fill="#0d0903" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
            <circle cx="420" cy="1070" r="26" fill="#0d0903" stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
            {/* v4: isi toples berwarna (kacang/kue) supaya tidak kosong gelap */}
            <g>
              <circle cx="282" cy="966" r="5" fill="#c98a2e" /><circle cx="298" cy="956" r="4" fill="#8a9a3e" /><circle cx="292" cy="972" r="4" fill="#d94f4f" />
              <circle cx="412" cy="966" r="5" fill="#e8b4d0" /><circle cx="428" cy="956" r="4" fill="#c98a2e" /><circle cx="422" cy="972" r="4" fill="#8a9a3e" />
              <circle cx="282" cy="1076" r="5" fill="#8a9a3e" /><circle cx="298" cy="1066" r="4" fill="#d94f4f" /><circle cx="292" cy="1082" r="4" fill="#c98a2e" />
              <circle cx="412" cy="1076" r="5" fill="#c98a2e" /><circle cx="428" cy="1066" r="4" fill="#e8b4d0" /><circle cx="422" cy="1082" r="4" fill="#d94f4f" />
            </g>
          </g>
          {/* lampu gantung hangat */}
          <path d="M540 800 L540 860" stroke="#0a0805" strokeWidth="6" />
          <ellipse cx="540" cy="940" rx="120" ry="40" fill="rgba(255,196,92,0.16)" opacity={flick} />
          <path d="M505 860 L575 860 L562 896 L518 896 Z" fill="#0a0d14" stroke="rgba(255,214,130,0.4)" strokeWidth="2" />
          <ellipse cx="540" cy="910" rx="46" ry="20" fill="rgba(255,214,130,0.9)" opacity={flick} />
          {/* bayangan kontak meja + bangku */}
          <ellipse cx="330" cy="1462" rx="150" ry="12" fill="url(#wrm-shadow)" />
          <ellipse cx="830" cy="1462" rx="130" ry="12" fill="url(#wrm-shadow)" />
          {/* meja sesaji (kayu, serat) */}
          <g>
            <rect x="180" y="1300" width="300" height="26" rx="6" fill="#241a08" />
            <rect x="180" y="1300" width="300" height="26" rx="6" fill="url(#wrm-wood)" opacity="0.7" />
            <rect x="200" y="1326" width="16" height="134" fill="#0d0805" />
            <rect x="444" y="1326" width="16" height="134" fill="#0d0805" />
            {/* nampan sesaji di atas meja: daun pisang + nasi + ayam + kembang */}
            {/* v4: lebih besar; hilang saat Bu Lastri menyodorkannya (trayTaken) */}
            <g opacity={1 - trayTaken}>
              <ellipse cx="330" cy="1288" rx="100" ry="20" fill="#14260f" stroke="rgba(255,214,130,0.75)" strokeWidth="2.5" />
              <ellipse cx="298" cy="1278" rx="26" ry="14" fill="#e8ddc0" opacity="0.85" />
              <circle cx="350" cy="1276" r="15" fill="#c98a2e" />
              <circle cx="388" cy="1282" r="9" fill="#d94f4f" />
              <circle cx="320" cy="1266" r="8" fill="#e8b4d0" />
            </g>
          </g>
          {/* bangku Pak Wiryo (papan kayu) */}
          <g>
            <rect x="700" y="1330" width="260" height="24" rx="6" fill="#241a08" />
            <rect x="700" y="1330" width="260" height="24" rx="6" fill="url(#wrm-wood)" opacity="0.7" />
            <rect x="716" y="1354" width="16" height="106" fill="#0d0805" />
            <rect x="928" y="1354" width="16" height="106" fill="#0d0805" />
          </g>
          {/* tanah: dasar + bidang perspektif */}
          <path d="M0 1460 L1080 1460 L1080 1920 L0 1920 Z" fill="#140d06" />
          <path d="M0 1460 L1080 1460 L1080 1492 L0 1492 Z" fill="rgba(255,190,100,0.10)" />
          <GroundPlane pid="wr" flick={flick} tracks={false} />
          {/* pagar seng tepi proyek di kanan */}
          <rect x="990" y="1180" width="90" height="280" fill="#0d0a06" />
          <rect x="990" y="1180" width="90" height="280" fill="url(#wrm-corrug)" />
        </svg>
      </div>
      {/* ===== LAPIS DEPAN ===== */}
      <div style={layer(nearS)}>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <defs>
            <linearGradient id="wrn-vig" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(0,0,0,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.5)" />
            </linearGradient>
          </defs>
          <rect x="-120" y="1760" width="1320" height="220" fill="url(#wrn-vig)" />
          {/* rumput liar foreground (kiri bawah) + karung foreground (kanan bawah) */}
          <g opacity="0.8" stroke="#0a1408" strokeWidth="6" strokeLinecap="round">
            <path d="M-20 1920 L-10 1800 M20 1920 L40 1790 M60 1920 L70 1800" fill="none" />
            <path d="M-10 1800 C-40 1760 -60 1720 -50 1690 C-10 1720 10 1760 -10 1800 Z" fill="#0a1808" stroke="none" />
            <path d="M40 1790 C10 1750 -10 1710 0 1680 C40 1710 60 1750 40 1790 Z" fill="#0a1808" stroke="none" />
          </g>
          <g opacity="0.85">
            <ellipse cx="980" cy="1890" rx="110" ry="46" fill="#14100a" />
            <ellipse cx="980" cy="1880" rx="110" ry="46" fill="none" stroke="rgba(255,214,130,0.22)" strokeWidth="3" />
            <path d="M900 1860 C940 1840 1020 1840 1060 1860" stroke="rgba(0,0,0,0.4)" strokeWidth="4" fill="none" />
          </g>
        </svg>
      </div>
    </div>
  );
};

/* ---------------- KANTOR PROYEK (s3 — sore) — v2 ----------------
   Tiga lapis parallax + tekstur papan kayu/kertas + perspektif tanah +
   bayangan kontak. `push` = skala push-in scene. */
export const OfficeSet: React.FC<{frame: number; push?: number}> = ({frame, push = 1}) => {
  const flick = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.41);
  const farS = 1 - (push - 1) * 0.45;
  const midS = 1;
  const nearS = 1 + (push - 1) * 0.45;
  const layer = (s: number): React.CSSProperties => ({position: 'absolute', inset: 0, transform: `scale(${s})`, transformOrigin: '50% 60%'});
  const paperDots = Array.from({length: 16}).map((_, i) => (
    <circle key={i} cx={sr(i, 73) * 520} cy={sr(i, 79) * 380} r={1 + sr(i, 83) * 2} fill="rgba(0,0,0,0.10)" />
  ));
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* ===== LAPIS JAUH ===== */}
      <div style={layer(farS)}>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <defs>
            <linearGradient id="off-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0d1024" />
              <stop offset="45%" stopColor="#2a1a12" />
              <stop offset="70%" stopColor="#3a2410" />
              <stop offset="100%" stopColor="#1c1208" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="1080" height="1920" fill="url(#off-sky)" />
          <rect x="0" y="640" width="1080" height="220" fill="rgba(255,140,60,0.16)" />
          <path d="M880 210 A58 58 0 1 0 880 326 A46 46 0 1 1 880 210 Z" fill="rgba(255,240,200,0.55)" />
          {/* atap gudang jauh di horizon */}
          <g fill="#0a0805" opacity="0.5">
            <path d="M-40 1460 L140 1340 L320 1460 Z" />
            <path d="M800 1460 L950 1350 L1120 1460 Z" />
          </g>
        </svg>
      </div>
      {/* ===== LAPIS TENGAH ===== */}
      <div style={layer(midS)}>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <defs>
            <pattern id="ofm-wood" width="120" height="200" patternUnits="userSpaceOnUse">
              <path d="M0 0 L0 200 M60 0 L60 200" stroke="rgba(0,0,0,0.35)" strokeWidth="3" fill="none" />
              <path d="M20 0 C26 60 14 120 22 200 M82 0 C76 70 90 130 84 200" stroke="rgba(0,0,0,0.22)" strokeWidth="2" fill="none" />
            </pattern>
            <radialGradient id="ofm-shadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(0,0,0,0.6)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          {/* dinding kantor (papan kayu) */}
          <rect x="120" y="700" width="840" height="760" fill="#1c150a" />
          <rect x="120" y="700" width="840" height="760" fill="url(#ofm-wood)" opacity="0.85" />
          <g stroke="rgba(255,225,160,0.14)" strokeWidth="4">
            <path d="M120 860 L960 860 M120 1020 L960 1020 M120 1180 L960 1180 M120 1340 L960 1340" fill="none" />
          </g>
          <ellipse cx="540" cy="1050" rx="420" ry="200" fill="rgba(255,170,70,0.10)" />
          {/* bayangan kontak kaki papan + mobil */}
          <ellipse cx="540" cy="1462" rx="240" ry="12" fill="url(#ofm-shadow)" />
          <ellipse cx="860" cy="1462" rx="150" ry="12" fill="url(#ofm-shadow)" />
          {/* papan gambar proyek (kertas bertekstur + lakban sudut) */}
          <g>
            <rect x="280" y="820" width="520" height="380" rx="8" fill="#e8e2d4" stroke="#2a1c0c" strokeWidth="8" />
            {paperDots}
            <path d="M310 1130 L770 1130" stroke="#1a1a1a" strokeWidth="4" />
            <path d="M340 1130 L340 980 M740 1130 L740 980" stroke="#1a1a1a" strokeWidth="4" />
            <path d="M340 980 Q540 1050 740 980" stroke="#1a1a1a" strokeWidth="4" fill="none" />
            <path d="M430 1130 L430 1020 M540 1130 L540 1030 M650 1130 L650 1020" stroke="#1a1a1a" strokeWidth="3" />
            <path d="M310 860 L500 860 M310 890 L440 890" stroke="#1a1a1a" strokeWidth="3" />
            <circle cx="720" cy="880" r="26" fill="none" stroke="#8a1a1a" strokeWidth="4" />
            <path d="M700 880 L740 880 M720 860 L720 900" stroke="#8a1a1a" strokeWidth="3" />
            {/* lipatan kertas + lakban sudut */}
            <path d="M280 1000 L800 1000" stroke="rgba(0,0,0,0.08)" strokeWidth="2" fill="none" />
            <rect x="272" y="812" width="44" height="18" rx="3" fill="rgba(255,214,130,0.5)" transform="rotate(-24 294 821)" />
            <rect x="764" y="812" width="44" height="18" rx="3" fill="rgba(255,214,130,0.5)" transform="rotate(24 786 821)" />
          </g>
          {/* kaki papan */}
          <path d="M320 1200 L300 1460 M760 1200 L780 1460" stroke="#0a0805" strokeWidth="14" />
          {/* mobil Pak Haji (siluet) di tepi kanan */}
          <g transform="translate(735 1330)">
            <ellipse cx="80" cy="118" rx="120" ry="12" fill="rgba(0,0,0,0.5)" />
            <path d="M-40 110 L-30 60 Q-20 30 40 26 L90 22 Q150 24 170 60 L190 110 Z" fill="#0a0d14" />
            <path d="M-30 60 Q-20 30 40 26 L90 22" stroke="rgba(255,214,130,0.45)" strokeWidth="3" fill="none" />
            <path d="M10 34 L80 30 L120 58 L20 60 Z" fill="rgba(255,205,110,0.4)" />
            <circle cx="0" cy="110" r="24" fill="#05070a" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
            <circle cx="150" cy="110" r="24" fill="#05070a" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
            <circle cx="186" cy="70" r="8" fill="rgba(255,240,200,0.8)" opacity={flick} />
          </g>
          {/* tanah: dasar + bidang perspektif */}
          <path d="M0 1460 L1080 1460 L1080 1920 L0 1920 Z" fill="#140d06" />
          <path d="M0 1460 L1080 1460 L1080 1492 L0 1492 Z" fill="rgba(255,190,100,0.10)" />
          <GroundPlane pid="of" flick={flick} tracks />
        </svg>
      </div>
      {/* ===== LAPIS DEPAN ===== */}
      <div style={layer(nearS)}>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <defs>
            <linearGradient id="ofn-vig" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(0,0,0,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.5)" />
            </linearGradient>
          </defs>
          <rect x="-120" y="1760" width="1320" height="220" fill="url(#ofn-vig)" />
          {/* tumpukan berkas foreground (kiri bawah) + ban serep (kanan bawah) */}
          <g opacity="0.85">
            <rect x="-30" y="1840" width="240" height="18" rx="4" fill="#14100a" transform="rotate(-4 -30 1840)" />
            <rect x="-20" y="1864" width="220" height="18" rx="4" fill="#100c06" transform="rotate(-4 -20 1864)" />
            <rect x="-10" y="1888" width="200" height="18" rx="4" fill="#0c0903" transform="rotate(-4 -10 1888)" />
          </g>
          <g opacity="0.8">
            <circle cx="990" cy="1880" r="52" fill="#05070a" stroke="rgba(255,214,130,0.3)" strokeWidth="3" />
            <circle cx="990" cy="1880" r="24" fill="#0a0d12" stroke="rgba(255,214,130,0.25)" strokeWidth="2" />
          </g>
        </svg>
      </div>
    </div>
  );
};

/* ---------------- close-up BESAR tiang pancang (s4/s6 — fokus cliffhanger) ----------------
   Tiang beton BESAR di tengah frame: tiga nama lama (arang pudar) +
   satu nama baru (arang basah mengkilap, lebih besar). Overlay
   full-frame di Video (opacity ramp), pola MirrorClose Menoleh.
   `name` = nama baru: 'DARTO' (s4) atau 'H. SUTRISNO' (s6). */
export const PancangClose: React.FC<{frame: number; op?: number; name?: string}> = ({frame, op = 1, name = 'DARTO'}) => {
  if (op <= 0.01) return null;
  const gloss = 0.75 + 0.25 * Math.sin(frame * 0.7);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: op, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(2,3,6,0.72)'}}>
      <div style={{position: 'relative', width: 640, height: 900, background: 'linear-gradient(180deg, #33363b 0%, #26292e 55%, #1d1f23 100%)', borderRadius: 18, border: '4px solid rgba(255,214,130,0.55)', boxShadow: '0 0 60px rgba(255,196,92,0.3), inset 0 0 60px rgba(0,0,0,0.55)'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 14, background: 'repeating-linear-gradient(0deg, transparent 0 46px, rgba(255,255,255,0.03) 46px 48px)'}} />
        {/* v2: speckle beton + sambungan bekisting vertikal + noda dasar */}
        <div style={{position: 'absolute', inset: 0, borderRadius: 14, background: 'radial-gradient(circle at 12% 20%, rgba(0,0,0,0.28) 0 3px, transparent 4px), radial-gradient(circle at 78% 12%, rgba(255,255,255,0.05) 0 3px, transparent 4px), radial-gradient(circle at 30% 55%, rgba(0,0,0,0.25) 0 4px, transparent 5px), radial-gradient(circle at 65% 42%, rgba(0,0,0,0.22) 0 3px, transparent 4px), radial-gradient(circle at 88% 68%, rgba(0,0,0,0.28) 0 4px, transparent 5px), radial-gradient(circle at 45% 85%, rgba(255,255,255,0.04) 0 3px, transparent 4px), radial-gradient(circle at 8% 78%, rgba(0,0,0,0.24) 0 3px, transparent 4px), radial-gradient(circle at 55% 28%, rgba(0,0,0,0.2) 0 2px, transparent 3px)'}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: 14, background: 'repeating-linear-gradient(90deg, transparent 0 158px, rgba(0,0,0,0.14) 158px 160px)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 180, borderRadius: '0 0 14px 14px', background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.32) 100%)'}} />
        {/* v2: rim light samping lebih kuat */}
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 26, borderRadius: '14px 0 0 14px', background: 'linear-gradient(90deg, rgba(255,214,130,0.30) 0%, rgba(255,214,130,0) 100%)'}} />
        <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 40, borderRadius: '0 14px 14px 0', background: 'linear-gradient(270deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 100%)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: 54, letterSpacing: 6, color: 'rgba(20,18,16,0.75)', textShadow: '0 2px 0 rgba(0,0,0,0.4)'}}>SLAMET</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: 54, letterSpacing: 6, color: 'rgba(20,18,16,0.7)', textShadow: '0 2px 0 rgba(0,0,0,0.4)'}}>BAMBANG</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 310, textAlign: 'center', fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: 54, letterSpacing: 6, color: 'rgba(20,18,16,0.7)', textShadow: '0 2px 0 rgba(0,0,0,0.4)'}}>JOKO</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 430, height: 4, background: 'rgba(20,18,16,0.5)'}} />
        {/* v2: noda arang kasar di belakang nama kunci */}
        <div style={{position: 'absolute', left: 70, right: 70, top: 470, height: 170, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(12,10,10,0.38) 0%, rgba(12,10,10,0.18) 55%, rgba(12,10,10,0) 75%)', filter: 'blur(6px)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: '"Courier New", monospace', fontWeight: 900, fontSize: name.length > 6 ? 76 : 96, letterSpacing: 8, color: `rgba(12,10,10,${gloss})`, textShadow: '1px 2px 0 rgba(0,0,0,0.55), -1px 1px 0 rgba(0,0,0,0.4), 2px 3px 1px rgba(0,0,0,0.5), -2px -1px 1px rgba(0,0,0,0.35), 0 0 22px rgba(255,214,130,0.25)'}}>{name}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: 26, letterSpacing: 4, color: 'rgba(255,214,130,0.75)', textShadow: '0 2px 0 #000'}}>— MASIH BASAH —</div>
      </div>
    </div>
  );
};
