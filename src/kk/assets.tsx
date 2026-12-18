import React from 'react';
import {INK, RIM, Pt, lerp} from './rig';

/* Dunia siluet Mendongak: langit radial cokelat-hitam, lapisan biru-abu,
   warna hanya aksen cahaya amber. Skala dunia 269 px/m, tanah y=1580. */
export const GROUND = 1580;
export const PPM = 269;

export const Sky: React.FC<{frame: number; dawn?: number; magrib?: number}> = ({frame, dawn = 0, magrib = 0}) => {
  const t = frame / 30;
  return (
    <g>
      <defs>
        <radialGradient id="sky" cx="50%" cy="42%" r="75%">
          <stop offset="0%" stopColor={dawn > 0.5 ? '#4a3d2c' : magrib > 0.5 ? '#3d2712' : '#2e2010'} />
          <stop offset="46%" stopColor={dawn > 0.5 ? '#33304a' : '#1a1426'} />
          <stop offset="78%" stopColor="#121022" />
          <stop offset="100%" stopColor="#02030a" />
        </radialGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,190,90,0.55)" />
          <stop offset="100%" stopColor="rgba(255,190,90,0)" />
        </radialGradient>
      </defs>
      <rect x="-400" y="-400" width="1880" height="2720" fill="url(#sky)" />
      {Array.from({length: 46}, (_, i) => {
        const x = (i * 173) % 1080, y = (i * 97) % 620 + 40;
        return <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 2.4 : 1.4}
          fill="rgba(255,240,210,0.7)" opacity={0.35 + 0.4 * Math.abs(Math.sin(t * 0.8 + i))} />;
      })}
      <path d="M892 148 A46 46 0 1 0 892 240 A58 58 0 1 1 892 148 Z" fill="#f3e2b8" opacity="0.92" />
      <ellipse cx="540" cy="760" rx="560" ry="420" fill="url(#glow)" opacity="0.34" />
    </g>
  );
};

export const Fog: React.FC<{frame: number; y?: number; n?: number}> = ({frame, y = 1420, n = 5}) => {
  const t = frame / 30;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const x = ((i * 340 + t * (14 + i * 5)) % 1500) - 220;
        return <ellipse key={i} cx={x} cy={y + (i % 3) * 46} rx={300 + i * 40} ry={34 + (i % 2) * 14}
          fill="rgba(190,200,225,0.07)" />;
      })}
    </g>
  );
};

export const Fireflies: React.FC<{frame: number; n?: number}> = ({frame, n = 12}) => {
  const t = frame / 30;
  return (
    <g>
      {Array.from({length: n}, (_, i) => (
        <circle key={i} cx={(i * 211 + Math.sin(t * 0.7 + i * 2) * 36 + 1080) % 1080}
          cy={980 + ((i * 131) % 460) + Math.cos(t * 0.9 + i) * 22} r="3.2"
          fill="#ffd98a" opacity={0.25 + 0.65 * Math.abs(Math.sin(t * 1.3 + i * 1.7))} />
      ))}
    </g>
  );
};

export const Ground: React.FC<{road?: boolean; scroll?: number}> = ({road, scroll = 0}) => (
  <g>
    <rect x="-400" y={GROUND} width="1880" height="740" fill="#0a0c16" />
    <rect x="-400" y={GROUND} width="1880" height="10" fill="rgba(255,214,130,0.16)" />
    {road && Array.from({length: 8}, (_, i) => {
      const x = ((i * 260 - scroll) % 1500 + 1500) % 1500 - 220;
      return <rect key={i} x={x} y={GROUND + 92} width="130" height="12" rx="6" fill="rgba(255,230,180,0.20)" />;
    })}
    {Array.from({length: 26}, (_, i) => {
      const x = (i * 167) % 1180 - 50;
      return <path key={i} d={`M${x} ${GROUND + 6} q4 -22 10 -30 M${x + 8} ${GROUND + 6} q-2 -18 -8 -26`}
        stroke="#101426" strokeWidth="5" fill="none" strokeLinecap="round" />;
    })}
  </g>
);

/* Lampu jalan 4,5 m: tiang + lengan + kepala amber berkedip. */
export const StreetLamp: React.FC<{x: number; frame: number; flicker?: number; s?: number}> =
({x, frame, flicker = 0, s = 1}) => {
  const t = frame / 30;
  const on = flicker > 0 ? (Math.sin(t * 22) > 0.2 ? 1 : 0.12) : 0.92 + 0.08 * Math.sin(t * 7);
  const h = 4.5 * PPM * s;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <ellipse cx="86" cy={-h + 26} rx={230 * on} ry={200 * on} fill="url(#glow)" />
      <path d={`M0 0 L0 ${-h} Q0 ${-h - 34} 44 ${-h - 36} L96 ${-h - 30}`} stroke="#0d1020" strokeWidth="17" fill="none" strokeLinecap="round" />
      <path d={`M0 0 L0 ${-h}`} stroke="rgba(255,214,130,0.35)" strokeWidth="3" />
      <rect x="-24" y="-16" width="48" height="18" rx="4" fill="#0d1020" />
      <path d={`M58 ${-h - 44} L122 ${-h - 44} L112 ${-h - 16} L68 ${-h - 16} Z`} fill="#0d1020" />
      <ellipse cx="90" cy={-h - 14} rx="24" ry="10" fill="#ffca7a" opacity={on} />
      <path d={`M66 ${-h - 6} L114 ${-h - 6} L176 ${-h + 330} L4 ${-h + 330} Z`} fill="rgba(255,196,100,0.07)" opacity={on} />
    </g>
  );
};

/* Rumah/ruko siluet berlapis: pintu 2,05 m, jendela 1,2x0,95 m ambang 0,9 m. */
export const House: React.FC<{x: number; w?: number; lit?: boolean; dark?: boolean; roof?: 'tile' | 'flat' | 'joglo'; s?: number; doorOpen?: number}> =
({x, w = 430, lit, dark, roof = 'tile', s = 1, doorOpen = 0}) => {
  const wallH = 3.1 * PPM;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <rect x={-w / 2} y={-wallH} width={w} height={wallH} fill={dark ? '#070912' : '#11142a'} />
      {roof === 'tile' && <path d={`M${-w / 2 - 56} ${-wallH} L0 ${-wallH - 0.85 * PPM} L${w / 2 + 56} ${-wallH} L${w / 2 + 26} ${-wallH + 34} L${-w / 2 - 26} ${-wallH + 34} Z`} fill="#0a0d1e" />}
      {roof === 'joglo' && <path d={`M${-w / 2 - 60} ${-wallH} L${-w / 4} ${-wallH - 0.8 * PPM} L0 ${-wallH - 1.05 * PPM} L${w / 4} ${-wallH - 0.8 * PPM} L${w / 2 + 60} ${-wallH} Z`} fill="#0a0d1e" />}
      {roof === 'flat' && <rect x={-w / 2 - 22} y={-wallH - 44} width={w + 44} height="48" fill="#0a0d1e" />}
      <path d={`M${-w / 2} ${-wallH} L${w / 2} ${-wallH}`} stroke={RIM} strokeWidth="3" opacity="0.6" />
      {/* jendela */}
      {[-w / 4 - 40, w / 4 - 40].map((wx, i) => (
        <g key={i}>
          <rect x={wx} y={-(0.9 + 1.2) * PPM} width={0.95 * PPM} height={1.2 * PPM}
            fill={lit && i === 0 ? '#ffca7a' : '#05060f'} opacity={lit && i === 0 ? 0.95 : 1} />
          <path d={`M${wx + 0.475 * PPM} ${-(2.1) * PPM} L${wx + 0.475 * PPM} ${-0.9 * PPM} M${wx} ${-1.5 * PPM} L${wx + 0.95 * PPM} ${-1.5 * PPM}`}
            stroke="#0a0d1e" strokeWidth="9" />
          <rect x={wx - 8} y={-(2.1) * PPM - 8} width={0.95 * PPM + 16} height={1.2 * PPM + 16} fill="none" stroke="#1a1e38" strokeWidth="7" />
        </g>
      ))}
      {/* pintu 2,05 x 0,9 m */}
      <g>
        <rect x={-0.45 * PPM} y={-2.05 * PPM} width={0.9 * PPM} height={2.05 * PPM} fill="#03040a" />
        <path d={`M${-0.45 * PPM} 0 L${-0.45 * PPM + doorOpen * 0.72 * PPM} ${-doorOpen * 40} L${-0.45 * PPM + doorOpen * 0.72 * PPM} ${-2.05 * PPM - doorOpen * 40} L${-0.45 * PPM} ${-2.05 * PPM} Z`}
          fill="#151936" />
        <circle cx={0.32 * PPM - doorOpen * 0.6 * PPM} cy={-1.02 * PPM} r="8" fill="#ffca7a" opacity="0.8" />
      </g>
    </g>
  );
};

export const Tree: React.FC<{x: number; frame: number; s?: number; banana?: boolean}> = ({x, frame, s = 1, banana}) => {
  const t = frame / 30;
  const sway = Math.sin(t * 0.9 + x) * 1.6;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <path d="M-26 0 C-18 -260 -12 -520 6 -760 L34 -760 C26 -500 30 -240 40 0 Z" fill="#0a0d1e" />
      <g transform={`rotate(${sway} 16 -740)`}>
        {banana ? Array.from({length: 7}, (_, i) => {
          const a = -160 + i * 42;
          return <path key={i} transform={`rotate(${a} 16 -750)`}
            d="M16 -750 C150 -800 300 -790 410 -720 C300 -700 150 -706 16 -726 Z" fill="#0d1126" />;
        }) : (<g fill="#0d1126">
          <ellipse cx="-150" cy="-820" rx="240" ry="150" />
          <ellipse cx="170" cy="-850" rx="260" ry="165" />
          <ellipse cx="10" cy="-960" rx="250" ry="155" />
        </g>)}
      </g>
    </g>
  );
};

export const Fence: React.FC<{x: number; w: number; s?: number}> = ({x, w, s = 1}) => (
  <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
    {Array.from({length: Math.floor(w / 64)}, (_, i) => (
      <path key={i} d={`M${i * 64} 0 L${i * 64} ${-1.1 * PPM} L${i * 64 + 15} ${-1.22 * PPM} L${i * 64 + 30} ${-1.1 * PPM} L${i * 64 + 30} 0 Z`} fill="#0d1024" />
    ))}
    <rect x="-10" y={-0.82 * PPM} width={w} height="20" fill="#0d1024" />
    <rect x="-10" y={-0.34 * PPM} width={w} height="20" fill="#0d1024" />
  </g>
);

/* MOTOR MATIC solid: wheelbase 1,25 m, roda r 0,31 m, jok 0,78 m.
   Origin = titik tengah tanah di antara roda. Menghadap +x. */
export const Motor: React.FC<{x: number; groundY?: number; frame: number; moving?: number; s?: number; lampOn?: boolean}> =
({x, groundY = GROUND, frame, moving = 0, s = 1, lampOn = true}) => {
  const t = frame / 30;
  const spin = moving * frame * 14;
  const vib = moving > 0 ? Math.sin(t * 26) * 1.4 : Math.sin(t * 18) * 0.7;
  const wheel = (cx: number) => (
    <g>
      <circle cx={cx} cy={-83} r="83" fill="#05060d" />
      <circle cx={cx} cy={-83} r="83" fill="none" stroke="#232847" strokeWidth="10" />
      <circle cx={cx} cy={-83} r="52" fill="none" stroke="#2c3260" strokeWidth="7" />
      <g transform={`rotate(${spin} ${cx} -83)`} stroke="#3a4176" strokeWidth="9" strokeLinecap="round">
        {[0, 60, 120].map((a) => (
          <path key={a} transform={`rotate(${a} ${cx} -83)`} d={`M${cx - 48} -83 L${cx + 48} -83`} />
        ))}
      </g>
      <circle cx={cx} cy={-83} r="15" fill="#39406e" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${groundY + vib}) scale(${s})`}>
      <ellipse cx="0" cy="8" rx="300" ry="20" fill="rgba(0,0,0,0.5)" />
      {wheel(-168)}
      {wheel(168)}
      {/* bodi belakang + jok panjang */}
      <path d="M-268 -168 C-250 -238 -190 -262 -120 -258 L40 -246 C96 -242 118 -214 104 -178
        C92 -146 40 -132 -30 -134 L-170 -140 C-232 -144 -262 -150 -268 -168 Z" fill="#0b0e22" />
      <path d="M-252 -252 C-170 -272 -40 -268 62 -252 C84 -248 86 -228 62 -222 L-220 -226 C-252 -228 -264 -244 -252 -252 Z" fill="#000000" />
      <path d="M-240 -258 C-150 -274 -30 -270 56 -256" stroke={RIM} strokeWidth="4" fill="none" />
      {/* dek kaki + perisai kaki depan melengkung ke setang */}
      <path d="M-40 -140 L118 -140 C150 -140 168 -158 176 -196 C186 -244 196 -330 214 -402
        C222 -434 252 -448 276 -430 C292 -418 288 -392 268 -380 C244 -366 232 -330 224 -282
        C214 -220 204 -160 176 -128 C150 -98 104 -92 40 -94 L-60 -98 C-92 -100 -96 -136 -40 -140 Z" fill="#0b0e22" />
      <path d="M196 -396 C186 -320 176 -240 160 -176" stroke={RIM} strokeWidth="4" fill="none" opacity="0.8" />
      {/* spatbor depan + garpu */}
      <path d="M196 -250 L150 -96" stroke="#141836" strokeWidth="20" strokeLinecap="round" />
      <path d="M84 -138 A92 92 0 0 1 252 -138 L236 -118 A74 74 0 0 0 100 -118 Z" fill="#0b0e22" />
      <path d="M-258 -150 A92 92 0 0 1 -84 -152 L-96 -128 A74 74 0 0 0 -242 -128 Z" fill="#0b0e22" />
      {/* knalpot */}
      <path d="M-30 -96 L-196 -84 C-228 -82 -232 -52 -202 -46 L-40 -58 C-14 -60 -8 -94 -30 -96 Z" fill="#171b3a" />
      <ellipse cx="-206" cy="-64" rx="12" ry="15" fill="#05060d" />
      {/* setang + grip + spion + lampu depan */}
      <path d="M222 -410 L196 -462" stroke="#141836" strokeWidth="17" strokeLinecap="round" />
      <path d="M150 -470 L238 -478" stroke="#000" strokeWidth="19" strokeLinecap="round" />
      <path d="M196 -466 L168 -528" stroke="#141836" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="160" cy="-540" rx="34" ry="23" fill="#0b0e22" transform="rotate(-14 160 -540)" />
      <ellipse cx="160" cy="-540" rx="26" ry="16" fill="#8fa3c8" opacity="0.55" transform="rotate(-14 160 -540)" />
      <path d="M238 -452 C268 -446 282 -424 276 -398 C270 -374 244 -362 226 -374 C208 -386 208 -440 238 -452 Z" fill="#0b0e22" />
      <ellipse cx="258" cy="-408" rx="17" ry="24" fill="#ffd98a" opacity={lampOn ? 1 : 0.25} />
      {lampOn && <path d="M272 -424 L560 -330 L560 -210 L272 -388 Z" fill="rgba(255,205,110,0.10)" />}
      {/* lampu belakang merah */}
      <path d="M-272 -196 L-248 -200 L-246 -172 L-268 -168 Z" fill="#c22e2e" opacity="0.9" />
      {/* pijakan penumpang belakang */}
      <rect x="-196" y="-128" width="58" height="13" rx="6" fill="#232847" />
      {/* behel belakang */}
      <path d="M-262 -238 C-292 -232 -296 -204 -272 -192" stroke="#232847" strokeWidth="13" fill="none" strokeLinecap="round" />
    </g>
  );
};
/* titik kunci motor (lokal, s=1): grip setang, jok pengemudi/penumpang, dek, peg */
export const MOTOR_PTS = {
  grip: {x: 196, y: -472} as Pt,
  seatDriver: {x: -6, y: -252} as Pt,
  seatPassenger: {x: -168, y: -256} as Pt,
  floorboard: {x: 66, y: -128} as Pt,
  peg: {x: -168, y: -122} as Pt,
  grab: {x: -282, y: -214} as Pt,
};

export const Helmet: React.FC<{x: number; y: number; s?: number; swing?: number}> = ({x, y, s = 1, swing = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`}>
    <path d="M-62 26 C-68 -34 -34 -72 6 -72 C48 -72 74 -36 70 20 L62 34 L-52 34 Z" fill="#0b0e22" />
    <path d="M-56 -6 C-20 -26 34 -26 66 -4 L64 14 C30 -4 -22 -4 -54 12 Z" fill="#8fa3c8" opacity="0.5" />
    <path d="M-52 34 L62 34" stroke={RIM} strokeWidth="4" />
    <path d="M-30 -66 C0 -78 36 -72 56 -48" stroke={RIM} strokeWidth="4" fill="none" />
  </g>
);

export const Phone: React.FC<{x: number; y: number; s?: number; glow?: number; label?: string; sub?: string}> =
({x, y, s = 1, glow = 1, label, sub}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="0" cy="0" rx="150" ry="190" fill="url(#glow)" opacity={0.7 * glow} />
    <rect x="-46" y="-92" width="92" height="184" rx="16" fill="#05060d" />
    <rect x="-38" y="-80" width="76" height="160" rx="9" fill="#cfe0f4" opacity={0.92 * glow} />
    <rect x="-38" y="-80" width="76" height="34" fill="#2e7d4f" opacity={0.95 * glow} />
    <circle cx="0" cy="-63" r="11" fill="#fff" opacity={glow} />
    {label && <text x="0" y="-16" textAnchor="middle" fontFamily="Arial" fontWeight="800" fontSize="15" fill="#16213a">{label}</text>}
    {sub && <text x="0" y="14" textAnchor="middle" fontFamily="Arial" fontWeight="700" fontSize="13" fill="#5a2e2e">{sub}</text>}
    {[34, 56].map((yy) => <rect key={yy} x="-28" y={yy} width="56" height="9" rx="4" fill="#9db4d4" opacity={glow} />)}
  </g>
);

/* Ember/timba SOLID anyaman-logam berpola (bukan wireframe): 0,38 m. */
export const Bucket: React.FC<{x: number; y: number; s?: number; full?: number; tilt?: number}> =
({x, y, s = 1, full = 0, tilt = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <path d="M-52 -96 A58 58 0 0 1 52 -96" stroke="#1c2148" strokeWidth="11" fill="none" strokeLinecap="round" />
    <path d="M-58 -96 L58 -96 L46 8 L-46 8 Z" fill="#12162f" />
    {[-72, -44, -16].map((yy) => (
      <path key={yy} d={`M${-58 + (yy + 96) * 0.11} ${yy} L${58 - (yy + 96) * 0.11} ${yy}`}
        stroke="rgba(255,214,130,0.26)" strokeWidth="5" />
    ))}
    {[-36, -12, 12, 36].map((xx) => (
      <path key={xx} d={`M${xx} -96 L${xx * 0.8} 8`} stroke="rgba(160,175,220,0.20)" strokeWidth="5" />
    ))}
    <ellipse cx="0" cy="-96" rx="58" ry="13" fill="#05060f" />
    {full > 0 && <ellipse cx="0" cy="-96" rx={54 * full} ry={11 * full} fill="#7fa8c9" opacity="0.85" />}
    <path d="M-58 -96 L-46 8" stroke={RIM} strokeWidth="4" />
  </g>
);

/* Sumur tua: bibir 0,9 m, diameter 1,1 m, tiang 2,2 m, atap 2,35 m.
   Origin tengah tanah. timbaY = posisi timba dari bibir (px, + turun). */
export const Well: React.FC<{x: number; frame: number; timbaY?: number; ropeSlack?: number; s?: number; faceInWater?: number}> =
({x, frame, timbaY = -260, ropeSlack = 0, s = 1, faceInWater = 0}) => {
  const t = frame / 30;
  const rimY = -0.9 * PPM, postTop = -2.2 * PPM;
  const sway = Math.sin(t * 1.4) * 4;
  const timbaX = sway;
  const crankY = postTop + 46;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <ellipse cx="0" cy="10" rx="270" ry="24" fill="rgba(0,0,0,0.5)" />
      {/* tiang + atap ijuk berumbai */}
      <rect x="-196" y={postTop} width="34" height={-postTop} fill="#0c0f24" />
      <rect x="162" y={postTop} width="34" height={-postTop} fill="#0c0f24" />
      <path d={`M-262 ${postTop - 6} L0 ${postTop - 0.82 * PPM} L262 ${postTop - 6} L228 ${postTop + 40} L-228 ${postTop + 40} Z`} fill="#090c1c" />
      {Array.from({length: 17}, (_, i) => {
        const fx = -228 + i * 28.5;
        return <path key={i} d={`M${fx} ${postTop + 38} l${Math.sin(t * 2 + i) * 4} ${34 + (i % 3) * 12}`}
          stroke="#090c1c" strokeWidth="9" strokeLinecap="round" />;
      })}
      <path d={`M-254 ${postTop - 12} L0 ${postTop - 0.8 * PPM} L254 ${postTop - 12}`} stroke={RIM} strokeWidth="3.5" fill="none" opacity="0.7" />
      {/* penggulung kayu + engkol */}
      <rect x="-196" y={crankY - 26} width="392" height="52" rx="24" fill="#141836" />
      {[-140, -80, -20, 40, 100].map((xx) => (
        <path key={xx} d={`M${xx} ${crankY - 24} L${xx} ${crankY + 24}`} stroke="rgba(255,214,130,0.25)" strokeWidth="6" />
      ))}
      <path d={`M196 ${crankY} L252 ${crankY + 44} L252 ${crankY + 96}`} stroke="#1c2148" strokeWidth="15" fill="none" strokeLinecap="round" />
      {/* tali ke timba (kendur = melengkung) */}
      <path d={`M0 ${crankY + 24} Q${ropeSlack * 90 + timbaX / 2} ${(crankY + rimY + timbaY) / 2} ${timbaX} ${Math.min(rimY + timbaY - 150, rimY - 6)}`}
        stroke="#c9b189" strokeWidth="7" fill="none" />
      {/* badan sumur batu solid berpola */}
      <path d={`M-148 ${rimY} L148 ${rimY} L132 0 L-132 0 Z`} fill="#10142c" />
      {[0.22, 0.45, 0.68].map((f, i) => (
        <path key={i} d={`M${-148 + f * 16} ${rimY * (1 - f)} L${148 - f * 16} ${rimY * (1 - f)}`}
          stroke="rgba(160,175,220,0.13)" strokeWidth="5" />
      ))}
      {[-96, -34, 34, 96].map((xx, i) => (
        <path key={i} d={`M${xx} ${rimY + 8} L${xx * 0.9} -6`} stroke="rgba(160,175,220,0.09)" strokeWidth="5" />
      ))}
      <ellipse cx="0" cy={rimY} rx="148" ry="30" fill="#05060f" />
      <ellipse cx="0" cy={rimY} rx="148" ry="30" fill="none" stroke="#232a52" strokeWidth="10" />
      {/* air + wajah samar */}
      <ellipse cx="0" cy={rimY + 4} rx="126" ry="23" fill="#16283e" />
      {faceInWater > 0 && (
        <g opacity={faceInWater}>
          <ellipse cx="0" cy={rimY + 2} rx="46" ry="15" fill="#aeb8c4" opacity="0.45" />
          <ellipse cx="-20" cy={rimY} rx="7" ry="4" fill="#05060d" />
          <ellipse cx="20" cy={rimY} rx="7" ry="4" fill="#05060d" />
        </g>
      )}
      {/* timba solid di atas bibir / di dalam */}
      {timbaY < 30 && <Bucket x={timbaX} y={rimY + timbaY} s={1.12} full={timbaY < -120 ? 0.4 : 1} tilt={sway * 0.7} />}
      {/* lumut + genangan */}
      <ellipse cx="-170" cy="4" rx="86" ry="13" fill="rgba(127,168,201,0.28)" />
      <path d="M-140 -60 q30 14 62 4 M70 -130 q34 10 66 0" stroke="rgba(90,140,90,0.35)" strokeWidth="10" fill="none" strokeLinecap="round" />
    </g>
  );
};

export const Lantern: React.FC<{x: number; y: number; frame: number; s?: number}> = ({x, y, frame, s = 1}) => {
  const t = frame / 30;
  const sway = Math.sin(t * 1.9) * 5;
  const flick = 0.88 + 0.12 * Math.sin(t * 11);
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway}) scale(${s})`}>
      <ellipse cx="0" cy="52" rx={150 * flick} ry={150 * flick} fill="url(#glow)" />
      <path d="M0 0 L0 22" stroke="#1c2148" strokeWidth="7" />
      <path d="M-30 22 L30 22 L22 34 L-22 34 Z" fill="#0b0e22" />
      <path d="M-24 34 L24 34 L28 92 L-28 92 Z" fill="#ffca7a" opacity={0.92 * flick} />
      <ellipse cx="0" cy="66" rx="10" ry="17" fill="#fff2cf" opacity={flick} />
      <path d="M-24 34 L-28 92 M24 34 L28 92 M0 34 L0 92" stroke="#0b0e22" strokeWidth="6" />
      <rect x="-30" y="92" width="60" height="12" rx="4" fill="#0b0e22" />
    </g>
  );
};

export const Warung: React.FC<{x: number; frame: number; s?: number}> = ({x, frame, s = 1}) => {
  const t = frame / 30;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <ellipse cx="0" cy="-330" rx="430" ry="330" fill="url(#glow)" opacity="0.85" />
      <rect x="-330" y={-2.7 * PPM} width="660" height={2.7 * PPM} fill="#14102a" />
      <path d={`M-386 ${-2.7 * PPM} L0 ${-2.7 * PPM - 150} L386 ${-2.7 * PPM} L340 ${-2.7 * PPM + 42} L-340 ${-2.7 * PPM + 42} Z`} fill="#0a0d1e" />
      <rect x="-292" y={-2.15 * PPM} width="584" height={1.25 * PPM} fill="#ffca7a" opacity="0.94" />
      {/* rak botol + gelas siluet di cahaya */}
      {[0, 1].map((r) => (
        <g key={r}>
          <rect x="-292" y={-2.15 * PPM + 96 + r * 118} width="584" height="13" fill="#3a2410" />
          {Array.from({length: 9}, (_, i) => (
            <path key={i} d={`M${-262 + i * 62} ${-2.15 * PPM + 96 + r * 118} l5 -52 l14 0 l5 52 Z`} fill="#241608" opacity="0.9" />
          ))}
        </g>
      ))}
      {/* meja 0,9 m + bangku + ketel uap */}
      <rect x="-330" y={-0.92 * PPM} width="660" height="30" fill="#0b0e22" />
      <rect x="-300" y={-0.92 * PPM + 30} width="600" height={0.92 * PPM - 30} fill="#0e1128" />
      <path d={`M170 ${-0.92 * PPM} q-6 -58 34 -66 q44 4 40 66 Z`} fill="#000" />
      <path d={`M206 ${-0.92 * PPM - 74} q${Math.sin(t * 2.4) * 12} -44 0 -84`} stroke="rgba(230,235,245,0.55)" strokeWidth="9" fill="none" strokeLinecap="round" />
      {[-190, -40, 110].map((xx, i) => (
        <g key={i}>
          <rect x={xx} y={-0.46 * PPM} width="104" height="18" rx="6" fill="#0b0e22" />
          <path d={`M${xx + 14} ${-0.46 * PPM + 18} L${xx + 14} 0 M${xx + 90} ${-0.46 * PPM + 18} L${xx + 90} 0`} stroke="#0b0e22" strokeWidth="13" />
        </g>
      ))}
      <text x="0" y={-2.7 * PPM - 58} textAnchor="middle" fontFamily="Arial" fontWeight="900"
        fontSize="46" letterSpacing="4" fill="#ffd98a">WARUNG KOPI</text>
    </g>
  );
};

export const Gate: React.FC<{x: number; open?: number; s?: number}> = ({x, open = 0, s = 1}) => (
  <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
    <rect x="-238" y={-1.9 * PPM} width="44" height={1.9 * PPM} fill="#0d1024" />
    <rect x="194" y={-1.9 * PPM} width="44" height={1.9 * PPM} fill="#0d1024" />
    <circle cx="-216" cy={-1.98 * PPM} r="24" fill="#0d1024" />
    <circle cx="216" cy={-1.98 * PPM} r="24" fill="#0d1024" />
    <g transform={`translate(-194 0) scale(${1 - open * 0.72} 1)`}>
      {Array.from({length: 6}, (_, i) => (
        <path key={i} d={`M${i * 64} 0 L${i * 64} ${-1.62 * PPM} L${i * 64 + 14} ${-1.76 * PPM} L${i * 64 + 28} ${-1.62 * PPM} L${i * 64 + 28} 0 Z`} fill="#10142e" />
      ))}
      <rect x="0" y={-1.34 * PPM} width="388" height="22" fill="#10142e" />
      <rect x="0" y={-0.4 * PPM} width="388" height="22" fill="#10142e" />
    </g>
    <rect x="-330" y={-1.28 * PPM} width="92" height={1.28 * PPM} fill="#0d1024" />
    <rect x="238" y={-1.28 * PPM} width="92" height={1.28 * PPM} fill="#0d1024" />
  </g>
);

export const Money: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = -8}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-110" y="-52" width="220" height="104" rx="8" fill="#b9c4a8" />
    <rect x="-98" y="-41" width="196" height="82" rx="6" fill="none" stroke="#5c6b4c" strokeWidth="5" />
    <circle cx="0" cy="0" r="30" fill="none" stroke="#5c6b4c" strokeWidth="5" />
    <text x="0" y="12" textAnchor="middle" fontFamily="Arial" fontWeight="900" fontSize="34" fill="#43543a">LAMA</text>
    {[0, 1, 2].map((i) => <rect key={i} x={-104 + i * 4} y={-58 - i * 7} width="208" height="8" rx="4" fill="#93a37e" opacity="0.8" />)}
  </g>
);
export {lerp};

/* ===== Aset Kuburan + Kamboja (skala 269px/m) ===== */
/* Nisan Jawa pipih 0,8m + gundukan makam 1,9x0,35m */
export const Nisan: React.FC<{x: number; s?: number; name?: string; fresh?: boolean; groundY?: number}> =
({x, s = 1, name, fresh, groundY = GROUND}) => (
  <g transform={`translate(${x} ${groundY}) scale(${s})`}>
    <ellipse cx="0" cy="6" rx="172" ry="34" fill={fresh ? '#171a33' : '#11142a'} />
    <ellipse cx="0" cy="-8" rx="142" ry="27" fill={fresh ? '#1d2142' : '#151936'} />
    <path d="M-52 0 L-52 -168 Q-52 -215 0 -215 Q52 -215 52 -168 L52 0 Z" fill={fresh ? '#232850' : '#1a1e3d'} />
    <path d="M-52 -168 Q-52 -215 0 -215" stroke={RIM} strokeWidth="4" fill="none" />
    <path d="M-38 -30 L-38 -160 Q-38 -196 0 -196 Q38 -196 38 -160 L38 -30" stroke="rgba(255,214,130,0.20)" strokeWidth="3" fill="none" />
    {name && <text x="0" y="-104" textAnchor="middle" fontFamily="Arial" fontWeight="900"
      fontSize="44" letterSpacing="3" fill="#ffd98a">{name}</text>}
    {Array.from({length: 7}, (_, i) => (
      <path key={i} d={`M${-190 + i * 58} 2 q3 -20 9 -27 M${-182 + i * 58} 2 q-2 -16 -8 -23`}
        stroke="#0d1026" strokeWidth="5" fill="none" strokeLinecap="round" />
    ))}
  </g>
);

export const NisanRow: React.FC<{frame: number; scroll?: number; y?: number; s?: number; names?: boolean}> =
({frame, scroll = 0, y = GROUND, s = 0.62, names}) => {
  const off = ((scroll % 460) + 460) % 460;
  return (<g>{[0, 1, 2, 3].map((i) => (
    <Nisan key={i} x={i * 460 - off + 120} s={s * (0.9 + (i % 2) * 0.16)} groundY={y}
      name={names && i === 1 ? 'KARMIN' : names && i === 2 ? 'SARTA' : undefined} />
  ))}</g>);
};

/* Pohon kamboja besar ~5m: batang bengkok bercabang + bunga putih aksen */
export const KambojaTree: React.FC<{x: number; frame: number; s?: number; lush?: number}> =
({x, frame, s = 1, lush = 1}) => {
  const t = frame / 30;
  const sway = Math.sin(t * 0.8 + x) * 1.4;
  const flowers = Math.round(26 * lush);
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <path d="M-44 0 C-36 -300 -22 -560 4 -800 L46 -800 C34 -540 40 -260 54 0 Z" fill="#0a0d1e" />
      <path d="M-30 -420 C-150 -560 -260 -640 -400 -680 L-386 -716 C-240 -680 -120 -600 -18 -480 Z" fill="#0a0d1e" />
      <path d="M34 -520 C150 -650 280 -720 420 -750 L428 -712 C290 -680 160 -600 44 -460 Z" fill="#0a0d1e" />
      <path d="M8 -780 C-60 -920 -170 -1010 -300 -1060 L-282 -1094 C-140 -1046 -30 -950 30 -810 Z" fill="#0a0d1e" />
      <path d="M30 -790 C110 -930 230 -1020 360 -1066 L374 -1030 C250 -984 140 -900 48 -760 Z" fill="#0a0d1e" />
      <g transform={`rotate(${sway} 20 -820)`}>
        <ellipse cx="-330" cy="-760" rx="250" ry="130" fill="#0d1126" />
        <ellipse cx="350" cy="-800" rx="260" ry="135" fill="#0d1126" />
        <ellipse cx="-240" cy="-1060" rx="240" ry="125" fill="#10142e" />
        <ellipse cx="300" cy="-1070" rx="250" ry="130" fill="#10142e" />
        <ellipse cx="10" cy="-920" rx="270" ry="145" fill="#0e1229" />
        {Array.from({length: flowers}, (_, i) => {
          const fx = ((i * 197) % 980) - 490, fy = -700 - ((i * 131) % 440);
          return <Flower key={i} x={fx} y={fy} s={0.55 + (i % 3) * 0.16} rot={i * 37} />;
        })}
      </g>
      {Array.from({length: 6}, (_, i) => {
        const px = -260 + ((i * 173 + t * 26) % 560), py = -640 + ((i * 211 + t * 34) % 600);
        return <ellipse key={i} cx={px} cy={py} rx="13" ry="7" fill="rgba(255,248,235,0.85)"
          transform={`rotate(${t * 40 + i * 60} ${px} ${py})`} />;
      })}
    </g>
  );
};

/* Bunga kamboja putih 5 kelopak, pusat amber */
export const Flower: React.FC<{x: number; y: number; s?: number; rot?: number}> =
({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx="0" cy="-17" rx="12" ry="19" fill="#fff8ec"
        transform={`rotate(${a})`} />
    ))}
    <circle cx="0" cy="0" r="7.5" fill="#ffc94d" />
  </g>
);

/* Keranjang anyaman 0,42m lebar, gagang melengkung, isi bunga opsional */
export const Basket: React.FC<{x: number; y: number; s?: number; flowers?: number; swing?: number}> =
({x, y, s = 1, flowers = 0, swing = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`}>
    <path d="M-58 -6 Q0 -118 58 -6" stroke="#2a1f10" strokeWidth="11" fill="none" />
    {Array.from({length: flowers}, (_, i) => (
      <Flower key={i} x={-44 + (i % 4) * 30} y={-16 - Math.floor(i / 4) * 26} s={0.72} rot={i * 43} />
    ))}
    <path d="M-64 -8 L64 -8 L50 74 Q0 90 -50 74 Z" fill="#241a0e" />
    {[-52, -26, 0, 26, 52].map((xx, i) => (
      <path key={i} d={`M${xx} -8 L${xx * 0.8} 76`} stroke="rgba(255,214,130,0.35)" strokeWidth="5" />
    ))}
    {[14, 38, 60].map((yy, i) => (
      <path key={i} d={`M${-62 + i * 5} ${yy} Q0 ${yy + 13} ${62 - i * 5} ${yy}`}
        stroke="rgba(255,214,130,0.30)" strokeWidth="5" fill="none" />
    ))}
    <rect x="-68" y="-18" width="136" height="15" rx="7" fill="#33240f" />
  </g>
);

/* Rumah beranda Sunda: pintu 2,05m, jendela lengkung, tiang beranda, lampu gantung */
export const Beranda: React.FC<{x: number; frame: number; s?: number; lit?: boolean}> =
({x, frame, s = 1, lit = true}) => {
  const t = frame / 30;
  const flick = 0.9 + 0.1 * Math.sin(t * 9);
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <rect x="-470" y={-3.1 * PPM} width="940" height={3.1 * PPM} fill="#11142a" />
      <path d={`M-540 ${-3.1 * PPM} L-240 ${-3.1 * PPM - 0.8 * PPM} L0 ${-3.1 * PPM - 1.02 * PPM} L240 ${-3.1 * PPM - 0.8 * PPM} L540 ${-3.1 * PPM} L470 ${-3.1 * PPM + 40} L-470 ${-3.1 * PPM + 40} Z`} fill="#0a0d1e" />
      {/* anyaman bilik halus */}
      {Array.from({length: 12}, (_, i) => (
        <path key={i} d={`M${-460 + i * 82} ${-3.0 * PPM} L${-460 + i * 82} 0`} stroke="rgba(255,214,130,0.07)" strokeWidth="9" />
      ))}
      {/* pintu geser anyaman 2,05 x 0,9 m di tengah */}
      <rect x={-0.45 * PPM} y={-2.05 * PPM} width={0.9 * PPM} height={2.05 * PPM} fill="#03040a" />
      <rect x={-0.45 * PPM} y={-2.05 * PPM} width={0.45 * PPM} height={2.05 * PPM} fill="#171b3a" />
      {Array.from({length: 6}, (_, i) => (
        <path key={i} d={`M${-0.45 * PPM} ${-2.05 * PPM + i * 92} L0 ${-2.05 * PPM + i * 92}`} stroke="rgba(255,214,130,0.22)" strokeWidth="5" />
      ))}
      <circle cx={-26} cy={-1.02 * PPM} r="8" fill="#ffca7a" opacity="0.85" />
      {/* jendela lengkung 1,2m ambang 0,9m */}
      {[-330, 330].map((wx, i) => (
        <g key={i}>
          <path d={`M${wx - 64} ${-0.9 * PPM} L${wx - 64} ${-1.85 * PPM} Q${wx} ${-2.25 * PPM} ${wx + 64} ${-1.85 * PPM} L${wx + 64} ${-0.9 * PPM} Z`}
            fill={lit ? '#ffca7a' : '#05060f'} opacity={lit ? 0.92 : 1} />
          <path d={`M${wx} ${-2.08 * PPM} L${wx} ${-0.9 * PPM} M${wx - 64} ${-1.45 * PPM} L${wx + 64} ${-1.45 * PPM}`} stroke="#0a0d1e" strokeWidth="9" />
        </g>
      ))}
      {/* tiang beranda + atap teras */}
      {[-430, 430].map((px, i) => <rect key={i} x={px - 14} y={-2.35 * PPM} width="28" height={2.35 * PPM} fill="#0b0e22" />)}
      <path d={`M-520 ${-2.35 * PPM} L520 ${-2.35 * PPM} L470 ${-2.62 * PPM} L-470 ${-2.62 * PPM} Z`} fill="#0a0d1e" />
      <rect x="-520" y="-26" width="1040" height="26" fill="#0d1026" />
      {/* lampu gantung berayun */}
      <g transform={`rotate(${Math.sin(t * 1.7) * 4} 250 ${-2.35 * PPM})`}>
        <path d={`M250 ${-2.35 * PPM} L250 ${-2.35 * PPM + 74}`} stroke="#1c2148" strokeWidth="6" />
        <ellipse cx="250" cy={-2.35 * PPM + 128} rx={170 * flick} ry={150 * flick} fill="url(#glow)" />
        <path d={`M222 ${-2.35 * PPM + 74} L278 ${-2.35 * PPM + 74} L268 ${-2.35 * PPM + 140} L232 ${-2.35 * PPM + 140} Z`} fill="#ffca7a" opacity={0.92 * flick} />
      </g>
    </g>
  );
};

/* Interior dapur Jawa: tungku tanah berasap, rak anyaman, kendi, pintu cahaya sore */
export const Dapur: React.FC<{frame: number; s?: number}> = ({frame, s = 1}) => {
  const t = frame / 30;
  return (
    <g transform={`translate(540 ${GROUND}) scale(${s})`}>
      <rect x="-560" y={-3.0 * PPM} width="1120" height={3.0 * PPM} fill="#141126" />
      {Array.from({length: 14}, (_, i) => (
        <path key={i} d={`M${-540 + i * 82} ${-3.0 * PPM} L${-540 + i * 82} 0`} stroke="rgba(255,214,130,0.06)" strokeWidth="9" />
      ))}
      {/* pintu terbuka cahaya sore 2,05m */}
      <rect x={300} y={-2.05 * PPM} width={0.9 * PPM} height={2.05 * PPM} fill="#e8a04c" opacity="0.9" />
      <rect x={300} y={-2.05 * PPM} width={0.9 * PPM} height={2.05 * PPM} fill="url(#glow)" />
      {/* tungku tanah + api + periuk + asap */}
      <path d="M-430 0 L-420 -150 Q-330 -196 -240 -150 L-230 0 Z" fill="#0b0e22" />
      <ellipse cx="-330" cy="-66" rx="58" ry="46" fill="#ff9a3c" opacity={0.85 + 0.15 * Math.sin(t * 10)} />
      <ellipse cx="-330" cy="-60" rx="30" ry="26" fill="#ffd98a" />
      <path d="M-420 -150 Q-330 -196 -240 -150 L-252 -118 Q-330 -152 -408 -118 Z" fill="#05060f" />
      <path d={`M-330 -196 q${Math.sin(t * 2.2) * 18} -90 0 -180 q${Math.cos(t * 1.8) * 22} -80 6 -150`}
        stroke="rgba(230,235,245,0.4)" strokeWidth="13" fill="none" strokeLinecap="round" />
      {/* rak anyaman + kendi/periuk */}
      <rect x="-120" y={-1.9 * PPM} width="360" height="16" fill="#0b0e22" />
      <rect x="-120" y={-1.35 * PPM} width="360" height="16" fill="#0b0e22" />
      {[-70, 30, 130].map((kx, i) => (
        <path key={i} d={`M${kx - 34} ${-1.9 * PPM} q-8 -64 34 -78 q42 14 34 78 Z`} fill="#05060f" />
      ))}
      {[-40, 70, 180].map((kx, i) => (
        <path key={i} d={`M${kx - 40} ${-1.35 * PPM} q0 -52 40 -52 q40 0 40 52 Z`} fill="#05060f" />
      ))}
      {/* meja sembahyang 0,8m + bunga */}
      <rect x="-60" y={-0.8 * PPM} width="330" height="24" fill="#0b0e22" />
      <path d={`M-30 ${-0.8 * PPM + 24} L-30 0 M240 ${-0.8 * PPM + 24} L240 0`} stroke="#0b0e22" strokeWidth="18" />
    </g>
  );
};

/* Kamar malam: kasur tikar, jendela jalusi biru, kelopak jatuh */
export const Kamar: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / 30;
  return (
    <g transform={`translate(540 ${GROUND})`}>
      <rect x="-560" y={-3.0 * PPM} width="1120" height={3.0 * PPM} fill="#0d1026" />
      {Array.from({length: 14}, (_, i) => (
        <path key={i} d={`M${-540 + i * 82} ${-3.0 * PPM} L${-540 + i * 82} 0`} stroke="rgba(160,180,230,0.06)" strokeWidth="9" />
      ))}
      {/* jendela jalusi */}
      <g>
        <rect x="180" y={-2.2 * PPM} width="250" height={1.3 * PPM} fill="#2c3a66" />
        {Array.from({length: 9}, (_, i) => (
          <rect key={i} x="180" y={-2.2 * PPM + i * 40} width="250" height="17" fill="#0a0d1e"
            transform={`rotate(-7 305 ${-2.2 * PPM + i * 40})`} />
        ))}
        <path d={`M180 ${-0.9 * PPM} L430 ${-0.9 * PPM} L560 0 L60 0 Z`} fill="rgba(140,170,240,0.10)" />
      </g>
      {/* kasur tikar + bantal */}
      <rect x="-480" y="-64" width="560" height="64" rx="14" fill="#11142e" />
      {Array.from({length: 8}, (_, i) => (
        <path key={i} d={`M${-470 + i * 70} -64 L${-470 + i * 70} 0`} stroke="rgba(255,214,130,0.14)" strokeWidth="6" />
      ))}
      <rect x="-460" y="-118" width="170" height="60" rx="26" fill="#171b3a" />
      {/* kelopak jatuh berputar */}
      {Array.from({length: 7}, (_, i) => {
        const px = -320 + ((i * 149 + t * 18) % 760);
        const py = -560 + ((i * 197 + t * 42) % 540);
        return <ellipse key={i} cx={px} cy={py} rx="16" ry="9" fill="rgba(255,248,235,0.9)"
          transform={`rotate(${t * 55 + i * 70} ${px} ${py})`} />;
      })}
    </g>
  );
};

/* Selokan beton + air mengalir + bunga mengapung */
export const Selokan: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / 30;
  return (
    <g>
      <rect x="-200" y={GROUND - 30} width="1480" height="330" fill="#0a0c16" />
      <path d={`M-200 ${GROUND + 60} L1280 ${GROUND + 60} L1180 ${GROUND + 250} L-100 ${GROUND + 250} Z`} fill="#16203f" />
      {Array.from({length: 9}, (_, i) => {
        const x = ((i * 210 - t * 130) % 1500 + 1500) % 1500 - 200;
        return <path key={i} d={`M${x} ${GROUND + 118 + (i % 3) * 38} q60 -14 120 0`}
          stroke="rgba(190,215,255,0.4)" strokeWidth="7" fill="none" strokeLinecap="round" />;
      })}
      <rect x="-200" y={GROUND - 44} width="1480" height="34" fill="#11142a" />
      {Array.from({length: 10}, (_, i) => (
        <path key={i} d={`M${i * 150 - 120} ${GROUND - 44} L${i * 150 - 120} ${GROUND - 10}`} stroke="rgba(255,214,130,0.15)" strokeWidth="6" />
      ))}
    </g>
  );
};

/* Pagar bata tua kuburan Jawa */
export const BrickFence: React.FC<{x: number; w: number; s?: number}> = ({x, w, s = 1}) => (
  <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
    <rect x="0" y={-1.15 * PPM} width={w} height={1.15 * PPM} fill="#12142c" />
    {Array.from({length: 5}, (_, r) => (
      <path key={r} d={`M0 ${-1.15 * PPM + r * 62} L${w} ${-1.15 * PPM + r * 62}`} stroke="rgba(255,190,120,0.13)" strokeWidth="6" />
    ))}
    {Array.from({length: Math.floor(w / 96)}, (_, i) => (
      <path key={i} d={`M${i * 96 + (i % 2) * 44} ${-1.15 * PPM} L${i * 96 + (i % 2) * 44} 0`} stroke="rgba(255,190,120,0.09)" strokeWidth="6" />
    ))}
    <rect x="-8" y={-1.24 * PPM} width={w + 16} height="24" fill="#0b0e22" />
  </g>
);

/* Dupa menyala: batang + bara + asap berbelok */
export const Dupa: React.FC<{x: number; y: number; frame: number; bend?: number; s?: number; thin?: number}> =
({x, y, frame, bend = 0, s = 1, thin = 0}) => {
  const t = frame / 30;
  const op = 0.75 * (1 - thin * 0.65);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 L6 -118" stroke="#3a2410" strokeWidth="8" strokeLinecap="round" />
      <circle cx="6" cy="-122" r="9" fill="#ff8a3c" opacity={0.85 + 0.15 * Math.sin(t * 8)} />
      <path d={`M6 -130 q${bend * 130 + Math.sin(t * 1.9) * 16} -120 ${bend * 210} -250 q${bend * 60 + Math.cos(t * 1.5) * 24} -110 ${bend * 120} -210`}
        stroke={`rgba(235,238,248,${op})`} strokeWidth={15 - thin * 7} fill="none" strokeLinecap="round" />
      <path d={`M6 -130 q${bend * 90 + Math.cos(t * 2.3) * 12} -100 ${bend * 150} -210`}
        stroke={`rgba(235,238,248,${op * 0.6})`} strokeWidth="9" fill="none" strokeLinecap="round" />
    </g>
  );
};

/* Kembang tabur jatuh ke nisan */
export const PetalsFall: React.FC<{x: number; y: number; frame: number; p: number; n?: number}> =
({x, y, frame, p, n = 16}) => (
  <g>{Array.from({length: n}, (_, i) => {
    const q = Math.max(0, Math.min(1, p * 1.5 - (i % 5) * 0.09));
    const px = x - 150 + (i * 67) % 300 + Math.sin(frame / 30 * 2 + i) * 14;
    const py = y - 330 + q * 330;
    const cols = ['#fff3f6', '#ffd7e2', '#fff8ec', '#f6c9d4'];
    return <ellipse key={i} cx={px} cy={py} rx="15" ry="9" fill={cols[i % 4]} opacity={0.95}
      transform={`rotate(${frame * 2 + i * 47} ${px} ${py})`} />;
  })}</g>
);

/* Insert tangan BESAR: jari telunjuk lurus / bengkok ke bawah / kaku.
   bend 0=lurus menunjuk kanan, 1=bengkok menunjuk tanah. */
export const BigHand: React.FC<{x: number; y: number; s?: number; bend?: number; tremble?: number; frame: number}> =
({x, y, s = 1, bend = 0, tremble = 0, frame}) => {
  const tr = tremble * Math.sin(frame / 30 * 26) * 4;
  const tipX = 300 - bend * 150, tipY = -26 + bend * 215;
  const midX = 205 - bend * 40, midY = -24 + bend * 62;
  return (
    <g transform={`translate(${x + tr} ${y}) scale(${s})`}>
      <ellipse cx="60" cy="40" rx="330" ry="250" fill="url(#glow)" opacity="0.5" />
      {/* lengan bawah masuk dari kiri */}
      <path d="M-420 66 L-60 40 L-52 138 L-420 176 Z" fill={INK} />
      {/* telapak padat */}
      <path d="M-84 28 C-30 -6 66 -10 112 16 C142 34 146 78 126 112 C100 152 20 164 -40 148 C-86 136 -112 66 -84 28 Z" fill={INK} />
      {/* telunjuk: segmen pangkal + ujung (bengkok di sendi) */}
      <path d={`M96 6 L${midX} ${midY}`} stroke={INK} strokeWidth="47" strokeLinecap="round" />
      <path d={`M${midX} ${midY} L${tipX} ${tipY}`} stroke={INK} strokeWidth="41" strokeLinecap="round" />
      <path d={`M100 -16 L${midX - 6} ${midY - 22}`} stroke={RIM} strokeWidth="5" fill="none" />
      {/* tiga jari menekuk */}
      <path d="M104 52 C146 44 168 66 158 100" stroke={INK} strokeWidth="40" fill="none" strokeLinecap="round" />
      <path d="M92 92 C130 90 148 112 136 142" stroke={INK} strokeWidth="38" fill="none" strokeLinecap="round" />
      <path d="M64 124 C96 128 108 150 94 174" stroke={INK} strokeWidth="35" fill="none" strokeLinecap="round" />
      {/* ibu jari mengunci */}
      <path d="M-6 140 C44 168 104 160 132 118" stroke={INK} strokeWidth="40" fill="none" strokeLinecap="round" />
      <path d="M-70 40 C-20 6 70 2 112 26" stroke={RIM} strokeWidth="5" fill="none" />
    </g>
  );
};

/* Tongkat kayu Mbah Darno */
export const Tongkat: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 Q14 -190 4 -372" stroke="#241a0e" strokeWidth="17" fill="none" strokeLinecap="round" />
    <path d="M4 -372 Q30 -398 52 -384" stroke="#241a0e" strokeWidth="15" fill="none" strokeLinecap="round" />
    <path d="M-4 -60 Q6 -210 -2 -340" stroke="rgba(255,214,130,0.4)" strokeWidth="4" fill="none" />
  </g>
);
