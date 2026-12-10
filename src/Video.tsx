import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, EVENTS, STARTS} from './timing';
import {AmberRays, Dust, Fog, KelirGlow} from './atmosphere';
import {Bagas} from './characters/Bagas';
import {MbahWiryo} from './characters/MbahWiryo';
import {ContactShadow, EmberSeng, FogBank, GroundLantern, TitleCard, WellSet, WellWater} from './sets';

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const ramp = (g: number, a: number, b: number, c: number, d: number) =>
  interpolate(g, [a, b, c, d], [0, 1, 1, 0], CL);

/* Overlay SVG untuk prop di tanah — <g> butuh <svg>. */
const PropLayer: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    {children}
  </svg>
);

/* ---------------- OPENING: kartu judul + sumur magrib (baris 1) ---------------- */
const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const g = frame;
  const show = interpolate(frame, [0, 24], [0, 1], CL);
  const push = interpolate(frame, [0, SCENES.opening.dur], [1, 1.1], CL);
  // Timba naik SENDIRI sebelum tangan Bagas menarik (baris 1).
  const bucketPos = interpolate(g, [STARTS[0] + 10, STARTS[0] + 130], [0.05, 0.55], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <WellSet frame={frame} time="magrib" fog={0.45} bucketPos={bucketPos} bucketFree={0.6} ropeSway={0.3} />
        <KelirGlow frame={frame} strength={0.55} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.2} />
        <ContactShadow x={480} opacity={0.5} />
        {/* Bagas menimba di sumur; tali di genggaman (R64: tali lewat tangan) */}
        <Bagas frame={frame} g={g} x={330} pullRope={0.9} rope={1} />
        <PropLayer>
          <EmberSeng x={860} y={1460} full={0} />
        </PropLayer>
        <Dust frame={frame} />
        <Fog frame={frame} opacity={0.4} />
      </div>
      <TitleCard frame={frame} lines={['JANGAN MENIMBA', 'DI SUMUR TUA']} small="SILUET MALAM STORIES" show={show} />
    </AbsoluteFill>
  );
};

/* ---------------- S1: sumur magrib — menatap air di timba (baris 2) ---------------- */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  const push = interpolate(frame, [0, SCENES.s1.dur], [1, 1.12], CL);
  const headDown = ramp(g, STARTS[1] + 20, STARTS[1] + 50, STARTS[1] + 110, STARTS[1] + 140); // menunduk menatap air
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <WellSet frame={frame} time="magrib" fog={0.5} bucketPos={0.6} />
        <KelirGlow frame={frame} strength={0.5} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.18} />
        <ContactShadow x={480} opacity={0.5} />
        <Bagas frame={frame} g={g} x={330} pullRope={0.7} rope={1} headDown={headDown * 0.5} freeze={headDown * 0.5} />
        <PropLayer>
          <EmberSeng x={860} y={1460} full={0} />
        </PropLayer>
        <Dust frame={frame} />
        <Fog frame={frame} opacity={0.45} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S2: pagar — Mbah melarang (baris 3-7) ---------------- */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const push = interpolate(frame, [0, SCENES.s2.dur], [1, 1.1], CL);
  // Bagas masuk dari kanan, BERJALAN ke pagar (950 -> 600) selama baris 3.
  const walkX = interpolate(g, [STARTS[2], STARTS[2] + 70], [950, 600], CL);
  const walkAmt = interpolate(g, [STARTS[2], STARTS[2] + 12, STARTS[2] + 58, STARTS[2] + 70], [0, 1, 1, 0], CL);
  const phase = (950 - walkX) / 53;
  const bagasIn = interpolate(g, [STARTS[2], STARTS[2] + 20], [0, 1], CL);
  const arrived = g >= STARTS[2] + 70;
  const zoom = interpolate(g, [STARTS[3], STARTS[3] + 60, STARTS[6] + 100], [1, 1.18, 1.18], CL);
  const point = ramp(g, STARTS[3] + 10, STARTS[3] + 30, STARTS[3] + 130, STARTS[3] + 160); // Mbah menunjuk sumur (baris 4)
  const nodSmall = ramp(g, STARTS[3] + 40, STARTS[3] + 60, STARTS[3] + 100, STARTS[3] + 130); // Bagas mengangguk kecil
  const smileDismiss = ramp(g, STARTS[4] + 10, STARTS[4] + 30, STARTS[4] + 80, STARTS[4] + 110); // Bagas senyum meremehkan (baris 5)
  const shakeHead = ramp(g, STARTS[4] + 30, STARTS[4] + 50, STARTS[4] + 90, STARTS[4] + 120); // Mbah menggeleng (baris 5)
  const countThree = interpolate(g, [STARTS[5] + 10, STARTS[5] + 90, STARTS[5] + 220, STARTS[5] + 260], [0, 1, 1, 0], CL); // Mbah menghitung tiga (baris 6)
  const headDownListen = ramp(g, STARTS[5] + 20, STARTS[5] + 50, STARTS[5] + 200, STARTS[5] + 250); // Bagas menunduk (baris 6)
  const touchProps = ramp(g, STARTS[6] + 10, STARTS[6] + 30, STARTS[6] + 110, STARTS[6] + 140); // Bagas menyentuh 3 benda (baris 7)
  const nodOk = ramp(g, STARTS[6] + 60, STARTS[6] + 90, STARTS[6] + 130, STARTS[6] + 160); // Mbah mengangguk (baris 7)
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <WellSet frame={frame} time="magrib" fog={0.5} bucketPos={0.55} />
        <KelirGlow frame={frame} strength={0.5} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.18} />
        <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '430px 1000px'}}>
          <ContactShadow x={300} opacity={0.5} />
          <ContactShadow x={walkX} opacity={0.5 * bagasIn} />
          <PropLayer>
            <EmberSeng x={900} y={1460} full={0} />
          </PropLayer>
          {/* Mbah di pagar: tongkat + lentera di tangan */}
          <MbahWiryo frame={frame} g={g} x={180} leanFwd={0.12} staff={1} lantern={1} point={point} headShake={shakeHead} countThree={countThree} headNod={nodOk} smile={nodOk * 0.4} />
          {/* Bagas: masuk berjalan, lalu berdiri menghadap Mbah (timba di tangan) */}
          <div style={{opacity: bagasIn}}>
            <Bagas frame={frame} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={phase} bucket={arrived ? 1 : 0} headTurn={arrived ? nodSmall * 0.3 : 0} headDown={headDownListen * 0.35} smile={smileDismiss} reachDown={touchProps * 0.5} />
          </div>
          <Fog frame={frame} opacity={0.45} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S3: sumur malam — wajah muncul di air (baris 8-11) ---------------- */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  const push = interpolate(frame, [0, SCENES.s3.dur], [1, 1.12], CL);
  // Bagas menurunkan timba (baris 8): bucketPos 0.6 -> 0.1
  const bucketPos = interpolate(g, [STARTS[7], STARTS[7] + 120], [0.6, 0.1], CL);
  const faceIn = interpolate(g, [STARTS[8] + 10, STARTS[8] + 50], [0, 0.8], CL); // wajah muncul (baris 9)
  const freeze = interpolate(g, [STARTS[8] + 10, STARTS[8] + 30], [0, 1], CL); // membeku (baris 9-10)
  const ripple = ramp(g, STARTS[9] + 5, STARTS[9] + 20, STARTS[9] + 110, STARTS[9] + 140); // air beriak (baris 10)
  const stepBack = interpolate(g, [STARTS[10] + 10, STARTS[10] + 40], [0, 1], CL); // mundur selangkah (baris 11)
  const ropeSway = interpolate(g, [STARTS[10] + 10, STARTS[10] + 50], [0, 0.7], CL); // tali mengendur sendiri (baris 11)
  // Close-up permukaan air masuk saat baris 9 (crossfade 30 frame).
  const closeIn = interpolate(g, [STARTS[8] + 5, STARTS[8] + 35], [0, 1], CL);
  const wideOut = interpolate(g, [STARTS[8] + 5, STARTS[8] + 35], [1, 0], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <div style={{opacity: wideOut}}>
          <WellSet frame={frame} time="malam" fog={0.7} bucketPos={bucketPos} face={faceIn * 0.7} ripple={ripple} ropeSway={ropeSway} />
          <KelirGlow frame={frame} strength={0.4} />
          <ContactShadow x={480} opacity={0.55} />
          <Bagas frame={frame} g={g} x={330} pullRope={0.9 * (1 - freeze)} rope={1} freeze={freeze} stepBack={stepBack} headDown={freeze * 0.4} tremble={ripple * 0.3} />
          <FogBank frame={frame} x={540} y={1150} w={760} h={340} opacity={0.55} />
          <Fog frame={frame} opacity={0.55} />
        </div>
        {/* close-up permukaan air: wajah samar menatap ke atas */}
        <div style={{opacity: closeIn}}>
          <div style={{position: 'absolute', inset: 0, background: '#04060e'}} />
          <WellWater frame={frame} x={540} y={1080} rx={440} ry={300} face={faceIn} ripple={ripple} lampGlow={0.8} />
          <Bagas frame={frame} g={g} x={380} ground={880} width={260} freeze={1} headDown={0.5} />
          <Fog frame={frame} opacity={0.4} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S4: sumur malam — tali ditarik dari bawah (baris 12-16) ---------------- */
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  const push = interpolate(frame, [0, SCENES.s4.dur], [1, 1.1], CL);
  const headTurnSharp = ramp(g, STARTS[11] + 5, STARTS[11] + 15, STARTS[11] + 60, STARTS[11] + 90); // menoleh tajam (baris 12)
  const ropeTight = ramp(g, STARTS[12] + 10, STARTS[12] + 30, STARTS[12] + 100, STARTS[12] + 130); // tali menegang sendiri (baris 13)
  const tremble = interpolate(g, [STARTS[13], STARTS[13] + 30, STARTS[14], STARTS[14] + 40], [0, 0.6, 0.6, 0.3], CL); // gemetar (baris 14)
  const jawSet = interpolate(g, [STARTS[14] + 10, STARTS[14] + 30], [0, 1], CL); // rahang mengeras (baris 15)
  const freezeTotal = interpolate(g, [STARTS[15] + 5, STARTS[15] + 20], [0, 1], CL); // berdiri kaku (baris 16)
  const faceSmile = interpolate(g, [STARTS[15] + 10, STARTS[15] + 50], [0, 0.8], CL); // wajah di air tersenyum (baris 16)
  const bucketPos = interpolate(g, [STARTS[15] + 10, STARTS[15] + 130], [0.1, 0.7], CL); // timba naik sendiri (baris 16)
  const ripple = ramp(g, STARTS[13] + 5, STARTS[13] + 20, STARTS[13] + 110, STARTS[13] + 140); // air beriak (baris 14)
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <WellSet frame={frame} time="malam" fog={0.85} bucketPos={bucketPos} bucketFree={0.7} face={faceSmile} faceSmile={faceSmile} ripple={ripple} ropeSway={ropeTight * 0.8} />
        <KelirGlow frame={frame} strength={0.4} />
        <ContactShadow x={480} opacity={0.55} />
        <PropLayer>
          <EmberSeng x={860} y={1460} full={0} />
        </PropLayer>
        <Bagas frame={frame} g={g} x={330} rope={1} grip={jawSet} jawSet={jawSet} freeze={freezeTotal} headTurn={headTurnSharp * 0.5} tremble={tremble} pullRope={0.9 * (1 - freezeTotal)} />
        <FogBank frame={frame} x={540} y={1050} w={820} h={360} opacity={0.7} vibrate={ripple * 0.5} />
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
  // Lampu minyak hampir padam (baris 17) lalu menyala lagi (baris 19-20)
  const lampDim = ramp(g, STARTS[16] + 10, STARTS[16] + 30, STARTS[16] + 90, STARTS[16] + 130) * 0.5 * (1 - interpolate(g, [STARTS[18], STARTS[18] + 40], [0, 1], CL));
  const pullBoth = interpolate(g, [STARTS[17] + 5, STARTS[17] + 25, STARTS[18] + 60, STARTS[18] + 90], [0, 1, 1, 0], CL); // dua tangan menarik (baris 18-19)
  const bucketPos = interpolate(g, [STARTS[18] + 10, STARTS[18] + 130], [0.7, 1.0], CL); // timba ditarik sampai ke atas (baris 19)
  // Bagas menarik dari SISI KIRI sumur (x=180) supaya timba yang naik
  // tidak menggantung tepat di atas kepalanya; tali tarik = diagonal dari
  // katrol ke genggaman (cara kerja katrol sumur sungguhan: satu sisi tali
  // ke timba, satu sisi ke tangan penarik).
  const pullBaseX = 180;
  // Bagas melangkah ke tiang kanan untuk mengikat tali (180 -> 530)
  const bagasX = interpolate(g, [STARTS[18] + 60, STARTS[18] + 130], [pullBaseX, 530], CL);
  const stepAmt = interpolate(g, [STARTS[18] + 60, STARTS[18] + 72, STARTS[18] + 118, STARTS[18] + 130], [0, 1, 1, 0], CL);
  const stepPhase = (530 - bagasX) / 53;
  const tieRope = interpolate(g, [STARTS[18] + 130, STARTS[18] + 155, STARTS[19] + 60, STARTS[19] + 90], [0, 1, 1, 0], CL); // mengikat tali ke tiang (baris 19)
  const tieDone = g >= STARTS[18] + 155;
  // Ujung tali tarik mengikuti genggaman Bagas (pullRope 0,7 -> pullBoth):
  // tangan lokal x 197 -> 228, y 236 -> 214 (layar: +bagasX, +900).
  const pullHandX = bagasX + 197 + 31 * pullBoth;
  const pullHandY = 900 + 236 - 22 * pullBoth;
  const pour = interpolate(g, [STARTS[19] + 10, STARTS[19] + 30, STARTS[19] + 130, STARTS[19] + 160], [0, 1, 1, 0], CL); // menuang air ke ember (baris 20)
  const emberFull = interpolate(g, [EVENTS.pour_20, EVENTS.pour_20 + 80], [0, 1], CL); // ember terisi penuh (baris 20)
  // Berjalan pulang membawa ember penuh (baris 20-21): 530 -> 720 ke arah rumah
  const walkX = interpolate(g, [EVENTS.steps_home, EVENTS.steps_home + 70], [530, 720], CL);
  const walkAmt = interpolate(g, [EVENTS.steps_home, EVENTS.steps_home + 12, EVENTS.steps_home + 58, EVENTS.steps_home + 70], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 530) / 53;
  const walking = g >= EVENTS.steps_home;
  const homeX = walking ? walkX : bagasX;
  const pullRopeShow = walking ? 0 : (1 - tieRope) * (1 - pour);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <WellSet frame={frame} time="malam" fog={0.6} bucketPos={bucketPos} ropeSway={tieDone ? 0 : 0.3} />
        <KelirGlow frame={frame} strength={0.5} />
        <ContactShadow x={homeX} opacity={0.55} />
        <PropLayer>
          {/* tali tarik diagonal: katrol -> genggaman Bagas (sisi tarik katrol) */}
          <g opacity={pullRopeShow}>
            <path d={`M540 880 L${pullHandX} ${pullHandY}`} stroke="#6b4a22" strokeWidth="8" strokeLinecap="round" />
            <path d={`M540 880 L${pullHandX} ${pullHandY}`} stroke="rgba(255,225,160,0.35)" strokeWidth="2" strokeDasharray="6 8" />
          </g>
          <EmberSeng x={778} y={1460} full={emberFull} opacity={walking ? 0 : 1} />
          {/* lilitan tali di tiang kanan setelah diikat (baris 19) */}
          <g opacity={tieDone ? 1 : 0}>
            <ellipse cx="777" cy="1250" rx="26" ry="10" fill="none" stroke="#6b4a22" strokeWidth="7" />
            <ellipse cx="777" cy="1270" rx="26" ry="10" fill="none" stroke="#6b4a22" strokeWidth="7" />
            <ellipse cx="777" cy="1290" rx="26" ry="10" fill="none" stroke="#6b4a22" strokeWidth="7" />
          </g>
        </PropLayer>
        <GroundLantern frame={frame} x={380} scale={0.95} dim={lampDim} />
        <Bagas frame={frame} g={g} x={homeX} walkAmt={walking ? walkAmt : stepAmt} walkPhase={walking ? walkPhase : stepPhase} rope={tieRope} pullRope={walking ? 0 : 0.7} pullBoth={pullBoth} tieRope={tieRope} pour={pour} bucket={pour} pail={walking ? 1 : 0} tremble={interpolate(g, [STARTS[16], STARTS[16] + 20, STARTS[17], STARTS[17] + 20], [0.4, 0.4, 0.4, 0], CL)} />
        <FogBank frame={frame} x={540} y={1100} w={860} h={380} opacity={0.5} />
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
  // Bagas kembali pagi hari, berjalan ke sumur (900 -> 660), lalu berhenti
  const walkX = interpolate(g, [STARTS[21], STARTS[21] + 70], [900, 660], CL);
  const walkAmt = interpolate(g, [STARTS[21], STARTS[21] + 12, STARTS[21] + 58, STARTS[21] + 70], [0, 1, 1, 0], CL);
  const phase = (900 - walkX) / 53;
  const stopped = g >= STARTS[21] + 70;
  const crouch = interpolate(g, [STARTS[22] + 10, STARTS[22] + 40], [0, 1], CL); // berjongkok menatap tali (baris 23)
  const ropeSway = interpolate(g, [STARTS[22] + 10, STARTS[22] + 50], [0, 0.8], CL); // ujung tali bergerak sendiri (baris 23)
  const mbahSmile = ramp(g, STARTS[23] + 10, STARTS[23] + 40, STARTS[23] + 120, STARTS[23] + 160); // senyum getir + angguk (baris 24)
  const bagasDown = ramp(g, STARTS[23] + 20, STARTS[23] + 50, STARTS[23] + 120, STARTS[23] + 150); // Bagas menunduk (baris 24)
  // SHOT AWAL DIULANG (baris 25): wide simetris sumur tua pagi, timba naik
  // sendiri tanpa tangan. Adegan pagi memudar saat shot lebar ini masuk.
  const wideIn = interpolate(g, [STARTS[24], STARTS[24] + 30], [0, 1], CL);
  const morningOut = interpolate(g, [STARTS[24], STARTS[24] + 30], [1, 0], CL);
  const bucketRise = interpolate(g, [STARTS[24] + 10, STARTS[24] + 140], [0.5, 1.0], CL); // timba naik sendiri (baris 25)
  const cardIn = interpolate(g, [EVENTS.endcard, EVENTS.endcard + 60], [0, 1], CL); // kartu penutup mulai muncul
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <WellSet frame={frame} time="pagi" fog={0.4} bucketPos={0.85} ropeSway={ropeSway} />
        <KelirGlow frame={frame} strength={0.3} />
        <ContactShadow x={210} opacity={0.5 * morningOut} />
        <ContactShadow x={walkX} opacity={0.5 * morningOut} />
        <div style={{opacity: morningOut}}>
          {/* Mbah di pagar pagi */}
          <MbahWiryo frame={frame} g={g} x={210} leanFwd={0.12} staff={1} smile={mbahSmile * 0.7} headNod={mbahSmile * 0.6} headTurn={0.3} />
          {/* Bagas pagi: berjalan, berhenti, berjongkok (pose crouch selalu
              aktif, crouchAmt yang meramp — tanpa pop saat ganti pose) */}
          <Bagas frame={frame} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={phase} pose="crouch" crouchAmt={crouch} headDown={stopped ? 0.3 + bagasDown * 0.3 : 0} />
        </div>
        {/* shot awal diulang: sumur pagi, timba naik sendiri, tanpa tangan */}
        <div style={{opacity: wideIn}}>
          <WellSet frame={frame} time="pagi" fog={0.35} bucketPos={bucketRise} bucketFree={1} ropeSway={0.8} lampOnWell={0} />
        </div>
        <FogBank frame={frame} x={780} y={1100} w={600} h={300} opacity={0.4} />
        <Fog frame={frame} opacity={0.35} />
      </div>
      <TitleCard frame={frame} lines={['SATU VIDEO,', 'SATU LARANGAN.']} small="SILUET MALAM STORIES" show={cardIn} />
    </AbsoluteFill>
  );
};

/* ---------------- CLOSING: kartu penutup (baris 26) ---------------- */
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const show = interpolate(frame, [0, 20], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <WellSet frame={frame} time="pagi" fog={0.5} bucketPos={0.85} lampOnWell={0} />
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
        JANGAN MENIMBA DI SUMUR TUA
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

export const SumurTuaVideo: React.FC = () => {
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
