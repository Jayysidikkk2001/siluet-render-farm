import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, EVENTS, STARTS} from './timing';
import {Dust, Fog} from './atmosphere';
import {Bimo} from './characters/Bimo';
import {IbuSendang} from './characters/IbuSendang';
import {MbahJoyo} from './characters/MbahJoyo';
import {ContactShadow, FogWater, GayungDiBatu, GenanganAir, KendiDiTanah, LenteraBatu, PerempuanSendang, SelendangDiAir, SelendangOnStone, SendangSet, TerasSet, TitleCard, WaterScreen} from './sets';

/* STORYBOARD: ~/workspace/your_files/video-mandi-di-sendang/storyboard-mandi-di-sendang.md
   26 shot = 26 baris naskah, 8 Sequence (dari audio/timeline.json), 5219 frame.
   Kamera = scale/translate pada canvas 1080x1920; hard cut antar-shot
   DALAM scene (ganti transform di batas frame shot, tanpa crossfade — R69).
   Geometri DIKUNCI: garis batu tepi y=1460; panel LAYAR AIR x=180-900
   y=1080-1460; batu selendang x=700-900; air terjun latar kiri x=0-260;
   jalan setapak masuk dari kanan. R79: dunia air senja magrib berkabut;
   TANPA bulan merah besar; selendang putih satu-satunya benda terang.
   R77: selendang/gayung/kendi masing-masing SATU wujud per shot.
   R69 swap frame-exact (SATU threshold, tumpang tindih NOL):
   bayangan darat S10->S11 (f1808, hard cut); selendang tangan->air S18
   (f3250); gayung+kendi tangan->tanah S20 (f3610); reveal bayangan
   berselendang S22 (EVENTS.reveal_22 = 4020).
   Bayangan darat Bimo: ADA S01-S10, TIDAK ADA S11-S26 (shadow={false});
   Ibu + Mbah Joyo SELALU punya bayangan (kontras kunci).
   Naskah/suara/timing TIDAK berubah. */

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const ramp = (g: number, a: number, b: number, c: number, d: number) =>
  interpolate(g, [a, b, c, d], [0, 1, 1, 0], CL);

type CamSpec = {from: number; to: number; scale: number; push: number; ox: number; oy: number; tx?: number; txTo?: number};
const camFor = (g: number, shots: CamSpec[]) => {
  const s = shots.find((sh) => g >= sh.from && g < sh.to) ?? shots[shots.length - 1];
  const p = interpolate(g, [s.from, s.to], [0, 1], CL);
  const scale = s.scale * (1 + (s.push - 1) * p);
  const tx = s.tx !== undefined ? interpolate(g, [s.from, s.to], [s.tx, s.txTo ?? s.tx], CL) : 0;
  return {scale, ox: s.ox, oy: s.oy, tx};
};
const Cam: React.FC<{g: number; shots: CamSpec[]; children: React.ReactNode}> = ({g, shots, children}) => {
  const c = camFor(g, shots);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${c.tx}px) scale(${c.scale})`, transformOrigin: `${c.ox}px ${c.oy}px`}}>
      {children}
    </div>
  );
};

/* Fade hitam (dip-to-black antar scene + fade akhir). */
const FadeBlack: React.FC<{opacity: number}> = ({opacity}) =>
  opacity <= 0 ? null : <div style={{position: 'absolute', inset: 0, background: '#000', opacity, pointerEvents: 'none'}} />;

/* ================= SHOT 01 (baris 1) — hook: Bimo di tepi air, lentera di batu ================= */
const Shot01: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 0, to: 175, scale: 1.08, push: 1, ox: 540, oy: 1056}]}>
      <SendangSet frame={g} time="senja" fog={0.7} moonShow={0.3} />
      <LenteraBatu frame={g} x={880} y={1460} />
      <ContactShadow x={560} opacity={0.5} />
      <Bimo frame={g} g={g} x={420} headDown={0.15} />
      <Dust frame={g} />
      <FogWater frame={g} opacity={0.5} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 02 (baris 2) — Bimo berjalan masuk ke sendang ================= */
const Shot02: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[1], STARTS[1] + 150], [760, 480], CL);
  const walkAmt = interpolate(g, [STARTS[1], STARTS[1] + 12, STARTS[1] + 138, STARTS[1] + 150], [0, 1, 1, 0], CL);
  const walkPhase = (760 - walkX) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 175, to: 434, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: -40}]}>
        <SendangSet frame={g} time="senja" fog={0.7} moonShow={0.3} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Bimo frame={g} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={walkPhase} headTurn={0.2} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 03 (baris 3) — Bimo letih, menatap sendang ================= */
const Shot03: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 434, to: 669, scale: 1.3, push: 1.02, ox: 540, oy: 1100}]}>
      <SendangSet frame={g} time="senja" fog={0.7} moonShow={0.3} />
      <LenteraBatu frame={g} x={880} y={1460} />
      <ContactShadow x={620} opacity={0.5} />
      <Bimo frame={g} g={g} x={480} headDown={0.25} leanFwd={0.1} tremble={0.1} />
      <Dust frame={g} />
      <FogWater frame={g} opacity={0.45} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 04 (baris 4) — IBU melarang di jalan setapak (dialog) ================= */
const Shot04: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[3] + 5, STARTS[3] + 25, STARTS[3] + 100, STARTS[3] + 125);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 669, to: 809, scale: 1, push: 1.02, ox: 540, oy: 1056}]}>
        <SendangSet frame={g} time="senja" fog={0.7} moonShow={0.2} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <ContactShadow x={440} opacity={0.5} />
        <ContactShadow x={840} opacity={0.5} />
        <IbuSendang frame={g} g={g} x={300} point={point} leanFwd={0.25} headDown={0.1} />
        <Bimo frame={g} g={g} x={700} flip headTurn={0.4} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.45} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 05 (baris 5) — BIMO meremehkan (dialog) ================= */
const Shot05: React.FC<{g: number}> = ({g}) => {
  const wave = ramp(g, STARTS[4] + 10, STARTS[4] + 30, STARTS[4] + 90, STARTS[4] + 120);
  const smile = interpolate(g, [STARTS[4], STARTS[4] + 30], [0, 0.9], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 809, to: 952, scale: 1.4, push: 1, ox: 540, oy: 1100}]}>
        <SendangSet frame={g} time="senja" fog={0.7} moonShow={0.2} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <ContactShadow x={620} opacity={0.5} />
        <Bimo frame={g} g={g} x={480} wave={wave} smile={smile} headShake={0.3} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 06 (baris 6) — Bimo JONGKOK di tepi air, air hangat ================= */
const Shot06: React.FC<{g: number}> = ({g}) => {
  const crouch = interpolate(g, [STARTS[5], STARTS[5] + 40], [0, 1], CL);
  const reach = ramp(g, STARTS[5] + 50, STARTS[5] + 80, STARTS[5] + 130, STARTS[5] + 160);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 952, to: 1140, scale: 1.2, push: 1.03, ox: 540, oy: 1300}]}>
        <SendangSet frame={g} time="senja" fog={0.7} moonShow={0.2} />
        <WaterScreen frame={g} glow={0.15} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <ContactShadow x={560} opacity={0.5} />
        <Bimo frame={g} g={g} x={420} pose="crouch" crouchAmt={crouch} reachDown={reach * 0.7} headDown={0.55} leanFwd={0.45} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 07 (baris 7) — perempuan putih di ujung sendang ================= */
const Shot07: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 1140, to: 1354, scale: 1.1, push: 1.03, ox: 540, oy: 1250}]}>
      <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
      <WaterScreen frame={g} glow={0.1} />
      <PerempuanSendang frame={g} x={150} y={1460} scale={1} />
      <LenteraBatu frame={g} x={880} y={1460} />
      <ContactShadow x={840} opacity={0.5} />
      <Bimo frame={g} g={g} x={700} flip headDown={0.3} tremble={0.15} />
      <Dust frame={g} />
      <FogWater frame={g} opacity={0.55} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 08 (baris 8) — Bimo menyapa perempuan (dialog) ================= */
const Shot08: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[7] + 10, STARTS[7] + 30, STARTS[7] + 90, STARTS[7] + 115);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1354, to: 1484, scale: 1.2, push: 1, ox: 540, oy: 1150}]}>
        <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
        <WaterScreen frame={g} glow={0.1} />
        <PerempuanSendang frame={g} x={180} y={1460} scale={1} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <ContactShadow x={660} opacity={0.5} />
        <Bimo frame={g} g={g} x={520} point={point} headTurn={0.3} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 09 (baris 9) — INSERT: selendang putih di atas batu ================= */
const Shot09: React.FC<{g: number}> = ({g}) => {
  const reach = ramp(g, STARTS[8] + 60, STARTS[8] + 90, STARTS[8] + 140, STARTS[8] + 170);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1484, to: 1687, scale: 1.5, push: 1.02, ox: 640, oy: 1200}]}>
        <SendangSet frame={g} time="malam" fog={0.7} moonShow={0.2} />
        <SelendangOnStone frame={g} x={700} y={1460} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <div style={{position: 'absolute', inset: 0, opacity: 0.75}}>
          <Bimo frame={g} g={g} x={420} width={230} reachDown={reach * 0.6} headDown={0.5} />
        </div>
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 10 (baris 10) — Bimo pulang membawa selendang ================= */
const Shot10: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[9], STARTS[9] + 100], [420, 700], CL);
  const walkAmt = interpolate(g, [STARTS[9], STARTS[9] + 12, STARTS[9] + 88, STARTS[9] + 100], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 420) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1687, to: 1808, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: -30}]}>
        <SendangSet frame={g} time="malam" fog={0.7} moonShow={0.2} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Bimo frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} selendang={1} headTurn={0.2} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.45} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 11 (baris 11) — S2: Ibu menunjuk LANTAI KOSONG (dialog) ================= */
const Shot11: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[10] + 5, STARTS[10] + 25, STARTS[10] + 100, STARTS[10] + 125);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1808, to: 1956, scale: 1.05, push: 1.04, ox: 540, oy: 1300}]}>
        <TerasSet frame={g} fog={0.4} />
        {/* R69: bayangan Bimo HILANG di batas S10->S11 — hanya Ibu punya bayangan */}
        <ContactShadow x={420} opacity={0.5} />
        <IbuSendang frame={g} g={g} x={280} point={point} leanFwd={0.3} headDown={0.25} />
        <Bimo frame={g} g={g} x={480} shadow={false} headDown={0.5} tremble={0.1} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 12 (baris 12) — Bimo melihat tangannya (dialog) ================= */
const Shot12: React.FC<{g: number}> = ({g}) => {
  const holdUp = interpolate(g, [STARTS[11] + 10, STARTS[11] + 50], [0, 0.5], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1956, to: 2127, scale: 1.5, push: 1, ox: 540, oy: 1200}]}>
        <TerasSet frame={g} fog={0.35} />
        <Bimo frame={g} g={g} x={480} shadow={false} holdUp={holdUp} headDown={0.4} headShake={0.2} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 13 (baris 13) — low angle: lampu di atas kepala, lantai kosong ================= */
const Shot13: React.FC<{g: number}> = ({g}) => {
  const dipOut = interpolate(g, [STARTS[12] + 162, STARTS[12] + 172], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2127, to: 2300, scale: 1.2, push: 1.03, ox: 540, oy: 1500}]}>
        <TerasSet frame={g} fog={0.35} />
        <Bimo frame={g} g={g} x={480} shadow={false} freeze={0.3} headDown={0.6} />
        <Dust frame={g} />
      </Cam>
      <FadeBlack opacity={dipOut} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 14 (baris 14) — Bimo BERLARI kembali; layar: bayangan masih mandi ================= */
const Shot14: React.FC<{g: number}> = ({g}) => {
  const dipIn = interpolate(g, [STARTS[13], STARTS[13] + 10], [1, 0], CL);
  const runX = interpolate(g, [STARTS[13], STARTS[13] + 100], [760, 520], CL);
  const runAmt = interpolate(g, [STARTS[13], STARTS[13] + 10, STARTS[13] + 90, STARTS[13] + 100], [0, 1, 1, 0], CL);
  const runPhase = (760 - runX) / 53;
  const point = interpolate(g, [STARTS[13] + 110, STARTS[13] + 150], [0, 0.8], CL);
  const screenIn = interpolate(g, [STARTS[13] + 100, STARTS[13] + 115], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[
        {from: 2300, to: 2400, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: -30},
        {from: 2400, to: 2484, scale: 1.15, push: 1.02, ox: 540, oy: 1250},
      ]}>
        <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <div style={{position: 'absolute', inset: 0, opacity: screenIn}}>
          <WaterScreen frame={g} glow={0.15} />
        </div>
        <Bimo frame={g} g={g} x={g < STARTS[13] + 100 ? runX : 520} flip walkAmt={runAmt} walkPhase={runPhase} runLean={0.8} point={point} headTurn={0.3} shadow={false} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.5} />
      </Cam>
      <FadeBlack opacity={dipIn} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 15 (baris 15) — MBAH JOYO datang (dialog) ================= */
const Shot15: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[14], STARTS[14] + 40], [200, 280], CL);
  const walkAmt = interpolate(g, [STARTS[14], STARTS[14] + 8, STARTS[14] + 32, STARTS[14] + 40], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 200) / 53;
  const point = ramp(g, STARTS[14] + 45, STARTS[14] + 65, STARTS[14] + 90, STARTS[14] + 105);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2484, to: 2597, scale: 1.05, push: 1, ox: 540, oy: 1056}]}>
        <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
        <WaterScreen frame={g} glow={0.1} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <MbahJoyo frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} staff={1} point={point} leanFwd={0.15} />
        <Bimo frame={g} g={g} x={640} flip headTurn={0.4} tremble={0.2} shadow={false} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 16 (baris 16) — Mbah Joyo: 3 perkara (dialog) ================= */
const Shot16: React.FC<{g: number}> = ({g}) => {
  const count = ramp(g, STARTS[15] + 10, STARTS[15] + 40, STARTS[15] + 160, STARTS[15] + 200);
  const point = interpolate(g, [STARTS[15] + 180, STARTS[15] + 220], [0, 0.6], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2597, to: 2869, scale: 1.3, push: 1.02, ox: 500, oy: 1150}]}>
        <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
        <WaterScreen frame={g} glow={0.1} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <ContactShadow x={520} opacity={0.5} />
        <MbahJoyo frame={g} g={g} x={380} staff={1} countThree={count} point={point} leanFwd={0.15} />
        <Bimo frame={g} g={g} x={700} flip selendang={1} headNod={0.4} shadow={false} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.45} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 17 (baris 17) — Bimo kembali: gayung + kendi + selendang di bahu ================= */
const Shot17: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[16], STARTS[16] + 180], [760, 520], CL);
  const walkAmt = interpolate(g, [STARTS[16], STARTS[16] + 12, STARTS[16] + 168, STARTS[16] + 180], [0, 1, 1, 0], CL);
  const walkPhase = (760 - walkX) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2869, to: 3102, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: -30}]}>
        <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <Bimo frame={g} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={walkPhase} gayung={1} kendi={1} selendangShoulder={1} shadow={false} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 18 (baris 18) — selendang diletakkan ke air (swap R69 f3250) ================= */
const Shot18: React.FC<{g: number}> = ({g}) => {
  const SWAP = 3250;
  const crouch = interpolate(g, [STARTS[17], STARTS[17] + 40], [0, 1], CL);
  const reach = ramp(g, STARTS[17] + 50, STARTS[17] + 90, SWAP - 10, SWAP + 30);
  const inHand = g < SWAP ? 1 : 0;
  const inWater = g >= SWAP ? 1 : 0;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3102, to: 3312, scale: 1.1, push: 1.03, ox: 540, oy: 1300}]}>
        <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <Bimo frame={g} g={g} x={460} pose="crouch" crouchAmt={crouch} reachDown={reach * 0.7} selendang={inHand} headDown={0.55} leanFwd={0.45} shadow={false} />
        {/* selendang di air digambar SETELAH Bimo (air di foreground) — kalau
            digambar sebelum Bimo, badannya menutupi selendang (temuan v2) */}
        {inWater > 0 && <SelendangDiAir frame={g} x={620} y={1330} />}
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 19 (baris 19) — Bimo memohon (dialog) ================= */
const Shot19: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 3312, to: 3454, scale: 1.4, push: 1, ox: 540, oy: 1250}]}>
      <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
      <LenteraBatu frame={g} x={880} y={1460} />
      <Bimo frame={g} g={g} x={460} pose="crouch" crouchAmt={1} reachDown={0.5} headDown={0.5} tremble={0.2} leanFwd={0.45} shadow={false} />
      <SelendangDiAir frame={g} x={620} y={1330} />
      <Dust frame={g} />
      <FogWater frame={g} opacity={0.45} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 20 (baris 20) — menimba, isi kendi, siram tanah (swap f3610) ================= */
const Shot20: React.FC<{g: number}> = ({g}) => {
  const SWAP = 3610;
  const scoop = ramp(g, STARTS[19] + 10, STARTS[19] + 40, STARTS[19] + 90, STARTS[19] + 120);
  const pourKendi = ramp(g, STARTS[19] + 110, STARTS[19] + 140, STARTS[19] + 146, SWAP - 1);
  const inHand = g < SWAP ? 1 : 0;
  const onGround = g >= SWAP ? 1 : 0;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3454, to: 3685, scale: 1.3, push: 1.03, ox: 540, oy: 1300}]}>
        <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
        <LenteraBatu frame={g} x={880} y={1460} />
        {onGround > 0 && <KendiDiTanah x={620} y={1460} tipped={1} />}
        {onGround > 0 && <GayungDiBatu x={780} y={1460} />}
        <Bimo frame={g} g={g} x={460} pose="crouch" crouchAmt={0.7} reachDown={Math.max(scoop, pourKendi) * 0.8} pour={pourKendi} gayung={inHand} kendi={inHand} headDown={0.5} leanFwd={0.4} shadow={false} />
        <SelendangDiAir frame={g} x={620} y={1330} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.45} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 21 (baris 21) — air mengalir, bayangan tetap tak ada + HUSH ================= */
const Shot21: React.FC<{g: number}> = ({g}) => {
  const flow = interpolate(g, [STARTS[20], STARTS[20] + 60], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3685, to: 3894, scale: 1.2, push: 1.02, ox: 540, oy: 1450}]}>
        <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
        <GenanganAir frame={g} p={flow} x={510} y={1430} />
        <KendiDiTanah x={620} y={1460} tipped={1} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <Bimo frame={g} g={g} x={480} freeze={0.5} headDown={0.6} shadow={false} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 22 (baris 22) — REVEAL: bayangan memakai selendang (swap f4020) ================= */
const Shot22: React.FC<{g: number}> = ({g}) => {
  // SATU threshold untuk hilang tanpa-selendang + muncul berselendang (R69): EVENTS.reveal_22 = 4020.
  const revealed = g >= EVENTS.reveal_22;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3894, to: 4087, scale: 1.15, push: 1.05, ox: 540, oy: 1250}]}>
        <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
        <WaterScreen frame={g} glow={revealed ? 1 : 0} withSelendang={revealed} />
        <LenteraBatu frame={g} x={880} y={1460} />
        <div style={{position: 'absolute', inset: 0, opacity: 0.85}}>
          <Bimo frame={g} g={g} x={700} flip freeze={0.6} tremble={0.3} headDown={0.2} shadow={false} />
        </div>
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 23 (baris 23) — selendang penanda siapa yang ditukar ================= */
const Shot23: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 4087, to: 4352, scale: 1, push: 1.04, ox: 540, oy: 1150}]}>
      <SendangSet frame={g} time="malam" fog={0.8} moonShow={0.2} />
      <WaterScreen frame={g} glow={0.4} withSelendang />
      <LenteraBatu frame={g} x={880} y={1460} />
      <ContactShadow x={440} opacity={0.5} />
      <MbahJoyo frame={g} g={g} x={300} staff={1} leanFwd={0.15} headDown={0.2} />
      <Bimo frame={g} g={g} x={620} flip freeze={0.3} headDown={0.4} shadow={false} />
      <Dust frame={g} />
      <FogWater frame={g} opacity={0.45} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 24 (baris 24) — SUBUH: Bimo pulang tanpa bayangan ================= */
const Shot24: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[23], STARTS[23] + 180], [700, 460], CL);
  const walkAmt = interpolate(g, [STARTS[23], STARTS[23] + 12, STARTS[23] + 168, STARTS[23] + 180], [0, 1, 1, 0], CL);
  const walkPhase = (700 - walkX) / 53;
  const glance = Math.sin(interpolate(g, [STARTS[23] + 90, STARTS[23] + 150], [0, Math.PI], CL)) * 0.4;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 4352, to: 4598, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: -40}]}>
        <SendangSet frame={g} time="subuh" fog={0.4} moonShow={0} />
        <Bimo frame={g} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={walkPhase} headTurn={glance} shadow={false} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 25 (baris 25) — layar air: bayangan masih mandi tiap malam ================= */
const Shot25: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[24], STARTS[24] + 150], [880, 800], CL);
  const walkAmt = interpolate(g, [STARTS[24], STARTS[24] + 12, STARTS[24] + 138, STARTS[24] + 150], [0, 1, 1, 0], CL);
  const walkPhase = (880 - walkX) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 4598, to: 4841, scale: 1, push: 1.01, ox: 540, oy: 1056}]}>
        <SendangSet frame={g} time="subuh" fog={0.4} moonShow={0} />
        <WaterScreen frame={g} glow={0.3} withSelendang />
        <Bimo frame={g} g={g} x={walkX} width={140} flip walkAmt={walkAmt} walkPhase={walkPhase} shadow={false} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 26 (baris 26) — PENUTUP: komposisi Shot 01, subuh ================= */
const Shot26: React.FC<{g: number}> = ({g}) => {
  const cardIn = interpolate(g, [STARTS[25] + 10, STARTS[25] + 70], [0, 1], CL);
  const walkX = interpolate(g, [STARTS[25] + 250, STARTS[25] + 340], [760, 640], CL);
  const walkAmt = interpolate(g, [STARTS[25] + 250, STARTS[25] + 262, STARTS[25] + 328, STARTS[25] + 340], [0, 1, 1, 0], CL);
  const walkPhase = (760 - walkX) / 53;
  const fadeOut = interpolate(g, [5204, 5218], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 4841, to: 5219, scale: 1, push: 1.02, ox: 540, oy: 1056}]}>
        <SendangSet frame={g} time="subuh" fog={0.4} moonShow={0} />
        <WaterScreen frame={g} glow={0.25} withSelendang />
        <Bimo frame={g} g={g} x={walkX} width={280} flip walkAmt={walkAmt} walkPhase={walkPhase} headDown={0.4} shadow={false} />
        <Dust frame={g} />
        <FogWater frame={g} opacity={0.3} />
      </Cam>
      <TitleCard frame={g} lines={['JANGAN MANDI DI SENDANG', 'SETELAH MAGRIB', '— TAMAT —']} small="Follow Siluet Malam Stories" show={cardIn} size={60} top="26%" />
      <FadeBlack opacity={fadeOut} />
    </AbsoluteFill>
  );
};

/* ================= SCENE WRAPPERS (Sequence = scene timeline.json) ================= */
const pick = (g: number, table: [number, number, React.FC<{g: number}>][]) => {
  const hit = table.find(([a, b]) => g >= a && g < b);
  return hit ? hit[2] : table[table.length - 1][2];
};

const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.opening.from + frame;
  const C = pick(g, [[0, 175, Shot01]]);
  return <C g={g} />;
};
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  const C = pick(g, [[169, 175, Shot01], [175, 434, Shot02], [434, 669, Shot03], [669, 803, Shot04]]);
  return <C g={g} />;
};
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const C = pick(g, [[803, 809, Shot04], [809, 952, Shot05], [952, 1140, Shot06], [1140, 1354, Shot07], [1354, 1478, Shot08]]);
  return <C g={g} />;
};
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  const C = pick(g, [[1478, 1484, Shot08], [1484, 1687, Shot09], [1687, 1808, Shot10], [1808, 1956, Shot11], [1956, 2127, Shot12], [2127, 2294, Shot13]]);
  return <C g={g} />;
};
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  const C = pick(g, [[2294, 2300, Shot13], [2300, 2484, Shot14], [2484, 2597, Shot15], [2597, 2869, Shot16], [2869, 3096, Shot17]]);
  return <C g={g} />;
};
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s5.from + frame;
  const C = pick(g, [[3096, 3102, Shot17], [3102, 3312, Shot18], [3312, 3454, Shot19], [3454, 3685, Shot20], [3685, 3894, Shot21], [3894, 4087, Shot22], [4087, 4346, Shot23]]);
  return <C g={g} />;
};
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const C = pick(g, [[4346, 4352, Shot23], [4352, 4598, Shot24], [4598, 4841, Shot25], [4841, 5168, Shot26]]);
  return <C g={g} />;
};
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.closing.from + frame;
  const C = pick(g, [[5168, 5219, Shot26]]);
  return <C g={g} />;
};

/* ---------------- subtitle (overlay global, teks = naskah persis) ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
        JANGAN MANDI DI SENDANG SETELAH MAGRIB
      </div>
      {SUBS.map((sub, i) => {
        const local = frame - sub.from;
        if (local < 0 || local >= sub.duration) return null;
        const opacity = Math.min(
          interpolate(local, [0, 6], [0, 1], CL),
          interpolate(local, [sub.duration - 3, sub.duration], [1, 0], CL)
        );
        const isNarration = sub.speaker === 'NARATOR';
        return (
          <div key={i} style={{position: 'absolute', bottom: 200, left: 60, right: 60, textAlign: 'center', opacity}}>
            <div style={{display: 'inline-block', background: 'rgba(0,0,0,0.52)', borderRadius: 18, padding: '12px 26px 16px', maxWidth: '100%'}}>
              {!isNarration && (
                <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 32, color: '#FFD600', letterSpacing: 4, textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.95)', marginBottom: 8}}>{sub.speaker}</div>
              )}
              <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 52, lineHeight: 1.25, color: isNarration ? 'white' : '#FFD600', textShadow: '0 3px 0 #000, 0 0 18px rgba(0,0,0,0.95)', whiteSpace: 'pre-line'}}>{sub.text}</div>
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

export const MandiDiSendangVideo: React.FC = () => {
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
