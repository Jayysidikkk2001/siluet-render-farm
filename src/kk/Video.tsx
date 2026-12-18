import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Figure, INK, lerp, clamp01, easeIO, ArmMode} from './rig';
import {Sky, Fog, Fireflies, Ground, Tree, Fence, Lantern, GROUND,
  Nisan, NisanRow, KambojaTree, Flower, Basket, Beranda, Dapur, Kamar,
  Selokan, BrickFence, Dupa, PetalsFall, BigHand, Tongkat} from './assets';
import {Sub, KUBURAN_SUBS, KAMBOJA_SUBS, KUBURAN_STARTS, KAMBOJA_STARTS} from './data';

const lineAt = (starts: Record<number, number>, frame: number) => {
  let line = 0;
  for (const k of Object.keys(starts)) if (frame >= starts[Number(k)]) line = Number(k);
  const start = starts[line];
  const next = starts[line + 1] ?? start + 180;
  return {line, p: clamp01((frame - start) / Math.max(1, next - start)), local: frame - start};
};

const wrap = (text: string, max = 30): string[] => {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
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
  const lines = wrap(sub.text.replace(/\n/g, ' '));
  const fs = lines.length > 2 ? 44 : 52;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, bottom: 64, textAlign: 'center',
      fontFamily: 'Arial, sans-serif'}}>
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
      color: '#fff', fontSize: title.length > 18 ? 26 : 34, fontWeight: 800, letterSpacing: title.length > 18 ? 3 : 6, textShadow: '0 3px 10px #000'}}>{title}</div>
    <div style={{position: 'absolute', top: 84, left: 44, color: 'rgba(255,255,255,0.55)',
      fontSize: 25, fontWeight: 700}}>@siluetmalamstories</div>
    {line === 0 && (
      <div style={{position: 'absolute', top: 288, left: 50, right: 50, textAlign: 'center'}}>
        <div style={{color: '#FFC966', fontSize: 84, fontWeight: 900, letterSpacing: 3,
          textShadow: '0 6px 24px #000'}}>{cardTitle}</div>
        <div style={{color: '#fff', fontSize: 38, fontWeight: 700, letterSpacing: 7,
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
  const cx = 540, cy = 1080;
  return <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>;
};

const Vignette = () => (
  <g>
    <defs>
      <radialGradient id="vig" cx="50%" cy="46%" r="72%">
        <stop offset="62%" stopColor="rgba(0,0,0,0)" />
        <stop offset="100%" stopColor="rgba(0,0,0,0.62)" />
      </radialGradient>
    </defs>
    <rect x="-400" y="-400" width="1880" height="2720" fill="url(#vig)" />
  </g>
);

/* ================= KUBURAN ================= */
const KuburanBg: React.FC<{frame: number; scroll?: number; variant?: number}> =
({frame, scroll = 0, variant = 0}) => (
  <g>
    <Tree x={variant % 2 ? 120 : 960} frame={frame} s={1.02} />
    <Tree x={variant % 2 ? 980 : 90} frame={frame} s={0.78} banana={variant % 3 === 2} />
    <NisanRow frame={frame} scroll={scroll + 200} y={GROUND - 128} s={0.44} />
    <Ground />
    <NisanRow frame={frame} scroll={scroll} y={GROUND + 44} s={0.66} names={variant === 1} />
  </g>
);

const KuburanScene: React.FC<{frame: number; line: number; p: number}> = ({frame, line, p}) => {
  const walkPh = frame * 0.085;
  const dadan = (x: number, armNear: ArmMode, o: Partial<React.ComponentProps<typeof Figure>> = {}) => (
    <Figure kind="dadan" x={x} groundY={GROUND} h={502} frame={frame}
      walkPhase={walkPh} armNear={armNear} armFar="swing" {...o} />
  );
  const ibu = (x: number, armNear: ArmMode, o: Partial<React.ComponentProps<typeof Figure>> = {}) => (
    <Figure kind="ibu" x={x} groundY={GROUND} h={486} frame={frame}
      walkPhase={walkPh} armNear={armNear} armFar="free" {...o} />
  );
  switch (line) {
    case 0: return (<g><KuburanBg frame={frame} />
      {dadan(360, 'point', {armFar: 'grip', headTilt: 2})}
      <Lantern x={402} y={GROUND - 248} frame={frame} s={1.0} />
      <Nisan x={800} s={1.06} /></g>);
    case 1: return (<g><KuburanBg frame={frame} scroll={frame * 6} variant={1} />
      {dadan(430, 'swing', {walkAmt: 0.95})}</g>);
    case 2: return (<g><KuburanBg frame={frame} scroll={frame * 7} variant={1} />
      {dadan(400, 'point', {walkAmt: 0.9, headTilt: 5})}</g>);
    case 3: return (<g><KuburanBg frame={frame} variant={2} />
      <Nisan x={760} s={1.0} name="KARMIN" /><Nisan x={990} s={0.82} name="SARTA" />
      {dadan(380, 'point', {headTilt: 6})}</g>);
    case 4: return (<g><Beranda x={540} frame={frame} s={0.94} /><Ground />
      {ibu(540, 'open')}
      {dadan(150, 'swing', {walkAmt: 0.9, h: 400})}</g>);
    case 5: return (<g><Beranda x={400} frame={frame} s={0.98} /><Ground />
      {ibu(400, 'point', {headTilt: -3})}
      {dadan(830, 'free', {flip: true, armFar: 'free'})}</g>);
    case 6: return (<g><Beranda x={700} frame={frame} s={0.98} /><Ground />
      {dadan(360, 'open', {armFar: 'open', headTilt: -5})}
      {ibu(760, 'free', {flip: true})}</g>);
    case 7: return (<g><Beranda x={430} frame={frame} s={1.0} /><Ground />
      {ibu(430, 'bite', {armFar: 'point'})}
      {dadan(840, 'free', {flip: true, armFar: 'free', headTilt: 4})}</g>);
    case 8: return (<g><Beranda x={620} frame={frame} s={0.92} lit={false} /><Ground />
      {dadan(lerp(420, 700, easeIO(p)), 'swing', {walkAmt: 0.95, headTilt: -7})}
      <Tree x={110} frame={frame} s={0.85} /></g>);
    case 9: return (<g><Beranda x={540} frame={frame} s={0.9} lit={false} /><Ground />
      <BigHand x={330} y={GROUND - 470} s={1.05} bend={0.12 + Math.sin(frame / 30 * 3) * 0.05} frame={frame} />
      {dadan(190, 'point', {h: 420})}</g>);
    case 10: return (<g><Beranda x={360} frame={frame} s={0.96} /><Ground />
      {dadan(360, 'pointdown', {armFar: 'open', headTilt: 9})}
      {ibu(790, 'open', {flip: true})}</g>);
    case 11: return (<g><Beranda x={700} frame={frame} s={0.96} /><Ground />
      {ibu(700, 'bite', {flip: true, armFar: 'point'})}
      {dadan(320, 'free', {armFar: 'free', headTilt: 6})}</g>);
    case 12: return (<g><Beranda x={540} frame={frame} s={0.92} /><Ground />
      {dadan(430, 'bite', {armFar: 'free', headTilt: 8})}
      <BigHand x={560} y={GROUND - 520} s={0.72} bend={0.55} tremble={0.6} frame={frame} /></g>);
    case 13: return (<g><Beranda x={540} frame={frame} s={0.88} /><Ground />
      <BigHand x={300} y={GROUND - 560} s={1.12} bend={0.92} frame={frame} />
      {dadan(170, 'pointdown', {h: 410, headTilt: 10})}</g>);
    case 14: return (<g><KuburanBg frame={frame} variant={2} />
      {dadan(380, 'point', {armFar: 'free', headTilt: 3})}
      <Fence x={760} w={340} s={0.95} /></g>);
    case 15: return (<g><KuburanBg frame={frame} variant={1} />
      {dadan(420, 'holdpoint', {armFar: 'grip', lean: -0.6, headTilt: 5})}</g>);
    case 16: return (<g><Beranda x={400} frame={frame} s={0.96} /><Ground />
      {ibu(400, 'point', {headTilt: 4})}
      {dadan(820, 'pointdown', {flip: true, armFar: 'free', headTilt: 10})}</g>);
    case 17: return (<g><KuburanBg frame={frame} scroll={frame * 6.5} variant={2} />
      {dadan(430, 'point', {walkAmt: 0.95, armFar: 'grip'})}
      <Lantern x={472} y={GROUND - 248} frame={frame} s={1.0} /></g>);
    case 18: return (<g><KuburanBg frame={frame} variant={1} />
      {dadan(350, 'point', {armFar: 'grip', lean: 0.4})}
      <Lantern x={392} y={GROUND - 248} frame={frame} s={1.0} />
      <Nisan x={810} s={1.12} fresh /></g>);
    case 19: return (<g><KuburanBg frame={frame} variant={2} />
      <Nisan x={730} s={1.18} fresh />
      {dadan(360, 'open', {armFar: 'grip', headTilt: 7})}
      <Lantern x={402} y={GROUND - 248} frame={frame} s={0.95} /></g>);
    case 20: return (<g><KuburanBg frame={frame} variant={1} />
      <Nisan x={760} s={1.14} fresh />
      <PetalsFall x={760} y={GROUND - 40} frame={frame} p={p} />
      {dadan(400, 'tabur', {armFar: 'grip', crouch: 0.55, headTilt: 12})}
      <Lantern x={442} y={GROUND - 180} frame={frame} s={0.95} /></g>);
    case 21: return (<g><KuburanBg frame={frame} variant={2} />
      <Nisan x={740} s={1.16} fresh />
      <PetalsFall x={740} y={GROUND - 40} frame={frame} p={1} n={12} />
      {dadan(380, 'free', {armFar: 'grip', crouch: 0.35, headTilt: 10})}
      <g opacity={1 - easeIO(p) * 0.72}><Lantern x={422} y={GROUND - 200} frame={frame} s={0.98} /></g></g>);
    case 22: return (<g><KuburanBg frame={frame} variant={1} />
      <Nisan x={700} s={1.34} fresh name={p > 0.45 ? 'DADAN' : undefined} />
      {dadan(300, 'free', {armFar: 'grip', lean: -0.8, headTilt: 2})}
      <g opacity={0.32}><Lantern x={342} y={GROUND - 248} frame={frame} s={0.95} /></g></g>);
    case 23: return (<g><KuburanBg frame={frame} variant={2} />
      <Nisan x={780} s={1.2} fresh name="DADAN" />
      {dadan(360, 'open', {armFar: 'open', lean: -1.1, headTilt: -4})}</g>);
    case 24: return (<g><KuburanBg frame={frame} variant={1} />
      <Nisan x={740} s={1.14} fresh name="DADAN" />
      <BigHand x={240} y={GROUND - 540} s={0.8} bend={0.04} frame={frame} />
      {dadan(210, 'point', {h: 400})}</g>);
    default: return (<g><KuburanBg frame={frame} variant={2} />
      <Nisan x={760} s={1.16} fresh name="DADAN" />
      {dadan(360, 'point', {armFar: 'grip'})}
      <Lantern x={402} y={GROUND - 248} frame={frame} s={1.0} /></g>);
  }
};

export const KuburanRemake: React.FC = () => {
  const frame = useCurrentFrame();
  const {line, p} = lineAt(KUBURAN_STARTS, frame);
  const dawn = line >= 24 ? 1 : 0;
  return (
    <AbsoluteFill style={{background: '#02030a'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <Sky frame={frame} magrib={line < 9 ? 1 : 0} dawn={dawn} />
        <Cam line={line} p={p}><KuburanScene frame={frame} line={line} p={p} /></Cam>
        <Fog frame={frame} />
        <Fireflies frame={frame} n={dawn ? 0 : 9} />
        <Vignette />
      </svg>
      <Chrome title="JANGAN MENUNJUK KUBURAN" line={line} last={25}
        cardTitle="JANGAN MENUNJUK" cardSub="KUBURAN" />
      <Subtitle subs={KUBURAN_SUBS} frame={frame} />
    </AbsoluteFill>
  );
};

/* ================= KAMBOJA ================= */
const KambojaBg: React.FC<{frame: number; variant?: number; lush?: number; treeX?: number}> =
({frame, variant = 0, lush = 1, treeX = 730}) => (
  <g>
    <BrickFence x={-60} w={620} s={0.9} />
    <KambojaTree x={treeX} frame={frame} s={0.94} lush={lush} />
    <NisanRow frame={frame} scroll={variant * 170 + 120} y={GROUND - 132} s={0.42} />
    <Ground />
    <Nisan x={variant % 2 ? 180 : 920} s={0.8} />
  </g>
);

const KambojaScene: React.FC<{frame: number; line: number; p: number}> = ({frame, line, p}) => {
  const walkPh = frame * 0.085;
  const wulan = (x: number, armNear: ArmMode, o: Partial<React.ComponentProps<typeof Figure>> = {}) => (
    <Figure kind="wulan" x={x} groundY={GROUND} h={496} frame={frame}
      walkPhase={walkPh} armNear={armNear} armFar="swing" {...o} />
  );
  const basketAt = (x: number, flowers: number, s = 1.08) => (
    <Basket x={x} y={GROUND - 132} s={s} flowers={flowers}
      swing={Math.sin(frame / 30 * 1.9) * 3} />
  );
  const darno = (x: number, arm: ArmMode = 'point', flip = false) => (
    <g>
      <Figure kind="darno" x={x} groundY={GROUND} h={482} frame={frame} flip={flip}
        walkPhase={walkPh} armNear={arm} armFar="grip" lean={0.55} headTilt={5} />
      <Tongkat x={flip ? x - 96 : x + 96} y={GROUND} s={1.02} />
    </g>
  );
  switch (line) {
    case 0: return (<g><KambojaBg frame={frame} />
      <Nisan x={730} s={1.02} />
      {wulan(360, 'carry', {armFar: 'free'})}{basketAt(472, 0)}</g>);
    case 1: return (<g><KambojaBg frame={frame} variant={1} treeX={800} />
      <Nisan x={800} s={0.96} />
      {wulan(lerp(180, 380, easeIO(p)), 'carry', {walkAmt: 0.95})}
      {basketAt(lerp(292, 492, easeIO(p)), 0)}</g>);
    case 2: return (<g><KambojaBg frame={frame} variant={2} />
      {wulan(420, 'carry', {armFar: 'free', headTilt: -2})}{basketAt(532, 0)}</g>);
    case 3: return (<g><KambojaBg frame={frame} variant={1} treeX={880} />
      {darno(360, 'point')}
      {wulan(800, 'carry', {flip: true, armFar: 'free'})}
      <Basket x={688} y={GROUND - 132} s={1.08} flowers={0} /></g>);
    case 4: return (<g><KambojaBg frame={frame} variant={2} />
      {wulan(400, 'open', {armFar: 'carry'})}{basketAt(300, 0)}
      {darno(830, 'free', true)}</g>);
    case 5: return (<g><KambojaBg frame={frame} treeX={700} />
      <Nisan x={700} s={1.05} />
      {wulan(430, 'reach', {armFar: 'carry', headTilt: -9, lean: 0.5})}
      {basketAt(330, 3)}</g>);
    case 6: return (<g><KambojaBg frame={frame} variant={1} />
      {wulan(430, 'carry', {armFar: 'free'})}{basketAt(542, 8)}
      <Nisan x={860} s={0.9} /></g>);
    case 7: return (<g><KambojaBg frame={frame} variant={2} treeX={900} />
      <Nisan x={720} s={1.0} />
      <PetalsFall x={720} y={GROUND - 40} frame={frame} p={p} n={12} />
      {wulan(420, 'tabur', {armFar: 'carry', crouch: 0.8, headTilt: 13})}
      {basketAt(320, 4)}</g>);
    case 8: return (<g><Dapur frame={frame} /><Ground />
      {wulan(620, 'free', {armFar: 'free'})}
      <Basket x={105} y={GROUND - 0.8 * 269 - 6} s={1.05} flowers={7} />
      {[0, 1, 2].map((i) => <Flower key={i} x={250 + i * 52} y={GROUND - 0.8 * 269 - 34} s={0.8} rot={i * 50} />)}</g>);
    case 9: return (<g><Dapur frame={frame} s={0.96} /><Ground />
      {wulan(560, 'open', {armFar: 'free', headTilt: -6})}
      <Basket x={105} y={GROUND - 0.8 * 269 - 6} s={1.12} flowers={9} /></g>);
    case 10: return (<g><Kamar frame={frame} /><Ground />
      {wulan(400, 'open', {armFar: 'free', headTilt: -8})}
      <Basket x={760} y={GROUND - 132} s={1.05} flowers={6} /></g>);
    case 11: return (<g><Beranda x={700} frame={frame} s={0.94} /><Ground />
      <Figure kind="sarmi" x={700} groundY={GROUND} h={488} frame={frame}
        walkPhase={walkPh} armNear="open" armFar="free" />
      {wulan(330, 'carry', {armFar: 'free'})}{basketAt(442, 7)}</g>);
    case 12: return (<g><Beranda x={380} frame={frame} s={0.94} /><Ground />
      {wulan(380, 'carry', {armFar: 'open'})}{basketAt(492, 7)}
      <Figure kind="sarmi" x={820} groundY={GROUND} h={488} frame={frame} flip
        walkPhase={walkPh} armNear="free" armFar="free" /></g>);
    case 13: return (<g><BrickFence x={-40} w={560} s={0.9} /><Tree x={950} frame={frame} s={0.85} />
      <Ground /><Selokan frame={frame} />
      {wulan(420, 'tabur', {armFar: 'carry', crouch: 0.45, headTilt: 11})}
      {basketAt(320, 2)}
      {[0, 1, 2, 3].map((i) => (
        <Flower key={i} x={560 + i * 130 + Math.sin(frame / 30 * 2 + i) * 8}
          y={GROUND + 130 + (i % 2) * 44} s={0.85} rot={frame + i * 60} />
      ))}</g>);
    case 14: return (<g><KambojaBg frame={frame} variant={1} />
      {wulan(400, 'open', {armFar: 'open', headTilt: 8, lean: -0.5})}
      <Basket x={640} y={GROUND - 132} s={1.3} flowers={11} /></g>);
    case 15: return (<g><KambojaBg frame={frame} variant={2} treeX={880} />
      {wulan(380, 'open', {armFar: 'free', headTilt: 5})}
      {darno(800, 'free', true)}
      <Basket x={520} y={GROUND - 132} s={1.1} flowers={11} /></g>);
    case 16: return (<g><KambojaBg frame={frame} variant={1} />
      {darno(380, 'point')}
      {wulan(810, 'carry', {flip: true, armFar: 'free'})}
      <Basket x={698} y={GROUND - 132} s={1.08} flowers={11} />
      <Dupa x={560} y={GROUND - 4} frame={frame} bend={0.25} s={0.9} /></g>);
    case 17: return (<g><KambojaBg frame={frame} variant={2} lush={1.5} />
      <Nisan x={730} s={1.02} />
      {wulan(lerp(220, 420, easeIO(p)), 'carry', {walkAmt: 0.95, armFar: 'grip'})}
      {basketAt(lerp(332, 532, easeIO(p)), 11)}
      <Dupa x={lerp(150, 350, easeIO(p))} y={GROUND - 250} frame={frame} bend={0.3} s={0.8} /></g>);
    case 18: return (<g><KambojaBg frame={frame} lush={1.4} />
      <Nisan x={740} s={1.08} />
      <PetalsFall x={740} y={GROUND - 40} frame={frame} p={p} n={12} />
      {wulan(430, 'tabur', {armFar: 'free', crouch: 0.8, headTilt: 13})}
      {basketAt(330, 3)}
      <Dupa x={620} y={GROUND - 6} frame={frame} bend={-0.85} s={1.0} /></g>);
    case 19: return (<g><KambojaBg frame={frame} variant={1} lush={1.4} />
      <Nisan x={760} s={1.1} />
      {wulan(440, 'pray', {armFar: 'pray', crouch: 0.65, headTilt: 14})}
      <Dupa x={630} y={GROUND - 6} frame={frame} bend={-0.7} s={1.0} /></g>);
    case 20: return (<g><KambojaBg frame={frame} variant={2} lush={1.4} />
      <Nisan x={780} s={1.06} />
      {wulan(430, 'touchbraid', {armFar: 'open', headTilt: -6, ribbon: false})}
      <Dupa x={640} y={GROUND - 6} frame={frame} bend={-0.4} thin={easeIO(p)} s={1.0} /></g>);
    case 21: return (<g><KambojaBg frame={frame} lush={1.5} />
      <Nisan x={680} s={1.3} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Flower key={i} x={560 + (i % 3) * 110} y={GROUND - 52 - Math.floor(i / 3) * 44} s={0.95} rot={i * 55} />
      ))}
      <g transform={`translate(680 ${GROUND - 150})`}>
        <path d="M0 0 L-52 44 L-14 52 L-30 96 L8 58 L44 92 L30 46 L72 36 L24 16 Z" fill="#c81e2b" />
        <circle cx="6" cy="22" r="15" fill="#e03040" />
      </g>
      {wulan(290, 'open', {armFar: 'free', ribbon: false, lean: -0.7})}</g>);
    case 22: return (<g><KambojaBg frame={frame} variant={1} lush={1.5} />
      {darno(380, 'point')}
      {wulan(810, 'free', {flip: true, armFar: 'free', ribbon: false, headTilt: 8})}
      <Nisan x={620} s={0.92} /></g>);
    case 23: return (<g><KambojaBg frame={frame} variant={2} lush={1.6} />
      <Nisan x={700} s={1.12} />
      {[0, 1, 2, 3].map((i) => <Flower key={i} x={610 + i * 62} y={GROUND - 56} s={0.9} rot={i * 60} />)}
      <g transform={`translate(700 ${GROUND - 142}) scale(0.85)`}>
        <path d="M0 0 L-52 44 L-14 52 L-30 96 L8 58 L44 92 L30 46 L72 36 L24 16 Z" fill="#c81e2b" />
        <circle cx="6" cy="22" r="15" fill="#e03040" />
      </g></g>);
    case 24: return (<g><BrickFence x={-40} w={600} s={0.9} /><KambojaTree x={930} frame={frame} s={0.8} lush={1.3} />
      <Ground />
      {wulan(lerp(300, 640, easeIO(p)), 'swing', {walkAmt: 0.95, ribbon: false, headTilt: 4})}</g>);
    case 25: return (<g><KambojaBg frame={frame} lush={1.9} />
      <Nisan x={730} s={1.04} />
      <Basket x={560} y={GROUND - 132} s={1.15} flowers={10} />
      <g transform={`translate(730 ${GROUND - 146}) scale(0.9)`}>
        <path d="M0 0 L-52 44 L-14 52 L-30 96 L8 58 L44 92 L30 46 L72 36 L24 16 Z" fill="#c81e2b" />
        <circle cx="6" cy="22" r="15" fill="#e03040" />
      </g></g>);
    default: return (<g><KambojaBg frame={frame} variant={1} lush={1.7} />
      <Nisan x={730} s={1.06} />
      {wulan(360, 'carry', {armFar: 'free', ribbon: false})}{basketAt(472, 0)}</g>);
  }
};

export const KambojaRemake: React.FC = () => {
  const frame = useCurrentFrame();
  const {line, p} = lineAt(KAMBOJA_STARTS, frame);
  const dawn = line <= 7 || line >= 24 ? 1 : 0;
  const magrib = line >= 17 && line <= 23 ? 1 : 0;
  return (
    <AbsoluteFill style={{background: '#02030a'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <Sky frame={frame} dawn={dawn} magrib={magrib} />
        <Cam line={line} p={p}><KambojaScene frame={frame} line={line} p={p} /></Cam>
        <Fog frame={frame} />
        <Fireflies frame={frame} n={line >= 10 && line <= 16 ? 7 : 3} />
        <Vignette />
      </svg>
      <Chrome title="JANGAN MEMETIK KAMBOJA" line={line} last={26}
        cardTitle="JANGAN MEMETIK" cardSub="KAMBOJA DI KUBURAN" />
      <Subtitle subs={KAMBOJA_SUBS} frame={frame} />
    </AbsoluteFill>
  );
};
export {INK};
