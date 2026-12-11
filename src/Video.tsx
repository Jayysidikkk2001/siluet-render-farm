import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, STARTS} from './timing';
import {Dust} from './atmosphere';
import {Wulan} from './characters/Wulan';
import {MbahDarno} from './characters/MbahDarno';
import {YuSarmi} from './characters/YuSarmi';
import {AsapDupa, BungaBesar, ContactShadow, DapurSet, DupaTertancap, FogThin, JalanSet, KeranjangDiTanah, KuburanSet, KuntumCount, MakamIbuSet, NisanJawa, PitaDiMakam, SelokanSet, ShadowWall, TitleCard} from './sets';

/* STORYBOARD: ~/workspace/your_files/video-kamboja/storyboard-kamboja.md
   29 shot = 27 baris naskah (baris 8 dan 14 dipecah 2 shot), 4629 frame.
   Kamera = scale/translate pada canvas 1080x1920; hard cut antar-shot
   DALAM scene (ganti transform di batas frame shot, tanpa crossfade — R69).
   Geometri DIKUNCI: garis lantai y=1460; pohon kamboja poros S1;
   pagar bata ritme vertikal; nisan Jawa pipih TANPA nama terukir.
   R77: pita merah SATU wujud per shot — kepang Shot 1-20, HILANG Shot 21,
   makam Shot 22-27; kepang terurai mulai Shot 21.
   R69 swap frame-exact (SATU threshold, tumpang tindih NOL):
   bunga selokan->keranjang batas 14a->14b (f2065); dupa tangan->tertancap
   batas 19->20 (f3154); pita kepang->makam batas 21->22 (f3478).
   R78: semua karakter profil kiri/kanan saja; Shot 25 pulang menyamping.
   Events: hush f3436, BOOM reveal f3554, gong f4143, endcard f4578.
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

const FadeBlack: React.FC<{opacity: number}> = ({opacity}) =>
  opacity <= 0 ? null : <div style={{position: 'absolute', inset: 0, background: '#000', opacity, pointerEvents: 'none'}} />;

/* ================= SHOT 01 (baris 1) — hook: wide kuburan subuh, Wulan di bawah pohon ================= */
const Shot01: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 0, to: 119, scale: 1.08, push: 1, ox: 540, oy: 1056}]}>
      <KuburanSet frame={g} time="subuh1" mekar={1} />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <KeranjangDiTanah x={330} y={1460} />
      </svg>
      <ContactShadow x={560} opacity={0.5} />
      <Wulan frame={g} g={g} x={420} width={240} ribbon={1} headDown={0.15} />
      <Dust frame={g} />
      <FogThin frame={g} opacity={0.6} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 02 (baris 2) — establishing high angle, pohon tertua ================= */
const Shot02: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 119, to: 303, scale: 1, push: 1.03, ox: 540, oy: 900}]}>
      <KuburanSet frame={g} time="subuh1" mekar={1} />
      <Dust frame={g} />
      <FogThin frame={g} opacity={0.6} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 03 (baris 3) — Wulan JALAN masuk membawa keranjang ================= */
const Shot03: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[3], STARTS[3] + 150], [760, 480], CL);
  const walkAmt = interpolate(g, [STARTS[3], STARTS[3] + 12, STARTS[3] + 138, STARTS[3] + 150], [0, 1, 1, 0], CL);
  const walkPhase = (760 - walkX) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 303, to: 494, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: -40}]}>
        <JalanSet frame={g} time="subuh1" />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Wulan frame={g} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={walkPhase} ribbon={1} basketFront={1} headTurn={0.2} />
        <Dust frame={g} />
        <FogThin frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 04 (baris 4) — MBAH DARNO melarang (dialog) ================= */
const Shot04: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[4] + 5, STARTS[4] + 25, STARTS[4] + 100, STARTS[4] + 125);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 494, to: 683, scale: 1, push: 1.02, ox: 540, oy: 1056}]}>
        <KuburanSet frame={g} time="subuh1" mekar={1} />
        <ContactShadow x={440} opacity={0.5} />
        <ContactShadow x={840} opacity={0.5} />
        <MbahDarno frame={g} g={g} x={300} staff={1} point={point} leanFwd={0.25} headDown={0.1} />
        <Wulan frame={g} g={g} x={700} flip ribbon={1} basketFront={1} headTurn={0.4} />
        <Dust frame={g} />
        <FogThin frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 05 (baris 5) — CU Wulan meraih bunga (dialog) ================= */
const Shot05: React.FC<{g: number}> = ({g}) => {
  const reach = ramp(g, STARTS[5] + 10, STARTS[5] + 30, STARTS[5] + 90, STARTS[5] + 120);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 683, to: 811, scale: 1.4, push: 1, ox: 540, oy: 1100}]}>
        <KuburanSet frame={g} time="subuh1" mekar={1} />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <BungaBesar x={540} y={900} scale={1.1} count={5} />
        </svg>
        <ContactShadow x={620} opacity={0.5} />
        <Wulan frame={g} g={g} x={480} ribbon={1} reachDown={reach * 0.7} kamboja={reach} headDown={0.2} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 06 (baris 6) — Wulan memetik dua genggam ================= */
const Shot06: React.FC<{g: number}> = ({g}) => {
  const reach = ramp(g, STARTS[6] + 10, STARTS[6] + 30, STARTS[6] + 90, STARTS[6] + 120);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 811, to: 945, scale: 1.2, push: 1.03, ox: 540, oy: 1300}]}>
        <KuburanSet frame={g} time="subuh1" mekar={1} />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <NisanJawa x={640} y={1460} scale={1} />
        </svg>
        <ContactShadow x={560} opacity={0.5} />
        <Wulan frame={g} g={g} x={420} ribbon={1} holdUp={reach} kamboja={reach} basketFront={1} headUp={reach * 0.5} />
        <Dust frame={g} />
        <FogThin frame={g} opacity={0.45} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 07 (baris 7) — Wulan JONGKOK menabur bunga di makam ibu ================= */
const Shot07: React.FC<{g: number}> = ({g}) => {
  const crouch = interpolate(g, [STARTS[7], STARTS[7] + 40], [0, 1], CL);
  const reach = ramp(g, STARTS[7] + 50, STARTS[7] + 80, STARTS[7] + 130, STARTS[7] + 160);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 945, to: 1073, scale: 1.2, push: 1.03, ox: 540, oy: 1300}]}>
        <MakamIbuSet frame={g} time="subuh1" />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <KeranjangDiTanah x={700} y={1460} filled={1} />
        </svg>
        <ContactShadow x={560} opacity={0.5} />
        <Wulan frame={g} g={g} x={420} pose="crouch" crouchAmt={crouch} reachDown={reach * 0.7} ribbon={1} headDown={0.55} leanFwd={0.45} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 08a (baris 8 beat 1) — ECU bunga ditabur ================= */
const Shot08a: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 1073, to: 1148, scale: 1.5, push: 1.02, ox: 540, oy: 1200}]}>
      <MakamIbuSet frame={g} time="subuh1" />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <BungaBesar x={540} y={1100} scale={1.3} count={6} />
      </svg>
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 08b (baris 8 beat 2) — Wulan JALAN pulang ================= */
const Shot08b: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [1148, 1148 + 60], [420, 660], CL);
  const walkAmt = interpolate(g, [1148, 1160, 1210, 1222], [0, 1, 1, 0], CL);
  const walkPhase = (walkX - 420) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1148, to: 1223, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: -30}]}>
        <JalanSet frame={g} time="subuh1" />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Wulan frame={g} g={g} x={walkX} walkAmt={walkAmt} walkPhase={walkPhase} ribbon={1} basketFront={1} headTurn={0.2} />
        <Dust frame={g} />
        <FogThin frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 09 (baris 9) — S2 dapur sore ================= */
const Shot09: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 1223, to: 1376, scale: 1.05, push: 1.02, ox: 540, oy: 1056}]}>
      <DapurSet frame={g} time="sore" flowers={1} />
      <ContactShadow x={560} opacity={0.5} />
      <Wulan frame={g} g={g} x={420} ribbon={1} headTurn={0.3} />
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 10 (baris 10) — dapur pagi, Wulan menutup hidung ================= */
const Shot10: React.FC<{g: number}> = ({g}) => {
  const cover = interpolate(g, [STARTS[10] + 10, STARTS[10] + 40], [0, 0.8], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1376, to: 1476, scale: 1.3, push: 1, ox: 540, oy: 1100}]}>
        <DapurSet frame={g} time="pagi" flowers={1} />
        <ContactShadow x={560} opacity={0.5} />
        <Wulan frame={g} g={g} x={420} ribbon={1} coverMouth={cover} headTurn={0.35} headDown={0.15} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 11 (baris 11) — LAYAR BAYANGAN kamar malam ================= */
const Shot11: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 1476, to: 1659, scale: 1.05, push: 1, ox: 540, oy: 1056}]}>
      <ShadowWall frame={g} />
      <Dust frame={g} opacity={0.25} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 12 (baris 12) — YU SARMI + Wulan di ambang pintu ================= */
const Shot12: React.FC<{g: number}> = ({g}) => {
  const sniff = ramp(g, STARTS[12] + 5, STARTS[12] + 25, STARTS[12] + 90, STARTS[12] + 115);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1659, to: 1823, scale: 1.05, push: 1.02, ox: 540, oy: 1056}]}>
        <DapurSet frame={g} time="pagi" flowers={1} />
        <ContactShadow x={440} opacity={0.5} />
        <ContactShadow x={840} opacity={0.5} />
        <YuSarmi frame={g} g={g} x={300} coverMouth={sniff * 0.7} headTurn={0.3} leanFwd={0.2} />
        <Wulan frame={g} g={g} x={700} flip ribbon={1} kamboja={1} headTurn={0.4} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 13 (baris 13) — CU Wulan ragu memegang bunga ================= */
const Shot13: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 1823, to: 1974, scale: 1.5, push: 1, ox: 540, oy: 1150}]}>
      <DapurSet frame={g} time="pagi" flowers={0} />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <BungaBesar x={700} y={1100} scale={0.9} count={3} />
      </svg>
      <Wulan frame={g} g={g} x={420} ribbon={1} kamboja={1} holdUp={0.55} headDown={0.3} tremble={0.15} />
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 14a (baris 14 beat 1) — Wulan membuang bunga ke selokan ================= */
const Shot14a: React.FC<{g: number}> = ({g}) => {
  const toss = ramp(g, STARTS[14] + 10, STARTS[14] + 35, STARTS[14] + 60, STARTS[14] + 80);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 1974, to: 2065, scale: 1, push: 1.02, ox: 540, oy: 1056}]}>
        <SelokanSet frame={g} flowers={g < 2030 ? 1 : 0} />
        <ContactShadow x={560} opacity={0.5} />
        <Wulan frame={g} g={g} x={420} ribbon={1} basketFront={1} kamboja={g < 2010 ? 1 : 0} reachDown={toss * 0.6} headDown={0.3} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 14b (baris 14 beat 2) — bunga SUDAH KEMBALI di keranjang ================= */
const Shot14b: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 2065, to: 2155, scale: 1.4, push: 1, ox: 540, oy: 1150}]}>
      <DapurSet frame={g} time="pagi" flowers={0} />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <KeranjangDiTanah x={640} y={1460} filled={1} scale={1.2} />
      </svg>
      <Wulan frame={g} g={g} x={380} ribbon={1} freeze={0.6} headDown={0.35} tremble={0.2} />
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 15 (baris 15) — PENGGARIS: 11 kuntum dihitung ================= */
const Shot15: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 2155, to: 2358, scale: 1, push: 1, ox: 540, oy: 960}]}>
      <KuntumCount frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 16 (baris 16) — Wulan takut, Mbah di luar frame kanan ================= */
const Shot16: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 2358, to: 2521, scale: 1.2, push: 1.02, ox: 540, oy: 1100}]}>
      <KuburanSet frame={g} time="subuh2" mekar={1} />
      <ContactShadow x={560} opacity={0.5} />
      <Wulan frame={g} g={g} x={420} ribbon={1} basketFront={1} tremble={0.3} headTurn={0.5} />
      <Dust frame={g} />
      <FogThin frame={g} opacity={0.45} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 17 (baris 17) — MBAH DARNO memegang dupa ================= */
const Shot17: React.FC<{g: number}> = ({g}) => {
  const raise = ramp(g, STARTS[17] + 10, STARTS[17] + 40, STARTS[17] + 160, STARTS[17] + 200);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2521, to: 2764, scale: 1.3, push: 1.02, ox: 500, oy: 1150}]}>
        <KuburanSet frame={g} time="subuh2" mekar={1} />
        <ContactShadow x={520} opacity={0.5} />
        <MbahDarno frame={g} g={g} x={380} staff={1} dupa={1} countThree={raise * 0.8} leanFwd={0.15} />
        <Wulan frame={g} g={g} x={700} flip ribbon={1} basketFront={1} headNod={0.3} headDown={0.2} />
        <Dust frame={g} />
        <FogThin frame={g} opacity={0.45} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 18 (baris 18) — Wulan JALAN kembali, pohon mekar LEBIH LEBAT ================= */
const Shot18: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[18], STARTS[18] + 160], [760, 500], CL);
  const walkAmt = interpolate(g, [STARTS[18], STARTS[18] + 12, STARTS[18] + 148, STARTS[18] + 160], [0, 1, 1, 0], CL);
  const walkPhase = (760 - walkX) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2764, to: 2957, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: -30}]}>
        <KuburanSet frame={g} time="senja" mekar={2} />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Wulan frame={g} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={walkPhase} ribbon={1} basketFront={1} dupa={1} headTurn={0.2} />
        <Dust frame={g} />
        <FogThin frame={g} opacity={0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 19 (baris 19) — CU dupa dinyalakan, asap berbelok ================= */
const Shot19: React.FC<{g: number}> = ({g}) => {
  const light = interpolate(g, [STARTS[19] + 40, STARTS[19] + 80], [1, 2], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 2957, to: 3154, scale: 1.4, push: 1, ox: 540, oy: 1150}]}>
        <KuburanSet frame={g} time="senja" mekar={2} />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <NisanJawa x={640} y={1460} scale={1} flowers={1} />
        </svg>
        <AsapDupa frame={g} x={620} y={1300} bend={-1} />
        <Wulan frame={g} g={g} x={420} ribbon={1} dupa={light} reachDown={0.5} headDown={0.4} headTurn={0.3} />
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 20 (baris 20) — Wulan BERLUTUT, dupa tertancap ================= */
const Shot20: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 3154, to: 3269, scale: 1.2, push: 1.02, ox: 540, oy: 1250}]}>
      <KuburanSet frame={g} time="senja" mekar={2} />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <NisanJawa x={640} y={1460} scale={1} flowers={1} />
      </svg>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <DupaTertancap x={700} y={1460} glow={1} />
      </svg>
      <AsapDupa frame={g} x={700} y={1390} bend={-0.6} />
      <ContactShadow x={560} opacity={0.5} />
      <Wulan frame={g} g={g} x={420} width={230} pose="sitFloor" sitFloorAmt={1} ribbon={1} offer={0.6} headDown={0.6} />
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 21 (baris 21) — CU tangan meraba kepang, PITA HILANG ================= */
const Shot21: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 3269, to: 3478, scale: 1.5, push: 1, ox: 540, oy: 1100}]}>
      <KuburanSet frame={g} time="senja" mekar={2} />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <DupaTertancap x={760} y={1460} glow={0.7} />
      </svg>
      <AsapDupa frame={g} x={760} y={1390} bend={-0.3} thin={0.7} />
      <Wulan frame={g} g={g} x={420} ribbon={0} braidLoose={1} freeze={0.6} headDown={0.4} tremble={0.25} coverMouth={0.4} />
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 22 (baris 22) — REVEAL: pita merah terikat di makam ================= */
const Shot22: React.FC<{g: number}> = ({g}) => {
  const hold = interpolate(g, [STARTS[22], STARTS[22] + 40], [1, 1.04], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3478, to: 3619, scale: 1.5, push: hold, ox: 540, oy: 1250}]}>
        <KuburanSet frame={g} time="senja" mekar={2} />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <NisanJawa x={540} y={1460} scale={1.1} flowers={1} />
        </svg>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <PitaDiMakam x={540} y={1380} scale={1.1} />
        </svg>
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <BungaBesar x={540} y={1420} scale={0.8} count={4} />
        </svg>
        <Dust frame={g} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 23 (baris 23) — MBAH DARNO menjelaskan, Wulan terurai ================= */
const Shot23: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 3619, to: 3796, scale: 1.1, push: 1.02, ox: 540, oy: 1150}]}>
      <KuburanSet frame={g} time="senja" mekar={2} />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <NisanJawa x={700} y={1460} scale={0.9} flowers={1} />
      </svg>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <PitaDiMakam x={700} y={1390} scale={0.45} />
        <DupaTertancap x={780} y={1460} glow={0.8} />
      </svg>
      <AsapDupa frame={g} x={780} y={1390} bend={-0.2} thin={0.8} />
      <ContactShadow x={440} opacity={0.5} />
      <MbahDarno frame={g} g={g} x={300} staff={1} leanFwd={0.15} headDown={0.2} />
      <Wulan frame={g} g={g} x={620} flip ribbon={0} braidLoose={1} headDown={0.4} />
      <Dust frame={g} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 24 (baris 24) — SHOT KOSONG: nyaris gelap, 1 titik amber ================= */
const Shot24: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[24], STARTS[24] + 120], [300, 180], CL);
  const walkAmt = interpolate(g, [STARTS[24], STARTS[24] + 10, STARTS[24] + 100, STARTS[24] + 120], [0, 1, 1, 0], CL);
  const walkPhase = (300 - walkX) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3796, to: 3951, scale: 1, push: 1, ox: 540, oy: 1056}]}>
        <KuburanSet frame={g} time="malam" mekar={2} dark={0.72} />
        <g>
          <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
            <DupaTertancap x={700} y={1460} glow={1} />
          </svg>
        </g>
        <Wulan frame={g} g={g} x={walkX} width={150} flip walkAmt={walkAmt} walkPhase={walkPhase} ribbon={0} braidLoose={1} headDown={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 25 (baris 25) — Wulan pulang TANPA MENOLEH ================= */
const Shot25: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[25], STARTS[25] + 150], [760, 500], CL);
  const walkAmt = interpolate(g, [STARTS[25], STARTS[25] + 12, STARTS[25] + 138, STARTS[25] + 150], [0, 1, 1, 0], CL);
  const walkPhase = (760 - walkX) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 3951, to: 4128, scale: 1, push: 1.02, ox: 540, oy: 1056, tx: 0, txTo: -30}]}>
        <JalanSet frame={g} time="subuh3" />
        <ContactShadow x={walkX + 140} opacity={0.5} />
        <Wulan frame={g} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={walkPhase} ribbon={0} braidLoose={1} headDown={0.15} />
        <Dust frame={g} />
        <FogThin frame={g} opacity={0.4} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= SHOT 26 (baris 26) — BOOKEND: komposisi Shot 1, keadaan berubah ================= */
const Shot26: React.FC<{g: number}> = ({g}) => (
  <AbsoluteFill style={{background: '#05070f'}}>
    <Cam g={g} shots={[{from: 4128, to: 4323, scale: 1.08, push: 1, ox: 540, oy: 1056}]}>
      <KuburanSet frame={g} time="subuh3" mekar={3} />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <KeranjangDiTanah x={330} y={1460} filled={1} />
      </svg>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <NisanJawa x={640} y={1460} scale={1} flowers={1} />
        <PitaDiMakam x={640} y={1390} scale={0.5} />
      </svg>
      <Dust frame={g} />
      <FogThin frame={g} opacity={0.5} />
    </Cam>
  </AbsoluteFill>
);

/* ================= SHOT 27 (baris 27) — KARTU TAMAT ================= */
const Shot27: React.FC<{g: number}> = ({g}) => {
  const cardIn = interpolate(g, [STARTS[27] + 10, STARTS[27] + 70], [0, 1], CL);
  const fadeOut = interpolate(g, [4578, 4628], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <Cam g={g} shots={[{from: 4323, to: 4629, scale: 1.08, push: 1, ox: 540, oy: 1056}]}>
        <KuburanSet frame={g} time="subuh3" mekar={3} />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <KeranjangDiTanah x={330} y={1460} filled={1} />
        </svg>
        <Dust frame={g} />
        <FogThin frame={g} opacity={0.5} />
      </Cam>
      <TitleCard frame={g} lines={['JANGAN MEMETIK KAMBOJA', 'DI KUBURAN', '— TAMAT —']} small="Follow Siluet Malam Stories" show={cardIn} size={60} top="26%" />
      <FadeBlack opacity={fadeOut} />
    </AbsoluteFill>
  );
};

/* ================= SCENE WRAPPERS (Sequence = scene dari timing.ts) ================= */
const pick = (g: number, table: [number, number, React.FC<{g: number}>][]) => {
  const hit = table.find(([a, b]) => g >= a && g < b);
  return hit ? hit[2] : table[table.length - 1][2];
};

const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.opening.from + frame;
  const C = pick(g, [[0, 119, Shot01]]);
  return <C g={g} />;
};
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  const C = pick(g, [[119, 303, Shot02], [303, 494, Shot03], [494, 683, Shot04]]);
  return <C g={g} />;
};
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const C = pick(g, [[683, 811, Shot05], [811, 945, Shot06], [945, 1073, Shot07]]);
  return <C g={g} />;
};
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  const C = pick(g, [[1073, 1148, Shot08a], [1148, 1223, Shot08b], [1223, 1376, Shot09]]);
  return <C g={g} />;
};
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  const C = pick(g, [[1376, 1476, Shot10], [1476, 1659, Shot11], [1659, 1823, Shot12], [1823, 1974, Shot13]]);
  return <C g={g} />;
};
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s5.from + frame;
  const C = pick(g, [[1974, 2065, Shot14a], [2065, 2155, Shot14b], [2155, 2358, Shot15], [2358, 2521, Shot16], [2521, 2764, Shot17], [2764, 2957, Shot18], [2957, 3154, Shot19]]);
  return <C g={g} />;
};
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const C = pick(g, [[3154, 3269, Shot20], [3269, 3478, Shot21], [3478, 3619, Shot22], [3619, 3796, Shot23], [3796, 3951, Shot24], [3951, 4128, Shot25], [4128, 4323, Shot26]]);
  return <C g={g} />;
};
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.closing.from + frame;
  const C = pick(g, [[4323, 4629, Shot27]]);
  return <C g={g} />;
};

/* ---------------- subtitle (overlay global, teks = naskah persis) ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 24, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
        JANGAN MEMETIK KAMBOJA DI KUBURAN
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

export const KambojaVideo: React.FC = () => {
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
