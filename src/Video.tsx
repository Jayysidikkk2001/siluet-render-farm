import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, EVENTS, STARTS} from './timing';
import {Dust, Fog} from './atmosphere';
import {Fajar} from './characters/Fajar';
import {Edo} from './characters/Edo';
import {Tata} from './characters/Tata';
import {ContactShadow, EdoShadow, FogBank, LyingEdo, RitualTrio, RumahSet, SantiHairShadow, SesajiClose, TitleCard} from './sets';

/* STORYBOARD: ~/workspace/remotion-rumah-tanpa-bayangan/docs/storyboard.md
   26 shot = 26 baris naskah, 8 Sequence (dari timeline.json), 4933 frame.
   Kamera = scale/translate pada canvas 1080x1920; hard cut antar-shot
   DALAM scene (ganti transform di batas frame shot, tanpa crossfade — R69).
   Geometri DIKUNCI: lantai y=1460, pintu kamar kosong x=390-690,
   foto Santi dinding x=440-640 y=560-860, jendela kanan x=800-1020,
   tikar x=190-890 y=1460-1620. Santi TIDAK PERNAH figur utuh.
   Shot dirender dari helper per-shot (dipakai ulang di Sequence
   tetangga bila satu shot menyeberang batas Sequence — mis. Shot 08). */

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

/* Ketukan 3x: getar pintu mengikuti ketukan (jeda sama). */
const knockShake = (g: number, t0: number) => {
  const k = ramp(g, t0, t0 + 8, t0 + 16, t0 + 24) + ramp(g, t0 + 45, t0 + 53, t0 + 61, t0 + 69) + ramp(g, t0 + 90, t0 + 98, t0 + 106, t0 + 114);
  return Math.min(1, k);
};

/* ================= SHOT 01 (baris 1) — lorong, pintu bergetar dari dalam ================= */
const Shot01: React.FC<{g: number}> = ({g}) => {
  const shake = knockShake(g, 48);
  const show = interpolate(g, [0, 24], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 0, to: 278, scale: 1, push: 1.03, ox: 540, oy: 1056}]}>
        <RumahSet frame={g} time="malam" room="lorong" fog={0.6} doorShake={shake} lampAt="lorong" moonShow={0.4} knockShadow={shake} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.4} />
      </Cam>
      <TitleCard frame={g} lines={['RUMAH TANPA BAYANGAN']} small="SILUET MALAM STORIES" show={show} size={54} top="9%" />
    </AbsoluteFill>
  );
};

/* ================= SHOT 02 (baris 2) — Fajar masuk, menatap foto ================= */
const Shot02: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[1], STARTS[1] + 60], [380, 480], CL);
  const walkAmt = interpolate(g, [STARTS[1], STARTS[1] + 12, STARTS[1] + 48, STARTS[1] + 60], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 380) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 278, to: 489, scale: 1, push: 1.03, ox: 540, oy: 1056}]}>
        <RumahSet frame={g} time="sore" room="tengah" fog={0.3} lampAt="tengah" />
        <ContactShadow x={610} opacity={0.5} />
        <Fajar frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} headTurn={0.3} />
        <ContactShadow x={890} opacity={0.5} />
        <Edo frame={g} g={g} x={760} flip pose="sitFloor" sitFloorAmt={1} headDown={0.5} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 03 (baris 3) — Fajar menatap foto, tangan terangkat ================= */
const Shot03: React.FC<{g: number}> = ({g}) => {
  const reach = ramp(g, STARTS[2] + 20, STARTS[2] + 60, STARTS[2] + 120, STARTS[2] + 160);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 489, to: 684, scale: 1.5, push: 1.08, ox: 540, oy: 1000}]}>
        <RumahSet frame={g} time="sore" room="tengah" fog={0.3} lampAt="tengah" />
        <Fajar frame={g} g={g} x={300} reachDown={reach * 0.6} headDown={0.25} leanIn={0.3} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 04 (baris 4) — close-up: lebam di mata foto ================= */
const Shot04: React.FC<{g: number}> = ({g}) => {
  const lean = interpolate(g, [STARTS[3] + 10, STARTS[3] + 90], [0, 0.8], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 684, to: 882, scale: 2.2, push: 1.05, ox: 540, oy: 700}]}>
        <RumahSet frame={g} time="sore" room="tengah" fog={0.25} lampAt="tengah" bruise={1} />
        <Fajar frame={g} g={g} x={240} leanIn={lean} point={0.5} headDown={0.15} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 05 (baris 5) — Fajar menuduh Edo ================= */
const Shot05: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[4] + 5, STARTS[4] + 30, STARTS[4] + 90, STARTS[4] + 115);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 882, to: 1022, scale: 1.3, push: 1.03, ox: 540, oy: 1100}]}>
        <RumahSet frame={g} time="sore" room="tengah" fog={0.3} lampAt="tengah" />
        <ContactShadow x={410} opacity={0.5} />
        <Fajar frame={g} g={g} x={260} point={point} />
        <ContactShadow x={875} opacity={0.5} />
        <Edo frame={g} g={g} x={720} flip holdUp={0.35} headShake={0.3} tremble={0.2} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 06 (baris 6) — Edo membalas ================= */
const Shot06: React.FC<{g: number}> = ({g}) => {
  const dismiss = ramp(g, STARTS[5] + 5, STARTS[5] + 25, STARTS[5] + 70, STARTS[5] + 100);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1022, to: 1148, scale: 2.0, push: 1, ox: 800, oy: 1150}]}>
        <RumahSet frame={g} time="sore" room="tengah" fog={0.3} lampAt="tengah" />
        <Fajar frame={g} g={g} x={110} width={200} jawSet={0.7} />
        <Edo frame={g} g={g} x={620} flip point={dismiss * 0.4} headDown={0.15} tremble={0.15} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 07 (baris 7) — Fajar pulang, Tata di ambang pintu ================= */
const Shot07: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[6], STARTS[6] + 130], [720, 80], CL);
  const walkAmt = interpolate(g, [STARTS[6], STARTS[6] + 12, STARTS[6] + 118, STARTS[6] + 130], [0, 1, 1, 0], CL);
  const walkPhase = (720 - walkX) / 53;
  const wave = ramp(g, STARTS[6] + 60, STARTS[6] + 80, STARTS[6] + 130, STARTS[6] + 160);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1148, to: 1337, scale: 1, push: 1.02, ox: 540, oy: 1056}]}>
        <RumahSet frame={g} time="sore" room="tengah" fog={0.35} lampAt="tengah" />
        <ContactShadow x={550} opacity={0.5} />
        <Edo frame={g} g={g} x={400} flip headTurn={0.4} />
        <ContactShadow x={975} opacity={0.4} />
        <Tata frame={g} g={g} x={880} doll={0.8} wave={wave} />
        <Fajar frame={g} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={walkPhase} headTurn={0.3} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 08 (baris 8) — lorong malam, ketukan 3x ================= */
const Shot08: React.FC<{g: number}> = ({g}) => {
  const shake = knockShake(g, EVENTS.knock_8);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1337, to: 1586, scale: 1, push: 1.06, ox: 540, oy: 1056}]}>
        <RumahSet frame={g} time="malam" room="lorong" fog={0.6} doorShake={shake} lampAt="lorong" moonShow={0.5} knockShadow={shake} />
        <ContactShadow x={330} opacity={0.5} />
        <Edo frame={g} g={g} x={180} grip={0.6} tremble={0.35} headTurn={0.5} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 09 (baris 9) — Tata duduk di ranjang ================= */
const Shot09: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[8] + 10, STARTS[8] + 30, STARTS[8] + 55, STARTS[8] + 75);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1586, to: 1697, scale: 1.3, push: 1, ox: 600, oy: 1200}]}>
        <RumahSet frame={g} time="malam" room="kamarTata" fog={0.4} lampAt="tata" />
        <Tata frame={g} g={g} x={400} ground={1270} pose="sitFloor" sitFloorAmt={1} point={point} />
        <Edo frame={g} g={g} x={700} flip pose="crouch" crouchAmt={0.8} reachDown={0.4} smile={0.4} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 10 (baris 10) — Edo menenangkan Tata ================= */
const Shot10: React.FC<{g: number}> = ({g}) => {
  const shake = ramp(g, STARTS[9] + 10, STARTS[9] + 30, STARTS[9] + 50, STARTS[9] + 70) * 0.5;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1697, to: 1802, scale: 1.8, push: 1, ox: 640, oy: 1250}]}>
        <RumahSet frame={g} time="malam" room="kamarTata" fog={0.4} lampAt="tata" />
        <Tata frame={g} g={g} x={380} ground={1300} pose="sitFloor" sitFloorAmt={1} headDown={0.4} />
        <Edo frame={g} g={g} x={560} flip headShake={shake} reachDown={0.4} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 11 (baris 11) — pintu terbuka sendiri ================= */
const Shot11: React.FC<{g: number}> = ({g}) => {
  const open = interpolate(g, [STARTS[10], STARTS[10] + 60], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1802, to: 2020, scale: 1, push: 1.07, ox: 540, oy: 1056}]}>
        <RumahSet frame={g} time="malam" room="lorong" fog={0.7} doorOpen={open} hairShadow={open * 0.8} lampAt="lorong" moonShow={0.5} />
        <ContactShadow x={330} opacity={0.5} />
        <Edo frame={g} g={g} x={180} grip={0.6} stepBack={0.5} tremble={0.4} />
        <FogBank frame={g} x={540} y={1520} w={700} h={220} opacity={0.6} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.55} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 12 (baris 12) — Tata mengintip dari balik pintu ================= */
const Shot12: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 2020, to: 2100, scale: 2.0, push: 1, ox: 580, oy: 1150}]}>
      <RumahSet frame={g} time="malam" room="kamarTata" fog={0.45} lampAt="tata" />
      <Tata frame={g} g={g} x={480} grip={0.5} smile={0.3} />
      <SantiHairShadow frame={g} x={920} y={900} opacity={0.25} scale={0.7} />
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 13 (baris 13) — Edo berlari menahan pintu ================= */
const Shot13: React.FC<{g: number}> = ({g}) => {
  // Edo berlari ke arah pintu kamar Tata (kanan frame), lalu menahan pintu.
  const walkX = interpolate(g, [STARTS[12], STARTS[12] + 60], [480, 600], CL);
  const walkAmt = interpolate(g, [STARTS[12], STARTS[12] + 8, STARTS[12] + 52, STARTS[12] + 60], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 480) / 53;
  const running = g < STARTS[12] + 60;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2100, to: 2219, scale: 1, push: 1, ox: 540, oy: 1056}]}>
        <RumahSet frame={g} time="malam" room="lorong" fog={0.6} lampAt="lorong" moonShow={0.4} />
        <Tata frame={g} g={g} x={880} tremble={0.4} />
        <Edo frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} runLean={running ? 0.6 : 0} grip={running ? 0 : 0.8} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 14 (baris 14) — Edo mondar-mandir gelisah ================= */
const Shot14: React.FC<{g: number}> = ({g}) => {
  const p = interpolate(g, [STARTS[13], STARTS[13] + 90, STARTS[13] + 180], [0, 1, 0], CL);
  const walkX = 400 + p * 200;
  const walkAmt = interpolate(g, [STARTS[13], STARTS[13] + 10, STARTS[13] + 170, STARTS[13] + 182], [0, 0.9, 0.9, 0], CL);
  const walkPhase = (walkX - 400) / 53;
  const lamp = interpolate(g, [STARTS[13] + 120, STARTS[13] + 182], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2219, to: 2428, scale: 1.2, push: 1, ox: 540, oy: 1100}]}>
        <RumahSet frame={g} time="malam" room="lorong" fog={0.7} lampAt={lamp > 0.5 ? 'none' : 'lorong'} moonShow={0.5} />
        <Tata frame={g} g={g} x={880} headDown={0.5} tremble={0.3} />
        <Edo frame={g} g={g} x={walkX} flip={p > 0.5} walkAmt={walkAmt} walkPhase={walkPhase} lantern={lamp} tremble={0.4} />
        <FogBank frame={g} x={540} y={1540} w={800} h={240} opacity={0.6} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.55} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 15 (baris 15) — Fajar masuk memperingatkan ================= */
const Shot15: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[14], STARTS[14] + 50], [80, 220], CL);
  const walkAmt = interpolate(g, [STARTS[14], STARTS[14] + 10, STARTS[14] + 40, STARTS[14] + 50], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 80) / 53;
  const point = ramp(g, STARTS[14] + 50, STARTS[14] + 70, STARTS[14] + 120, STARTS[14] + 140);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2428, to: 2596, scale: 1.3, push: 1.03, ox: 540, oy: 1100}]}>
        <RumahSet frame={g} time="malam" room="tengah" fog={0.4} lampAt="tengah" />
        <ContactShadow x={370} opacity={0.5} />
        <Fajar frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} point={point} />
        <ContactShadow x={755} opacity={0.5} />
        <Edo frame={g} g={g} x={600} flip headNod={0.4} tremble={0.2} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 16 (baris 16) — Edo bersumpah ================= */
const Shot16: React.FC<{g: number}> = ({g}) => {
  const oath = ramp(g, STARTS[15] + 5, STARTS[15] + 25, STARTS[15] + 60, STARTS[15] + 85);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2596, to: 2713, scale: 2.0, push: 1, ox: 750, oy: 1150}]}>
        <RumahSet frame={g} time="malam" room="tengah" fog={0.4} lampAt="tengah" />
        <Fajar frame={g} g={g} x={150} width={220} headNod={0.3} />
        <Edo frame={g} g={g} x={600} flip holdUp={oath * 0.7} tremble={0.3} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 17 (baris 17) — Edo tergeletak, seluruh badan di frame ================= */
const Shot17: React.FC<{g: number}> = ({g}) => {
  // Kamera oy 1700 + zoom 1,3 mengangkat tubuh di lantai ke atas subtitle;
  // Fajar kecil (lebar 150) sebagai sosok jauh di pintu — tetap terbaca.
  const walkX = interpolate(g, [STARTS[16] + 30, STARTS[16] + 90], [230, 320], CL);
  const walkAmt = interpolate(g, [STARTS[16] + 30, STARTS[16] + 40, STARTS[16] + 80, STARTS[16] + 90], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 230) / 53;
  const freeze = interpolate(g, [STARTS[16], STARTS[16] + 30], [1, 0], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2713, to: 2900, scale: 1.3, push: 1.05, ox: 540, oy: 1700}]}>
        <RumahSet frame={g} time="malam" room="tengah" fog={0.4} lampAt="tengah" />
        {/* tubuh Edo: SELURUH badan di frame, tidak tertutup prop (R20) */}
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <LyingEdo x={260} y={1470} />
        </svg>
        <Fajar frame={g} g={g} x={walkX} width={150} walkAmt={walkAmt} walkPhase={walkPhase} freeze={freeze} coverMouth={0.7} tremble={0.4} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.4} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 18 (baris 18) — tiga benda di tikar ================= */
const Shot18: React.FC<{g: number}> = ({g}) => {
  const reach = ramp(g, STARTS[17] + 40, STARTS[17] + 80, STARTS[17] + 160, STARTS[17] + 200);
  // Kamera oy 1650 + zoom 1,15 mengangkat tiga benda di tikar ke atas
  // subtitle; tubuh Edo kecil di kiri (y 1450), Fajar jongkok kanan.
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2900, to: 3146, scale: 1.15, push: 1.06, ox: 520, oy: 1650}]}>
        <RumahSet frame={g} time="malam" room="tengah" fog={0.4} lampAt="tengah" />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <LyingEdo x={120} y={1450} scale={0.5} />
          <RitualTrio x={430} y={1470} scale={0.65} />
        </svg>
        <Fajar frame={g} g={g} x={700} width={200} pose="crouch" crouchAmt={1} reachDown={reach * 0.6} headDown={0.3} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.4} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 19 (baris 19) — Fajar memanggil Tata ================= */
const Shot19: React.FC<{g: number}> = ({g}) => {
  const stand = interpolate(g, [STARTS[18], STARTS[18] + 25], [1, 0], CL);
  const reach = ramp(g, STARTS[18] + 25, STARTS[18] + 45, STARTS[18] + 110, STARTS[18] + 135);
  const tataX = interpolate(g, [STARTS[18] + 40, STARTS[18] + 110], [840, 740], CL);
  const tataWalk = interpolate(g, [STARTS[18] + 40, STARTS[18] + 50, STARTS[18] + 100, STARTS[18] + 110], [0, 1, 1, 0], CL);
  const tataPhase = (840 - tataX) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3146, to: 3313, scale: 1.3, push: 1, ox: 540, oy: 1150}]}>
        <RumahSet frame={g} time="malam" room="tengah" fog={0.45} lampAt="tengah" />
        <Fajar frame={g} g={g} x={500} pose="crouch" crouchAmt={stand} reachDown={reach} tremble={0.3} />
        <Tata frame={g} g={g} x={tataX} walkAmt={tataWalk} walkPhase={tataPhase} walkSwing={20} tremble={0.3} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 20 (baris 20) — insert close-up surat di tangan ================= */
const Shot20: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 3313, to: 3495, scale: 1.6, push: 1, ox: 620, oy: 1300}]}>
      <RumahSet frame={g} time="malam" room="tengah" fog={0.4} lampAt="tengah" />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <RitualTrio x={100} y={1560} scale={0.45} />
      </svg>
      <Tata frame={g} g={g} x={740} width={140} pose="sitFloor" sitFloorAmt={1} headDown={0.2} />
      <Fajar frame={g} g={g} x={380} width={420} holdLetter={1} tremble={0.5} headDown={0.25} />
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 21 (baris 21) — voiceover surat, bayangan Edo di dinding ================= */
const Shot21: React.FC<{g: number}> = ({g}) => {
  const shadow = interpolate(g, [STARTS[20], STARTS[20] + 60], [0.35, 0.3], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3495, to: 3711, scale: 1.8, push: 1.05, ox: 620, oy: 1150}]}>
        <RumahSet frame={g} time="malam" room="tengah" fog={0.4} lampAt="tengah" />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <EdoShadow x={880} y={1460} opacity={shadow} scale={1.5} />
        </svg>
        <Tata frame={g} g={g} x={800} width={170} coverMouth={0.7} tremble={0.3} />
        <Fajar frame={g} g={g} x={480} holdLetter={1} tremble={0.35} headDown={0.3} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 22 (baris 22) — surat lalu pan ke sesaji ================= */
const Shot22: React.FC<{g: number}> = ({g}) => {
  const sesaji = interpolate(g, [STARTS[21] + 70, STARTS[21] + 110], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[
        {from: 3711, to: 3800, scale: 1.8, push: 1, ox: 540, oy: 1250},
        {from: 3800, to: 3897, scale: 1.4, push: 1, ox: 540, oy: 2050},
      ]}>
        <RumahSet frame={g} time="malam" room="tengah" fog={0.4} lampAt="tengah" />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <g opacity={sesaji}><SesajiClose x={540} y={1600} scale={1.2} /></g>
        </svg>
        <Tata frame={g} g={g} x={300} width={160} headDown={0.5} />
        <Fajar frame={g} g={g} x={480} holdLetter={1} tremble={0.25} headDown={0.2} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 23 (baris 23) — Fajar memeluk Tata, bayangan memudar ================= */
const Shot23: React.FC<{g: number}> = ({g}) => {
  const shadow = interpolate(g, [STARTS[22], STARTS[22] + 180], [0.3, 0], CL);
  const hug = interpolate(g, [STARTS[22] + 30, STARTS[22] + 90], [0, 0.8], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3897, to: 4152, scale: 1.3, push: 1, ox: 540, oy: 1150}]}>
        <RumahSet frame={g} time="malam" room="tengah" fog={0.45} lampAt="tengah" />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <EdoShadow x={880} y={1460} opacity={shadow} scale={1.5} />
        </svg>
        <Fajar frame={g} g={g} x={480} pose="sitFloor" sitFloorAmt={1} holdLetter={0.4} hugChild={hug} headDown={0.3} tremble={0.2} />
        <Tata frame={g} g={g} x={660} width={170} pose="sitFloor" sitFloorAmt={1} headDown={0.4} tremble={0.3} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 24 (baris 24) — PAYOFF: foto → sesaji → pintu ================= */
const Shot24: React.FC<{g: number}> = ({g}) => {
  const beat = g < STARTS[23] + 80 ? 0 : g < STARTS[23] + 150 ? 1 : 2;
  const shake = beat === 2 ? knockShake(g, EVENTS.gong_24) : 0;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      {beat === 2 ? (
        <Cam g={g} shots={[{from: 4302, to: 4370, scale: 1, push: 1.02, ox: 540, oy: 1056}]}>
          <RumahSet frame={g} time="malam" room="lorong" fog={0.6} doorShake={shake} lampAt="lorong" moonShow={0.4} knockShadow={shake} />
          <Fajar frame={g} g={g} x={220} headTurn={0.5} tremble={0.3} />
          <Dust frame={g} />
        </Cam>
      ) : beat === 1 ? (
        <Cam g={g} shots={[{from: 4232, to: 4302, scale: 1.6, push: 1, ox: 540, oy: 1950}]}>
          <RumahSet frame={g} time="malam" room="tengah" fog={0.4} lampAt="tengah" />
          <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
            <SesajiClose x={540} y={1600} scale={1.4} />
          </svg>
          <Dust frame={g} />
        </Cam>
      ) : (
        <Cam g={g} shots={[{from: 4152, to: 4232, scale: 2.2, push: 1.03, ox: 540, oy: 700}]}>
          <RumahSet frame={g} time="malam" room="tengah" fog={0.35} lampAt="tengah" />
          <Fajar frame={g} g={g} x={240} leanIn={0.6} tremble={0.25} />
          <Dust frame={g} />
        </Cam>
      )}
    </AbsoluteFill>
  );
};

/* ================= SHOT 25 (baris 25) — jendela: pagi → sore → malam ================= */
const Shot25: React.FC<{g: number}> = ({g}) => {
  const phase = interpolate(g, [STARTS[24], STARTS[24] + 200], [0, 1], CL);
  const night = phase >= 0.66;
  const walkX = interpolate(g, [STARTS[24], STARTS[24] + 60], [380, 470], CL);
  const walkAmt = interpolate(g, [STARTS[24], STARTS[24] + 10, STARTS[24] + 50, STARTS[24] + 60], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 380) / 53;
  const shake = night ? knockShake(g, EVENTS.knock_25 + 150) : 0;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 4370, to: 4608, scale: 1, push: 1.05, ox: 540, oy: 1056}]}>
        {night ? (
          <RumahSet frame={g} time="malam" room="lorong" fog={0.6} doorShake={shake} lampAt="none" moonShow={0.4} knockShadow={shake} knockFromTop={false} doorRibbon />
        ) : (
          <RumahSet frame={g} time="malam" room="jendela" fog={0.5} windowPhase={phase} doorShake={0} lampAt="none" />
        )}
        {!night && (
          <>
            <Fajar frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} smile={0.4} />
            <Tata frame={g} g={g} x={800} width={220} smile={0.4} />
          </>
        )}
        {night && (
          <Fajar frame={g} g={g} x={300} lantern={1} headTurn={0.4} tremble={0.2} />
        )}
        <Dust frame={g} />
        <Fog frame={g} opacity={0.45} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 26 (baris 26) — komposisi Shot 01, ketukan dari LUAR ================= */
const Shot26: React.FC<{g: number}> = ({g}) => {
  const shake = knockShake(g, STARTS[25] + 40);
  const cardIn = interpolate(g, [STARTS[25] + 205, STARTS[25] + 265], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 4608, to: 4933, scale: 1, push: 1.03, ox: 540, oy: 1056}]}>
        <RumahSet frame={g} time="malam" room="lorong" fog={0.6} doorShake={shake} lampAt="lorong" moonShow={0.4} knockShadow={shake} knockFromTop doorRibbon />
        <Fajar frame={g} g={g} x={200} holdBack={0.7} tremble={0.35} freeze={0.4} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.4} />
      </Cam>
      <TitleCard frame={g} lines={['SATU VIDEO,', 'SATU LARANGAN.']} small="SILUET MALAM STORIES" show={cardIn} />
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
  const C = pick(g, [[0, 278, Shot01]]);
  return <C g={g} />;
};
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  const C = pick(g, [[272, 278, Shot01], [278, 489, Shot02], [489, 684, Shot03], [684, 882, Shot04]]);
  return <C g={g} />;
};
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const C = pick(g, [[876, 882, Shot04], [882, 1022, Shot05], [1022, 1148, Shot06], [1148, 1337, Shot07], [1337, 1586, Shot08]]);
  return <C g={g} />;
};
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  const C = pick(g, [[1580, 1586, Shot08], [1586, 1697, Shot09], [1697, 1802, Shot10], [1802, 2020, Shot11], [2020, 2100, Shot12], [2100, 2219, Shot13], [2219, 2428, Shot14]]);
  return <C g={g} />;
};
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  const C = pick(g, [[2422, 2428, Shot14], [2428, 2596, Shot15], [2596, 2713, Shot16], [2713, 2900, Shot17], [2900, 3146, Shot18]]);
  return <C g={g} />;
};
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s5.from + frame;
  const C = pick(g, [[3140, 3146, Shot18], [3146, 3313, Shot19], [3313, 3495, Shot20], [3495, 3711, Shot21], [3711, 3897, Shot22], [3897, 4152, Shot23]]);
  return <C g={g} />;
};
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const C = pick(g, [[4146, 4152, Shot23], [4152, 4370, Shot24], [4370, 4608, Shot25], [4608, 4882, Shot26]]);
  return <C g={g} />;
};
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.closing.from + frame;
  const C = pick(g, [[4882, 4933, Shot26]]);
  return <C g={g} />;
};

/* ---------------- subtitle (pola Wayang: overlay global, teks = naskah persis) ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
        RUMAH TANPA BAYANGAN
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

export const RumahTanpaBayanganVideo: React.FC = () => {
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
