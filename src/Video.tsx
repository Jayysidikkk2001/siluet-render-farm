import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, EVENTS, STARTS} from './timing';
import {Dust, Fog} from './atmosphere';
import {Dadan} from './characters/Dadan';
import {Ibu} from './characters/Ibu';
import {BerandaSet, ContactShadow, GangSet, InteriorSet, JariCloseup, KembangDiNisan, KembangJatuh, KuburanSet, LenteraLantai, SentuhUkiran, TitleCard} from './sets';

/* STORYBOARD: ~/workspace/your_files/video-jangan-menunjuk-kuburan/storyboard-jangan-menunjuk-kuburan.md
   26 shot = 26 baris naskah, 8 Sequence (dari audio/timeline.json), 4575 frame.
   Kamera = scale/translate pada canvas 1080x1920; hard cut antar-shot
   DALAM scene (ganti transform di batas frame shot, tanpa crossfade — R69).
   Geometri DIKUNCI: lantai y=1460, nisan Karmin x=150-320, Sarta x=800-970,
   NISAN BARU x=440-640 y=1150-1460 (TETAP Shot 19-25), pohon kamboja kiri,
   pagar bambu, jalan tanah dari kanan bawah. Ibu TIDAK PERNAH di kuburan.
   R77: lentera SATU wujud per shot (tangan kiri Dadan ATAU di lantai —
   JANGAN dua-duanya). R69: swap nisan A->B SATU threshold
   (EVENTS.reveal_23 = frame 3853), tumpang tindih NOL.
   ASUMSI (dicatat di laporan): pola lentera mengikuti preseden Babi —
   saat Dadan menunjuk (tangan depan), lentera pindah ke tangan belakang
   (rig Figure `frontBusy`); satu lentera per shot tetap terjaga. */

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

/* ================= SHOT 01 (baris 1) — hook: Dadan menunjuk nisan, lentera kiri ================= */
const Shot01: React.FC<{g: number}> = ({g}) => {
  const point = interpolate(g, [STARTS[0] + 10, STARTS[0] + 40], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 0, to: 228, scale: 1.08, push: 1.02, ox: 540, oy: 1056}]}>
        <KuburanSet frame={g} time="magrib" fog={0.5} />
        <ContactShadow x={540} opacity={0.5} />
        <Dadan frame={g} g={g} x={380} width={330} point={point} finger={1} lantern={1} headTurn={0.2} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.4} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 02 (baris 2) — Dadan berjalan di gang ke kuburan ================= */
const Shot02: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[1], STARTS[1] + 150], [700, 340], CL);
  const walkAmt = interpolate(g, [STARTS[1], STARTS[1] + 12, STARTS[1] + 138, STARTS[1] + 150], [0, 1, 1, 0], CL);
  const walkPhase = (700 - walkX) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 228, to: 408, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: -40}]}>
        <GangSet frame={g} time="magrib" fog={0.4} />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Dadan frame={g} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={walkPhase} lantern={1} headTurn={0.3} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 03 (baris 3) — berjalan di antara nisan, menunjuk-nunjuk ================= */
const Shot03: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[2], STARTS[2] + 170], [300, 480], CL);
  const walkAmt = interpolate(g, [STARTS[2], STARTS[2] + 12, STARTS[2] + 158, STARTS[2] + 170], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 300) / 53;
  // menunjuk bergantian ke tiap nisan: dua pulsa point
  const point = Math.max(
    ramp(g, STARTS[2] + 20, STARTS[2] + 45, STARTS[2] + 85, STARTS[2] + 110),
    ramp(g, STARTS[2] + 110, STARTS[2] + 135, STARTS[2] + 170, STARTS[2] + 195)
  );
  const headTurn = Math.sin(interpolate(g, [STARTS[2], STARTS[2] + 170], [0, Math.PI * 2], CL)) * 0.3;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 408, to: 620, scale: 1.1, push: 1.06, ox: 540, oy: 1056}]}>
        <KuburanSet frame={g} time="magrib" fog={0.5} />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Dadan frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} point={point} finger={1} lantern={1} headTurn={headTurn} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.4} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 04 (baris 4) — MCU Dadan membaca nama Karmin, Sarta ================= */
const Shot04: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[3] + 5, STARTS[3] + 25, STARTS[3] + 80, STARTS[3] + 105);
  const smile = interpolate(g, [STARTS[3] + 90, STARTS[3] + 120], [0, 0.8], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 620, to: 755, scale: 1.4, push: 1.03, ox: 500, oy: 1100}]}>
        <KuburanSet frame={g} time="magrib" fog={0.4} />
        <Dadan frame={g} g={g} x={620} flip point={point} finger={1} lantern={1} smile={smile} headDown={0.15} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 05 (baris 5) — wide beranda, Ibu melihat dari jauh ================= */
const Shot05: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 755, to: 902, scale: 1, push: 1.02, ox: 540, oy: 1056}]}>
      <BerandaSet frame={g} time="magrib" />
      <ContactShadow x={440} opacity={0.5} />
      <Ibu frame={g} g={g} x={300} headTurn={0.4} leanFwd={0.15} />
      {/* Dadan siluet kecil jauh di kanan + titik lentera */}
      <Dadan frame={g} g={g} x={880} width={110} lantern={1} />
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 06 (baris 6) — Ibu menunjuk ke kuburan, memanggil ================= */
const Shot06: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[5] + 5, STARTS[5] + 25, STARTS[5] + 100, STARTS[5] + 125);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 902, to: 1067, scale: 1.5, push: 1, ox: 540, oy: 1100}]}>
        <BerandaSet frame={g} time="magrib" />
        <Ibu frame={g} g={g} x={380} point={point} leanFwd={0.3} headDown={0.1} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 07 (baris 7) — Dadan di halaman, melambaikan meremehkan ================= */
const Shot07: React.FC<{g: number}> = ({g}) => {
  const wave = ramp(g, STARTS[6] + 10, STARTS[6] + 30, STARTS[6] + 90, STARTS[6] + 120);
  const smile = interpolate(g, [STARTS[6], STARTS[6] + 30], [0, 0.9], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1067, to: 1212, scale: 1.4, push: 1, ox: 540, oy: 1100}]}>
        <BerandaSet frame={g} time="magrib" />
        <Dadan frame={g} g={g} x={420} flip wave={wave} smile={smile} lantern={1} headShake={0.3} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 08 (baris 8) — Ibu melangkah, menunjuk, contoh gigit jari ================= */
const Shot08: React.FC<{g: number}> = ({g}) => {
  const stepX = interpolate(g, [STARTS[7], STARTS[7] + 40], [340, 400], CL);
  const stepAmt = interpolate(g, [STARTS[7], STARTS[7] + 8, STARTS[7] + 32, STARTS[7] + 40], [0, 1, 1, 0], CL);
  const stepPhase = (stepX - 340) / 53;
  const point = ramp(g, STARTS[7] + 40, STARTS[7] + 60, STARTS[7] + 110, STARTS[7] + 130);
  const bite = interpolate(g, [STARTS[7] + 130, STARTS[7] + 160], [0, 0.9], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1212, to: 1402, scale: 1.5, push: 1, ox: 540, oy: 1100}]}>
        <BerandaSet frame={g} time="magrib" />
        <Ibu frame={g} g={g} x={stepX} walkAmt={stepAmt} walkPhase={stepPhase} point={point * (1 - bite)} coverMouth={bite} leanFwd={0.25} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 09 (baris 9) — Dadan berjalan masuk rumah, Ibu pasrah ================= */
const Shot09: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[8], STARTS[8] + 130], [700, 380], CL);
  const walkAmt = interpolate(g, [STARTS[8], STARTS[8] + 12, STARTS[8] + 118, STARTS[8] + 130], [0, 1, 1, 0], CL);
  const walkPhase = (700 - walkX) / 53;
  const dipOut = interpolate(g, [STARTS[8] + 162, STARTS[8] + 172], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1402, to: 1574, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: 30}]}>
        <BerandaSet frame={g} time="magrib" />
        <Ibu frame={g} g={g} x={220} headDown={0.5} leanFwd={0.1} />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Dadan frame={g} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={walkPhase} lantern={1} smile={0.5} headShake={0.2} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
      <FadeBlack opacity={dipOut} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 10 (baris 10) — INSERT: jari KAKU di atas meja ================= */
const Shot10: React.FC<{g: number}> = ({g}) => {
  const dipIn = interpolate(g, [STARTS[9], STARTS[9] + 10], [1, 0], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <JariCloseup frame={g} bend={0} tremble={0.5} light="lamp" />
      <FadeBlack opacity={dipIn} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 11 (baris 11) — Dadan duduk bersila, menatap jari kaku ================= */
const Shot11: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 1737, to: 1860, scale: 1.5, push: 1, ox: 540, oy: 1400}]}>
      <InteriorSet frame={g} time="malam" fog={0.3} />
      <Dadan frame={g} g={g} x={400} pose="sitFloor" sitFloorAmt={1} point={0.7} finger={2} headDown={0.55} tremble={0.2} />
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 12 (baris 12) — Ibu di ambang pintu menegur ================= */
const Shot12: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[11] + 5, STARTS[11] + 25, STARTS[11] + 80, STARTS[11] + 105);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1860, to: 1987, scale: 1.25, push: 1, ox: 520, oy: 1300}]}>
        <InteriorSet frame={g} time="malam" fog={0.35} />
        <Dadan frame={g} g={g} x={250} pose="sitFloor" sitFloorAmt={1} point={0.5} finger={2} headTurn={0.4} />
        <Ibu frame={g} g={g} x={640} point={point} leanFwd={0.2} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 13 (baris 13) — Dadan menggigit jari, tetap kaku->bengkok ================= */
const Shot13: React.FC<{g: number}> = ({g}) => {
  const bite = ramp(g, STARTS[12] + 10, STARTS[12] + 40, STARTS[12] + 90, STARTS[12] + 120);
  // transisi akhir shot: ujung jari menekuk sedikit (kaku 2 -> bengkok 3)
  const fingerState = interpolate(g, [STARTS[12] + 100, STARTS[12] + 136], [2, 2.6], CL);
  const dipOut = interpolate(g, [STARTS[12] + 126, STARTS[12] + 136], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1987, to: 2123, scale: 1.5, push: 1, ox: 540, oy: 1400}]}>
        <InteriorSet frame={g} time="malam" fog={0.3} />
        <div style={{position: 'absolute', inset: 0, opacity: 0.45}}>
          <Ibu frame={g} g={g} x={680} width={180} headDown={0.3} />
        </div>
        <Dadan frame={g} g={g} x={380} pose="sitFloor" sitFloorAmt={1} coverMouth={bite} finger={fingerState} headDown={0.5} tremble={0.25} />
        <Dust frame={g} />
      </Cam>
      <FadeBlack opacity={dipOut} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 14 (baris 14) — INSERT: jari MEMBENGKOK + jendela pagi ================= */
const Shot14: React.FC<{g: number}> = ({g}) => {
  const dipIn = interpolate(g, [STARTS[13], STARTS[13] + 10], [1, 0], CL);
  const bend = interpolate(g, [STARTS[13] + 10, STARTS[13] + 100], [0, 1], CL);
  const dipOut = interpolate(g, [STARTS[13] + 168, STARTS[13] + 178], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <JariCloseup frame={g} bend={bend} tremble={0.2} light="pagi" />
      <FadeBlack opacity={Math.max(dipIn, dipOut)} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 15 (baris 15) — lengan terangkat sendiri menunjuk kuburan ================= */
const Shot15: React.FC<{g: number}> = ({g}) => {
  const dipIn = interpolate(g, [STARTS[14], STARTS[14] + 10], [1, 0], CL);
  const point = interpolate(g, [STARTS[14] + 5, STARTS[14] + 45], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2301, to: 2478, scale: 1.3, push: 1.06, ox: 540, oy: 1150}]}>
        <InteriorSet frame={g} time="malam" fog={0.4} />
        <Dadan frame={g} g={g} x={420} point={point} finger={4} headTurn={0.5} tremble={0.35} />
        <Dust frame={g} />
      </Cam>
      <FadeBlack opacity={dipIn} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 16 (baris 16) — Dadan menahan jari dengan tangan kiri ================= */
const Shot16: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 2478, to: 2643, scale: 1.6, push: 1, ox: 540, oy: 1200}]}>
      <InteriorSet frame={g} time="malam" fog={0.35} />
      <Dadan frame={g} g={g} x={420} point={1} finger={4} holdWrist={1} tremble={0.45} leanFwd={0.3} jawSet={0.7} />
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 17 (baris 17) — Ibu mengartikan: jari memanggil pulang ================= */
const Shot17: React.FC<{g: number}> = ({g}) => {
  const dipOut = interpolate(g, [STARTS[16] + 165, STARTS[16] + 175], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2643, to: 2788, scale: 1.3, push: 1, ox: 540, oy: 1150}]}>
        <InteriorSet frame={g} time="malam" fog={0.4} />
        <Dadan frame={g} g={g} x={320} point={0.9} finger={4} holdWrist={0.7} headTurn={0.4} tremble={0.3} />
        <Ibu frame={g} g={g} x={670} headDown={0.4} leanFwd={0.1} />
        <Dust frame={g} />
      </Cam>
      <FadeBlack opacity={dipOut} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 18 (baris 18) — malam ketiga: berjalan mengikuti jari ================= */
const Shot18: React.FC<{g: number}> = ({g}) => {
  const dipIn = interpolate(g, [STARTS[17], STARTS[17] + 10], [1, 0], CL);
  const walkX = interpolate(g, [STARTS[17], STARTS[17] + 160], [700, 340], CL);
  const walkAmt = interpolate(g, [STARTS[17], STARTS[17] + 12, STARTS[17] + 148, STARTS[17] + 160], [0, 1, 1, 0], CL);
  const walkPhase = (700 - walkX) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2788, to: 2990, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: -40}]}>
        <GangSet frame={g} time="malam" fog={0.5} />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Dadan frame={g} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={walkPhase} point={1} finger={4} lantern={1} headTurn={0.3} tremble={0.2} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.45} />
      </Cam>
      <FadeBlack opacity={dipIn} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 19 (baris 19) — jari BERHENTI di nisan baru tanpa nama ================= */
const Shot19: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[18], STARTS[18] + 40], [780, 620], CL);
  const walkAmt = interpolate(g, [STARTS[18], STARTS[18] + 8, STARTS[18] + 32, STARTS[18] + 40], [0, 1, 1, 0], CL);
  const walkPhase = (780 - walkX) / 53;
  const lanternUp = interpolate(g, [STARTS[18] + 40, STARTS[18] + 90], [0, 0.3], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2990, to: 3181, scale: 1, push: 1.02, ox: 540, oy: 1056}]}>
        <KuburanSet frame={g} time="malam" fog={0.6} showNew newForm="A" />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Dadan frame={g} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={walkPhase} point={1} finger={4} lantern={1} holdUp={lanternUp} headDown={0.25} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 20 (baris 20) — Dadan menunduk ke nisan, menoleh sekeliling ================= */
const Shot20: React.FC<{g: number}> = ({g}) => {
  const headDown = interpolate(g, [STARTS[19], STARTS[19] + 50], [0, 0.6], CL);
  const headTurn = Math.sin(interpolate(g, [STARTS[19] + 60, STARTS[19] + 140], [0, Math.PI], CL)) * 0.45;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3181, to: 3330, scale: 1.6, push: 1, ox: 560, oy: 1150}]}>
        <KuburanSet frame={g} time="malam" fog={0.55} showNew newForm="A" />
        <Dadan frame={g} g={g} x={620} flip point={1} finger={4} lantern={1} headDown={headDown} headTurn={headTurn} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 21 (baris 21) — jongkok, menabur kembang; lentera DI TANAH ================= */
const Shot21: React.FC<{g: number}> = ({g}) => {
  const crouch = interpolate(g, [STARTS[20], STARTS[20] + 40], [0, 1], CL);
  const scatter = interpolate(g, [STARTS[20] + 50, STARTS[20] + 110], [0, 1], CL);
  const flowers = 1 - interpolate(g, [STARTS[20] + 50, STARTS[20] + 110], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3330, to: 3503, scale: 1, push: 1.02, ox: 500, oy: 1150}]}>
        <KuburanSet frame={g} time="malam" fog={0.6} showNew newForm="A" />
        {/* R77: lentera SATU wujud — di tanah, BUKAN di tangan Dadan */}
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <LenteraLantai frame={g} dim={0} x={300} y={1460} />
          <KembangJatuh p={scatter} x={640} yTop={1180} yLand={1230} />
          {scatter >= 1 && <KembangDiNisan x={540} y={1230} />}
        </svg>
        <Dadan frame={g} g={g} x={600} width={280} flip pose="crouch" crouchAmt={crouch} reachDown={0.6} flowers={flowers} headDown={0.6} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.45} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 22 (baris 22) — INSERT: kembang di nisan, lentera meredup ================= */
const Shot22: React.FC<{g: number}> = ({g}) => {
  const dim = interpolate(g, [STARTS[21], STARTS[21] + 150], [0, 1], CL);
  const reach = ramp(g, STARTS[21] + 60, STARTS[21] + 90, STARTS[21] + 130, STARTS[21] + 150);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3503, to: 3669, scale: 1.3, push: 1, ox: 540, oy: 1300}]}>
        <KuburanSet frame={g} time="malam" fog={0.55} showNew newForm="A" />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <KembangDiNisan x={540} y={1230} />
          <LenteraLantai frame={g} dim={dim} x={760} y={1460} />
        </svg>
        <div style={{position: 'absolute', inset: 0, opacity: 0.5}}>
          <Dadan frame={g} g={g} x={720} width={200} reachDown={reach * 0.5} headDown={0.4} />
        </div>
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 23 (baris 23) — REVEAL: nisan A -> "DADAN" (swap frame-exact) ================= */
const Shot23: React.FC<{g: number}> = ({g}) => {
  // SATU threshold untuk hilang A + muncul B (R69): EVENTS.reveal_23 = 3853.
  const swapped = g >= EVENTS.reveal_23;
  const freeze = interpolate(g, [EVENTS.reveal_23, EVENTS.reveal_23 + 20], [0, 1], CL);
  const point = interpolate(g, [EVENTS.reveal_23, EVENTS.reveal_23 + 30], [0, 0.5], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3669, to: 3893, scale: 1.1, push: 1, ox: 540, oy: 1150}]}>
        <KuburanSet frame={g} time="malam" fog={0.6} showNew newForm={swapped ? 'B' : 'A'} />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <KembangDiNisan x={540} y={1230} />
          <LenteraLantai frame={g} dim={1} x={300} y={1460} />
        </svg>
        <Dadan frame={g} g={g} x={620} flip point={point} finger={1} headDown={swapped ? 0.2 : 0.55} freeze={freeze} tremble={swapped ? 0.3 : 0} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 24 (baris 24) — INSERT: ukiran "DADAN" disentuh jari ================= */
const Shot24: React.FC<{g: number}> = ({g}) => {
  const dipOut = interpolate(g, [STARTS[23] + 105, STARTS[23] + 115], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <SentuhUkiran frame={g} tremble={0.4} />
      <FadeBlack opacity={dipOut} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 25 (baris 25) — pagi: jari lurus lagi, nisan tetap ada ================= */
const Shot25: React.FC<{g: number}> = ({g}) => {
  const dipIn = interpolate(g, [STARTS[24], STARTS[24] + 10], [1, 0], CL);
  const headDown = interpolate(g, [STARTS[24] + 60, STARTS[24] + 120], [0.3, 0.6], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3962, to: 4192, scale: 1, push: 1.04, ox: 540, oy: 1056}]}>
        <KuburanSet frame={g} time="pagi" fog={0.4} moonShow={0.3} showNew newForm="B" />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <KembangDiNisan x={540} y={1230} />
          <LenteraLantai frame={g} dim={1} x={300} y={1460} />
        </svg>
        {/* F7: x 700->620 (kaki keluar dari nisan Sarta, mendarat di celah);
            point 0.5->0.85 (tangan terangkat menatap telunjuk lurus, sesuai
            storyboard: "tangan kanan terangkat — jarinya lurus lagi") */}
        <Dadan frame={g} g={g} x={620} flip point={0.85} finger={1} headDown={headDown} headTurn={0.25} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
      <FadeBlack opacity={dipIn} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 26 (baris 26) — PENUTUP: komposisi Shot 01, pagi ================= */
const Shot26: React.FC<{g: number}> = ({g}) => {
  const cardIn = interpolate(g, [STARTS[25] + 10, STARTS[25] + 70], [0, 1], CL);
  // F7: Dadan DI SAMPING nisan (kanan, x 760->640), BUKAN di depannya —
  // walk lama [390,300] menutupi ukiran "DADAN" jadi terbaca "DA AN".
  // Cermin Shot 01: Dadan kanan frame menghadap nisan tengah, nama utuh
  // terbaca; kaki mendarat di celah nisan baru–Sarta.
  const walkX = interpolate(g, [STARTS[25] + 250, STARTS[25] + 340], [760, 640], CL);
  const walkAmt = interpolate(g, [STARTS[25] + 250, STARTS[25] + 262, STARTS[25] + 328, STARTS[25] + 340], [0, 1, 1, 0], CL);
  const walkPhase = (760 - walkX) / 53;
  const fadeOut = interpolate(g, [4560, 4575], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 4192, to: 4575, scale: 1, push: 1.02, ox: 540, oy: 1056}]}>
        <KuburanSet frame={g} time="pagi" fog={0.4} moonShow={0} showNew newForm="B" />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <KembangDiNisan x={540} y={1230} />
        </svg>
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Dadan frame={g} g={g} x={walkX} width={280} flip walkAmt={walkAmt} walkPhase={walkPhase} headDown={0.4} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
      <TitleCard frame={g} lines={['JANGAN MENUNJUK KUBURAN', '— TAMAT —']} small="Follow Siluet Malam Stories — satu video, satu larangan" show={cardIn} size={64} top="12%" />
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
  const C = pick(g, [[0, 228, Shot01]]);
  return <C g={g} />;
};
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  const C = pick(g, [[222, 228, Shot01], [228, 408, Shot02], [408, 620, Shot03], [620, 749, Shot04]]);
  return <C g={g} />;
};
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const C = pick(g, [[749, 755, Shot04], [755, 902, Shot05], [902, 1067, Shot06], [1067, 1212, Shot07], [1212, 1396, Shot08]]);
  return <C g={g} />;
};
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  const C = pick(g, [[1396, 1402, Shot08], [1402, 1574, Shot09], [1574, 1737, Shot10], [1737, 1860, Shot11], [1860, 1987, Shot12], [1987, 2117, Shot13]]);
  return <C g={g} />;
};
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  const C = pick(g, [[2117, 2123, Shot13], [2123, 2301, Shot14], [2301, 2478, Shot15], [2478, 2643, Shot16], [2643, 2782, Shot17]]);
  return <C g={g} />;
};
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s5.from + frame;
  const C = pick(g, [[2782, 2788, Shot17], [2788, 2990, Shot18], [2990, 3181, Shot19], [3181, 3330, Shot20], [3330, 3503, Shot21], [3503, 3669, Shot22], [3669, 3887, Shot23]]);
  return <C g={g} />;
};
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const C = pick(g, [[3887, 3893, Shot23], [3893, 3962, Shot24], [3962, 4192, Shot25], [4192, 4524, Shot26]]);
  return <C g={g} />;
};
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.closing.from + frame;
  const C = pick(g, [[4524, 4575, Shot26]]);
  return <C g={g} />;
};

/* ---------------- subtitle (overlay global, teks = naskah persis) ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
        JANGAN MENUNJUK KUBURAN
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

export const JanganMenunjukKuburanVideo: React.FC = () => {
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
