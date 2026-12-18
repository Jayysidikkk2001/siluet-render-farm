import React from 'react';
/* Rig siluet Mendongak: massa hitam legam, IK lutut/siku arah benar,
   tangan berjari, kaki manusia menapak. Koordinat lokal tinggi 560, tanah y=560. */
export type Pt = {x: number; y: number};
export const INK = '#000000';
export const RIM = 'rgba(255,214,130,0.55)';
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeIO = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

/* Sendi dua segmen. dir=+1: lutut ke DEPAN (+x) untuk tungkai turun:
   tegak lurus (uy,-ux). dir=-1: siku ke belakang/bawah. */
export const ik = (a: Pt, b: Pt, l1: number, l2: number, dir: 1 | -1): Pt => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const raw = Math.hypot(dx, dy) || 1;
  const d = Math.max(10, Math.min(l1 + l2 - 2, raw));
  const ux = dx / raw, uy = dy / raw;
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  return {x: a.x + ux * along + dir * uy * h, y: a.y + uy * along - dir * ux * h};
};

export const Limb: React.FC<{pts: Pt[]; w: number; far?: boolean}> = ({pts, w, far}) => (
  <path d={`M${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')}`}
    stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none"
    opacity={far ? 0.82 : 1} />
);

/* Tangan berjari: grip melingkari benda di origin, open terulur, free rileks.
   angle = arah lengan bawah supaya pergelangan menyatu. */
export const Hand: React.FC<{p: Pt; angle: number; mode: 'grip' | 'open' | 'free' | 'point' | 'pray'; far?: boolean; s?: number}> =
({p, angle, mode, far, s = 1}) => (
  <g transform={`translate(${p.x} ${p.y}) rotate(${angle}) scale(${s})`} opacity={far ? 0.82 : 1}>
    <path d="M-34 -12 L4 -13 C16 -13 23 -7 23 0 C23 8 15 13 4 13 L-34 12 Z" fill={INK} />
    {mode === 'grip' && (
      <g stroke={INK} strokeLinecap="round" fill="none">
        <path d="M-6 -15 C6 -18 14 -12 12 -3" strokeWidth="9" />
        <path d="M-5 -5 C7 -8 15 -2 12 6" strokeWidth="9" />
        <path d="M-6 5 C5 3 12 8 8 16" strokeWidth="8.5" />
        <path d="M-18 13 C-7 19 5 17 10 9" strokeWidth="8.5" />
      </g>
    )}
    {mode === 'open' && (
      <g stroke={INK} strokeLinecap="round" fill="none">
        <path d="M19 -11 L40 -18" strokeWidth="8" />
        <path d="M21 -4 L45 -7" strokeWidth="8" />
        <path d="M21 3 L43 4" strokeWidth="8" />
        <path d="M19 10 L36 16" strokeWidth="7.5" />
        <path d="M10 12 L25 24" strokeWidth="8.5" />
      </g>
    )}
    {mode === 'free' && (
      <g stroke={INK} strokeLinecap="round" fill="none">
        <path d="M19 -10 C30 -9 35 -3 34 4" strokeWidth="8" />
        <path d="M21 -2 C31 -1 36 4 34 11" strokeWidth="8" />
        <path d="M19 6 C28 8 31 13 28 19" strokeWidth="7.5" />
        <path d="M9 12 C17 16 24 15 27 10" strokeWidth="8" />
      </g>
    )}
    {mode === 'point' && (
      <g stroke={INK} strokeLinecap="round" fill="none">
        <path d="M18 -6 L58 -9" strokeWidth="9.5" />
        <path d="M20 2 C30 0 34 5 31 12" strokeWidth="8.5" />
        <path d="M18 9 C27 8 30 13 26 19" strokeWidth="8" />
        <path d="M8 13 C16 19 26 18 30 11" strokeWidth="8.5" />
      </g>
    )}
    {mode === 'pray' && (
      <g stroke={INK} strokeLinecap="round" fill="none">
        <path d="M19 -10 L42 -16" strokeWidth="8" />
        <path d="M21 -3 L46 -5" strokeWidth="8" />
        <path d="M21 4 L44 6" strokeWidth="8" />
        <path d="M19 11 L38 16" strokeWidth="7.5" />
      </g>
    )}
    <path d="M-10 -12 C2 -14 13 -12 20 -7" stroke="rgba(255,225,160,0.5)" strokeWidth="2.5" fill="none" />
  </g>
);
export const handAngle = (elbow: Pt, hand: Pt) =>
  Math.atan2(hand.y - elbow.y, hand.x - elbow.x) * 180 / Math.PI;

export const Foot: React.FC<{ankle: Pt; roll?: number; far?: boolean}> = ({ankle, roll = 0, far}) => (
  <g transform={`rotate(${roll} ${ankle.x} ${ankle.y})`} opacity={far ? 0.82 : 1}>
    <path d={`M${ankle.x - 18} ${ankle.y + 13} L${ankle.x + 42} ${ankle.y + 13}`}
      stroke={INK} strokeWidth="20" strokeLinecap="round" />
  </g>
);

/* Target kaki jalan: stance menapak bergerak mundur relatif badan,
   swing terangkat melengkung; roll tumit->datar->jari. */
const footTarget = (phase: number, leg: 0 | 1, walkAmt: number) => {
  const s = (((phase / (2 * Math.PI) + leg * 0.5) % 1) + 1) % 1;
  const stride = 150, lift = 42, stanceR = 0.58;
  let fx: number, fy = 0, roll = 0;
  if (s < stanceR) {
    const q = s / stanceR;
    fx = lerp(stride / 2, -stride / 2, q);
    roll = q < 0.18 ? lerp(-9, 0, q / 0.18) : q > 0.78 ? lerp(0, 13, (q - 0.78) / 0.22) : 0;
    fy = q > 0.85 ? -(q - 0.85) / 0.15 * 7 : 0;
  } else {
    const q = (s - stanceR) / (1 - stanceR);
    fx = lerp(-stride / 2, stride / 2, easeIO(q));
    fy = -Math.sin(Math.PI * Math.pow(q, 0.85)) * lift;
    roll = lerp(13, -9, easeIO(q));
  }
  const standX = leg === 0 ? 34 : -30;
  return {x: lerp(standX, fx, walkAmt), y: fy * walkAmt, roll: roll * walkAmt};
};

export type Kind = 'dadan' | 'ibu' | 'wulan' | 'darno' | 'sarmi';

const Head: React.FC<{kind: Kind; tilt: number; look: number}> = ({kind, tilt, look}) => (
  <g transform={`rotate(${tilt} 4 156)`}>
    <path d="M-30 198 L-22 128 L34 128 L42 198 Z" fill={INK} />
    <path d="M-42 104 C-44 66 -22 40 8 38 C38 36 58 58 58 88 C58 104 52 118 42 128 C30 140 12 144 -4 140 C-26 134 -40 124 -42 104 Z" fill={INK} />
    <path d="M50 84 L69 100 L50 111 Z" fill={INK} />
    {kind === 'ibu' && (<g>
      <circle cx="-42" cy="52" r="27" fill={INK} />
      <path d="M-46 86 C-44 44 -8 26 28 36 C46 40 56 55 54 72 C28 54 -20 56 -42 74 Z" fill={INK} />
      <path d="M-60 38 A27 27 0 0 1 -26 34" stroke={RIM} strokeWidth="3.5" fill="none" />
      <circle cx="-6" cy="130" r="4.5" fill="rgba(255,205,130,0.9)" />
    </g>)}
    {kind === 'wulan' && (<g>
      <path d="M-46 84 C-44 42 -8 24 28 34 C47 38 57 54 55 72 C28 52 -20 54 -42 72 Z" fill={INK} />
      <path d="M-42 58 C-14 40 26 40 52 56" stroke={RIM} strokeWidth="3.5" fill="none" />
      {/* kepang satu ke belakang + pita merah (prop plot; ribbon=false setelah hilang) */}
      <path d="M-40 70 C-58 110 -60 160 -50 214" stroke={INK} strokeWidth="21" fill="none" strokeLinecap="round" />
      <path d="M-52 140 L-38 146 M-54 172 L-40 178" stroke="rgba(255,214,130,0.35)" strokeWidth="3" />
    </g>)}
    {kind === 'dadan' && (<g>
      <path d="M-45 80 C-43 42 -9 24 25 32 C46 36 57 52 55 68 C29 49 -19 50 -42 66 Z" fill={INK} />
      <path d="M-40 56 C-13 40 25 40 51 55" stroke={RIM} strokeWidth="3.5" fill="none" />
    </g>)}
    {kind === 'darno' && (<g>
      {/* udeng/belangkon + kumis putih tipis */}
      <path d="M-50 64 C-34 28 34 24 56 52 L68 58 L54 70 C22 52 -24 52 -46 72 Z" fill={INK} />
      <path d="M-44 52 C-12 36 30 36 54 50" stroke="rgba(255,225,170,0.4)" strokeWidth="4" fill="none" />
      <path d="M34 106 C46 104 56 108 62 114 C52 118 42 117 34 113 Z" fill="rgba(240,235,220,0.85)" />
      <path d="M38 120 C44 132 42 144 32 150 C36 140 36 129 32 120 Z" fill={INK} />
    </g>)}
    {kind === 'sarmi' && (<g>
      {/* kerudung lilit leher */}
      <path d="M-48 96 C-50 44 -14 22 24 30 C50 35 62 58 58 92 C56 118 46 138 30 148 L-34 148 C-44 134 -47 116 -48 96 Z" fill={INK} />
      <path d="M-44 66 C-16 44 30 44 54 64" stroke={RIM} strokeWidth="3.5" fill="none" />
      <path d="M-40 140 C-8 156 34 156 52 142 L56 176 C24 192 -24 190 -44 172 Z" fill={INK} />
    </g>)}
    <path d="M-40 62 C-44 92 -40 120 -26 138" stroke={RIM} strokeWidth="3.5" fill="none" />
    <rect x="23" y="80" width="16" height="4" rx="2" fill="rgba(255,240,200,0.92)"
      transform={`rotate(${-8 - look * 8} 31 82)`} />
    <ellipse cx={33 + look * 3} cy="94" rx="4" ry="5" fill="rgba(255,240,200,0.95)" />
    <ellipse cx="45" cy="112" rx="5" ry="2.6" fill="rgba(255,240,200,0.8)" />
  </g>
);

export type ArmMode = 'swing' | 'grip' | 'open' | 'free' | 'point' | 'carry' | 'lap' | 'offer' | 'pointdown' | 'bite' | 'pray' | 'reach' | 'tabur' | 'holdpoint' | 'touchbraid';
const armTarget = (mode: ArmMode, sh: Pt, frame: number, walkAmt: number, phase: number, near: boolean): Pt => {
  const t = frame / 30;
  switch (mode) {
    case 'grip': return {x: sh.x + 92, y: 302 + Math.sin(t * 1.6) * 2};
    case 'pointdown': return {x: sh.x + 96, y: 330};
    case 'bite': return {x: sh.x + 34, y: 128};
    case 'pray': return {x: sh.x + 74, y: 252 + Math.sin(t * 1.4) * 2};
    case 'reach': return {x: sh.x + 104, y: 118 + Math.sin(t * 2.0) * 7};
    case 'tabur': return {x: sh.x + 118, y: 372 + Math.sin(t * 3.2) * 16};
    case 'holdpoint': return {x: sh.x + 128, y: 238};
    case 'touchbraid': return {x: sh.x - 62, y: 196};
    case 'point': return {x: sh.x + 132, y: 212};
    case 'open': return {x: sh.x + 118, y: 196 + Math.sin(t * 2.2) * 6};
    case 'offer': return {x: sh.x + 124, y: 286};
    case 'carry': return {x: sh.x + 78, y: 368 + Math.sin(t * 1.7) * 2};
    case 'lap': return {x: sh.x + 62, y: 344};
    case 'free': return {x: sh.x + 26, y: 342 + Math.sin(t * 1.7) * 2};
    default: {
      const sgn = near ? Math.PI : 0;
      return {x: sh.x + walkAmt * 54 * Math.sin(phase + sgn - 0.55) + (near ? 10 : -8),
        y: 340 + walkAmt * 8 * Math.abs(Math.cos(phase + sgn - 0.55)) + Math.sin(t * 1.7) * 2};
    }
  }
};
const handModeOf = (m: ArmMode): 'grip' | 'open' | 'free' | 'point' | 'pray' =>
  m === 'point' || m === 'pointdown' || m === 'holdpoint' ? 'point'
  : m === 'pray' ? 'pray'
  : m === 'grip' || m === 'carry' || m === 'bite' || m === 'touchbraid' ? 'grip'
  : m === 'open' || m === 'reach' || m === 'tabur' ? 'open' : 'free';

/* Tokoh berdiri/berjalan. x,groundY dalam px layar; h = tinggi px (560 lokal). */
export const Figure: React.FC<{
  kind: Kind; x: number; groundY: number; h?: number; flip?: boolean; frame: number;
  walkAmt?: number; walkPhase?: number; armNear?: ArmMode; armFar?: ArmMode;
  headTilt?: number; look?: number; lean?: number; hover?: number;
  handNearPt?: Pt; handFarPt?: Pt; crouch?: number; ribbon?: boolean;
}> = ({kind, x, groundY, h = 440, flip, frame, walkAmt = 0, walkPhase = 0,
  armNear = 'swing', armFar = 'swing', headTilt = 0, look = 0, lean = 0, hover = 0,
  handNearPt, handFarPt, crouch = 0, ribbon = true}) => {
  const t = frame / 30;
  const sc = h / 560;
  const female = kind === 'ibu' || kind === 'wulan' || kind === 'sarmi';
  const hipY = 334 + crouch * 118 + walkAmt * 7 * (0.5 + 0.5 * Math.cos(2 * walkPhase)) + Math.sin(t * 1.7) * 1.6 * (1 - walkAmt);
  const hipX = walkAmt * 7 * Math.sin(walkPhase) + lean * 8;
  const feet = [footTarget(walkPhase, 0, walkAmt), footTarget(walkPhase, 1, walkAmt)];
  const hips: Pt[] = [{x: hipX + 13, y: hipY}, {x: hipX - 13, y: hipY + 3}];
  const ankles: Pt[] = feet.map((f, i) => ({x: f.x + crouch * (i === 0 ? 52 : -58), y: 534 + f.y - hover}));
  const knees = hips.map((hp, i) => ik(hp, ankles[i], 106, 106, 1));
  const hemLag = walkAmt * 10 * Math.sin(walkPhase - 1.05) + Math.sin(t * 1.3) * 2.5;
  const shNear: Pt = {x: hipX + 35 + crouch * 26, y: 194 + crouch * 104};
  const shFar: Pt = {x: hipX - 31 + crouch * 26, y: 198 + crouch * 104};
  const handNear = handNearPt ?? armTarget(armNear, shNear, frame, walkAmt, walkPhase, true);
  const handFar = handFarPt ?? armTarget(armFar, shFar, frame, walkAmt, walkPhase, false);
  const elbNear = ik(shNear, handNear, 86, 84, -1);
  const elbFar = ik(shFar, handFar, 86, 84, -1);
  const leanDeg = lean * 6 + walkAmt * 3.5;
  return (
    <g transform={`translate(${x} ${groundY}) scale(${flip ? -sc : sc} ${sc}) translate(0 -560)`}>
      <ellipse cx="0" cy="556" rx="86" ry="13" fill="rgba(0,0,0,0.45)" />
      {!female && (<g>
        <Limb pts={[hips[1], knees[1], ankles[1]]} w={41} far />
        <Foot ankle={ankles[1]} roll={feet[1].roll} far />
      </g>)}
      <Limb pts={[shFar, elbFar, handFar]} w={28} far />
      <Hand p={handFar} angle={handAngle(elbFar, handFar)} mode={handModeOf(armFar)} far />
      {!female && (<g>
        <Limb pts={[hips[0], knees[0], ankles[0]]} w={45} />
        <Foot ankle={ankles[0]} roll={feet[0].roll} />
      </g>)}
      {female && (<g>
        <Foot ankle={ankles[1]} roll={feet[1].roll} far />
        <Foot ankle={ankles[0]} roll={feet[0].roll} />
        <path d={`M${hipX - 56} 308 C${hipX - 74} 394 ${hipX - 72 + hemLag} 474 ${hipX - 70 + hemLag} ${542 - hover}
          L${hipX + 86 + hemLag} ${542 - hover} C${hipX + 82 + hemLag} 466 ${hipX + 68} 390 ${hipX + 56} 308 Z`} fill={INK} />
        <path d={`M${hipX - 66 + hemLag} ${514 - hover} L${hipX + 76 + hemLag} ${514 - hover}`}
          stroke="rgba(255,225,160,0.22)" strokeWidth="6" />
        {[-32, -6, 22].map((dx, i) => (
          <path key={i} d={`M${hipX + dx} 324 C${hipX + dx - 4 + hemLag * 0.5} 404 ${hipX + dx - 6 + hemLag} 480 ${hipX + dx - 6 + hemLag} ${536 - hover}`}
            stroke="rgba(255,214,130,0.13)" strokeWidth="3" fill="none" />
        ))}
      </g>)}
      <g transform={`translate(${crouch * 26} ${crouch * 104}) rotate(${leanDeg + crouch * 14} ${hipX} ${hipY - crouch * 104})`}>
        {female ? (
          <path d={`M${hipX - 60} 320 C${hipX - 66} 262 ${hipX - 62} 218 ${hipX - 46} 188
            C${hipX - 26} 164 ${hipX + 36} 162 ${hipX + 54} 186
            C${hipX + 66} 222 ${hipX + 68} 270 ${hipX + 60} 320 Z`} fill={INK} />
        ) : (
          <path d={`M${hipX - 67} 374 C${hipX - 71} 300 ${hipX - 63} 234 ${hipX - 52} 186
            C${hipX - 32} 162 ${hipX + 38} 160 ${hipX + 57} 184
            C${hipX + 67} 234 ${hipX + 69} 306 ${hipX + 61 + hemLag} 374
            C${hipX + 30} ${386 + hemLag * 0.4} ${hipX - 28} ${386 - hemLag * 0.4} ${hipX - 63} 374 Z`} fill={INK} />
        )}
        <circle cx={shNear.x} cy={shNear.y + 6} r="30" fill={INK} />
        <circle cx={shFar.x} cy={shFar.y + 6} r="28" fill={INK} />
        <path d={`M${hipX + 51} 198 C${hipX + 63} 252 ${hipX + 65} 312 ${hipX + 59 + hemLag} 368`}
          stroke={RIM} strokeWidth="3.5" fill="none" />
        {female && <path d={`M${hipX - 14} 186 L${hipX + 2} 216 L${hipX + 18} 186`} stroke={RIM} strokeWidth="3.5" fill="none" />}
        <g transform={`translate(${hipX} 0)`}>
          <Head kind={kind} tilt={headTilt} look={look} />
          {kind === 'wulan' && ribbon && (<g>
            <path d="M-50 214 L-78 240 L-52 246 L-62 272 L-40 250 L-24 268 L-28 238 L-2 232 L-30 218 Z" fill="#c81e2b" />
            <circle cx="-40" cy="228" r="10" fill="#e03040" />
          </g>)}
          {kind === 'wulan' && !ribbon && (
            <path d="M-44 84 C-66 140 -70 220 -58 300 M-30 90 C-44 150 -46 226 -36 296" stroke={INK} strokeWidth="17" fill="none" strokeLinecap="round" />
          )}
        </g>
      </g>
      <Limb pts={[shNear, elbNear, handNear]} w={30} />
      <Hand p={handNear} angle={handAngle(elbNear, handNear)} mode={handModeOf(armNear)} />
    </g>
  );
};

