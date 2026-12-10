import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, EVENTS, STARTS} from './timing';
import {Dust, Fog} from './atmosphere';
import {RakaMemotret} from './characters/RakaMemotret';
import {BuMinah} from './characters/BuMinah';
import {ContactShadow, DarkroomSet, FotoCetak, FogBank, GangSet, TitleCard, Viewfinder} from './sets';

/* STORYBOARD: ~/workspace/remotion-rumah-yang-memotret-penghuninya/docs/storyboard.md
   26 shot = 26 baris naskah, 11 Sequence (dari timeline.json), 4138 frame.
   Kamera = scale/translate pada canvas 1080x1920; hard cut antar-shot
   DALAM scene (ganti transform di batas frame shot, tanpa crossfade — R69).
   Geometri DIKUNCI: lantai gang y=1460, rumah kosong x=340-740,
   jendela lantai atas x=470-610 y=560-760, rumah Bu Minah x=40-300,
   kamar gelap: meja x=180-900 y=1300-1460, tali foto y=600,
   safelight x=880 y=420. Ancaman (rumah) TIDAK PERNAH figur utuh.
   R73 (Paduka 2026-12-11 05.10 WIB): visual + karakter DIPERJELAS —
   wajah/ekspresi/gender terbaca sekali lirik di semua shot, rim light
   diperkuat, objek kunci (kamera/rol/foto) LEBIH BESAR, satu titik fokus
   per shot, subjek paling terang. Frame-check TOLAK shot yang karakternya
   samar, wajah tidak terbaca, atau objek kunci kecil/tersembunyi.
   Shot dirender dari helper per-shot (dipakai ulang di Sequence
   tetangga bila satu shot menyeberang batas Sequence). */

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

/* ================= SHOT 01 (baris 1) — gang magrib, rumah kosong, jendela menyala ================= */
const Shot01: React.FC<{g: number}> = ({g}) => {
  const raise = interpolate(g, [STARTS[0] + 5, STARTS[0] + 45], [0, 1], CL);
  const show = interpolate(g, [0, 24], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 0, to: 129, scale: 1, push: 1.03, ox: 540, oy: 1056}]}>
        <GangSet frame={g} time="magrib" fog={0.6} windowLit={1} moonShow={0.5} />
        {/* R73 frame-check f60: Raka terlalu kecil + menyatu dengan pintu
            gelap — DIPERBESAR (width 380) + glow amber di belakang supaya
            siluet + kamera + strap terpisah dari pintu */}
        <div style={{position: 'absolute', left: 430, top: 880, width: 420, height: 560, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,196,92,0.22) 0%, rgba(255,196,92,0) 70%)', filter: 'blur(12px)', pointerEvents: 'none'}} />
        <ContactShadow x={620} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={430} width={380} holdCamera={raise} headTurn={0.2} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.4} />
      </Cam>
      <TitleCard frame={g} lines={['RUMAH YANG MEMOTRET', 'PENGHUNINYA']} small="SILUET MALAM STORIES" show={show} size={54} top="9%" />
    </AbsoluteFill>
  );
};

/* ================= SHOT 02 (baris 2) — Raka berjalan di gang, memotret rumah-rumah kosong ================= */
const Shot02: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[1], STARTS[1] + 100], [360, 520], CL);
  const walkAmt = interpolate(g, [STARTS[1], STARTS[1] + 12, STARTS[1] + 88, STARTS[1] + 100], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 360) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 129, to: 291, scale: 1.1, push: 1.03, ox: 540, oy: 1056}]}>
        <GangSet frame={g} time="magrib" fog={0.4} windowLit={1} moonShow={0.4} />
        <ContactShadow x={walkX + 150} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} headTurn={0.3} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 03 (baris 3) — Raka berhenti, menatap rumah kosong ================= */
const Shot03: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 291, to: 426, scale: 1.25, push: 1.05, ox: 540, oy: 900}]}>
        <GangSet frame={g} time="magrib" fog={0.5} windowLit={1} moonShow={0.4} />
        {/* R73 frame-check f0350: Raka menyatu dengan pintu gelap — glow
            amber di belakang + skala kamera dinaikkan supaya terbaca */}
        <div style={{position: 'absolute', left: 240, top: 880, width: 420, height: 560, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,196,92,0.22) 0%, rgba(255,196,92,0) 70%)', filter: 'blur(12px)', pointerEvents: 'none'}} />
        <ContactShadow x={450} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={300} headTurn={0.45} headUp={0.2} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 04 (baris 4) — Bu Minah menegur, menunjuk rumah kosong ================= */
const Shot04: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[3] + 5, STARTS[3] + 30, STARTS[3] + 130, STARTS[3] + 155);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 426, to: 629, scale: 1.2, push: 1.03, ox: 540, oy: 1056}]}>
        <GangSet frame={g} time="magrib" fog={0.4} windowLit={1} houseWarm={0.8} moonShow={0.3} />
        <ContactShadow x={530} opacity={0.5} />
        <BuMinah frame={g} g={g} x={380} point={point} headTurn={0.2} />
        <ContactShadow x={850} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={700} headTurn={0.4} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 05 (baris 5) — Raka tertawa cuek, menolak ================= */
const Shot05: React.FC<{g: number}> = ({g}) => {
  const dismiss = ramp(g, STARTS[4] + 10, STARTS[4] + 35, STARTS[4] + 70, STARTS[4] + 95);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 629, to: 762, scale: 1.35, push: 1.03, ox: 640, oy: 1010}]}>
        <GangSet frame={g} time="magrib" fog={0.4} windowLit={1} houseWarm={0.8} />
        <ContactShadow x={630} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={480} smile={0.8} wave={dismiss * 0.6} headTurn={0.2} />
        <BuMinah frame={g} g={g} x={160} headDown={0.4} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 06 (baris 6) — Raka mengangkat kamera, 36x tekan ================= */
const Shot06: React.FC<{g: number}> = ({g}) => {
  const press = Math.max(
    ramp(g, EVENTS.rana_6a - 4, EVENTS.rana_6a, EVENTS.rana_6a + 4, EVENTS.rana_6a + 10),
    ramp(g, EVENTS.rana_6b - 4, EVENTS.rana_6b, EVENTS.rana_6b + 4, EVENTS.rana_6b + 10),
    ramp(g, EVENTS.rana_6c - 4, EVENTS.rana_6c, EVENTS.rana_6c + 4, EVENTS.rana_6c + 10)
  );
  const dim = interpolate(g, [STARTS[5], STARTS[5] + 140], [0, 0.25], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 762, to: 933, scale: 1.55, push: 1.04, ox: 640, oy: 1010}]}>
        <GangSet frame={g} time="magrib" fog={0.35} windowLit={1} moonShow={0.3} />
        <ContactShadow x={580} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={430} holdCamera={1} tremble={press * 0.3} />
        <Dust frame={g} />
      </Cam>
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: dim, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 07 (baris 7) — POV lensa: jendela menyala ================= */
const Shot07: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 933, to: 1076, scale: 1.25, push: 1.04, ox: 540, oy: 660}]}>
        <GangSet frame={g} time="magrib" fog={0.3} windowLit={1} moonShow={0.2} />
        <Dust frame={g} />
      </Cam>
      <Viewfinder frame={g} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 08 (baris 8) — Raka menurunkan kamera, bingung ================= */
const Shot08: React.FC<{g: number}> = ({g}) => {
  const lower = interpolate(g, [STARTS[7] + 10, STARTS[7] + 60], [1, 0], CL);
  const point = ramp(g, STARTS[7] + 50, STARTS[7] + 80, STARTS[7] + 100, STARTS[7] + 120);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1076, to: 1227, scale: 1.35, push: 1.03, ox: 600, oy: 1010}]}>
        <GangSet frame={g} time="magrib" fog={0.4} windowLit={1} moonShow={0.3} />
        {/* R73 frame-check f1150: Raka menyatu dengan pintu gelap */}
        <div style={{position: 'absolute', left: 340, top: 880, width: 420, height: 560, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,196,92,0.22) 0%, rgba(255,196,92,0) 70%)', filter: 'blur(12px)', pointerEvents: 'none'}} />
        <ContactShadow x={550} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={400} holdCamera={lower} point={point * 0.5} headDown={0.2} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 09 (baris 9) — kamar gelap: Raka mencuci rol ================= */
const Shot09: React.FC<{g: number}> = ({g}) => {
  const lift = ramp(g, STARTS[8] + 30, STARTS[8] + 60, STARTS[8] + 90, STARTS[8] + 110);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1227, to: 1356, scale: 1.2, push: 1.03, ox: 540, oy: 1100}]}>
        <DarkroomSet frame={g} photos={2} />
        {/* R73 frame-check f1290: Raka gelap-di-atas-gelap di kamar gelap */}
        <div style={{position: 'absolute', left: 370, top: 880, width: 420, height: 560, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,120,120,0.18) 0%, rgba(255,120,120,0) 70%)', filter: 'blur(12px)', pointerEvents: 'none'}} />
        <ContactShadow x={580} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={430} leanFwd={0.5} reachDown={0.5 + lift * 0.3} headDown={0.3} chestCam={0} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 10 (baris 10) — close-up tali foto: semua jendela menyala ================= */
const Shot10: React.FC<{g: number}> = ({g}) => {
  const glow = interpolate(g, [STARTS[9] + 10, STARTS[9] + 80], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1356, to: 1526, scale: 1.6, push: 1.04, ox: 540, oy: 675}]}>
        <DarkroomSet frame={g} photos={5} trayGlow={glow} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 11 (baris 11) — Raka menghitung foto, kok 37? ================= */
const Shot11: React.FC<{g: number}> = ({g}) => {
  // M1 (audit ulang v1): foto ke-37 WAJIB terlihat SELAMA beat menghitung —
  // ramp lama [60,95] baru muncul di ujung shot (f1590 opacity ~0,11).
  // Ramp baru [5,35]: foto terpisah penuh di meja sejak awal hitungan.
  const p37 = interpolate(g, [STARTS[10] + 5, STARTS[10] + 35], [0, 1], CL);
  const count = ramp(g, STARTS[10] + 5, STARTS[10] + 25, STARTS[10] + 55, STARTS[10] + 75);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1526, to: 1655, scale: 1.4, push: 1.03, ox: 540, oy: 1350}]}>
        <DarkroomSet frame={g} photos={5} photo37={p37} />
        <ContactShadow x={570} opacity={0.5} />
        {/* R77: kamera dada disembunyikan — kamera ada DI MEJA (set) */}
        <RakaMemotret frame={g} g={g} x={420} reachDown={0.4} countThree={count * 0.5} headDown={0.35} chestCam={0} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 12 (baris 12) — close-up FOTO KE-37: dari dalam rumah ================= */
const Shot12: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <FotoCetak frame={g} kind="dariDalam" pushIn={0.6} />
      <Fog frame={g} opacity={0.25} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 13 (baris 13) — Raka membeku menatap foto ke-37 ================= */
const Shot13: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1816, to: 1941, scale: 1.4, push: 1.04, ox: 640, oy: 1010}]}>
        <DarkroomSet frame={g} photos={5} />
        <ContactShadow x={630} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={480} holdPhoto={1} holdPhotoKind="dariDalam" freeze={0.7} tremble={0.35} headTurn={0.3} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 14 (baris 14) — malam berikutnya, jendela LEBIH TERANG ================= */
const Shot14: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1941, to: 2106, scale: 1.15, push: 1.05, ox: 540, oy: 700}]}>
        <GangSet frame={g} time="malam" fog={0.5} windowLit={1.4} moonShow={0.4} />
        {/* R73 frame-check f2020: Raka menyatu dengan pintu gelap */}
        <div style={{position: 'absolute', left: 290, top: 880, width: 420, height: 560, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,196,92,0.22) 0%, rgba(255,196,92,0) 70%)', filter: 'blur(12px)', pointerEvents: 'none'}} />
        <ContactShadow x={500} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={350} headUp={0.35} headTurn={0.2} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 15 (baris 15) — Bu Minah menegur lagi ================= */
const Shot15: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[14] + 5, STARTS[14] + 30, STARTS[14] + 100, STARTS[14] + 125);
  const walkAmt = interpolate(g, [STARTS[14] + 40, STARTS[14] + 55, STARTS[14] + 110, STARTS[14] + 125], [0, 0.7, 0.7, 0], CL);
  // R73 frame-check f2180: Raka terpotong di tepi kanan (walkX 680→780
  // terlalu jauh) — jarak jalan DIPENDEKKAN (680→700) + Cam digeser kiri
  const walkX = interpolate(g, [STARTS[14] + 40, STARTS[14] + 125], [680, 700], CL);
  const walkPhase = (walkX - 680) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2106, to: 2267, scale: 1.25, push: 1.03, ox: 580, oy: 1056}]}>
        <GangSet frame={g} time="malam" fog={0.4} windowLit={1.2} houseWarm={1} moonShow={0.3} />
        <ContactShadow x={500} opacity={0.5} />
        <BuMinah frame={g} g={g} x={350} point={point} />
        <ContactShadow x={walkX + 150} opacity={0.5} />
        {/* R73 walk-check: Raka MENJAUH dari Bu Minah (bergerak ke kanan) —
            flip DIHAPUS; flip membuatnya menghadap kiri sambil bergerak ke
            kanan = jalan mundur */}
        <RakaMemotret frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 16 (baris 16) — Raka berjalan ke rumah, keras kepala ================= */
const Shot16: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[15], STARTS[15] + 110], [380, 560], CL);
  const walkAmt = interpolate(g, [STARTS[15], STARTS[15] + 12, STARTS[15] + 98, STARTS[15] + 110], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 380) / 53;
  // M4 (audit ulang v1): Raka MENOLEH ke Bu Minah sambil bicara — kepala
  // berputar ke kiri (headFlip ramp 0→1 di awal dialog, kembali 0 di
  // ujung) sambil badan tetap berjalan ke kanan. Bukan flip badan
  // (itu jalan mundur — lihat Shot15).
  const lookBack = ramp(g, STARTS[15] + 5, STARTS[15] + 15, STARTS[15] + 95, STARTS[15] + 110);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2267, to: 2429, scale: 1.15, push: 1.03, ox: 540, oy: 1056}]}>
        <GangSet frame={g} time="malam" fog={0.4} windowLit={1.2} houseWarm={1} />
        <BuMinah frame={g} g={g} x={180} headDown={0.3} />
        <ContactShadow x={walkX + 150} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} headTurn={0.3} jawSet={0.4} headFlip={lookBack} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 17 (baris 17) — Raka memasukkan rol film baru ================= */
const Shot17: React.FC<{g: number}> = ({g}) => {
  const load = ramp(g, STARTS[16] + 20, STARTS[16] + 50, STARTS[16] + 80, STARTS[16] + 105);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2429, to: 2573, scale: 1.5, push: 1.03, ox: 640, oy: 1250}]}>
        <GangSet frame={g} time="malam" fog={0.4} windowLit={1.2} />
        <ContactShadow x={600} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={450} holdRoll={0.6 + load * 0.4} leanFwd={0.3} headDown={0.25} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 18 (baris 18) — Raka mengarahkan kamera, tekan sekali ================= */
const Shot18: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2573, to: 2724, scale: 1.6, push: 1.03, ox: 640, oy: 1010}]}>
        <GangSet frame={g} time="malam" fog={0.35} windowLit={1.2} />
        <ContactShadow x={580} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={430} holdCamera={1} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 19 (baris 19) — KILAT kamera, jendela padam ================= */
const Shot19: React.FC<{g: number}> = ({g}) => {
  const fl = interpolate(g, [EVENTS.rana_19, EVENTS.rana_19 + 2, EVENTS.rana_19 + 3, EVENTS.rana_19 + 8], [0, 1, 1, 0], CL);
  const lit = g < EVENTS.rana_19 + 2 ? 1.2 : 0;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      {/* M5 (audit ulang v1): framing storyboard = close-up tangan+kamera.
          Scale 2,4 (oy 1020) MEMOTONG jendela menyala di atas frame —
          beat "jendela padam" hilang. Kompromi: scale 2,2 + oy 950
          (jendela penuh tetap di frame, tangan+kamera lebih besar).
          Dicek still f2735/f2750; bila jendela terpotong, kembalikan 2,0. */}
      <Cam g={g} shots={[{from: 2724, to: 2882, scale: 2.2, push: 1.02, ox: 640, oy: 950}]}>
        <GangSet frame={g} time="malam" fog={0.3} windowLit={lit} flash={fl} />
        <ContactShadow x={580} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={430} holdCamera={1} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 20 (baris 20) — Raka bingung: kok mati lampunya? ================= */
const Shot20: React.FC<{g: number}> = ({g}) => {
  const lower = interpolate(g, [STARTS[19] + 5, STARTS[19] + 45], [1, 0], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2882, to: 2994, scale: 1.35, push: 1.03, ox: 600, oy: 1010}]}>
        <GangSet frame={g} time="malam" fog={0.4} windowLit={0} moonShow={0.3} />
        {/* R73 frame-check f2940: gang gelap (jendela padam) — glow LEMBUT
            supaya Raka tetap terpisah dari pintu tanpa merusak mood gelap */}
        <div style={{position: 'absolute', left: 340, top: 880, width: 420, height: 560, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,196,92,0.15) 0%, rgba(255,196,92,0) 70%)', filter: 'blur(12px)', pointerEvents: 'none'}} />
        <ContactShadow x={550} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={400} holdCamera={lower} headDown={0.2} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 21 (baris 21) — kamar gelap: cuci rol terakhir, tangan gemetar ================= */
const Shot21: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2994, to: 3130, scale: 1.3, push: 1.03, ox: 540, oy: 1200}]}>
        <DarkroomSet frame={g} photos={3} />
        {/* R73 frame-check f3060: Raka menyatu dengan dinding kamar gelap */}
        <div style={{position: 'absolute', left: 370, top: 880, width: 420, height: 560, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,120,120,0.18) 0%, rgba(255,120,120,0) 70%)', filter: 'blur(12px)', pointerEvents: 'none'}} />
        <ContactShadow x={580} opacity={0.5} />
        {/* R77: kamera dada disembunyikan — kamera ada DI MEJA (set).
            M2: reachDown 0,8 = tangan + rol turun mencelup ke nampan
            (holdRoll ikut reachDown — lihat Figure.tsx). */}
        <RakaMemotret frame={g} g={g} x={430} leanFwd={0.5} tremble={0.55} holdRoll={0.8} headDown={0.3} chestCam={0} reachDown={0.8} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 22 (baris 22) — close-up FOTO TERAKHIR: jendela KOSONG ================= */
const Shot22: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <FotoCetak frame={g} kind="kosong" pushIn={0.4} />
      <Fog frame={g} opacity={0.25} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 23 (baris 23) — Raka bingung menunjuk foto jendela kosong ================= */
const Shot23: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[22] + 10, STARTS[22] + 30, STARTS[22] + 60, STARTS[22] + 75);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3298, to: 3427, scale: 1.4, push: 1.03, ox: 640, oy: 1100}]}>
        <DarkroomSet frame={g} photos={3} />
        <ContactShadow x={630} opacity={0.5} />
        <RakaMemotret frame={g} g={g} x={480} holdPhoto={0.8} holdPhotoKind="kosong" point={point * 0.5} headDown={0.2} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 24 (baris 24) — PAYOFF: foto berubah, Raka di jendela =================
   R76 (Paduka 2026-12-11 05.29 WIB): reveal DITAHAN + DIPERBESAR — foto
   menunjukkan jendela KOSONG (sama seperti Shot 22) sampai kata "kini
   berdiri dirinya sendiri" (f3510-3550), lalu jendela menyala + Raka
   muncul (fade-in) + boom di mix. Foto DIPERBESAR (pushIn 2). Twist
   yang lewat begitu saja = cacat penyajian. */
const Shot24: React.FC<{g: number}> = ({g}) => {
  const reveal = interpolate(g, [EVENTS.reveal_24 - 40, EVENTS.reveal_24], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <FotoCetak frame={g} kind="rakaDiJendela" pushIn={2} reveal={reveal} />
      <Fog frame={g} opacity={0.2} />
    </AbsoluteFill>
  );
};

/* ================= SHOT 25 (baris 25) — rumah akhirnya punya penghuni ================= */
const Shot25: React.FC<{g: number}> = ({g}) => {
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3608, to: 3781, scale: 1.05, push: 1.04, ox: 540, oy: 700}]}>
        <GangSet frame={g} time="malam" fog={0.5} windowLit={1} windowRaka={1} moonShow={0.4} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 26 (baris 26) — komposisi Shot 01 terbalik + kartu penutup ================= */
const Shot26: React.FC<{g: number}> = ({g}) => {
  const raise = interpolate(g, [STARTS[25] + 30, STARTS[25] + 80], [0, 1], CL);
  const cardIn = interpolate(g, [STARTS[25] + 205, STARTS[25] + 265], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3781, to: 4138, scale: 1, push: 1.04, ox: 540, oy: 700}]}>
        <GangSet frame={g} time="malam" fog={0.5} windowLit={1} windowRaka={raise} moonShow={0.4} />
        <Dust frame={g} />
        <Fog frame={g} opacity={0.35} />
      </Cam>
      <TitleCard frame={g} lines={['RUMAH YANG MEMOTRET', 'PENGHUNINYA — TAMAT']} small="SILUET MALAM STORIES" show={cardIn} size={54} top="30%" />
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
  const C = pick(g, [[0, 129, Shot01]]);
  return <C g={g} />;
};
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  const C = pick(g, [[117, 129, Shot01], [129, 291, Shot02], [291, 420, Shot03]]);
  return <C g={g} />;
};
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const C = pick(g, [[414, 426, Shot03], [426, 629, Shot04], [629, 756, Shot05]]);
  return <C g={g} />;
};
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  const C = pick(g, [[750, 762, Shot06], [762, 933, Shot06], [933, 1076, Shot07], [1076, 1221, Shot08]]);
  return <C g={g} />;
};
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  const C = pick(g, [[1215, 1227, Shot08], [1227, 1356, Shot09], [1356, 1526, Shot10], [1526, 1649, Shot11]]);
  return <C g={g} />;
};
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s5.from + frame;
  const C = pick(g, [[1643, 1655, Shot11], [1655, 1816, Shot12], [1816, 1935, Shot13]]);
  return <C g={g} />;
};
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const C = pick(g, [[1929, 1941, Shot13], [1941, 2106, Shot14], [2106, 2267, Shot15], [2267, 2423, Shot16]]);
  return <C g={g} />;
};
const Scene7: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s7.from + frame;
  const C = pick(g, [[2417, 2429, Shot16], [2429, 2573, Shot17], [2573, 2724, Shot18], [2724, 2882, Shot19], [2882, 2988, Shot20]]);
  return <C g={g} />;
};
const Scene8: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s8.from + frame;
  const C = pick(g, [[2982, 2994, Shot20], [2994, 3130, Shot21], [3130, 3298, Shot22], [3298, 3427, Shot23], [3427, 3602, Shot24]]);
  return <C g={g} />;
};
const Scene9: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s9.from + frame;
  const C = pick(g, [[3596, 3608, Shot24], [3608, 3781, Shot25], [3781, 4087, Shot26]]);
  return <C g={g} />;
};
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.closing.from + frame;
  const C = pick(g, [[4081, 4138, Shot26]]);
  return <C g={g} />;
};

/* ---------------- subtitle (pola Wayang: overlay global, teks = naskah persis) ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
        RUMAH YANG MEMOTRET PENGHUNINYA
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

export const RumahYangMemotretPenghuninyaVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <Sequence from={SCENES.opening.from} durationInFrames={SCENES.opening.dur}><Opening /></Sequence>
      <Sequence from={SCENES.s1.from} durationInFrames={SCENES.s1.dur}><Scene1 /></Sequence>
      <Sequence from={SCENES.s2.from} durationInFrames={SCENES.s2.dur}><Scene2 /></Sequence>
      <Sequence from={SCENES.s3.from} durationInFrames={SCENES.s3.dur}><Scene3 /></Sequence>
      <Sequence from={SCENES.s4.from} durationInFrames={SCENES.s4.dur}><Scene4 /></Sequence>
      <Sequence from={SCENES.s5.from} durationInFrames={SCENES.s5.dur}><Scene5 /></Sequence>
      <Sequence from={SCENES.s6.from} durationInFrames={SCENES.s6.dur}><Scene6 /></Sequence>
      <Sequence from={SCENES.s7.from} durationInFrames={SCENES.s7.dur}><Scene7 /></Sequence>
      <Sequence from={SCENES.s8.from} durationInFrames={SCENES.s8.dur}><Scene8 /></Sequence>
      <Sequence from={SCENES.s9.from} durationInFrames={SCENES.s9.dur}><Scene9 /></Sequence>
      <Sequence from={SCENES.closing.from} durationInFrames={SCENES.closing.dur}><Closing /></Sequence>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 82% 60% at 50% 44%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.36) 74%, rgba(0,0,0,0.72) 100%)', pointerEvents: 'none'}} />
      <Subtitles />
      <Audio src={staticFile('assets/mix.wav')} volume={1} />
    </AbsoluteFill>
  );
};
