import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Figure, SittingFigure, Hand, INK, lerp, clamp01, easeIO} from './rig';
import {Sky, Fog, Fireflies, Ground, StreetLamp, House, Tree, Fence, GROUND} from './assets';
import {GangHouse, GangWall, AnalogCamera, FilmRoll, PhotoPrint, Darkroom,
  Interior, BasinCandle, Pig, KainBundle, MudPrints, Torch} from './assets2';
import {Sub, MEMOTRET_SUBS, LILIN_SUBS, MEMOTRET_STARTS, LILIN_STARTS} from './data';

const lineAt = (starts: Record<number, number>, frame: number) => {
  let line = 0;
  for (const k of Object.keys(starts)) if (frame >= starts[Number(k)]) line = Number(k);
  const start = starts[line];
  const next = starts[line + 1] ?? start + 200;
  return {line, p: clamp01((frame - start) / Math.max(1, next - start)), local: frame - start};
};
const wrap = (text: string, max = 30): string[] => {
  const words = text.split(' '); const lines: string[] = []; let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; }
    else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
};
const Subtitle: React.FC<{subs: Sub[]; frame: number}> = ({subs, frame}) => {
  const sub = subs.find((s) => frame >= s.from && frame < s.from + s.duration + 16);
  if (!sub) return null;
  const lines = wrap(sub.text);
  const fs = lines.length > 2 ? 44 : 52;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, bottom: 64, textAlign: 'center', fontFamily: 'Arial, sans-serif'}}>
      <div style={{color: '#FFC966', fontSize: 31, fontWeight: 800, letterSpacing: 5,
        textShadow: '0 3px 8px #000, 0 0 18px #000'}}>{sub.speaker}</div>
      {lines.map((l, i) => (
        <div key={i} style={{color: '#fff', fontSize: fs, fontWeight: 800, lineHeight: 1.18,
          textShadow: '0 4px 10px #000, 0 0 22px #000, 2px 2px 0 #000'}}>{l}</div>
      ))}
    </div>
  );
};
const Chrome: React.FC<{title: string; line: number; last: number; cardTitle: string; cardSub: string}> =
({title, line, last, cardTitle, cardSub}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: 'Arial, sans-serif', pointerEvents: 'none'}}>
    <div style={{position: 'absolute', top: 44, left: 0, right: 0, textAlign: 'center',
      color: '#fff', fontSize: 34, fontWeight: 800, letterSpacing: 6, textShadow: '0 3px 10px #000'}}>{title}</div>
    <div style={{position: 'absolute', top: 48, left: 44, color: 'rgba(255,255,255,0.55)',
      fontSize: 25, fontWeight: 700}}>@siluetmalamstories</div>
    {line === 0 && (
      <div style={{position: 'absolute', top: 300, left: 60, right: 60, textAlign: 'center'}}>
        <div style={{color: '#FFC966', fontSize: 92, fontWeight: 900, letterSpacing: 4,
          textShadow: '0 6px 24px #000'}}>{cardTitle}</div>
        <div style={{color: '#fff', fontSize: 40, fontWeight: 700, letterSpacing: 8,
          marginTop: 18, textShadow: '0 4px 14px #000'}}>{cardSub}</div>
      </div>
    )}
    {line === last && (
      <div style={{position: 'absolute', top: 330, left: 60, right: 60, textAlign: 'center',
        color: '#FFC966', fontSize: 84, fontWeight: 900, letterSpacing: 6,
        textShadow: '0 6px 24px #000'}}>TAMAT</div>
    )}
  </div>
);
const Cam: React.FC<{line: number; p: number; children: React.ReactNode}> = ({line, p, children}) => {
  const push = line % 2 === 1;
  const s = push ? lerp(1.0, 1.13, easeIO(p)) : lerp(1.14, 1.0, easeIO(p));
  return <g transform={`translate(540 1080) scale(${s}) translate(-540 -1080)`}>{children}</g>;
};
const Vignette = () => (
  <g><defs><radialGradient id="vig" cx="50%" cy="46%" r="72%">
    <stop offset="62%" stopColor="rgba(0,0,0,0)" /><stop offset="100%" stopColor="rgba(0,0,0,0.62)" />
  </radialGradient></defs>
  <rect x="-400" y="-400" width="1880" height="2720" fill="url(#vig)" /></g>
);

/* Raka memegang kamera dua tangan di dada / di mata. Satu kamera saja. */
const RakaCam: React.FC<{x: number; frame: number; mode?: 'chest' | 'eye' | 'side' | 'lower';
  walkAmt?: number; walkPhase?: number; flash?: number; flip?: boolean; headTilt?: number; tremble?: number}> =
({x, frame, mode = 'chest', walkAmt = 0, walkPhase = 0, flash = 0, flip, headTilt = 0, tremble = 0}) => {
  const tr = tremble ? Math.sin(frame * 1.9) * 4 * tremble : 0;
  const pts = {
    chest: {near: {x: 150, y: 248 + tr}, far: {x: 18, y: 256 + tr}, cam: {x: x + 64, y: 1336 + tr}, rot: 0},
    eye: {near: {x: 142, y: 148 + tr}, far: {x: 24, y: 156 + tr}, cam: {x: x + 64, y: 1252 + tr}, rot: 0},
    side: {near: {x: 104, y: 338}, far: {x: 0, y: 340}, cam: {x: x + 104, y: 1406}, rot: 14},
    lower: {near: {x: 138, y: 306 + tr}, far: {x: 26, y: 314 + tr}, cam: {x: x + 62, y: 1382 + tr}, rot: -6},
  }[mode];
  const dir = flip ? -1 : 1;
  return (
    <g>
      <Figure kind="raka" x={x} groundY={GROUND} h={430} frame={frame} flip={flip}
        walkAmt={walkAmt} walkPhase={walkPhase} armNear="grip" armFar="grip"
        handNearPt={pts.near} handFarPt={mode === 'side' ? undefined : pts.far}
        headTilt={headTilt} lean={mode === 'eye' ? 0.4 : 0.15} />
      <AnalogCamera x={x + dir * (pts.cam.x - x)} y={pts.cam.y} s={0.78} flash={flash} rot={dir * pts.rot} />
      {mode !== 'side' && (<g>
        <Hand p={{x: x + dir * pts.far.x * 0.768, y: GROUND + (pts.far.y - 560) * 0.768}} angle={dir > 0 ? 0 : 180} mode="grip" s={0.82} />
        <Hand p={{x: x + dir * pts.near.x * 0.768, y: GROUND + (pts.near.y - 560) * 0.768}} angle={dir > 0 ? 0 : 180} mode="grip" s={0.88} />
      </g>)}
      {mode === 'side' && <Hand p={{x: x + dir * 128, y: 1408}} angle={dir > 0 ? 12 : 168} mode="grip" s={0.85} />}
    </g>
  );
};
const flashAt = (p: number, points: number[]) =>
  Math.max(0, ...points.map((q) => Math.max(0, 1 - Math.abs(p - q) * 14)));

/* ---------- MEMOTRET ---------- */
const MemotretScene: React.FC<{frame: number; line: number; p: number}> = ({frame, line, p}) => {
  const walkPh = frame * 0.085;
  const gang = (variant = 0) => (
    <g>
      <GangWall x={-30} frame={frame} s={0.92} />
      <GangWall x={1110} frame={frame} flip s={0.92} />
      <Ground road />
      <StreetLamp x={150} frame={frame} s={0.9} flicker={variant === 3 ? 0.5 : 0} /><ellipse cx="360" cy="1280" rx="330" ry="380" fill="url(#glow)" opacity="0.5" />
    </g>
  );
  switch (line) {
    case 0: return (<g>{gang()}<GangHouse x={640} frame={frame} s={0.75} lit={1} />
      <RakaCam x={300} frame={frame} mode="chest" /></g>);
    case 1: return (<g>{gang(1)}<House x={880} w={420} roof="flat" lit s={0.9} />
      <RakaCam x={lerp(220, 470, easeIO(p))} frame={frame} mode="side" walkAmt={0.95} walkPhase={walkPh} /></g>);
    case 2: return (<g>{gang()}<GangHouse x={620} frame={frame} s={0.82} lit={1} />
      <RakaCam x={270} frame={frame} mode="lower" headTilt={-5} /></g>);
    case 3: return (<g>{gang(1)}<GangHouse x={830} frame={frame} s={0.66} lit={0.85} />
      <Figure kind="minah" x={330} groundY={GROUND} h={424} frame={frame} armNear="open" armFar="free" headTilt={3} />
      <RakaCam x={680} frame={frame} mode="lower" flip /></g>);
    case 4: return (<g>{gang()}<House x={180} w={400} roof="flat" lit s={0.88} />
      <RakaCam x={430} frame={frame} mode="side" headTilt={6} />
      <Figure kind="minah" x={800} groundY={GROUND} h={424} frame={frame} flip armNear="free" armFar="free" /></g>);
    case 5: return (<g>{gang(2)}<GangHouse x={660} frame={frame} s={0.78} lit={1} />
      <RakaCam x={300} frame={frame} mode="eye" flash={flashAt(p, [0.18, 0.45, 0.72])} /></g>);
    case 6: return (<g><GangHouse x={540} frame={frame} s={1.02} lit={1.15} /><Ground road />
      <AnalogCamera x={250} y={1420} s={1.25} rot={-8} />
      <Fog frame={frame} y={1500} /></g>);
    case 7: return (<g>{gang(1)}<GangHouse x={800} frame={frame} s={0.72} lit={1} />
      <RakaCam x={380} frame={frame} mode="lower" headTilt={-8} />
      <Figure kind="raka" x={0} groundY={-4000} h={10} frame={frame} /></g>);
    case 8: return (<g><Darkroom frame={frame} photos={3} develop={0.35} />
      <RakaCam x={330} frame={frame} mode="side" walkAmt={0.7} walkPhase={walkPh} />
      <FilmRoll x={560} y={GROUND - 250} s={1.05} rot={10} /></g>);
    case 9: return (<g><Darkroom frame={frame} photos={5} develop={easeIO(p)} />
      <Figure kind="raka" x={300} groundY={GROUND} h={430} frame={frame} armNear="offer" armFar="free" headTilt={10} /></g>);
    case 10: return (<g><Darkroom frame={frame} photos={4} develop={1} />
      <Figure kind="raka" x={400} groundY={GROUND} h={446} frame={frame} armNear="open" armFar="grip"
        handNearPt={{x: 150, y: 220}} handFarPt={{x: 44, y: 300}} headTilt={8} />
      <PhotoPrint x={590} y={1260} s={0.58} rot={-6} variant="lit" /></g>);
    case 11: return (<g><Darkroom frame={frame} photos={2} develop={1} />
      <PhotoPrint x={540} y={1050} s={1.55} rot={-3} variant="raka" develop={easeIO(p)} /></g>);
    case 12: return (<g><Darkroom frame={frame} photos={3} develop={1} />
      <Figure kind="raka" x={380} groundY={GROUND} h={446} frame={frame} armNear="grip" armFar="grip"
        handNearPt={{x: 142, y: 262}} handFarPt={{x: 34, y: 270}} headTilt={6} />
      <PhotoPrint x={540} y={1280} s={0.66} rot={5 + Math.sin(frame * 1.7) * 2} variant="raka" /></g>);
    case 13: return (<g>{gang(3)}<GangHouse x={620} frame={frame} s={0.84} lit={1.5} />
      <RakaCam x={260} frame={frame} mode="lower" headTilt={-6} /></g>);
    case 14: return (<g>{gang(1)}<StreetLamp x={900} frame={frame} s={0.95} />
      <Figure kind="minah" x={360} groundY={GROUND} h={436} frame={frame} armNear="point" armFar="free" />
      <RakaCam x={720} frame={frame} mode="side" flip /></g>);
    case 15: return (<g>{gang()}<GangHouse x={850} frame={frame} s={0.67} lit={1.2} />
      <RakaCam x={420} frame={frame} mode="chest" headTilt={4} />
      <Figure kind="minah" x={140} groundY={GROUND} h={418} frame={frame} armNear="free" armFar="free" /></g>);
    case 16: return (<g>{gang(2)}<GangHouse x={700} frame={frame} s={0.76} lit={1.2} />
      <RakaCam x={lerp(200, 420, easeIO(p))} frame={frame} mode="side" walkAmt={0.95} walkPhase={walkPh} />
      <FilmRoll x={lerp(330, 550, easeIO(p))} y={GROUND - 210} s={0.95} rot={12} /></g>);
    case 17: return (<g>{gang()}<GangHouse x={660} frame={frame} s={0.8} lit={1.35} />
      <RakaCam x={300} frame={frame} mode="eye" /></g>);
    case 18: return (<g>{gang(3)}<GangHouse x={660} frame={frame} s={0.8} lit={p < 0.42 ? 1.35 : 0} />
      <RakaCam x={300} frame={frame} mode="eye" flash={flashAt(p, [0.4])} /></g>);
    case 19: return (<g>{gang(1)}<GangHouse x={760} frame={frame} s={0.74} lit={0} />
      <RakaCam x={380} frame={frame} mode="lower" headTilt={-4} /></g>);
    case 20: return (<g><Darkroom frame={frame} photos={2} develop={0.5} />
      <RakaCam x={360} frame={frame} mode="lower" tremble={1} headTilt={9} /></g>);
    case 21: return (<g><Darkroom frame={frame} photos={2} develop={1} />
      <PhotoPrint x={540} y={1080} s={1.35} rot={2} variant="empty" develop={easeIO(p)} /></g>);
    case 22: return (<g><Darkroom frame={frame} photos={3} develop={1} />
      <Figure kind="raka" x={400} groundY={GROUND} h={446} frame={frame} armNear="open" armFar="grip"
        handNearPt={{x: 156, y: 210}} handFarPt={{x: 40, y: 300}} headTilt={5} />
      <PhotoPrint x={580} y={1270} s={0.6} rot={-5} variant="empty" /></g>);
    case 23: return (<g><Darkroom frame={frame} photos={2} develop={1} />
      <PhotoPrint x={540} y={1040} s={1.6} rot={-2} variant={p < 0.45 ? 'empty' : 'figure'} develop={1} /></g>);
    case 24: return (<g>{gang(3)}<GangHouse x={600} frame={frame} s={0.85} lit={1.1} figureInWindow={easeIO(p)} />
      <AnalogCamera x={300} y={GROUND - 40} s={1.05} rot={18} />
      <Fog frame={frame} y={1480} /></g>);
    default: return (<g>{gang()}<GangHouse x={600} frame={frame} s={0.85} lit={1.1} figureInWindow={1} />
      <AnalogCamera x={300} y={GROUND - 40} s={1.05} rot={18} /></g>);
  }
};
export const MemotretRemake: React.FC = () => {
  const frame = useCurrentFrame();
  const {line, p} = lineAt(MEMOTRET_STARTS, frame);
  return (
    <AbsoluteFill style={{background: '#02030a'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <Sky frame={frame} magrib={line < 6 ? 1 : 0} />
        <Cam line={line} p={p}><MemotretScene frame={frame} line={line} p={p} /></Cam>
        <Fog frame={frame} /><Fireflies frame={frame} n={6} /><Vignette />
      </svg>
      <Chrome title="RUMAH MEMOTRET" line={line} last={25}
        cardTitle="MEMOTRET" cardSub="RUMAH YANG MEMOTRET PENGHUNINYA" />
      <Subtitle subs={MEMOTRET_SUBS} frame={frame} />
    </AbsoluteFill>
  );
};

/* ---------- LILIN ---------- */
const YuniSit: React.FC<{x?: number; frame: number; armNear?: 'lap' | 'open' | 'free' | 'point';
  headTilt?: number; handNearPt?: {x: number; y: number}}> =
({x = 400, frame, armNear = 'lap', headTilt = 6, handNearPt}) => (
  <SittingFigure kind="yuni" x={x} groundY={GROUND} h={468} frame={frame}
    armNear={armNear} armFar="lap" headTilt={headTilt} handNearPt={handNearPt} />
);
const LilinScene: React.FC<{frame: number; line: number; p: number}> = ({frame, line, p}) => {
  const walkPh = frame * 0.085;
  const village = (variant = 0) => (
    <g>
      <House x={220} w={430} roof="joglo" lit={variant === 1} s={0.92} />
      <House x={830} w={460} roof="tile" dark s={0.98} />
      <Tree x={560} frame={frame} s={0.8} banana={variant % 2 === 1} />
      <Fence x={-30} w={420} s={0.85} /><Ground />
    </g>
  );
  switch (line) {
    case 0: return (<g><Interior frame={frame} /><YuniSit frame={frame} />
      <BasinCandle x={640} y={GROUND - 6} frame={frame} s={1.44} flame={1} /></g>);
    case 1: return (<g><Interior frame={frame} /><YuniSit x={360} frame={frame} headTilt={8} />
      <BasinCandle x={620} y={GROUND - 6} frame={frame} s={1.52} flame={1} /></g>);
    case 2: return (<g>{village()}<MudPrints x={300} y={GROUND + 40} n={6} s={1.1} />
      <Figure kind="pakrt" x={880} groundY={GROUND} h={430} frame={frame} flip armNear="free" armFar="free" /></g>);
    case 3: return (<g><House x={620} w={640} roof="tile" dark s={1.12} /><Ground />
      <MudPrints x={240} y={GROUND - 260} n={5} s={1.5} />
      <MudPrints x={330} y={GROUND + 46} n={5} s={1.15} /></g>);
    case 4: return (<g><Interior frame={frame} />
      <Figure kind="darno" x={700} groundY={GROUND} h={436} frame={frame} flip armNear="point" armFar="free" />
      <YuniSit x={350} frame={frame} headTilt={-6} />
      <BasinCandle x={570} y={GROUND - 6} frame={frame} s={1.28} flame={1} /></g>);
    case 5: return (<g><Interior frame={frame} /><YuniSit x={420} frame={frame} headTilt={2} />
      <BasinCandle x={660} y={GROUND - 6} frame={frame} s={1.4} flame={1} />
      <Figure kind="darno" x={920} groundY={GROUND} h={430} frame={frame} flip armNear="free" armFar="free" /></g>);
    case 6: return (<g><Interior frame={frame} doorOpen={easeIO(p)} />
      <Figure kind="darno" x={lerp(560, 880, easeIO(p))} groundY={GROUND} h={436} frame={frame}
        walkAmt={0.9} walkPhase={walkPh} armNear="carry" armFar="swing" />
      <KainBundle x={lerp(660, 980, easeIO(p))} y={GROUND - 210} s={0.95} frame={frame} />
      <YuniSit x={320} frame={frame} headTilt={-4} />
      <BasinCandle x={540} y={GROUND - 6} frame={frame} s={1.22} flame={1} /></g>);
    case 7: return (<g>
      <path d="M-60 1580 L300 760 L520 1040 L760 640 L1140 1580 Z" fill="#0d1126" />
      <path d="M300 760 L520 1040 L760 640" stroke="rgba(255,214,130,0.35)" strokeWidth="4" fill="none" />
      <Ground />
      <Figure kind="darno" x={lerp(240, 520, easeIO(p))} groundY={GROUND} h={408} frame={frame}
        walkAmt={0.95} walkPhase={walkPh} armNear="carry" armFar="swing" lean={0.5} />
      <KainBundle x={lerp(340, 620, easeIO(p))} y={GROUND - 200} s={0.9} frame={frame} />
      <Tree x={120} frame={frame} s={0.85} banana /><Tree x={980} frame={frame} s={0.9} /></g>);
    case 8: return (<g>{village(1)}
      <Pig x={620} frame={frame} s={1.05} rub={1} />
      <MudPrints x={420} y={GROUND + 52} n={4} /></g>);
    case 9: return (<g>{village()}
      <Figure kind="pakrt" x={360} groundY={GROUND} h={448} frame={frame} armNear="point" armFar="grip"
        handFarPt={{x: 30, y: 300}} headTilt={-4} />
      <Torch x={390} y={GROUND - 250} frame={frame} s={1.05} />
      <Pig x={lerp(700, 900, easeIO(p))} frame={frame} s={0.95} run={p > 0.3 ? 1 : 0} /></g>);
    case 10: return (<g><Interior frame={frame} /><YuniSit x={380} frame={frame} headTilt={4} />
      <BasinCandle x={660} y={GROUND - 6} frame={frame} s={1.65} flame={1.7} /></g>);
    case 11: return (<g><Interior frame={frame} />
      <YuniSit x={420} frame={frame} armNear="open" headTilt={-3} handNearPt={{x: 128, y: 300}} />
      <BasinCandle x={680} y={GROUND - 6} frame={frame} s={1.46} flame={1.6} /></g>);
    case 12: return (<g><Interior frame={frame} />
      <YuniSit x={400} frame={frame} armNear="open" headTilt={10}
        handNearPt={{x: lerp(110, 172, easeIO(p)), y: lerp(380, 336, easeIO(p))}} />
      <BasinCandle x={650} y={GROUND - 6} frame={frame} s={1.56} flame={1.45} /></g>);
    case 13: return (<g>{village(1)}
      <Pig x={lerp(820, 300, easeIO(p))} frame={frame} s={1.0} flip run={1} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Figure kind={i === 1 ? 'pakrt' : 'darno'} x={lerp(980, 560, easeIO(p)) + i * 130}
            groundY={GROUND} h={424} frame={frame} flip walkAmt={1} walkPhase={walkPh + i}
            armNear="grip" armFar="swing" handNearPt={{x: 96, y: 300}} />
          <Torch x={lerp(950, 530, easeIO(p)) + i * 130} y={GROUND - 240} frame={frame} />
        </g>
      ))}</g>);
    case 14: return (<g><Interior frame={frame} />
      <YuniSit x={420} frame={frame} armNear="open" headTilt={12} handNearPt={{x: 118, y: 392}} />
      <BasinCandle x={660} y={GROUND - 6} frame={frame} s={1.49} flame={1.3} /></g>);
    case 15: return (<g><Interior frame={frame} />
      <YuniSit x={400} frame={frame} armNear="open" headTilt={9}
        handNearPt={{x: lerp(96, 176, Math.sin(Math.min(1, p * 1.4) * Math.PI * 0.62)), y: 344}} />
      <BasinCandle x={650} y={GROUND - 6} frame={frame} s={1.59} flame={lerp(0.85, 0.32, easeIO(p))} /></g>);
    case 16: return (<g><Interior frame={frame} />
      <BasinCandle x={540} y={GROUND - 30} frame={frame} s={2.44} flame={0.55} />
      <YuniSit x={190} frame={frame} headTilt={12} /></g>);
    case 17: return (<g><Interior frame={frame} /><YuniSit x={400} frame={frame} headTilt={6} />
      <BasinCandle x={650} y={GROUND - 6} frame={frame} s={1.56} flame={p < 0.35 ? 0.3 : 0} /></g>);
    case 18: return (<g><Interior frame={frame} />
      <YuniSit x={430} frame={frame} armNear="open" headTilt={-8} handNearPt={{x: 150, y: 250}} />
      <BasinCandle x={680} y={GROUND - 6} frame={frame} s={1.4} flame={0} /></g>);
    case 19: return (<g><Interior frame={frame} doorOpen={easeIO(p)} />
      <Figure kind="darno" x={900} groundY={GROUND} h={436} frame={frame} flip
        armNear="carry" armFar="free" lean={0.3} />
      <KainBundle x={790} y={GROUND - 215} s={1.0} frame={frame} />
      <YuniSit x={340} frame={frame} headTilt={-6} />
      <BasinCandle x={570} y={GROUND - 6} frame={frame} s={1.28} flame={0} /></g>);
    case 20: return (<g><Interior frame={frame} doorOpen={1} />
      <Figure kind="darno" x={820} groundY={GROUND} h={446} frame={frame} flip armNear="offer" armFar="carry" />
      <KainBundle x={660} y={GROUND - 230} s={1.12} frame={frame} />
      <YuniSit x={340} frame={frame} headTilt={-2} /></g>);
    case 21: return (<g><Interior frame={frame} />
      <YuniSit x={360} frame={frame} armNear="open" headTilt={14} handNearPt={{x: 150, y: 420}} />
      <KainBundle x={640} y={GROUND - 90} s={1.35} open={easeIO(p)} frame={frame} />
      <Figure kind="darno" x={910} groundY={GROUND} h={430} frame={frame} flip armNear="free" armFar="free" /></g>);
    case 22: return (<g><Interior frame={frame} lampOn={easeIO(p)} shadow="pig" shadowAmt={easeIO(p)} />
      <Figure kind="darno" x={560} groundY={GROUND} h={436} frame={frame} armNear="free" armFar="free" />
      <YuniSit x={300} frame={frame} headTilt={-4} />
      <BasinCandle x={500} y={GROUND - 6} frame={frame} s={1.16} flame={0} /></g>);
    case 23: return (<g><Interior frame={frame} lampOn={1} shadow="pig" />
      <YuniSit x={360} frame={frame} armNear="open" headTilt={-6} handNearPt={{x: 140, y: 280}} />
      <Figure kind="darno" x={640} groundY={GROUND} h={436} frame={frame} flip armNear="free" armFar="free" /></g>);
    case 24: return (<g><Interior frame={frame} shadow="pig" shadowAmt={0.45} />
      <YuniSit x={380} frame={frame} headTilt={8} />
      <BasinCandle x={640} y={GROUND - 6} frame={frame} s={1.49} flame={1} /></g>);
    default: return (<g><Interior frame={frame} shadow="pig" shadowAmt={0.6} />
      <YuniSit x={380} frame={frame} headTilt={8} />
      <BasinCandle x={640} y={GROUND - 6} frame={frame} s={1.49} flame={1} /></g>);
  }
};
export const LilinRemake: React.FC = () => {
  const frame = useCurrentFrame();
  const {line, p} = lineAt(LILIN_STARTS, frame);
  const interior = ![2, 3, 7, 8, 9, 13].includes(line);
  return (
    <AbsoluteFill style={{background: '#02030a'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {!interior && <Sky frame={frame} />}
        <Cam line={line} p={p}><LilinScene frame={frame} line={line} p={p} /></Cam>
        {!interior && <Fog frame={frame} />}
        <Fireflies frame={frame} n={interior ? 3 : 10} /><Vignette />
      </svg>
      <Chrome title="LILIN BABI" line={line} last={25}
        cardTitle="LILIN BABI" cardSub="LILIN YANG MENJAGA BABI" />
      <Subtitle subs={LILIN_SUBS} frame={frame} />
    </AbsoluteFill>
  );
};
export {INK};
