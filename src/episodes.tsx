import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {MaleSiluet, FemaleSiluet, LAMP_HAND} from './rig';
import {LampuMinyak, LampDefs, Gunung, TreeLine, GroundDetail, KunangKunang,
  ArenPalm, BananaPlant, RumpunBambu, PagarBambu, AsapDapur, pal} from './assets';
import {PaintDefs} from './paint';

/* REMAKE Bersiul Kebun Teh + Pasar Tengah Malam — 2026-12-18.
 * Perintah Paduka: tahan tayang, perbaiki dulu; cacat terbanyak objek/kaki/tangan.
 * Standar Mendongak: siluet hitam legam, latar+objek siluet berlapis, warna
 * hanya aksen cahaya, kamera keluar-masuk, benda hidup, footage ganti tiap
 * baris, skala meteran sinkron (tokoh 430px = 1,6m -> 269px/m; pintu 2,05m,
 * keranjang 0,55m, lentera 0,25m, semak teh 0,9m, meja lapak 0,9m).
 * Audio lama dipakai ulang (naskah tidak berubah), subtitle persis naskah. */
const FPS = 30;
const GY = 1560; // garis tanah, kaki ~81% frame
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => { const x = c01(t); return x * x * (3 - 2 * x); };
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const INK = '#000';
type Line = {sp: string; text: string; at: number};
const BERSIUL_LINES = [
{sp:"NARATOR",text:"Di kebun teh ini, siulan selalu dibalas. Tapi bukan oleh manusia.",at:0.6},
{sp:"NARATOR",text:"Sore itu, kabut turun lebih cepat, dan Deden masih memetik di barisan paling ujung.",at:5.422},
{sp:"NARATOR",text:"Embah Imas menunggu di ujung barisan, lentera di tangannya.",at:11.364},
{sp:"EMBAH IMAS",text:"Deden, geus sore. Halimun turun, ulah sok nyiul di kebon. Di dieu, siulan teh sok dibales.",at:15.547},
{sp:"DEDEN",text:"Embah, ieu mah mung nyiul saeutik. Da ti tadi teu aya nanaon.",at:22.385},
{sp:"EMBAH IMAS",text:"Tong nganggap enteng. Lamun aya nu ngabales siulan maneh, inget tilu perkara: keranjang dibalikkeun, lampu ulah pareum, jeung pucuk enteh kudu diberekeun.",at:27.021},
{sp:"DEDEN",text:"Muhun, Embah. Keranjang dibalik, lampu nyala, pucuk dibagi. Abdi inget.",at:37.454},
{sp:"NARATOR",text:"Deden kembali memetik, dan tanpa sadar ia bersiul lagi — lagu yang sama seperti tadi pagi.",at:43.454},
{sp:"NARATOR",text:"Dari dalam halimun, siulan itu kembali. Nadanya sama persis.",at:49.529},
{sp:"DEDEN",text:"Saha eta? Saha nu nyiul di dinya?",at:54.024},
{sp:"NARATOR",text:"Tidak ada jawaban. Hanya kabut bergerak pelan di antara barisan teh yang diam.",at:56.908},
{sp:"DEDEN",text:"Paling tukang metik ti barisan sejen. Coba ah, dibales deui moal?",at:62.342},
{sp:"NARATOR",text:"Deden bersiul lagi, nadanya ia ubah di ujung — naik, lalu turun, lalu berhenti mendadak.",at:66.644},
{sp:"SIULAN GAIB",text:"Deden...",at:73.688},
{sp:"DEDEN",text:"Eta... eta sora naon? Kok... kok nyaho ngaran abdi?",at:75.175},
{sp:"NARATOR",text:"Siulan itu meniru nadanya yang baru, sampai Deden tidak tahu lagi mana suaranya sendiri.",at:79.885},
{sp:"NARATOR",text:"Kabut makin tebal, lentera Deden berkedip, dan siulan itu makin dekat.",at:85.839},
{sp:"DEDEN",text:"Embah... Embah bener. Keranjang... keranjang kudu dibalikkeun.",at:91.342},
{sp:"NARATOR",text:"Deden membalikkan keranjangnya ke tanah, lalu menaruh segenggam pucuk teh di depannya.",at:96.301},
{sp:"NARATOR",text:"Ia mengangkat lenteranya tinggi-tinggi, dan berjalan pulang mengikuti cahaya itu sendiri.",at:101.555},
{sp:"NARATOR",text:"Siulan itu melembut, nadanya patah, lalu menjauh ke dalam halimun.",at:107.275},
{sp:"NARATOR",text:"Pagi harinya, Deden kembali. Keranjangnya sudah tegak lagi — dan penuh pucuk teh.",at:113.476},
{sp:"NARATOR",text:"Di atas tanah, pucuk teh yang ia taruh semalam sudah tidak ada.",at:119.244},
{sp:"EMBAH IMAS",text:"Halimun geus narima bagianana, Den. Tapi inget — sora maneh ayeuna geus jadi milik halimun.",at:123.678},
{sp:"NARATOR",text:"Siang itu, pemetik baru di barisan seberang bersiul. Dari dalam halimun, siulan membalas — dengan nada Deden.",at:129.719},
{sp:"NARATOR",text:"Itu tadi JANGAN BERSIUL DI KEBUN TEH. Kalau siulanmu dibalas dari dalam kabut, berani jawab? Follow Siluet Malam Stories.",at:137.452}
];
const PASAR_LINES = [
{sp:"NARATOR",text:"Di jalan kaki Lawu ini, ada pasar yang buka setelah tengah malam. Dagangannya dibayar pakai nama.",at:0.6},
{sp:"NARATOR",text:"Malam itu Bagas pulang dari shift malam, keranjang kosong di tangan, dan lapangan di ujung jalan itu tidak lagi kosong.",at:7.021},
{sp:"NARATOR",text:"Di lapak paling ujung, seorang penjual tua menunggu, lentera kecil di tangannya.",at:14.444},
{sp:"MBOK SARMI",text:"Le, jangan belanja di pasar ini. Di sini, dagangan dibayar pakai nama.",at:20.262},
{sp:"BAGAS",text:"Lho, pasar buka tengah malam begini? Saya cuma mau beli sayur buat ibu, Mbok.",at:26.427},
{sp:"MBOK SARMI",text:"Kalau pasar sudah menagih, ingat tiga perkara: keranjang dibalikkan, timbangan diseimbangkan, halaman namamu dirobek.",at:32.328},
{sp:"BAGAS",text:"Nggih, Mbok. Keranjang dibalik, timbangan seimbang, halaman dirobek. Saya ingat.",at:41.504},
{sp:"NARATOR",text:"Bagas masuk ke dalam pasar, dan lapak-lapak itu seperti sudah menunggunya sejak lama.",at:47.627},
{sp:"NARATOR",text:"Buah mengilap di bawah lentera, kue masih hangat, dan semua penjual menunduk di balik lapak mereka.",at:52.904},
{sp:"PENJUAL",text:"Monggo, Le. Dipilih dulu, harganya cuma nama.",at:60.132},
{sp:"BAGAS",text:"Cuma nama? Maksudnya gimana, Pak? Saya bawa uang, kok.",at:64.524},
{sp:"PENJUAL",text:"Di sini uang tidak laku, Le. Tulis namamu di buku ini, buahnya boleh dibawa pulang.",at:68.835},
{sp:"NARATOR",text:"Bagas menulis namanya, dan timbangan tua di lapak itu bergerak sendiri — jarumnya berhenti di tengah.",at:76.016},
{sp:"PENJUAL",text:"Bagas...",at:82.974},
{sp:"BAGAS",text:"Kok... kok Bapak tahu nama saya? Saya belum bilang apa-apa.",at:84.63},
{sp:"NARATOR",text:"Tidak ada jawaban. Lapak-lapak di sekelilingnya merapat, dan jalan pulang tidak kelihatan lagi.",at:88.916},
{sp:"PENJUAL",text:"Namamu sudah ditimbang, Le. Sekarang namamu milik pasar.",at:95.526},
{sp:"NARATOR",text:"Kabut merapat dari semua sisi, lentera-lentera lapak meredup satu-satu, dan Bagas teringat tiga perkara Mbok Sarmi.",at:100.618},
{sp:"BAGAS",text:"Mbok Sarmi benar. Keranjang... keranjang harus dibalikkan.",at:108.874},
{sp:"NARATOR",text:"Bagas membalikkan keranjangnya, mengeluarkan buah ke lapak, lalu menaruhnya di timbangan sampai jarumnya kembali ke tengah.",at:113.663},
{sp:"NARATOR",text:"Lalu ia merobek halaman buku tempat namanya tertulis, dan kabut itu tersendat, seperti kehilangan pegangan.",at:121.332},
{sp:"NARATOR",text:"Bagas berlari pulang, dan jalan yang tadi hilang terbuka lagi di antara kabut.",at:128.492},
{sp:"NARATOR",text:"Menjelang subuh, Bagas sampai di rumahnya. Pintu terbuka, ibunya berdiri di ambang pintu.",at:134.55},
{sp:"IBU",text:"Cari siapa, Nak?",at:141.041},
{sp:"NARATOR",text:"Bagas membuka mulut, tapi namanya tidak keluar. Namanya sudah tidak ada di rumah itu.",at:142.815},
{sp:"NARATOR",text:"Malam berikutnya, di jalan yang sama, pasar itu buka lagi, dan seorang pejalan baru berhenti di depan lapak buah.",at:148.463},
{sp:"PENJUAL",text:"Bagas...",at:155.668},
{sp:"NARATOR",text:"Itu tadi PASAR YANG BUKA TENGAH MALAM. Kalau penjual menanyakan namamu, berani jawab? Follow Siluet Malam Stories.",at:157.324}
];
/* ---------- OBJEK SOLID (bukan wireframe) ---------- */
/* keranjang anyaman padat: badan terisi pola anyam gelap-terang, bibir tebal,
 * gagang melengkung ke titik genggam di atas; s=1 -> lebar 150px (0,55m) */
const Basket: React.FC<{x: number; y: number; s?: number; filled?: boolean; flipped?: boolean; sway?: number}> =
({x, y, s = 1, filled, flipped, sway = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${sway}) scale(${s} ${flipped ? -s : s})`}>
    <path d="M-62 -118 C-40 -168 40 -168 62 -118" stroke="#0a0d16" strokeWidth="11" fill="none" strokeLinecap="round" />
    <path d="M-78 -120 L78 -120 L60 0 L-60 0 Z" fill="#11151f" />
    {[-96, -72, -48, -24].map((yy, i) => (
      <path key={i} d={`M${-74 + i * 3} ${yy} L${74 - i * 3} ${yy}`} stroke="rgba(232,196,140,0.28)" strokeWidth="5" />
    ))}
    {[-52, -26, 0, 26, 52].map((xx, i) => (
      <path key={i} d={`M${xx} -118 L${xx * 0.78} -2`} stroke="rgba(0,0,0,0.55)" strokeWidth="6" />
    ))}
    <rect x="-84" y="-132" width="168" height="18" rx="8" fill="#05070d" />
    <rect x="-84" y="-132" width="168" height="5" rx="2" fill="rgba(255,214,130,0.35)" />
    {filled && (<g fill="#1b2a20">
      {[-48, -18, 14, 44].map((xx, i) => <ellipse key={i} cx={xx} cy={-138 - (i % 2) * 12} rx="30" ry="17" />)}
      {[-34, 0, 32].map((xx, i) => <path key={i} d={`M${xx} -150 q 10 -22 26 -26 q -4 20 -16 30 Z`} fill="#24382a" />)}
    </g>)}
  </g>
);
/* segenggam pucuk teh di tanah */
const TeaPile: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#1d2f23">
    <ellipse cx="0" cy="0" rx="86" ry="22" />
    {[-52, -20, 16, 50].map((xx, i) => (
      <path key={i} d={`M${xx} -8 q 8 -34 30 -44 q -2 30 -18 46 Z`} fill={i % 2 ? '#273d2c' : '#1d2f23'} />
    ))}
  </g>
);
/* barisan teh terasering: semak padat berlapis, daun bergerigi, kabut di sela */
const TeaRows: React.FC<{t: number; dusk: number; seed: number; fogAmt: number; scroll?: number}> =
({t, dusk, seed, fogAmt, scroll = 0}) => {
  const p = pal(dusk);
  const rows = [0, 1, 2, 3, 4];
  return (<g>
    <Gunung dusk={dusk} fogX={((t * 24) % 1700) - 500} />
    {rows.map((r) => {
      const y = 930 + r * 104;
      const hgt = 104 + r * 26;
      const off = -((scroll * (0.25 + r * 0.2) + seed * 37) % 340);
      return (<g key={r}>
        <path d={`M-80 ${y + hgt} L1160 ${y + hgt - 26} L1160 1700 L-80 1700 Z`}
          fill={r % 2 ? p.groundDark : p.ground} opacity={0.55 + r * 0.11} />
        {Array.from({length: 6}).map((_, i) => {
          const x = off + i * 340 - 120;
          const sway = Math.sin(t * 1.3 + i * 1.7 + r) * 4;
          return (<g key={i} transform={`translate(${x + sway} ${y + hgt})`}>
            <path d={`M-190 0 C-186 ${-hgt * 0.72} -110 ${-hgt} 0 ${-hgt} C110 ${-hgt} 186 ${-hgt * 0.72} 190 0 Z`}
              fill={r < 2 ? p.leaf : p.leafDark} />
            {Array.from({length: 14}).map((_, j) => (
              <path key={j} d={`M${-160 + j * 24 + rnd(seed + r * 31 + j) * 12} ${-hgt + 16 + rnd(j * 3 + r) * 30}
                q 7 -20 20 -26 q -3 18 -12 28 Z`} fill={p.leafLit} opacity={0.5} />
            ))}
            <path d={`M-170 ${-hgt * 0.55} C-80 ${-hgt * 0.86} 80 ${-hgt * 0.86} 170 ${-hgt * 0.55}`}
              stroke="rgba(255,214,130,0.16)" strokeWidth="5" fill="none" />
          </g>);
        })}
        <ellipse cx={540 + Math.sin(t * 0.16 + r * 2) * 260} cy={y + hgt - 8} rx="640" ry={26 + r * 7}
          fill="rgba(222,230,244,0.5)" opacity={fogAmt * (0.24 + r * 0.07)} filter="url(#softE)" />
      </g>);
    })}
  </g>);
};
/* gubuk timbang: pintu 2,05m sinkron tokoh, jendela amber, atap ijuk berumbai */
const Hut: React.FC<{x: number; groundY: number; s: number; dusk: number; doorOpen?: number; t: number}> =
({x, groundY, s, dusk, doorOpen = 0.4, t}) => {
  const p = pal(dusk);
  return (<g transform={`translate(${x} ${groundY}) scale(${s})`}>
    <rect x="-300" y="-560" width="600" height="560" fill={p.wallDark} />
    {Array.from({length: 9}).map((_, i) => (
      <path key={i} d={`M-300 ${-520 + i * 62} L300 ${-520 + i * 62}`} stroke="rgba(0,0,0,0.4)" strokeWidth="5" />
    ))}
    <path d="M-380 -548 L0 -800 L380 -548 L316 -548 L0 -726 L-316 -548 Z" fill={p.roofDark} />
    {Array.from({length: 16}).map((_, i) => (
      <path key={i} d={`M${-360 + i * 48} -552 l 10 34 l 12 -30`} stroke={p.roofDark} strokeWidth="9" fill="none" />
    ))}
    {/* pintu 0,9 x 2,05 m pada skala 269px/m */}
    <rect x="-58" y="-552" width="242" height="552" fill="#05070d" />
    <rect x="-58" y="-552" width="242" height="552" fill="rgba(255,176,92,0.30)" opacity={doorOpen} />
    <g transform={`translate(184 -552) scale(${1 - doorOpen * 0.82} 1)`}>
      <rect x="-242" y="0" width="242" height="552" fill={p.woodDark} />
      {[-190, -120, -50].map((xx, i) => <path key={i} d={`M${xx} 8 L${xx} 544`} stroke="rgba(0,0,0,0.5)" strokeWidth="6" />)}
      <circle cx="-34" cy="286" r="11" fill="rgba(255,214,130,0.8)" />
    </g>
    {/* jendela 1,2 x 0,95 m, ambang 0,9 m */}
    <rect x="-262" y="-498" width="150" height="256" fill="#f7c877" opacity={0.92} />
    <rect x="-262" y="-498" width="150" height="256" fill="none" stroke={p.woodDark} strokeWidth="14" />
    <path d="M-187 -498 L-187 -242 M-262 -370 L-112 -370" stroke={p.woodDark} strokeWidth="10" />
    <ellipse cx="-187" cy="-370" rx="210" ry="240" fill="rgba(255,176,92,0.20)" filter="url(#softE)" />
    <path d="M-300 -560 L300 -560" stroke="rgba(255,214,130,0.3)" strokeWidth="5" />
    <AsapDapur x={210} y={-790} t={t} dusk={dusk} />
  </g>);
};
/* lapak pasar: meja 0,9m, tiang, atap terpal, lentera gantung berayun, dagangan padat */
const Stall: React.FC<{x: number; groundY: number; s: number; dusk: number; t: number; seed: number;
  lit?: number; goods?: 'fruit' | 'cake' | 'veg'}> =
({x, groundY, s, dusk, t, seed, lit = 1, goods = 'fruit'}) => {
  const p = pal(dusk);
  const sway = Math.sin(t * 1.4 + seed) * 3;
  return (<g transform={`translate(${x} ${groundY}) scale(${s})`}>
    <rect x="-252" y="-640" width="26" height="640" fill={p.woodDark} />
    <rect x="226" y="-640" width="26" height="640" fill={p.woodDark} />
    <path d={`M-320 -622 L0 -756 L320 -622 L252 -622 L0 -700 L-252 -622 Z`} fill={p.roofDark} />
    <path d="M-320 -622 L320 -622" stroke="rgba(255,214,130,0.25)" strokeWidth="5" />
    {/* meja lapak 0,9 m */}
    <rect x="-280" y="-252" width="560" height="34" fill={p.wood} />
    <rect x="-252" y="-218" width="504" height="218" fill={p.wallDark} />
    {Array.from({length: 7}).map((_, i) => (
      <path key={i} d={`M${-216 + i * 72} -214 L${-216 + i * 72} -6`} stroke="rgba(0,0,0,0.45)" strokeWidth="7" />
    ))}
    {/* dagangan padat di atas meja */}
    {goods === 'fruit' && (<g>
      {[-190, -60, 70].map((xx, i) => (<g key={i}>
        <path d={`M${xx - 78} -252 L${xx + 78} -252 L${xx + 58} -206 L${xx - 58} -206 Z`} fill="#0d1019" />
        {Array.from({length: 9}).map((_, j) => (
          <circle key={j} cx={xx - 52 + (j % 3) * 52} cy={-272 - Math.floor(j / 3) * 34} r="27"
            fill={j % 2 ? '#2a1e22' : '#33242a'} stroke="rgba(255,196,140,0.35)" strokeWidth="3" />
        ))}
      </g>))}
    </g>)}
    {goods === 'cake' && (<g fill="#241a20">
      {[-180, -40, 100].map((xx, i) => (<g key={i}>
        <ellipse cx={xx} cy="-262" rx="86" ry="20" fill="#0d1019" />
        {[0, 1, 2].map((j) => <rect key={j} x={xx - 58 + j * 8} y={-316 + j * 20} width="116" height="20" rx="9"
          fill={j % 2 ? '#2e2126' : '#241a20'} stroke="rgba(255,196,140,0.3)" strokeWidth="2.5" />)}
        <path d={`M${xx - 20} -330 q 8 -26 -4 -44 M${xx + 22} -330 q -8 -26 4 -44`}
          stroke="rgba(230,236,248,0.35)" strokeWidth="5" fill="none" />
      </g>))}
    </g>)}
    {goods === 'veg' && (<g>
      {[-180, -30, 120].map((xx, i) => (<g key={i} fill="#1b2a20">
        <ellipse cx={xx} cy="-268" rx="84" ry="34" />
        {[-44, -8, 30].map((dx, j) => <path key={j} d={`M${xx + dx} -292 q 6 -36 28 -48 q 0 34 -16 52 Z`} fill="#24382a" />)}
      </g>))}
    </g>)}
    {/* lentera gantung berayun, api hidup */}
    <g transform={`rotate(${sway} 0 -640)`}>
      <path d="M0 -640 L0 -560" stroke="#05070d" strokeWidth="6" />
      <LampuMinyak x={0} y={-462} s={1.15} frame={Math.round(t * FPS)} lit={lit} />
    </g>
    <ellipse cx="0" cy="-430" rx="330" ry="270" fill="rgba(255,176,92,0.16)" opacity={lit} filter="url(#softE)" />
  </g>);
};
/* timbangan pasar tua: badan duduk, tiang, lengan, dua piring, jarum bergerak */
const Scale: React.FC<{x: number; y: number; s: number; needle: number; t: number}> =
({x, y, s, needle, t}) => {
  const ang = needle * 38 + Math.sin(t * 9) * needle * 3;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-86 0 L86 0 L58 -44 L-58 -44 Z" fill="#0b0e17" />
    <rect x="-11" y="-238" width="22" height="198" fill="#11151f" />
    <circle cx="0" cy="-252" r="30" fill="#171c29" stroke="rgba(255,214,130,0.5)" strokeWidth="4" />
    <g transform={`rotate(${ang} 0 -252)`}>
      <path d="M0 -252 L0 -292" stroke="#e8c48c" strokeWidth="7" strokeLinecap="round" />
      <circle cx="0" cy="-296" r="8" fill="#e8c48c" />
    </g>
    <g transform={`rotate(${needle * 7} 0 -238)`}>
      <rect x="-168" y="-246" width="336" height="13" rx="6" fill="#11151f" />
      {[-150, 150].map((xx, i) => (<g key={i}>
        <path d={`M${xx} -238 L${xx - 44} -168 M${xx} -238 L${xx + 44} -168`} stroke="rgba(232,196,140,0.6)" strokeWidth="4" />
        <path d={`M${xx - 62} -168 A62 62 0 0 0 ${xx + 62} -168 Z`} fill="#171c29" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
      </g>))}
    </g>
    <path d="M-70 -22 L70 -22" stroke="rgba(255,214,130,0.35)" strokeWidth="4" />
  </g>);
};
/* buku catatan penjual, halaman nama */
const Book: React.FC<{x: number; y: number; s: number; torn?: number; blank?: boolean}> =
({x, y, s, torn = 0, blank}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150 0 C-90 -22 -40 -22 0 -6 C40 -22 90 -22 150 0 L150 34 C90 12 40 12 0 28 C-40 12 -90 12 -150 34 Z" fill="#0b0e17" />
    <path d="M-138 -4 C-86 -24 -40 -24 -4 -10 L-4 22 C-40 8 -86 8 -138 26 Z" fill="#d8cdb4" />
    <g transform={`translate(${torn * 130} ${-torn * 90}) rotate(${torn * 24})`}>
      <path d="M4 -10 C40 -24 86 -24 138 -4 L138 26 C86 8 40 8 4 22 Z" fill="#e2d8c0" />
      {!blank && <text x="70" y="8" textAnchor="middle" fontFamily="Arial" fontWeight="800" fontSize="30"
        fill="#2a2118" transform="rotate(-3 70 0)">BAGAS</text>}
    </g>
    {[-104, -70].map((xx, i) => <path key={i} d={`M${xx} -8 L${xx + 44} -12`} stroke="rgba(42,33,24,0.55)" strokeWidth="4" />)}
  </g>
);
/* rumah desa Bagas, pintu+jendela sinkron */
const House: React.FC<{x: number; groundY: number; s: number; dusk: number; doorOpen: number; dawn: number}> =
({x, groundY, s, dusk, doorOpen, dawn}) => {
  const p = pal(dusk);
  return (<g transform={`translate(${x} ${groundY}) scale(${s})`}>
    <rect x="-340" y="-600" width="680" height="600" fill={p.wallDark} />
    <path d="M-430 -586 L0 -862 L430 -586 L356 -586 L0 -782 L-356 -586 Z" fill={p.roofDark} />
    <rect x="-70" y="-552" width="242" height="552" fill="#05070d" />
    <rect x="-70" y="-552" width="242" height="552" fill={`rgba(255,${Math.round(lerp(176, 214, dawn))},120,0.4)`} opacity={doorOpen} />
    <g transform={`translate(172 -552) scale(${1 - doorOpen * 0.85} 1)`}>
      <rect x="-242" y="0" width="242" height="552" fill={p.woodDark} />
      <circle cx="-34" cy="286" r="11" fill="rgba(255,214,130,0.85)" />
    </g>
    <rect x="228" y="-498" width="150" height="256" fill={dawn > 0.5 ? '#cfe0f2' : '#f7c877'} opacity={0.9} />
    <rect x="228" y="-498" width="150" height="256" fill="none" stroke={p.woodDark} strokeWidth="14" />
    <path d="M303 -498 L303 -242 M228 -370 L378 -370" stroke={p.woodDark} strokeWidth="10" />
    <rect x="-306" y="-470" width="130" height="220" fill="#f7c877" opacity={0.55} />
    <rect x="-306" y="-470" width="130" height="220" fill="none" stroke={p.woodDark} strokeWidth="12" />
  </g>);
};
const Pine: React.FC<{x: number; groundY: number; h: number; dusk: number; sway: number}> =
({x, groundY, h, dusk, sway}) => {
  const p = pal(dusk);
  return (<g transform={`translate(${x} ${groundY}) rotate(${sway * 0.25} 0 0)`}>
    <path d={`M-13 0 L-7 ${-h * 0.62} L9 ${-h * 0.62} L15 0 Z`} fill={p.woodDark} />
    {[0.34, 0.52, 0.7, 0.86].map((f, i) => (
      <path key={i} d={`M${-h * (0.34 - i * 0.055)} ${-h * f} L0 ${-h * (f + 0.24)} L${h * (0.34 - i * 0.055)} ${-h * f}
        L${h * 0.1} ${-h * f} L0 ${-h * (f + 0.1)} L${-h * 0.1} ${-h * f} Z`} fill={i % 2 ? p.leafDark : p.leaf} />
    ))}
  </g>);
};
const FogBand: React.FC<{t: number; y: number; op: number; seed?: number}> = ({t, y, op, seed = 0}) => (
  <ellipse cx={540 + Math.sin(t * 0.14 + seed * 2.3) * 300} cy={y} rx="660" ry="52"
    fill="rgba(224,232,246,0.55)" opacity={op} filter="url(#softE)" />
);
const Grass: React.FC<{t: number; y: number; seed: number}> = ({t, y, seed}) => (
  <g stroke="rgba(10,16,24,0.9)" strokeWidth="4" strokeLinecap="round" fill="none">
    {Array.from({length: 40}).map((_, i) => {
      const x = rnd(seed + i * 7) * 1120 - 20;
      const h = 30 + rnd(seed + i * 3) * 48;
      const bend = Math.sin(t * 1.6 + i * 0.9) * 11 + 7;
      return <path key={i} d={`M${x} ${y + rnd(seed + i) * 70} q ${bend} ${-h * 0.6}, ${bend * 1.7} ${-h}`} />;
    })}
  </g>
);

/* ---------- TOKOH + PROP MENEMPEL TANGAN ---------- */
type Ctx = {t: number; frame: number; lt: number; dusk: number};
const male = (c: Ctx, x: number, h: number, o: {
  walk?: number; move?: number; hold?: 'basket' | 'lantern' | 'none'; basketBack?: boolean;
  filled?: boolean; point?: number; armUp?: number; recoil?: number; flip?: number;
  headTilt?: number; look?: number; run?: number; groundY?: number; tremble?: number;
} = {}) => {
  const gy = o.groundY ?? GY;
  const sc = h / 560;
  const moved = (o.move ?? 0) * ease(c.lt);
  const xx = x + moved + (o.tremble ? Math.sin(c.t * 24) * 3 * o.tremble : 0);
  const phase = (Math.abs(moved) / (h * 0.23)) * Math.PI + (o.walk && !o.move ? c.t * 3.4 : 0);
  const gripX = xx + (o.flip ?? 1) * 122 * sc;
  const gripY = gy - h + 336 * sc;
  return (<g>
    <ellipse cx={xx} cy={gy - h * 0.52} rx={h * 0.52} ry={h * 0.58} fill="rgba(205,218,240,0.15)" filter="url(#softE)" />
    <ellipse cx={xx} cy={gy + 8} rx={h * 0.3} ry="11" fill="rgba(2,4,8,0.55)" />
    {o.basketBack && <Basket x={xx - (o.flip ?? 1) * 66 * sc} y={gy - h + 408 * sc} s={sc * 1.4}
      filled={o.filled} sway={Math.sin(c.t * 2.1) * 2.5} />}
    <g transform={`translate(${xx} ${gy - h}) scale(${(o.flip ?? 1) * sc} ${sc})`}>
      <MaleSiluet frame={c.frame} walkAmt={o.walk ?? 0} walkPhase={phase}
        headTilt={o.headTilt ?? 0} armUp={o.armUp ?? 0} look={o.look ?? 0} leanExtra={0}
        runAmt={o.run ?? 0} recoil={o.recoil ?? 0}
        hold={o.hold && o.hold !== 'none' ? 1 : 0} point={o.point ?? 0} />
    </g>
    {o.hold === 'basket' && <Basket x={gripX} y={gripY + 168 * sc * 1.35} s={sc * 1.35}
      filled={o.filled} sway={Math.sin(c.t * 2.3) * 3} />}
    {o.hold === 'lantern' && (
      <g transform={`rotate(${Math.sin(c.t * 1.3 - 0.7) * 3} ${gripX} ${gripY})`}>
        <LampuMinyak x={gripX} y={gripY + 112 * sc * 0.95} s={sc * 0.95} frame={c.frame} lit={1} />
      </g>)}
  </g>);
};
const female = (c: Ctx, x: number, h: number, o: {
  call?: number; flip?: number; lamp?: boolean; groundY?: number; holdDoor?: number;
} = {}) => {
  const gy = o.groundY ?? GY;
  const sc = h / 560;
  const hx = x + (o.flip ?? 1) * LAMP_HAND.x * sc;
  const hy = gy - h + LAMP_HAND.y * sc;
  return (<g>
    <ellipse cx={x} cy={gy - h * 0.52} rx={h * 0.5} ry={h * 0.58} fill="rgba(255,196,130,0.13)" filter="url(#softE)" />
    <ellipse cx={x} cy={gy + 8} rx={h * 0.28} ry="11" fill="rgba(2,4,8,0.55)" />
    <g transform={`translate(${x} ${gy - h}) scale(${(o.flip ?? 1) * sc} ${sc})`}>
      <FemaleSiluet frame={c.frame} call={o.call ?? 0} holdDoor={o.holdDoor ?? 0} />
    </g>
    {o.lamp !== false && (
      <g transform={`rotate(${Math.sin(c.t * 1.25 - 0.7) * 2.6} ${hx} ${hy})`}>
        <LampuMinyak x={hx} y={hy + 112 * sc * 0.9} s={sc * 0.9} frame={c.frame} lit={1} />
      </g>)}
  </g>);
};
/* penjual gaib: siluet menunduk di balik lapak, wajah tak jelas, tangan mengulur */
const seller = (c: Ctx, x: number, groundY: number, h: number, reach: number) => (
  <g opacity={0.94}>
    <path d={`M${x - h * 0.24} ${groundY} C${x - h * 0.26} ${groundY - h * 0.52} ${x - h * 0.1} ${groundY - h * 0.78} ${x + h * 0.04} ${groundY - h * 0.8}
      C${x + h * 0.2} ${groundY - h * 0.78} ${x + h * 0.26} ${groundY - h * 0.5} ${x + h * 0.24} ${groundY} Z`} fill="#04060c" />
    <ellipse cx={x + h * 0.03} cy={groundY - h * 0.86} rx={h * 0.13} ry={h * 0.15} fill="#04060c"
      transform={`rotate(14 ${x} ${groundY - h * 0.86})`} />
    <path d={`M${x - h * 0.12} ${groundY - h * 0.98} C${x} ${groundY - h * 1.06} ${x + h * 0.16} ${groundY - h * 1.0} ${x + h * 0.18} ${groundY - h * 0.9}`}
      stroke="rgba(255,214,130,0.3)" strokeWidth="4" fill="none" />
    <path d={`M${x + h * 0.14} ${groundY - h * 0.62} C${x + h * (0.3 + reach * 0.22)} ${groundY - h * 0.56}
      ${x + h * (0.42 + reach * 0.3)} ${groundY - h * 0.5} ${x + h * (0.52 + reach * 0.34)} ${groundY - h * 0.46}`}
      stroke="#04060c" strokeWidth={h * 0.075} strokeLinecap="round" fill="none" />
    <circle cx={x + h * (0.56 + reach * 0.34)} cy={groundY - h * 0.45} r={h * 0.055} fill="#2a1e22"
      stroke="rgba(255,196,140,0.4)" strokeWidth="3" />
  </g>
);

const ground = (c: Ctx, tone = 0) => {
  const p = pal(c.dusk);
  return (<g>
    <path d={`M-80 ${GY - 66} C 320 ${GY - 104}, 760 ${GY - 78}, 1160 ${GY - 104} L1160 1980 L-80 1980 Z`}
      fill={tone ? p.groundDark : p.ground} />
    <GroundDetail y={GY - 40} dusk={c.dusk} seed={7} />
    <Grass t={c.t} y={GY + 66} seed={5} />
  </g>);
};

/* ---------- BERSIUL: footage per baris ---------- */
const bersiulScene = (c: Ctx, i: number) => {
  const lt = c.lt;
  const fog = [0.25, 0.45, 0.3, 0.35, 0.3, 0.4, 0.35, 0.55, 0.75, 0.7, 0.85, 0.8, 0.85, 0.95, 0.9, 1, 1, 0.95, 0.9, 0.7, 0.5, 0.3, 0.25, 0.3, 0.45, 0.5][i] ?? 0.5;
  const tea = (seed: number, scroll = 0) => <TeaRows t={c.t} dusk={c.dusk} seed={seed} fogAmt={fog} scroll={scroll} />;
  switch (i) {
    case 0: return (<g>{tea(1)}<ArenPalm x={980} y={GY - 90} h={620} dusk={c.dusk} sway={Math.sin(c.t) * 5} seed={3} />
      {male(c, 330, 400, {walk: 1, move: 210, basketBack: true, filled: true, headTilt: -6})}
      <FogBand t={c.t} y={GY - 130} op={0.3} /></g>);
    case 1: return (<g>{tea(2, lt * 260)}{male(c, 620, 440, {walk: 0.55, move: 90, basketBack: true, armUp: 0.7, headTilt: 8})}
      <FogBand t={c.t} y={GY - 260} op={0.42} seed={2} /></g>);
    case 2: return (<g>{tea(3)}<Hut x={760} groundY={GY} s={0.92} dusk={c.dusk} doorOpen={0.55} t={c.t} />
      {female(c, 470, 430, {call: 0.25})}{ground(c)}</g>);
    case 3: return (<g>{tea(4)}<Hut x={900} groundY={GY} s={1.05} dusk={c.dusk} doorOpen={0.4} t={c.t} />
      {female(c, 560, 540, {call: ease(lt * 1.6)})}{male(c, 250, 470, {flip: 1, basketBack: true, headTilt: 6})}</g>);
    case 4: return (<g>{tea(5)}{male(c, 520, 560, {basketBack: true, headTilt: -8, point: 0.4})}
      {female(c, 880, 470, {flip: -1, call: 0.1})}</g>);
    case 5: return (<g>{tea(6)}<Hut x={180} groundY={GY} s={0.8} dusk={c.dusk} doorOpen={0.3} t={c.t} />
      {female(c, 600, 560, {call: 0.55 + Math.sin(c.t * 2.2) * 0.12})}{male(c, 300, 450, {basketBack: true, headTilt: 12})}</g>);
    case 6: return (<g>{tea(7)}{male(c, 430, 500, {basketBack: true, filled: true, hold: 'lantern', headTilt: 6})}
      {female(c, 800, 470, {flip: -1, call: 0.15})}<TeaPile x={560} y={GY + 6} s={0.8} /></g>);
    case 7: return (<g>{tea(8, lt * 200)}{male(c, 460, 460, {walk: 0.8, move: 150, basketBack: true, armUp: 0.8, headTilt: -12})}
      <LampuMinyak x={760} y={GY - 66} s={0.85} frame={c.frame} lit={1} /></g>);
    case 8: return (<g>{tea(9)}{male(c, 400, 380, {basketBack: true, headTilt: -4, recoil: ease(lt * 2)})}
      <FogBand t={c.t} y={GY - 330} op={0.55} seed={4} /><FogBand t={c.t} y={GY - 150} op={0.5} seed={7} /></g>);
    case 9: return (<g>{tea(10)}{male(c, 540, 580, {basketBack: true, headTilt: -16, look: 1, recoil: 0.7})}
      <FogBand t={c.t} y={GY - 420} op={0.5} seed={3} /></g>);
    case 10: return (<g>{tea(11)}<FogBand t={c.t} y={GY - 380} op={0.65} seed={5} />
      {male(c, 300, 360, {basketBack: true, headTilt: -6})}
      <LampuMinyak x={520} y={GY - 60} s={0.8} frame={c.frame} lit={0.9} />
      <FogBand t={c.t} y={GY - 160} op={0.6} seed={9} /></g>);
    case 11: return (<g>{tea(12)}{male(c, 520, 540, {basketBack: true, headTilt: -14, point: 0.8})}
      <FogBand t={c.t} y={GY - 300} op={0.55} seed={6} /></g>);
    case 12: return (<g>{tea(13)}{male(c, 500, 560, {basketBack: true, hold: 'lantern', headTilt: -18, tremble: 0.4})}
      <FogBand t={c.t} y={GY - 360} op={0.6} seed={8} /></g>);
    case 13: return (<g>{tea(14)}<FogBand t={c.t} y={GY - 340} op={0.8} seed={11} />
      {male(c, 380, 470, {basketBack: true, hold: 'lantern', recoil: 1, headTilt: -10, tremble: 1})}
      <FogBand t={c.t} y={GY - 170} op={0.75} seed={13} /></g>);
    case 14: return (<g>{tea(15)}{male(c, 540, 580, {basketBack: true, hold: 'lantern', headTilt: -8, tremble: 1})}
      <FogBand t={c.t} y={GY - 430} op={0.6} seed={2} /></g>);
    case 15: return (<g>{tea(16)}<FogBand t={c.t} y={GY - 300} op={0.7} seed={4} />
      {male(c, 540, 400, {basketBack: true, hold: 'lantern', headTilt: -12, tremble: 0.7})}
      <FogBand t={c.t} y={GY - 140} op={0.7} seed={6} /><FogBand t={c.t} y={GY - 480} op={0.55} seed={8} /></g>);
    case 16: return (<g>{tea(17)}
      <LampuMinyak x={540} y={GY - 300} s={1.7} frame={c.frame} lit={0.55 + Math.sin(c.t * 11) * 0.2} />
      {male(c, 330, 430, {basketBack: true, headTilt: 4, tremble: 0.6})}
      <FogBand t={c.t} y={GY - 200} op={0.7} seed={10} /></g>);
    case 17: return (<g>{tea(18)}<Basket x={720} y={GY + 4} s={1.15} filled />
      {male(c, 460, 540, {headTilt: 16, point: 0.7})}<FogBand t={c.t} y={GY - 340} op={0.55} seed={3} /></g>);
    case 18: return (<g>{tea(19)}
      <Basket x={470} y={GY - 128 * ease(lt * 1.8)} s={1.5} flipped={lt > 0.45} filled={lt < 0.45} sway={Math.sin(c.t * 3) * (1 - lt) * 6} />
      {male(c, 760, 520, {flip: -1, headTilt: 18, point: 0.9})}
      {lt > 0.55 && <TeaPile x={720} y={GY + 8} s={1.1} />}</g>);
    case 19: return (<g>{tea(20, lt * 180)}<Basket x={250} y={GY - 128} s={1.1} flipped />
      <TeaPile x={420} y={GY + 6} s={0.9} />
      {male(c, 560, 470, {walk: 1, move: 200, hold: 'lantern', armUp: 0.35, headTilt: -6})}
      <FogBand t={c.t} y={GY - 180} op={0.45} seed={5} /></g>);
    case 20: return (<g>{tea(21)}<Hut x={920} groundY={GY} s={0.85} dusk={c.dusk} doorOpen={0.8} t={c.t} />
      {male(c, 300, 440, {walk: 1, move: 230, hold: 'lantern', headTilt: 2})}
      <FogBand t={c.t} y={GY - 260} op={0.4} seed={7} /></g>);
    case 21: return (<g>{tea(22)}<Basket x={560} y={GY + 4} s={1.35} filled />
      {male(c, 300, 470, {walk: 0.7, move: 110, headTilt: 10, recoil: ease((lt - 0.5) * 2)})}</g>);
    case 22: return (<g>{tea(23)}<TeaPile x={540} y={GY + 10} s={0.25} />
      <Basket x={820} y={GY + 4} s={1.2} filled />
      {male(c, 420, 520, {headTilt: 20, point: 0.8})}</g>);
    case 23: return (<g>{tea(24)}<Hut x={860} groundY={GY} s={0.95} dusk={c.dusk} doorOpen={0.5} t={c.t} />
      {female(c, 580, 520, {call: 0.3})}{male(c, 300, 460, {headTilt: 14})}</g>);
    case 24: return (<g>{tea(25)}<ArenPalm x={120} y={GY - 80} h={580} dusk={c.dusk} sway={Math.sin(c.t) * 5} seed={9} />
      {male(c, 700, 400, {walk: 0.8, move: 120, basketBack: true, filled: true, headTilt: -10})}
      <FogBand t={c.t} y={GY - 220} op={0.5} seed={12} /></g>);
    default: return (<g>{tea(26)}<LampuMinyak x={880} y={GY - 240} s={1.1} frame={c.frame} lit={1} />
      <FogBand t={c.t} y={GY - 200} op={0.5} seed={14} /></g>);
  }
};

/* ---------- PASAR: footage per baris ---------- */
const pasarScene = (c: Ctx, i: number) => {
  const lt = c.lt;
  const road = (seed: number) => (<g>
    <Gunung dusk={c.dusk} fogX={((c.t * 22) % 1700) - 500} />
    <TreeLine y={GY - 560} dusk={c.dusk} seed={seed} h={150} />
    <Pine x={110} groundY={GY - 60} h={760} dusk={c.dusk} sway={Math.sin(c.t) * 4} />
    <Pine x={990} groundY={GY - 40} h={660} dusk={c.dusk} sway={Math.cos(c.t * 0.8) * 4} />
    {ground(c)}
    <path d={`M430 1980 L520 ${GY - 60} L610 ${GY - 60} L760 1980 Z`} fill="rgba(190,170,140,0.14)" />
    <PagarBambu x={-40} y={GY - 150} w={380} h={130} dusk={c.dusk} seed={seed} />
  </g>);
  const stalls = (seed: number, lit = 1) => (<g>
    <TreeLine y={GY - 600} dusk={c.dusk} seed={seed} h={130} />
    {ground(c, 1)}
    <Stall x={190} groundY={GY - 70} s={0.72} dusk={c.dusk} t={c.t} seed={seed + 1} lit={lit} goods="veg" />
    <Stall x={890} groundY={GY - 70} s={0.72} dusk={c.dusk} t={c.t} seed={seed + 2} lit={lit} goods="cake" />
  </g>);
  switch (i) {
    case 0: return (<g>{road(1)}<Stall x={830} groundY={GY - 120} s={0.62} dusk={c.dusk} t={c.t} seed={3} />
      {male(c, 330, 420, {walk: 1, move: 190, hold: 'basket'})}<FogBand t={c.t} y={GY - 200} op={0.35} /></g>);
    case 1: return (<g>{road(2)}<Stall x={880} groundY={GY - 90} s={0.8} dusk={c.dusk} t={c.t} seed={5} goods="cake" />
      {male(c, 380, 450, {walk: 0.9, move: 170, hold: 'basket', headTilt: -4})}
      <FogBand t={c.t} y={GY - 260} op={0.4} seed={2} /></g>);
    case 2: return (<g>{stalls(3)}<Stall x={700} groundY={GY} s={0.95} dusk={c.dusk} t={c.t} seed={7} goods="veg" />
      {female(c, 430, 440, {call: 0.25})}{male(c, 190, 420, {hold: 'basket'})}</g>);
    case 3: return (<g>{stalls(4)}{female(c, 560, 550, {call: ease(lt * 1.6)})}
      {male(c, 260, 460, {hold: 'basket', headTilt: 6})}</g>);
    case 4: return (<g>{stalls(5)}{male(c, 500, 560, {hold: 'basket', headTilt: -8, point: 0.3})}
      {female(c, 870, 460, {flip: -1, call: 0.1})}</g>);
    case 5: return (<g>{stalls(6)}{female(c, 600, 560, {call: 0.55 + Math.sin(c.t * 2.2) * 0.12})}
      {male(c, 300, 450, {hold: 'basket', headTilt: 12})}</g>);
    case 6: return (<g>{stalls(7)}{male(c, 440, 500, {hold: 'basket', headTilt: 6})}
      {female(c, 810, 460, {flip: -1, call: 0.15})}</g>);
    case 7: return (<g>{stalls(8)}<Stall x={540} groundY={GY - 160} s={0.66} dusk={c.dusk} t={c.t} seed={11} />
      {male(c, 400, 460, {walk: 1, move: 180, hold: 'basket', headTilt: -6})}
      <FogBand t={c.t} y={GY - 240} op={0.45} seed={4} /></g>);
    case 8: return (<g>{stalls(9)}<Stall x={620} groundY={GY} s={1.0} dusk={c.dusk} t={c.t} seed={13} />
      {seller(c, 620, GY - 240, 430, 0.1)}{male(c, 270, 460, {hold: 'basket', headTilt: -4})}</g>);
    case 9: return (<g>{stalls(10)}<Stall x={640} groundY={GY} s={1.08} dusk={c.dusk} t={c.t} seed={15} />
      {seller(c, 600, GY - 255, 450, ease(lt * 1.5))}{male(c, 280, 480, {hold: 'basket', headTilt: -8, look: 1})}</g>);
    case 10: return (<g>{stalls(11)}{male(c, 520, 560, {hold: 'basket', headTilt: 10, point: 0.5})}
      <Stall x={920} groundY={GY} s={0.9} dusk={c.dusk} t={c.t} seed={17} /></g>);
    case 11: return (<g>{stalls(12)}<Stall x={660} groundY={GY} s={1.05} dusk={c.dusk} t={c.t} seed={19} />
      {seller(c, 640, GY - 250, 440, 0.3)}
      <Book x={560} y={GY - 258} s={1.05} /><Scale x={830} y={GY - 252} s={0.95} needle={0.15} t={c.t} />
      {male(c, 300, 470, {hold: 'basket', headTilt: 8, point: 0.6})}</g>);
    case 12: return (<g>{ground(c, 1)}<Stall x={540} groundY={GY + 60} s={1.3} dusk={c.dusk} t={c.t} seed={21} />
      <Book x={430} y={GY - 268} s={1.35} />
      <Scale x={800} y={GY - 262} s={1.0} needle={Math.sin(c.t * 2.4) * (1 - lt) + ease(lt) * 0.02} t={c.t} />
      {male(c, 190, 500, {hold: 'basket', headTilt: 14, point: 0.9})}</g>);
    case 13: return (<g>{stalls(13)}<FogBand t={c.t} y={GY - 330} op={0.75} seed={6} />
      {male(c, 430, 480, {hold: 'basket', filled: true, recoil: 1, headTilt: -10, tremble: 1})}
      <FogBand t={c.t} y={GY - 160} op={0.7} seed={8} /></g>);
    case 14: return (<g>{stalls(14)}{male(c, 540, 580, {hold: 'basket', filled: true, headTilt: -8, tremble: 1})}
      <FogBand t={c.t} y={GY - 420} op={0.55} seed={3} /></g>);
    case 15: return (<g>{stalls(15, 0.75)}<Stall x={540} groundY={GY - 130} s={0.8} dusk={c.dusk} t={c.t} seed={23} lit={0.7} />
      {male(c, 540, 400, {hold: 'basket', filled: true, headTilt: -12, tremble: 0.7})}
      <FogBand t={c.t} y={GY - 220} op={0.7} seed={9} /></g>);
    case 16: return (<g>{stalls(16)}<Stall x={660} groundY={GY} s={1.05} dusk={c.dusk} t={c.t} seed={25} />
      {seller(c, 640, GY - 250, 440, 0.15)}
      <Book x={560} y={GY - 258} s={1.05} torn={0} />
      {male(c, 300, 470, {hold: 'basket', filled: true, recoil: 0.8, headTilt: -6})}</g>);
    case 17: return (<g>{stalls(17, 0.45)}<Basket x={700} y={GY + 4} s={1.2} filled />
      {male(c, 440, 500, {headTilt: 8, tremble: 0.6})}
      <FogBand t={c.t} y={GY - 260} op={0.7} seed={11} />
      <LampuMinyak x={120} y={GY - 300} s={0.9} frame={c.frame} lit={1} /></g>);
    case 18: return (<g>{stalls(18, 0.5)}<Basket x={720} y={GY + 4} s={1.25} filled />
      {male(c, 460, 540, {headTilt: 16, point: 0.7})}</g>);
    case 19: return (<g>{ground(c, 1)}<Stall x={620} groundY={GY + 40} s={1.22} dusk={c.dusk} t={c.t} seed={27} lit={0.6} />
      <Basket x={330} y={GY - 120 * ease(lt * 1.7)} s={1.45} flipped={lt > 0.45} filled={lt < 0.45} sway={Math.sin(c.t * 3) * (1 - lt) * 6} />
      <Scale x={790} y={GY - 268} s={1.25} needle={lerp(0.85, 0, ease(lt))} t={c.t} />
      {male(c, 120, 500, {headTilt: 14, point: 0.9})}</g>);
    case 20: return (<g>{ground(c, 1)}<Stall x={560} groundY={GY + 50} s={1.28} dusk={c.dusk} t={c.t} seed={29} lit={0.55} />
      <Book x={520} y={GY - 272} s={1.45} torn={ease((lt - 0.25) * 1.8)} />
      {male(c, 210, 510, {headTilt: 12, point: 1})}
      <FogBand t={c.t} y={GY - 300} op={0.5 * (1 - lt * 0.6)} seed={13} /></g>);
    case 21: return (<g>{road(19)}<Basket x={880} y={GY - 110} s={1.0} flipped />
      {male(c, 640, 460, {walk: 1, move: -330, run: 1, flip: -1, headTilt: 4})}
      <FogBand t={c.t} y={GY - 220} op={0.4} seed={15} /></g>);
    case 22: return (<g>{ground(c)}<House x={680} groundY={GY} s={0.95} dusk={c.dusk} doorOpen={ease(lt * 1.6)} dawn={0.85} />
      {female(c, 620, 430, {call: 0.1})}
      {male(c, 280, 460, {walk: 0.8, move: 130, headTilt: -4})}</g>);
    case 23: return (<g>{ground(c)}<House x={760} groundY={GY} s={1.05} dusk={c.dusk} doorOpen={0.9} dawn={0.9} />
      {female(c, 640, 540, {call: 0.05, holdDoor: 0.8})}
      {male(c, 300, 470, {recoil: 0.8, headTilt: -6})}</g>);
    case 24: return (<g>{ground(c)}<House x={900} groundY={GY} s={0.9} dusk={c.dusk} doorOpen={0.85} dawn={0.95} />
      {male(c, 480, 580, {headTilt: 10, point: 0.7, tremble: 0.5})}
      <Book x={650} y={GY - 190} s={0.9} torn={1} blank /></g>);
    case 25: return (<g>{road(20)}<Stall x={830} groundY={GY - 110} s={0.78} dusk={c.dusk} t={c.t} seed={31} />
      {seller(c, 830, GY - 300, 400, 0.2)}
      {male(c, 360, 430, {walk: 0.9, move: 150, hold: 'basket', headTilt: -4})}
      <FogBand t={c.t} y={GY - 220} op={0.5} seed={17} /></g>);
    case 26: return (<g>{stalls(21)}<FogBand t={c.t} y={GY - 330} op={0.75} seed={19} />
      {male(c, 470, 480, {hold: 'basket', recoil: 1, headTilt: -12, tremble: 1})}
      <FogBand t={c.t} y={GY - 160} op={0.7} seed={21} /></g>);
    default: return (<g>{road(22)}<LampuMinyak x={860} y={GY - 260} s={1.1} frame={c.frame} lit={1} />
      <FogBand t={c.t} y={GY - 210} op={0.5} seed={23} /></g>);
  }
};

const Episode: React.FC<{lines: Line[]; total: number; title: string; sub: string;
  audio: string; scene: (c: Ctx, i: number) => React.ReactNode; duskAt: (i: number) => number}> =
({lines, total, title, sub, audio, scene, duskAt}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  lines.forEach((l, i) => { if (t >= l.at - 0.35) idx = i; });
  const start = idx === 0 ? 0 : lines[idx].at - 0.35;
  const end = idx + 1 < lines.length ? lines[idx + 1].at - 0.35 : total;
  const lt = c01((t - start) / Math.max(0.5, end - start));
  const dusk = duskAt(idx);
  const c: Ctx = {t, frame, lt, dusk};
  /* kamera keluar-masuk bergantian per baris, aksen di hook/klimaks/twist */
  const dirIn = idx % 2 === 0;
  const cam = dirIn ? lerp(0.94, 1.14, ease(lt)) : lerp(1.16, 0.96, ease(lt));
  const camY = lerp(0, dirIn ? -26 : 18, ease(lt));
  const line = lines[idx];
  const isLast = idx === lines.length - 1;
  const titleCard = idx === 0 ? 1 - ease((lt - 0.55) * 2.6) : 0;
  const endCard = isLast ? ease(lt * 2.2) : 0;
  const fadeIn = interpolate(t, [0, 0.7], [1, 0], clamp);
  const fadeOut = interpolate(t, [total - 0.8, total], [0, 1], clamp);
  const labelColor = line.sp === 'NARATOR' ? '#FFD600' : '#FFC966';
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile(audio)} />
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0,
          transform: `translateY(${camY}px) scale(${cam})`, transformOrigin: '540px 1380px',
          filter: 'saturate(0.6) contrast(1.13) brightness(0.92)'}}>
          <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <LampDefs /><PaintDefs />
            <defs>
              <radialGradient id="skyE" cx="55%" cy="44%" r="74%">
                <stop offset="0%" stopColor={dusk < 0.6 ? '#4a3410' : '#33230a'} />
                <stop offset="48%" stopColor="#121022" /><stop offset="78%" stopColor="#04060e" />
                <stop offset="100%" stopColor="#02030a" /></radialGradient>
              <filter id="softE" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="24" /></filter>
            </defs>
            <g filter="url(#roughPaint)">
              <rect width="1080" height="1920" fill="url(#skyE)" />
              {Array.from({length: 42}).map((_, i) => (
                <circle key={i} cx={rnd(i + 7) * 1080} cy={rnd(i + 31) * 620} r={1 + rnd(i + 3) * 1.7}
                  fill="#e8ecf6" opacity={dusk * dusk * (0.3 + 0.7 * Math.abs(Math.sin(t * 0.7 + i)))} />
              ))}
              <ellipse cx="594" cy="900" rx="720" ry="650" fill="rgba(255,196,92,0.09)" opacity={0.42} filter="url(#softE)" />
              {scene(c, idx)}
              <KunangKunang t={t} dusk={dusk} seed={idx + 40} n={10} />
            </g>
            <g pointerEvents="none">
              {[0, 1].map((i) => (
                <ellipse key={i} cx={540 + Math.sin(t * 0.12 + i * 2.1 + idx) * 220} cy={GY - 90 + i * 150}
                  rx={680} ry={30 + i * 14} fill="rgba(214,224,242,0.14)" opacity={0.45 + dusk * 0.35} filter="url(#softE)" />
              ))}
            </g>
            {/* foreground daun buram, parallax kamera */}
            <g style={{filter: 'blur(11px)'}} fill="#05080f" opacity={0.5}>
              {Array.from({length: 6}).map((_, i) => {
                const x = (idx % 2 === 0 ? -30 + i * 54 : 1110 - i * 52) + Math.sin(t * 0.8 + i * 1.6) * 8;
                const dir = idx % 2 === 0 ? 1 : -1;
                return <path key={i} d={`M${x} -30 C ${x + dir * 54} 84, ${x + dir * 118} 122, ${x + dir * 188} 108
                  C ${x + dir * 108} 60, ${x + dir * 36} 22, ${x} -30 Z`} />;
              })}
            </g>
          </svg>
        </div>
      </div>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center',
        fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 31, letterSpacing: 4,
        color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>{title}</div>
      <div style={{position: 'absolute', left: 30, top: 118, fontFamily: 'Arial, Helvetica, sans-serif',
        fontWeight: 700, fontSize: 24, letterSpacing: 2, color: 'rgba(255,255,255,0.45)',
        textShadow: '0 1px 0 #000'}}>@siluetmalamstories</div>
      <svg width="1080" height="300" style={{position: 'absolute', left: 0, top: 90, pointerEvents: 'none'}}>
        <path d="M1028 30 a34 34 0 1 0 22 58 a27 27 0 1 1 -22 -58 Z" fill="rgba(226,232,246,0.75)" />
      </svg>
      {titleCard > 0 && (
        <div style={{position: 'absolute', top: 430, left: 40, right: 40, textAlign: 'center', opacity: titleCard}}>
          <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 92,
            lineHeight: 1.12, color: '#FFD98A', textShadow: '0 4px 0 #000, 0 0 30px rgba(0,0,0,0.95)'}}>{title}</div>
          <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: 34,
            letterSpacing: 8, color: 'white', marginTop: 22, textShadow: '0 2px 0 #000'}}>{sub}</div>
        </div>)}
      {endCard > 0 && (
        <div style={{position: 'absolute', top: 500, left: 40, right: 40, textAlign: 'center', opacity: endCard}}>
          <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 84,
            lineHeight: 1.15, color: '#FFD98A', textShadow: '0 4px 0 #000, 0 0 30px rgba(0,0,0,0.95)'}}>
            SATU VIDEO,<br />SATU LARANGAN.</div>
        </div>)}
      <div style={{position: 'absolute', left: 56, right: 56, bottom: 92, textAlign: 'center'}}>
        <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 31,
          color: labelColor, letterSpacing: 4, textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.95)',
          marginBottom: 8}}>{line.sp}</div>
        <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 46,
          lineHeight: 1.26, color: 'white', textShadow: '0 3px 0 #000, 0 0 18px rgba(0,0,0,0.95)'}}>{line.text}</div>
      </div>
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 82% 60% at 50% 44%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.42) 74%, rgba(0,0,0,0.80) 100%)'}} />
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: 0.08, pointerEvents: 'none'}}>
        <filter id="grainE"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 7} /></filter>
        <rect width="1080" height="1920" filter="url(#grainE)" />
      </svg>
      <div style={{position: 'absolute', inset: 0, background: '#000',
        opacity: Math.max(fadeIn, fadeOut), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

export const BERSIUL_FRAMES = Math.round(147.527 * FPS);
export const PASAR_FRAMES = Math.round(166.542 * FPS);
export const BersiulRemake: React.FC = () => (
  <Episode lines={BERSIUL_LINES} total={147.527} title="JANGAN BERSIUL DI KEBUN TEH"
    sub="SILUET MALAM STORIES" audio="assets/mix_bersiul.mp3" scene={bersiulScene}
    duskAt={(i) => i < 2 ? 0.45 : i < 7 ? 0.7 : i < 21 ? 1 : i < 24 ? 0.35 : 0.55} />
);
export const PasarRemake: React.FC = () => (
  <Episode lines={PASAR_LINES} total={166.542} title="PASAR YANG BUKA TENGAH MALAM"
    sub="SILUET MALAM STORIES" audio="assets/mix_pasar.mp3" scene={pasarScene}
    duskAt={(i) => i < 22 ? 1 : i < 25 ? 0.4 : 1} />
);
