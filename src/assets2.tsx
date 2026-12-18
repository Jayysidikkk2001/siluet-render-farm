import React from 'react';
import {INK, RIM, lerp, clamp01} from './rig';
import {GROUND, PPM} from './assets';

/* Aset khas Memotret + Lilin. Skala 269px/m, tanah/lantai y=1580.
   Pintu 2,05m=551px, tokoh 430px=1,6m, baskom dia 0,45m, lilin 0,18m. */

/* Rumah kosong 2 lantai di ujung gang. Jendela atas menyala = objek cerita.
   figureInWindow: 0 kosong, 1 sosok berdiri di jendela. */
export const GangHouse: React.FC<{x: number; frame: number; s?: number; lit?: number;
  figureInWindow?: number; doorOpen?: number}> =
({x, frame, s = 1, lit = 1, figureInWindow = 0, doorOpen = 0}) => {
  const t = frame / 30;
  const flick = lit > 0 ? lit * (0.9 + 0.1 * Math.sin(t * 5.3)) : 0;
  const wallH = 5.6 * PPM;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <ellipse cx="0" cy="12" rx="430" ry="26" fill="rgba(0,0,0,0.5)" />
      <rect x="-330" y={-wallH} width="660" height={wallH} fill="#0b0e22" />
      {/* tekstur bilik/dinding halus */}
      {Array.from({length: 9}, (_, i) => (
        <path key={i} d={`M-330 ${-wallH + 120 + i * 150} L330 ${-wallH + 120 + i * 150}`}
          stroke="rgba(160,175,220,0.06)" strokeWidth="6" />
      ))}
      {/* atap genteng julang */}
      <path d={`M-410 ${-wallH} L0 ${-wallH - 1.15 * PPM} L410 ${-wallH} L350 ${-wallH + 52} L-350 ${-wallH + 52} Z`} fill="#070a18" />
      <path d={`M-398 ${-wallH - 8} L0 ${-wallH - 1.12 * PPM} L398 ${-wallH - 8}`} stroke={RIM} strokeWidth="3.5" fill="none" opacity="0.65" />
      {/* jendela atas KIRI gelap, KANAN menyala (objek cerita) */}
      {[-215, 95].map((wx, i) => {
        const on = i === 1 ? flick : 0;
        return (
          <g key={i}>
            {on > 0 && <ellipse cx={wx + 64} cy={-4.55 * PPM} rx={210 * on} ry={240 * on} fill="url(#glow)" />}
            <rect x={wx} y={-5.15 * PPM} width={0.48 * PPM} height={1.2 * PPM}
              fill={on > 0 ? '#ffca7a' : '#04050e'} opacity={on > 0 ? 0.55 + 0.45 * on : 1} />
            {i === 1 && figureInWindow > 0 && (
              <g opacity={figureInWindow} fill="#000">
                <circle cx={wx + 64} cy={-4.78 * PPM} r="27" />
                <path d={`M${wx + 30} ${-3.95 * PPM} C${wx + 32} ${-4.42 * PPM} ${wx + 44} ${-4.58 * PPM} ${wx + 64} ${-4.58 * PPM}
                  C${wx + 86} ${-4.58 * PPM} ${wx + 97} ${-4.42 * PPM} ${wx + 99} ${-3.95 * PPM} Z`} />
              </g>
            )}
            <path d={`M${wx + 64} ${-5.15 * PPM} L${wx + 64} ${-3.95 * PPM} M${wx} ${-4.55 * PPM} L${wx + 129} ${-4.55 * PPM}`}
              stroke="#0a0d1e" strokeWidth="9" />
            <rect x={wx - 9} y={-5.15 * PPM - 9} width={0.48 * PPM + 18} height={1.2 * PPM + 18}
              fill="none" stroke="#1d2244" strokeWidth="8" />
            {/* tirai sobek */}
            <path d={`M${wx + 4} ${-5.15 * PPM} q16 90 6 ${0.62 * PPM} l26 0 q-8 ${-0.3 * PPM} -4 ${-0.62 * PPM} Z`}
              fill="#11142c" opacity="0.9" />
          </g>
        );
      })}
      {/* jendela bawah gelap + teras */}
      <rect x="-268" y={-2.1 * PPM} width={0.95 * PPM} height={1.2 * PPM} fill="#04050e" />
      <rect x="-277" y={-2.1 * PPM - 9} width={0.95 * PPM + 18} height={1.2 * PPM + 18} fill="none" stroke="#1d2244" strokeWidth="8" />
      <path d={`M-360 ${-2.55 * PPM} L360 ${-2.55 * PPM} L320 ${-2.32 * PPM} L-320 ${-2.32 * PPM} Z`} fill="#080b1a" />
      {/* pintu 2,05 x 0,9 m */}
      <rect x={0.28 * PPM} y={-2.05 * PPM} width={0.9 * PPM} height={2.05 * PPM} fill="#02030a" />
      <path d={`M${0.28 * PPM} 0 L${0.28 * PPM + doorOpen * 0.7 * PPM} ${-doorOpen * 36}
        L${0.28 * PPM + doorOpen * 0.7 * PPM} ${-2.05 * PPM - doorOpen * 36} L${0.28 * PPM} ${-2.05 * PPM} Z`} fill="#151936" />
      <circle cx={1.02 * PPM - doorOpen * 0.58 * PPM} cy={-1.02 * PPM} r="8" fill="#ffca7a" opacity="0.75" />
      {/* tanaman liar + pagar rusak */}
      {[-300, -180, 240, 310].map((px, i) => (
        <path key={i} d={`M${px} 0 q${Math.sin(t * 1.6 + i) * 8} -70 ${-14 + i * 9} -128 M${px} 0 q10 -54 34 -92`}
          stroke="#0d1126" strokeWidth="11" fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
};

/* Dinding gang Jakarta: tembok, kabel, jemuran, nomor rumah. */
export const GangWall: React.FC<{x: number; frame: number; flip?: boolean; s?: number}> =
({x, frame, flip, s = 1}) => {
  const t = frame / 30;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${flip ? -s : s} ${s})`}>
      <rect x="0" y={-3.4 * PPM} width="330" height={3.4 * PPM} fill="#0e1128" />
      {Array.from({length: 6}, (_, i) => (
        <path key={i} d={`M0 ${-3.4 * PPM + 90 + i * 140} L330 ${-3.4 * PPM + 90 + i * 140}`}
          stroke="rgba(160,175,220,0.07)" strokeWidth="6" />
      ))}
      <path d={`M-40 ${-3.55 * PPM} Q180 ${-3.15 * PPM} 420 ${-3.6 * PPM}`} stroke="#05060f" strokeWidth="7" fill="none" />
      <path d={`M-40 ${-3.3 * PPM} Q200 ${-2.95 * PPM} 420 ${-3.38 * PPM}`} stroke="#05060f" strokeWidth="5" fill="none" />
      {/* jemuran berkibar */}
      <g transform={`rotate(${Math.sin(t * 1.8 + x) * 3} 120 ${-2.86 * PPM})`}>
        <path d={`M84 ${-2.86 * PPM} L156 ${-2.86 * PPM} L164 ${-2.28 * PPM} L76 ${-2.28 * PPM} Z`} fill="#131736" />
        <path d={`M84 ${-2.86 * PPM} L60 ${-2.5 * PPM} L84 ${-2.42 * PPM} M156 ${-2.86 * PPM} L184 ${-2.52 * PPM} L158 ${-2.44 * PPM}`}
          stroke="#131736" strokeWidth="20" strokeLinecap="round" fill="none" />
      </g>
      <rect x="196" y={-2.2 * PPM} width="86" height="58" rx="6" fill="#1a1e3e" />
      <text x="239" y={-2.2 * PPM + 40} textAnchor="middle" fontFamily="Arial" fontWeight="800" fontSize="30" fill="#ffd98a">27</text>
      {/* pot tanaman */}
      <path d="M44 -64 L116 -64 L102 0 L58 0 Z" fill="#0a0d20" />
      <path d={`M80 -64 q${Math.sin(t * 2) * 7} -66 -26 -104 M80 -64 q4 -72 34 -108 M80 -64 q-2 -58 6 -96`}
        stroke="#0d1126" strokeWidth="10" fill="none" strokeLinecap="round" />
    </g>
  );
};

/* Kamera analog: badan, lensa, jendela bidik, tombol rana, kilat.
   Origin tengah kamera. Lebar digambar ~150px (foreground terbaca). */
export const AnalogCamera: React.FC<{x: number; y: number; s?: number; flash?: number; rot?: number}> =
({x, y, s = 1, flash = 0, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {flash > 0 && (
      <g opacity={flash}>
        <circle cx="0" cy="-10" r={340 * flash} fill="rgba(255,250,230,0.85)" />
        {Array.from({length: 8}, (_, i) => {
          const a = i * Math.PI / 4;
          return <path key={i} d={`M${Math.cos(a) * 70} ${-10 + Math.sin(a) * 70} L${Math.cos(a) * 300} ${-10 + Math.sin(a) * 300}`}
            stroke="rgba(255,244,200,0.9)" strokeWidth="10" strokeLinecap="round" />;
        })}
      </g>
    )}
    <rect x="-78" y="-52" width="156" height="104" rx="16" fill="#05060d" />
    <rect x="-78" y="-52" width="156" height="30" rx="14" fill="#1c2148" />
    <rect x="-66" y="-44" width="38" height="20" rx="5" fill="#8fa3c8" opacity="0.8" />
    <circle cx="52" cy="-58" r="13" fill="#232a52" />
    <circle cx="52" cy="-58" r="7" fill="#c22e2e" />
    <circle cx="-52" cy="-58" r="12" fill="#232a52" />
    {/* lensa */}
    <circle cx="6" cy="8" r="42" fill="#0b0e22" />
    <circle cx="6" cy="8" r="42" fill="none" stroke="#39406e" strokeWidth="7" />
    <circle cx="6" cy="8" r="27" fill="#16283e" />
    <circle cx="-4" cy="-2" r="9" fill="#cfe0f4" opacity="0.85" />
    <circle cx="16" cy="18" r="5" fill="#ffd98a" opacity="0.8" />
    {/* grip tekstur + tali */}
    {[-58, -42, 58, 68].map((gx, i) => (
      <path key={i} d={`M${gx} -14 L${gx} 40`} stroke="rgba(255,214,130,0.25)" strokeWidth="5" />
    ))}
    <path d="M-78 -34 Q-128 30 -96 108" stroke="#1c2148" strokeWidth="9" fill="none" strokeLinecap="round" />
    <path d="M-70 -50 L70 -50" stroke={RIM} strokeWidth="3.5" />
  </g>
);

/* Rol film. */
export const FilmRoll: React.FC<{x: number; y: number; s?: number; rot?: number}> =
({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-30" y="-46" width="60" height="92" rx="10" fill="#0b0e22" />
    <rect x="-30" y="-46" width="60" height="24" fill="#c9a13b" />
    <text x="0" y="16" textAnchor="middle" fontFamily="Arial" fontWeight="900" fontSize="24" fill="#ffd98a">36</text>
    <rect x="-16" y="-58" width="32" height="14" rx="5" fill="#232a52" />
    <path d="M30 -20 q44 8 40 44 q-3 30 -34 34" stroke="#05060d" strokeWidth="16" fill="none" />
    {[0, 1, 2].map((i) => <rect key={i} x={52} y={-8 + i * 20} width="12" height="12" fill="#39406e" />)}
  </g>
);

/* Foto cetak: variant window-lit / window-empty / window-figure / raka-back */
export const PhotoPrint: React.FC<{x: number; y: number; s?: number; rot?: number;
  variant?: 'lit' | 'empty' | 'figure' | 'raka'; develop?: number}> =
({x, y, s = 1, rot = 0, variant = 'lit', develop = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-150" y="-190" width="300" height="380" rx="8" fill="#e8e2d2" />
    <rect x="-128" y="-168" width="256" height="300" fill="#141a33" opacity={0.25 + 0.75 * develop} />
    <g opacity={develop}>
      {variant === 'raka' ? (
        <g>
          <rect x="-128" y="-168" width="256" height="300" fill="#1a2038" />
          <path d="M-40 132 L-28 -60 L30 -60 L44 132 Z" fill="#05060d" />
          <circle cx="2" cy="-96" r="34" fill="#05060d" />
          <rect x="34" y="-118" width="62" height="44" rx="8" fill="#05060d" />
          <circle cx="66" cy="-96" r="13" fill="#39406e" />
          <rect x="-118" y="-150" width="52" height="70" fill="#ffca7a" opacity="0.9" />
        </g>
      ) : (
        <g>
          <path d="M-128 132 L-128 -60 L0 -128 L128 -60 L128 132 Z" fill="#0b0e22" />
          <rect x="18" y="-96" width="58" height="92" fill={variant === 'empty' ? '#04050e' : '#ffca7a'} />
          {variant === 'figure' && (
            <g fill="#000">
              <circle cx="47" cy="-66" r="15" />
              <path d="M28 -4 C30 -34 36 -50 47 -50 C59 -50 65 -34 67 -4 Z" />
            </g>
          )}
          <path d="M47 -96 L47 -4 M18 -50 L76 -50" stroke="#0a0d1e" strokeWidth="6" />
          <rect x="-92" y="-84" width="48" height="76" fill="#04050e" />
          <rect x="-30" y="34" width="60" height="98" fill="#02030a" />
        </g>
      )}
    </g>
    <path d="M-150 -190 L150 -190" stroke="rgba(255,255,255,0.7)" strokeWidth="4" />
  </g>
);

/* Kamar gelap: cahaya merah, bak cuci, foto gantung, lampu merah. */
export const Darkroom: React.FC<{frame: number; photos?: number; develop?: number}> =
({frame, photos = 4, develop = 1}) => {
  const t = frame / 30;
  return (
    <g>
      <rect x="-400" y="-400" width="1880" height="2320" fill="#160608" />
      <ellipse cx="540" cy="700" rx="620" ry="560" fill="rgba(194,46,46,0.20)" />
      {/* dinding + rak botol kimia */}
      <rect x="-60" y="560" width="1200" height="1020" fill="#200a0c" />
      <rect x="60" y="760" width="420" height="18" fill="#0d0405" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={`M${110 + i * 96} 760 l6 -86 l30 0 l6 86 Z`} fill="#0d0405" />
          <rect x={118 + i * 96} y="706" width="26" height="34" fill="#c22e2e" opacity="0.55" />
        </g>
      ))}
      {/* lampu merah gantung berayun */}
      <g transform={`rotate(${Math.sin(t * 1.4) * 3} 820 420)`}>
        <path d="M820 420 L820 560" stroke="#0d0405" strokeWidth="8" />
        <path d="M758 640 L882 640 L846 560 L794 560 Z" fill="#0d0405" />
        <ellipse cx="820" cy="652" rx="44" ry="18" fill="#ff5a4a" opacity={0.85 + 0.15 * Math.sin(t * 9)} />
        <ellipse cx="820" cy="760" rx="300" ry="240" fill="rgba(255,70,50,0.16)" />
      </g>
      {/* tali foto gantung */}
      <path d="M40 900 Q540 960 1040 900" stroke="#0d0405" strokeWidth="6" fill="none" />
      {Array.from({length: photos}, (_, i) => {
        const px = 150 + i * (760 / Math.max(1, photos - 1 || 1));
        const py = 916 + Math.sin(i * 1.3) * 14;
        return (
          <g key={i} transform={`rotate(${Math.sin(t * 1.2 + i * 2) * 2.4} ${px} ${py})`}>
            <PhotoPrint x={px} y={py + 108} s={0.52} variant={i === photos - 1 && develop > 0.6 ? 'figure' : 'lit'}
              develop={clamp01(develop * 1.4 - i * 0.12)} />
          </g>
        );
      })}
      {/* meja bak cuci 0,9m */}
      <rect x="90" y={GROUND - 0.92 * PPM} width="900" height="34" fill="#0d0405" />
      <rect x="130" y={GROUND - 0.92 * PPM + 34} width="820" height={0.92 * PPM - 34} fill="#180709" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <path d={`M${170 + i * 300} ${GROUND - 0.92 * PPM - 66} L${420 + i * 300} ${GROUND - 0.92 * PPM - 66}
            L${398 + i * 300} ${GROUND - 0.92 * PPM} L${192 + i * 300} ${GROUND - 0.92 * PPM} Z`} fill="#0d0405" />
          <ellipse cx={295 + i * 300} cy={GROUND - 0.92 * PPM - 62} rx="112" ry="16"
            fill="#7a1f1f" opacity={0.75 + 0.2 * Math.sin(t * 3 + i * 2)} />
        </g>
      ))}
    </g>
  );
};

/* Interior ruang tengah Lilin: dinding, pintu 2,05m, jendela, tikar,
   kamar Joko (tirai + sosok tidur), lampu minyak sudut. */
export const Interior: React.FC<{frame: number; doorOpen?: number; lampOn?: number;
  shadow?: 'none' | 'man' | 'pig'; shadowAmt?: number}> =
({frame, doorOpen = 0, lampOn = 0, shadow = 'none', shadowAmt = 1}) => {
  const t = frame / 30;
  return (
    <g>
      <rect x="-400" y="-400" width="1880" height="2320" fill="#0a0812" />
      <rect x="-80" y="430" width="1240" height={GROUND - 430} fill="#181233" /><ellipse cx="560" cy="1240" rx="560" ry="480" fill="url(#glow)" opacity="0.55" />
      {/* anyaman bilik halus */}
      {Array.from({length: 7}, (_, i) => (
        <path key={i} d={`M-80 ${560 + i * 150} L1160 ${560 + i * 150}`} stroke="rgba(160,175,220,0.035)" strokeWidth="7" />
      ))}
      {Array.from({length: 8}, (_, i) => (
        <path key={i} d={`M${40 + i * 150} 430 L${40 + i * 150} ${GROUND}`} stroke="rgba(160,175,220,0.028)" strokeWidth="7" />
      ))}
      {/* balok plafon 2,7m */}
      <rect x="-80" y={GROUND - 2.7 * PPM - 46} width="1240" height="46" fill="#08061a" />
      {/* bayangan di dinding */}
      {shadow !== 'none' && (
        <g opacity={0.82 * shadowAmt} fill="#000">
          {shadow === 'man' ? (
            <g transform="translate(760 1180) scale(1.55)">
              <circle cx="0" cy="-150" r="42" />
              <path d="M-58 190 C-62 40 -52 -70 -34 -104 C-14 -126 40 -126 56 -102 C68 -60 68 60 60 190 Z" />
            </g>
          ) : (
            <g transform="translate(760 1180) scale(1.55)">
              {/* kepala babi: moncong, telinga runcing */}
              <path d="M-40 -196 L-58 -252 L-6 -222 Z" />
              <path d="M44 -200 L70 -254 L78 -196 Z" />
              <ellipse cx="8" cy="-148" rx="58" ry="50" />
              <ellipse cx="58" cy="-132" rx="30" ry="24" />
              <circle cx="66" cy="-138" r="5" fill="#141126" />
              <circle cx="52" cy="-124" r="5" fill="#141126" />
              <path d="M-58 190 C-62 40 -52 -70 -34 -104 C-14 -126 40 -126 56 -102 C68 -60 68 60 60 190 Z" />
            </g>
          )}
        </g>
      )}
      {/* pintu 2,05 x 0,9 m di kanan */}
      <g>
        <rect x="806" y={GROUND - 2.05 * PPM} width={0.9 * PPM} height={2.05 * PPM} fill="#02030a" />
        {doorOpen > 0 && <rect x="806" y={GROUND - 2.05 * PPM} width={0.9 * PPM} height={2.05 * PPM}
          fill="#1a2038" opacity={doorOpen * 0.9} />}
        <path d={`M806 ${GROUND} L${806 + doorOpen * 0.68 * PPM} ${GROUND - doorOpen * 34}
          L${806 + doorOpen * 0.68 * PPM} ${GROUND - 2.05 * PPM - doorOpen * 34} L806 ${GROUND - 2.05 * PPM} Z`} fill="#1a1e3e" />
        <path d={`M806 ${GROUND - 2.05 * PPM} L${806 + 0.9 * PPM} ${GROUND - 2.05 * PPM} L${806 + 0.9 * PPM} ${GROUND}`}
          stroke="#2a3060" strokeWidth="10" fill="none" />
        <circle cx={806 + 0.78 * PPM - doorOpen * 0.56 * PPM} cy={GROUND - 1.02 * PPM} r="9" fill="#ffca7a" opacity="0.8" />
      </g>
      {/* jendela kiri gelap 1,2x0,95 ambang 0,9 */}
      <rect x="70" y={GROUND - 2.1 * PPM} width={0.95 * PPM} height={1.2 * PPM} fill="#05060f" />
      <path d={`M${70 + 0.475 * PPM} ${GROUND - 2.1 * PPM} L${70 + 0.475 * PPM} ${GROUND - 0.9 * PPM}
        M70 ${GROUND - 1.5 * PPM} L${70 + 0.95 * PPM} ${GROUND - 1.5 * PPM}`} stroke="#1a1e38" strokeWidth="9" />
      <rect x="61" y={GROUND - 2.1 * PPM - 9} width={0.95 * PPM + 18} height={1.2 * PPM + 18} fill="none" stroke="#232a52" strokeWidth="8" />
      {/* kamar Joko: tirai + sosok tidur kecil */}
      <g>
        <path d={`M430 ${GROUND - 2.3 * PPM} L700 ${GROUND - 2.3 * PPM}`} stroke="#2a3060" strokeWidth="9" />
        <path d={`M440 ${GROUND - 2.3 * PPM} q14 ${0.9 * PPM} 4 ${1.72 * PPM} l120 0 q-10 ${-0.86 * PPM} -4 ${-1.72 * PPM} Z`}
          fill="#10142e" opacity="0.94" transform={`translate(${Math.sin(t * 1.3) * 4} 0)`} />
        <ellipse cx="640" cy={GROUND - 34} rx="118" ry="34" fill="#000" />
        <circle cx="548" cy={GROUND - 52} r="27" fill="#000" />
        <path d={`M560 ${GROUND - 66} Q650 ${GROUND - 92} 736 ${GROUND - 40}`} stroke="#000" strokeWidth="42" fill="none" strokeLinecap="round" />
      </g>
      {/* tikar anyaman */}
      <path d={`M120 ${GROUND + 6} L760 ${GROUND + 6} L820 ${GROUND + 96} L60 ${GROUND + 96} Z`} fill="#171233" />
      {Array.from({length: 7}, (_, i) => (
        <path key={i} d={`M${150 + i * 96} ${GROUND + 8} L${120 + i * 100} ${GROUND + 94}`}
          stroke="rgba(255,214,130,0.14)" strokeWidth="6" />
      ))}
      {/* lampu minyak sudut */}
      {lampOn > 0 && (
        <g opacity={lampOn}>
          <ellipse cx="150" cy={GROUND - 210} rx="330" ry="300" fill="url(#glow)" />
          <path d={`M104 ${GROUND - 150} L196 ${GROUND - 150} L178 ${GROUND - 92} L122 ${GROUND - 92} Z`} fill="#0b0e22" />
          <ellipse cx="150" cy={GROUND - 176} rx="17" ry="30" fill="#fff2cf" opacity={0.9 + 0.1 * Math.sin(t * 10)} />
          <rect x="96" y={GROUND - 92} width="108" height="14" rx="5" fill="#0b0e22" />
          <path d={`M122 ${GROUND - 78} L122 ${GROUND} M178 ${GROUND - 78} L178 ${GROUND}`} stroke="#0b0e22" strokeWidth="12" />
        </g>
      )}
      {/* lantai */}
      <rect x="-400" y={GROUND} width="1880" height="740" fill="#0a0816" />
      <rect x="-400" y={GROUND} width="1880" height="9" fill="rgba(255,214,130,0.14)" />
    </g>
  );
};

/* Baskom air + lilin ritual: baskom dia 0,45m, lilin 0,18m.
   flame: 1 normal, >1 bergoyang besar, <1 mengecil, 0 padam (asap). */
export const BasinCandle: React.FC<{x: number; y: number; frame: number; s?: number; flame?: number}> =
({x, y, frame, s = 1, flame = 1}) => {
  const t = frame / 30;
  const swayAmp = flame > 1 ? 26 : 7;
  const sway = Math.sin(t * (flame > 1 ? 7.5 : 3.2)) * swayAmp;
  const fh = 64 * Math.min(1.25, Math.max(0, flame));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {flame > 0 && <ellipse cx={sway * 0.5} cy={-150} rx={230 * Math.min(1, flame)} ry={220 * Math.min(1, flame)} fill="url(#glow)" />}
      {/* baskom solid */}
      <path d="M-126 -66 L126 -66 L90 30 L-90 30 Z" fill="#161b3a" />
      {[-38, -14].map((yy) => (
        <path key={yy} d={`M${-122 + (yy + 58) * 0.46} ${yy} L${122 - (yy + 58) * 0.46} ${yy}`}
          stroke="rgba(255,214,130,0.28)" strokeWidth="6" />
      ))}
      <ellipse cx="0" cy="-66" rx="126" ry="26" fill="#05060f" />
      <ellipse cx="0" cy="-66" rx="116" ry="22" fill="#1d3550" />
      {/* riak air */}
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx="0" cy="-58" rx={34 + i * 30 + Math.sin(t * 2.6 + i * 2) * 5} ry={7 + i * 5}
          fill="none" stroke="rgba(160,200,235,0.4)" strokeWidth="3.5" />
      ))}
      {/* pantulan api di air */}
      {flame > 0 && (
        <path d={`M${sway * 0.7} -58 q${Math.sin(t * 6) * 9} 12 0 26 q${-Math.sin(t * 6) * 9} -14 0 -26`}
          fill="#ffca7a" opacity={0.55 * Math.min(1, flame)} />
      )}
      {/* lilin di tengah baskom */}
      <rect x="-17" y={-58 - 0.18 * PPM} width="34" height={0.18 * PPM} rx="7" fill="#e8e2d2" />
      <path d={`M-17 ${-58 - 0.18 * PPM + 16} q8 26 2 44 M14 ${-58 - 0.18 * PPM + 10} q6 20 0 34`}
        stroke="#cbbfa4" strokeWidth="7" fill="none" strokeLinecap="round" />
      {flame > 0 ? (
        <g transform={`translate(${sway} ${-58 - 0.18 * PPM})`}>
          <path d={`M0 0 C${-17} ${-fh * 0.4} ${-8} ${-fh * 0.82} 0 ${-fh} C${10} ${-fh * 0.8} ${17} ${-fh * 0.38} 0 0 Z`}
            fill="#ffca7a" opacity="0.96" />
          <path d={`M0 -4 C-8 ${-fh * 0.34} -4 ${-fh * 0.6} 0 ${-fh * 0.72} C5 ${-fh * 0.58} 8 ${-fh * 0.32} 0 -4 Z`}
            fill="#fff2cf" />
        </g>
      ) : (
        <path d={`M0 ${-58 - 0.18 * PPM} q${Math.sin(t * 2.2) * 14} -52 ${Math.sin(t * 1.7) * 22} -108`}
          stroke="rgba(200,205,220,0.55)" strokeWidth="7" fill="none" strokeLinecap="round" />
      )}
      <path d="M-122 -58 L-88 16" stroke={RIM} strokeWidth="4" />
    </g>
  );
};

/* Babi siluet rendah: badan, kepala moncong, telinga, kaki pendek, ekor. */
export const Pig: React.FC<{x: number; frame: number; s?: number; flip?: boolean; run?: number; rub?: number}> =
({x, frame, s = 1, flip, run = 0, rub = 0}) => {
  const t = frame / 30;
  const bob = run > 0 ? Math.abs(Math.sin(t * 9)) * 10 : Math.sin(t * 1.8) * 3;
  const rubX = rub > 0 ? Math.sin(t * 3.4) * 22 * rub : 0;
  const legSwing = run > 0 ? Math.sin(t * 9) * 26 : 0;
  return (
    <g transform={`translate(${x + rubX} ${GROUND - bob}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx="0" cy="8" rx="190" ry="18" fill="rgba(0,0,0,0.5)" />
      {[-108, -64, 78, 122].map((lx, i) => (
        <path key={i} d={`M${lx} -86 L${lx + (i % 2 ? legSwing : -legSwing)} -4`}
          stroke={INK} strokeWidth="30" strokeLinecap="round" opacity={i % 2 ? 0.85 : 1} />
      ))}
      <ellipse cx="0" cy="-128" rx="172" ry="92" fill={INK} />
      <path d="M-160 -170 C-90 -226 90 -226 158 -172" stroke={RIM} strokeWidth="4" fill="none" />
      {/* kepala + moncong + telinga */}
      <g transform={`rotate(${rub > 0 ? Math.sin(t * 3.4) * 5 : 0} 150 -140)`}>
        <path d="M118 -206 L96 -268 L156 -228 Z" fill={INK} />
        <ellipse cx="168" cy="-140" rx="72" ry="62" fill={INK} />
        <ellipse cx="232" cy="-122" rx="34" ry="27" fill={INK} />
        <circle cx="242" cy="-130" r="6" fill="rgba(255,214,130,0.5)" />
        <circle cx="228" cy="-112" r="6" fill="rgba(255,214,130,0.5)" />
        <ellipse cx="178" cy="-158" rx="7" ry="9" fill="#ff5a4a" />
        <path d="M196 -92 q22 12 40 2" stroke="rgba(255,214,130,0.4)" strokeWidth="5" fill="none" />
      </g>
      <path d="M-168 -150 q-38 -6 -34 -42 q3 -26 30 -24" stroke={INK} strokeWidth="13" fill="none" strokeLinecap="round" />
    </g>
  );
};

/* Kain hitam membungkus / bundel kain penuh uang. */
export const KainBundle: React.FC<{x: number; y: number; s?: number; open?: number; frame?: number}> =
({x, y, s = 1, open = 0, frame = 0}) => {
  const t = frame / 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-118 40 C-132 -52 -70 -118 0 -122 C74 -118 132 -48 118 40
        C70 66 -70 66 -118 40 Z`} fill="#05060d" />
      <path d="M-96 -34 C-40 -66 52 -66 98 -30 M-104 8 C-44 -22 58 -22 106 10"
        stroke="rgba(160,175,220,0.28)" strokeWidth="7" fill="none" />
      <path d={`M-70 -104 q${Math.sin(t * 2) * 8} -34 6 -58`} stroke="#05060d" strokeWidth="20" fill="none" strokeLinecap="round" />
      {open > 0 && (
        <g opacity={open}>
          {[-64, -22, 24, 62].map((mx, i) => (
            <g key={i} transform={`translate(${mx} ${-64 - (i % 2) * 22}) rotate(${-14 + i * 9})`}>
              <rect x="-52" y="-26" width="104" height="52" rx="6" fill="#b9c4a8" />
              <circle cx="0" cy="0" r="15" fill="none" stroke="#5c6b4c" strokeWidth="4" />
            </g>
          ))}
          {[-40, 8, 48].map((mx, i) => (
            <circle key={i} cx={mx} cy={-96 - i * 8} r="13" fill="#ffd98a" stroke="#c9a13b" strokeWidth="4" />
          ))}
          <path d="M-18 -118 q18 -26 40 -6 q-20 16 -40 6" fill="#8fa3c8" opacity="0.9" />
        </g>
      )}
      <path d="M-104 -62 C-60 -104 60 -104 104 -58" stroke={RIM} strokeWidth="4" fill="none" />
    </g>
  );
};

/* Jejak lumpur di dinding/tanah. */
export const MudPrints: React.FC<{x: number; y: number; n?: number; s?: number}> =
({x, y, n = 5, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="rgba(120,90,55,0.75)">
    {Array.from({length: n}, (_, i) => (
      <g key={i} transform={`translate(${i * 74} ${(i % 2) * -34}) rotate(${-12 + i * 6})`}>
        <ellipse cx="0" cy="0" rx="17" ry="24" />
        {[-16, 0, 16].map((dx, j) => <ellipse key={j} cx={dx} cy="-30" rx="7" ry="10" />)}
      </g>
    ))}
  </g>
);

/* Obor warga. */
export const Torch: React.FC<{x: number; y: number; frame: number; s?: number}> =
({x, y, frame, s = 1}) => {
  const t = frame / 30;
  const sway = Math.sin(t * 6 + x) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={sway} cy="-86" rx="120" ry="130" fill="url(#glow)" />
      <path d="M0 60 L0 -52" stroke="#0d1020" strokeWidth="15" strokeLinecap="round" />
      <path d={`M${sway} -52 C${sway - 26} -86 ${sway - 12} -128 ${sway} -152 C${sway + 16} -124 ${sway + 26} -84 ${sway} -52 Z`}
        fill="#ff9a3c" opacity="0.96" />
      <path d={`M${sway} -58 C${sway - 12} -84 ${sway - 5} -108 ${sway} -122 C${sway + 8} -104 ${sway + 12} -82 ${sway} -58 Z`}
        fill="#fff2cf" />
    </g>
  );
};
export {lerp};
