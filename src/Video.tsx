import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, EVENTS, STARTS} from './timing';
import {AmberRays, Dust, Fog, KelirGlow} from './atmosphere';
import {Deden} from './characters/Deden';
import {EmbahImas} from './characters/EmbahImas';
import {Basket, ContactShadow, FogBank, GroundLantern, TeaGardenSet, TeaShoots, TitleCard} from './sets';

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const ramp = (g: number, a: number, b: number, c: number, d: number) =>
  interpolate(g, [a, b, c, d], [0, 1, 1, 0], CL);

/* Overlay SVG untuk prop di tanah (keranjang/pucuk) — <g> butuh <svg>. */
const PropLayer: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    {children}
  </svg>
);

/* ---------------- OPENING: kartu judul + kebun teh sore ---------------- */
const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const show = interpolate(frame, [0, 24], [0, 1], CL);
  const push = interpolate(frame, [0, SCENES.opening.dur], [1, 1.1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <TeaGardenSet frame={frame} time="sore" fog={0.45} />
        <KelirGlow frame={frame} strength={0.55} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.2} />
        <ContactShadow x={480} opacity={0.5} />
        {/* Deden memetik di antara barisan, keranjang di punggung */}
        <Deden frame={frame} g={frame} x={480} basket={1} reachDown={0.6} />
        <GroundLantern frame={frame} x={660} scale={0.9} />
        <Dust frame={frame} />
        <Fog frame={frame} opacity={0.4} />
      </div>
      <TitleCard frame={frame} lines={['JANGAN BERSIUL', 'DI KEBUN TEH']} small="SILUET MALAM STORIES" show={show} />
    </AbsoluteFill>
  );
};

/* ---------------- S1: kebun teh sore — kabut turun dari lereng ---------------- */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  const push = interpolate(frame, [0, SCENES.s1.dur], [1, 1.12], CL);
  const fogUp = interpolate(frame, [0, SCENES.s1.dur], [0.45, 0.75], CL);
  const pan = interpolate(frame, [0, SCENES.s1.dur], [0, -40], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push}) translateX(${pan}px)`, transformOrigin: '50% 62%'}}>
        <TeaGardenSet frame={frame} time="sore" fog={fogUp} />
        <KelirGlow frame={frame} strength={0.5} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.18} />
        <ContactShadow x={500} opacity={0.5} />
        {/* Deden tetap memetik di barisan paling ujung, tidak menoleh */}
        <Deden frame={frame} g={g} x={500} basket={1} reachDown={0.65} />
        <GroundLantern frame={frame} x={680} scale={0.9} />
        <Dust frame={frame} />
        <Fog frame={frame} opacity={fogUp} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S2: ujung barisan — Embah melarang (baris 3-7) ---------------- */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const push = interpolate(frame, [0, SCENES.s2.dur], [1, 1.1], CL);
  // Deden masuk dari kanan, BERJALAN ke gubuk (920 -> 560) selama baris 3.
  // 360 px / 70 frame = 5,14 px/f; 2,16 langkah / 2,33 dtk = 0,93 langkah/dtk.
  const walkX = interpolate(g, [STARTS[2], STARTS[2] + 70], [920, 560], CL);
  const walkAmt = interpolate(g, [STARTS[2], STARTS[2] + 12, STARTS[2] + 58, STARTS[2] + 70], [0, 1, 1, 0], CL);
  const phase = (920 - walkX) / 53;
  const dedenIn = interpolate(g, [STARTS[2], STARTS[2] + 20], [0, 1], CL);
  const arrived = g >= STARTS[2] + 70;
  // zoom pelan ke dua karakter saat dialog larangan (baris 4-7)
  const zoom = interpolate(g, [STARTS[3], STARTS[3] + 60, STARTS[6] + 100], [1, 1.18, 1.18], CL);
  const point = ramp(g, STARTS[3] + 10, STARTS[3] + 30, STARTS[3] + 130, STARTS[3] + 160); // Embah menunjuk kabut (baris 4)
  const nodSmall = ramp(g, STARTS[3] + 40, STARTS[3] + 60, STARTS[3] + 100, STARTS[3] + 130); // Deden mengangguk kecil
  const smileDismiss = ramp(g, STARTS[4] + 10, STARTS[4] + 30, STARTS[4] + 80, STARTS[4] + 110); // Deden senyum meremehkan (baris 5)
  const shakeHead = ramp(g, STARTS[4] + 30, STARTS[4] + 50, STARTS[4] + 90, STARTS[4] + 120); // Embah menggeleng (baris 5)
  const countThree = interpolate(g, [STARTS[5] + 10, STARTS[5] + 90, STARTS[5] + 220, STARTS[5] + 260], [0, 1, 1, 0], CL); // Embah menghitung tiga (baris 6)
  const headDownListen = ramp(g, STARTS[5] + 20, STARTS[5] + 50, STARTS[5] + 200, STARTS[5] + 250); // Deden menunduk (baris 6)
  const touchProps = ramp(g, STARTS[6] + 10, STARTS[6] + 30, STARTS[6] + 110, STARTS[6] + 140); // Deden menyentuh 3 benda (baris 7)
  const nodOk = ramp(g, STARTS[6] + 60, STARTS[6] + 90, STARTS[6] + 130, STARTS[6] + 160); // Embah mengangguk (baris 7)
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <TeaGardenSet frame={frame} time="sore" fog={0.5} hut={1} />
        <KelirGlow frame={frame} strength={0.5} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.18} />
        <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '430px 1000px'}}>
          <ContactShadow x={300} opacity={0.5} />
          <ContactShadow x={walkX} opacity={0.5 * dedenIn} />
          {/* Embah di depan gubuk: tongkat + lentera di tangan */}
          <EmbahImas frame={frame} g={g} x={300} leanFwd={0.12} staff={1} lantern={1} point={point} headShake={shakeHead} countThree={countThree} headNod={nodOk} smile={nodOk * 0.4} />
          {/* Deden: masuk berjalan, lalu berdiri di depan Embah */}
          <div style={{opacity: dedenIn}}>
            <Deden frame={frame} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={phase} basket={1} headTurn={arrived ? nodSmall * 0.3 : 0} headDown={headDownListen * 0.35} smile={smileDismiss} reachDown={touchProps * 0.5} offer={touchProps * 0.5} />
          </div>
          <Fog frame={frame} opacity={0.45} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S3: barisan teh, kabut turun — siulan dibalas (baris 8-11) ---------------- */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  const push = interpolate(frame, [0, SCENES.s3.dur], [1, 1.12], CL);
  const whistle = ramp(g, EVENTS.whistle_deden, EVENTS.whistle_deden + 15, EVENTS.whistle_deden + 40, EVENTS.whistle_deden + 60); // Deden bersiul (baris 8)
  const freeze = interpolate(g, [STARTS[8] + 10, STARTS[8] + 30], [0, 0.6], CL); // berhenti mendadak (baris 9)
  const headTurnSharp = ramp(g, STARTS[9] + 5, STARTS[9] + 15, STARTS[9] + 60, STARTS[9] + 90); // menoleh tajam ke kabut (baris 10)
  const lampFlick = interpolate(g, [STARTS[10] + 20, STARTS[10] + 50], [0, 0.3], CL); // lentera berkedip pelan (baris 11)
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <TeaGardenSet frame={frame} time="malam" fog={0.7} />
        <KelirGlow frame={frame} strength={0.4} />
        <ContactShadow x={540} opacity={0.55} />
        {/* keranjang di tanah samping Deden saat memetik */}
        <PropLayer>
          <Basket x={870} y={1470} />
        </PropLayer>
        <GroundLantern frame={frame} x={380} scale={0.95} dim={lampFlick} />
        <Deden frame={frame} g={g} x={540} reachDown={0.6 * (1 - freeze)} whistle={whistle} freeze={freeze} headTurn={headTurnSharp * 0.5} headUp={whistle * 0.3} />
        <FogBank frame={frame} x={540} y={1150} w={760} h={340} opacity={0.55} />
        <Fog frame={frame} opacity={0.55} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S4: kabut tebal — mimikri + nama (baris 12-16) ---------------- */
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  const push = interpolate(frame, [0, SCENES.s4.dur], [1, 1.1], CL);
  const smileDefy = ramp(g, STARTS[11] + 10, STARTS[11] + 30, STARTS[11] + 80, STARTS[11] + 110); // senyum menantang (baris 12)
  const whistleNew = ramp(g, EVENTS.whistle_new, EVENTS.whistle_new + 15, EVENTS.whistle_new + 45, EVENTS.whistle_new + 65); // bersiul nada baru (baris 13)
  const freezeTotal = interpolate(g, [STARTS[13] + 5, STARTS[13] + 20], [0, 1], CL); // membeku (baris 14)
  const fogVibrate = ramp(g, STARTS[13] + 10, STARTS[13] + 30, STARTS[13] + 130, STARTS[13] + 170); // kabut bergetar (baris 14)
  const tremble = interpolate(g, [STARTS[14], STARTS[14] + 30, STARTS[15], STARTS[15] + 40], [0, 0.6, 0.6, 0.3], CL); // gemetar (baris 15-16)
  const earCover = ramp(g, STARTS[15] + 20, STARTS[15] + 40, STARTS[15] + 100, STARTS[15] + 140); // menutup telinga sebelah (baris 16)
  const fogSwirl = ramp(g, EVENTS.whistle_swirl, EVENTS.whistle_swirl + 20, EVENTS.whistle_swirl + 80, EVENTS.whistle_swirl + 120); // siulan berputar (baris 16)
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <TeaGardenSet frame={frame} time="malam" fog={0.85} />
        <KelirGlow frame={frame} strength={0.4} />
        <ContactShadow x={540} opacity={0.55} />
        <PropLayer>
          <Basket x={870} y={1470} />
        </PropLayer>
        <Deden frame={frame} g={g} x={540} lantern={1} smile={smileDefy} headUp={smileDefy * 0.3 + whistleNew * 0.2} whistle={whistleNew} freeze={freezeTotal} tremble={tremble} earCover={earCover} />
        <FogBank frame={frame} x={540} y={1050} w={820} h={360} opacity={0.7 + fogSwirl * 0.15} vibrate={fogVibrate} />
        <Fog frame={frame} opacity={0.6} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S5: klimaks ritual (baris 17-21) ---------------- */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s5.from + frame;
  const push = interpolate(frame, [0, SCENES.s5.dur], [1, 1.1], CL);
  // Lentera berkedip (baris 17) lalu menyala stabil lagi (baris 19-20)
  const lampDim = ramp(g, STARTS[16] + 10, STARTS[16] + 30, STARTS[16] + 90, STARTS[16] + 130) * 0.5 * (1 - interpolate(g, [STARTS[18], STARTS[18] + 40], [0, 1], CL));
  const lookBasket = ramp(g, STARTS[17] + 10, STARTS[17] + 30, STARTS[17] + 90, STARTS[17] + 120); // menatap keranjang (baris 18)
  // Keranjang dibalikkan (baris 19, EVENTS.basket_flip): flip 0->1 dalam 25 frame
  const flip = interpolate(g, [EVENTS.basket_flip, EVENTS.basket_flip + 25], [0, 1], CL);
  const reachFlip = ramp(g, STARTS[18] + 5, STARTS[18] + 25, STARTS[18] + 60, STARTS[18] + 90); // tangan membalikkan keranjang
  const shootsDown = interpolate(g, [EVENTS.basket_flip + 25, EVENTS.basket_flip + 50], [0, 1], CL); // pucuk ditaruh di tanah
  // Lentera diangkat tinggi + berjalan pulang (baris 20): 560 -> 320, 240 px / 70 f
  const holdUp = interpolate(g, [STARTS[19] + 5, STARTS[19] + 25], [0, 1], CL);
  const walkX = interpolate(g, [EVENTS.steps_home, EVENTS.steps_home + 70], [560, 320], CL);
  const walkAmt = interpolate(g, [EVENTS.steps_home, EVENTS.steps_home + 12, EVENTS.steps_home + 58, EVENTS.steps_home + 70], [0, 1, 1, 0], CL);
  const phase = (560 - walkX) / 53;
  const walking = g >= EVENTS.steps_home;
  const fogRetreat = interpolate(g, [STARTS[19] + 30, STARTS[19] + 90], [0.95, 0.6], CL); // kabut mundur dari cahaya
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <TeaGardenSet frame={frame} time="malam" fog={fogRetreat} />
        <KelirGlow frame={frame} strength={0.5} />
        <ContactShadow x={walking ? walkX : 540} opacity={0.55} />
        <PropLayer>
          <Basket x={870} y={1470} flip={flip} />
          <TeaShoots x={780} y={1500} scale={1.1} opacity={shootsDown} />
        </PropLayer>
        <Deden frame={frame} g={g} x={walking ? walkX : 540} flip={walking} walkAmt={walkAmt} walkPhase={phase} lantern={1} lampDim={lampDim} headDown={lookBasket * 0.4} reachDown={reachFlip} holdUp={holdUp} tremble={interpolate(g, [STARTS[16], STARTS[16] + 20, STARTS[17], STARTS[17] + 20], [0.4, 0.4, 0.4, 0], CL)} />
        <FogBank frame={frame} x={540} y={1100} w={860} h={380} opacity={fogRetreat * 0.7} />
        <Fog frame={frame} opacity={0.65} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S6: pagi + twist melingkar (baris 22-25) ---------------- */
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const push = interpolate(frame, [0, SCENES.s6.dur], [1, 1.08], CL);
  // Deden kembali pagi hari, berjalan ke keranjang (900 -> 620), lalu berhenti
  const walkX = interpolate(g, [STARTS[21], STARTS[21] + 70], [900, 660], CL);
  const walkAmt = interpolate(g, [STARTS[21], STARTS[21] + 12, STARTS[21] + 58, STARTS[21] + 70], [0, 1, 1, 0], CL);
  const phase = (900 - walkX) / 53;
  const stopped = g >= STARTS[21] + 70;
  const crouch = interpolate(g, [STARTS[22] + 10, STARTS[22] + 40], [0, 1], CL); // berjongkok menatap tanah kosong (baris 23)
  const embahSmile = ramp(g, STARTS[23] + 10, STARTS[23] + 40, STARTS[23] + 120, STARTS[23] + 160); // senyum getir + angguk (baris 24)
  const dedenDown = ramp(g, STARTS[23] + 20, STARTS[23] + 50, STARTS[23] + 120, STARTS[23] + 150); // Deden menunduk (baris 24)
  // SHOT AWAL DIULANG (baris 25): pemetik baru siluet jauh di barisan seberang
  // (baris jauh: ground lebih tinggi + lebih kecil). Adegan pagi memudar
  // saat shot lebar ini masuk (crossfade 30 frame).
  const pickerIn = interpolate(g, [STARTS[24], STARTS[24] + 30], [0, 1], CL);
  const morningOut = interpolate(g, [STARTS[24], STARTS[24] + 30], [1, 0], CL);
  const pickerWhistle = ramp(g, EVENTS.whistle_picker25, EVENTS.whistle_picker25 + 15, EVENTS.whistle_picker25 + 40, EVENTS.whistle_picker25 + 60);
  const fogAnswer = ramp(g, EVENTS.whistle_reply25, EVENTS.whistle_reply25 + 20, EVENTS.whistle_reply25 + 80, EVENTS.whistle_reply25 + 120);
  const cardIn = interpolate(g, [EVENTS.endcard, EVENTS.endcard + 60], [0, 1], CL); // kartu penutup mulai muncul
  const time: 'pagi' | 'siang' = g >= STARTS[24] ? 'siang' : 'pagi';
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <TeaGardenSet frame={frame} time={time} fog={0.4} hut={1} />
        <KelirGlow frame={frame} strength={0.3} />
        <ContactShadow x={300} opacity={0.5 * morningOut} />
        <ContactShadow x={walkX} opacity={0.5 * morningOut} />
        <div style={{opacity: morningOut}}>
          {/* keranjang tegak lagi + PENUH pucuk teh (baris 22); tempat pucuk tawaran kosong */}
          <PropLayer>
            <Basket x={640} y={1470} full={1} />
          </PropLayer>
          {/* Embah di depan gubuk pagi */}
          <EmbahImas frame={frame} g={g} x={300} leanFwd={0.12} staff={1} smile={embahSmile * 0.7} headNod={embahSmile * 0.6} headTurn={0.3} />
          {/* Deden pagi: berjalan, berhenti, berjongkok (pose crouch selalu
              aktif, crouchAmt yang meramp — tanpa pop saat ganti pose) */}
          <Deden frame={frame} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={phase} pose="crouch" crouchAmt={crouch} headDown={stopped ? 0.3 + dedenDown * 0.3 : 0} />
        </div>
        {/* pemetik baru siluet jauh (baris 25) */}
        <div style={{opacity: pickerIn}}>
          <Deden frame={frame} g={g} x={820} ground={1200} width={170} basket={1} reachDown={0.6} whistle={pickerWhistle} />
        </div>
        <FogBank frame={frame} x={780} y={1100} w={600} h={300} opacity={0.4 + fogAnswer * 0.25} vibrate={fogAnswer * 0.5} />
        <Fog frame={frame} opacity={0.35} />
      </div>
      <TitleCard frame={frame} lines={['SATU VIDEO,', 'SATU LARANGAN.']} small="SILUET MALAM STORIES" show={cardIn} />
    </AbsoluteFill>
  );
};

/* ---------------- CLOSING: kartu penutup ---------------- */
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const show = interpolate(frame, [0, 20], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <TeaGardenSet frame={frame} time="malam" fog={0.6} />
      <KelirGlow frame={frame} strength={0.7} />
      <AmberRays frame={frame} x={50} y={8} opacity={0.22} />
      <GroundLantern frame={frame} x={820} scale={0.7} />
      <Dust frame={frame} />
      <TitleCard frame={frame} lines={['SATU VIDEO,', 'SATU LARANGAN.']} small="SILUET MALAM STORIES" show={show} />
      <Fog frame={frame} opacity={0.5} />
    </AbsoluteFill>
  );
};

/* ---------------- subtitle (pola Tumbal) ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
        JANGAN BERSIUL DI KEBUN TEH
      </div>
      {SUBS.map((sub, i) => {
        const local = frame - sub.from;
        if (local < 0 || local >= sub.duration) return null;
        const opacity = Math.min(
          interpolate(local, [0, 6], [0, 1], CL),
          interpolate(local, [sub.duration - 6, sub.duration], [1, 0], CL)
        );
        const isNarration = sub.speaker === 'NARATOR';
        return (
          <div key={i} style={{position: 'absolute', bottom: 200, left: 60, right: 60, textAlign: 'center', opacity}}>
            <div style={{display: 'inline-block', background: 'rgba(0,0,0,0.52)', borderRadius: 18, padding: '12px 26px 16px', maxWidth: '100%'}}>
              <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 32, color: '#FFD600', letterSpacing: 4, textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.95)', marginBottom: 8}}>{sub.speaker}</div>
              <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 52, lineHeight: 1.25, color: isNarration ? 'white' : '#FFD600', textShadow: '0 3px 0 #000, 0 0 18px rgba(0,0,0,0.95)'}}>{sub.text}</div>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 30, top: 118, fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: 24, letterSpacing: 2, color: 'rgba(255,255,255,0.45)', textShadow: '0 1px 0 #000'}}>
        @siluetmalamstories
      </div>
    </>
  );
};

export const BersiulKebunTehVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <Sequence from={SCENES.opening.from} durationInFrames={SCENES.opening.dur}><Opening /></Sequence>
      <Sequence from={SCENES.s1.from} durationInFrames={SCENES.s1.dur}><Scene1 /></Sequence>
      <Sequence from={SCENES.s2.from} durationInFrames={SCENES.s2.dur}><Scene2 /></Sequence>
      <Sequence from={SCENES.s3.from} durationInFrames={SCENES.s3.dur}><Scene3 /></Sequence>
      <Sequence from={SCENES.s4.from} durationInFrames={SCENES.s4.dur}><Scene4 /></Sequence>
      <Sequence from={SCENES.s5.from} durationInFrames={SCENES.s5.dur}><Scene5 /></Sequence>
      <Sequence from={SCENES.s6.from} durationInFrames={SCENES.s6.dur}><Scene6 /></Sequence>
      <Sequence from={SCENES.closing.from} durationInFrames={SCENES.closing.dur}><Closing /></Sequence>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 82% 60% at 50% 44%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.36) 74%, rgba(0,0,0,0.72) 100%)', pointerEvents: 'none'}} />
      <Subtitles />
      <Audio src={staticFile('assets/mix.wav')} volume={1} />
    </AbsoluteFill>
  );
};
