import React from 'react';
/* SHARED-ASSETS fx resmi gaya Mendongak (dari aset Ojek/Sumur + Mendongak).
   Episode wajib import dari sini; dilarang bikin fx baru di episode. */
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
          fill="rgba(190,200,225,0.10)" />;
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


/* Glow kelir Mendongak: cahaya amber lembut berdenyut di tengah frame. */
export const KelirGlow: React.FC<{frame: number; strength?: number}> = ({frame, strength = 1}) => {
  const flicker = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37 + 1.3);
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: strength * flicker}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 88% 62% at 50% 44%, rgba(255,196,92,0.34) 0%, rgba(255,170,70,0.16) 45%, rgba(120,70,20,0.05) 70%, rgba(0,0,0,0) 88%)'}} />
    </div>
  );
};

/* Berkas cahaya amber halus dari atas (gaya Mendongak). */
export const AmberRays: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 0.3}) => {
  const sway = Math.sin(frame * 0.02) * 2;
  return (
    <div style={{position: 'absolute', inset: 0, opacity, pointerEvents: 'none', transform: `rotate(${sway}deg)`, transformOrigin: '50% 8%', background: 'conic-gradient(from 160deg at 50% 8%, transparent 0deg, rgba(255,205,110,0.15) 8deg, transparent 16deg, rgba(255,205,110,0.09) 26deg, transparent 36deg, rgba(255,205,110,0.13) 46deg, transparent 56deg)'}} />
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 1}) => (
  <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: strength,
    background: 'radial-gradient(ellipse 90% 78% at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)'}} />
);

/* Foreground daun/ranting buram parallax untuk kamera masuk/keluar.
   amount 0..1: makin besar makin dekat kamera (makin besar + buram + geser). */
export const ForegroundLeaves: React.FC<{frame: number; amount?: number}> = ({frame, amount = 0.4}) => {
  const sway = Math.sin(frame * 0.05) * 10;
  const sc = 1 + amount * 1.6;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%',
      filter: `blur(${2 + amount * 7}px)`, opacity: 0.55 + amount * 0.4, pointerEvents: 'none'}}>
      <g transform={`translate(${sway - amount * 120} ${-amount * 60}) scale(${sc})`} fill="#05070f">
        <path d="M-40 -20 C180 60 320 40 470 -30 L470 -90 L-40 -90 Z" />
        {[-20, 90, 210, 330].map((x, i) => (
          <path key={i} d={`M${x} 0 C${x + 30} 130 ${x + 90} 210 ${x + 170} 250 C${x + 80} 150 ${x + 40} 70 ${x + 44} -10 Z`} />
        ))}
        <path d="M1120 1980 C900 1880 760 1900 620 1960 L620 2020 L1120 2020 Z" />
        {[1060, 950, 830].map((x, i) => (
          <path key={i} d={`M${x} 1920 C${x - 30} 1800 ${x - 90} 1720 ${x - 170} 1680 C${x - 80} 1780 ${x - 40} 1860 ${x - 44} 1930 Z`} />
        ))}
      </g>
    </svg>
  );
};
