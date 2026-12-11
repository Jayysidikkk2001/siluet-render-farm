import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {STARTS, EVENTS} from './timing';
import {Darma, IbuMuda, PakJalil} from './characters/Figure';
import {ContactShadow, Dermaga, EndCard, FogDrift, Kelotok, PapanNama, PosTambat, RumahLanting, SkyRiver, TiangRow, TitleSmall} from './sets';

/* KABUT — 28 shot + kartu penutup = 29 still frame-check, 5130 frame.
   Hard cut antar-shot (batas = awal baris; baris 8 dipecah 8a/8b di f1450).
   R77 kain: kepala shot1-8a, tangan basah 8b awal, hidung 8b akhir-22,
   tangan shot23, terlipat di lampu 25-27 (Darma tanpa kain mulai 25).
   Penggaris tiang: shot6 cahaya sampai tiang 2, shot9 lima, shot10
   empat->tiga, shot18 satu. Reveal papan 1998 BOOM f3921, gong f4505. */

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (g: number, a: number, b: number, c: number, d: number) => interpolate(g, [a, b, c, d], [0, 1, 1, 0], CL);

const Cam: React.FC<{scale?: number; ox?: number; oy?: number; children: React.ReactNode}> = ({scale = 1, ox = 540, oy = 1056, children}) => (
  <div style={{position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</div>
);
const Bg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: '#2a1f10', overflow: 'hidden'}}>{children}</AbsoluteFill>
);

/* 1 WIDE S1 siang — bookend */
const S01: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.04}>
    <SkyRiver frame={g} time="siang" />
    <RumahLanting x={590} y={730} scale={0.85} />
    <TiangRow count={5} x0={60} gap={215} />
    <Dermaga /><Kelotok x={110} y={1162} scale={1.05} frame={g} lampOn motorSmoke={0.5} /><ContactShadow x={450} />
    <Darma frame={g} g={g} x={300} kain={1} arm="holdChest" obat />
    <FogDrift frame={g} time="siang" opacity={0.55} />
  </Cam></Bg>
);
/* 2 MEDIUM S1 — jalan di dermaga lalu menambatkan tali */
const S02: React.FC<{g: number}> = ({g}) => {
  const walkX = interpolate(g, [STARTS[2], STARTS[2] + 95], [150, 370], CL);
  const walkAmt = interpolate(g, [STARTS[2], STARTS[2] + 12, STARTS[2] + 83, STARTS[2] + 95], [0, 1, 1, 0], CL);
  const tying = g > STARTS[2] + 95;
  return (
    <Bg><Cam scale={1.12} oy={1120}>
      <SkyRiver frame={g} time="siang" sunX={300} sunY={380} />
      <RumahLanting x={620} y={760} scale={0.8} />
      <TiangRow count={1} x0={660} h={640} />
      <Kelotok x={430} y={1190} scale={0.95} frame={g} lampOn />
      <Dermaga /><ContactShadow x={walkX + 150} />
      <Darma frame={g} g={g} x={walkX} kain={1} arm={tying ? 'tie' : 'idle'} walkAmt={walkAmt} walkPhase={(walkX - 150) / 53} headDown={tying ? 0.4 : 0.1} />
      <FogDrift frame={g} time="siang" opacity={0.5} />
    </Cam></Bg>
  );
};
/* 3 CU S1 — bungkusan obat + kain kepala */
const S03: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.85} ox={480} oy={1010}>
    <SkyRiver frame={g} time="siang" />
    <TiangRow count={3} x0={80} gap={260} />
    <Dermaga />
    <Darma frame={g} g={g} x={330} kain={1} arm="holdChest" obat headDown={0.25} />
    <FogDrift frame={g} time="siang" opacity={0.45} />
  </Cam></Bg>
);
/* 4 MEDIUM 2-shot S2 — Jalil menunjuk tiang ketiga samar */
const S04: React.FC<{g: number}> = ({g}) => {
  const point = ramp(g, STARTS[4] + 8, STARTS[4] + 30, STARTS[4] + 130, STARTS[4] + 160);
  return (
    <Bg><Cam scale={1.05} oy={1100}>
      <SkyRiver frame={g} time="siang" horizon={1160} />
      <TiangRow count={1} x0={990} h={620} fadeLast={0.85} />
      <PosTambat frame={g} /><Dermaga />
      <ContactShadow x={330} /><ContactShadow x={710} />
      <PakJalil frame={g} g={g} x={180} arm={point > 0.4 ? 'point' : 'rope'} />
      <Darma frame={g} g={g} x={560} flip kain={1} arm="holdChest" obat headDown={0.15} />
      <FogDrift frame={g} time="siang" opacity={0.5} />
    </Cam></Bg>
  );
};
/* 5 CU S2 — Darma geleng pelan */
const S05: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.8} ox={660} oy={1010}>
    <SkyRiver frame={g} time="siang" horizon={1160} />
    <PosTambat frame={g} /><Dermaga />
    <Darma frame={g} g={g} x={510} flip kain={1} arm="holdChest" obat headShake={ramp(g, STARTS[5] + 15, STARTS[5] + 35, STARTS[5] + 80, STARTS[5] + 105)} />
    <FogDrift frame={g} time="siang" opacity={0.4} />
  </Cam></Bg>
);
/* 6 ECU S2 — lampu besar, cahaya hanya sampai tiang kedua */
const S06: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.65} ox={420} oy={1120}>
    <SkyRiver frame={g} time="siang" horizon={1160} />
    <TiangRow count={3} x0={600} gap={205} h={720} fadeLast={1} />
    <Dermaga />
    <PakJalil frame={g} g={g} x={70} width={370} ground={1510} arm="lamp" headDown={0.1} />
    <FogDrift frame={g} time="siang" opacity={0.65} />
  </Cam></Bg>
);
/* 7 MEDIUM S2 — papan BERHENTI */
const S07: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.08} oy={1100}>
    <SkyRiver frame={g} time="siang" horizon={1160} sunX={820} />
    <PosTambat frame={g} /><Dermaga />
    <ContactShadow x={370} /><ContactShadow x={770} />
    <PakJalil frame={g} g={g} x={220} arm="rope" />
    <Darma frame={g} g={g} x={620} flip kain={1} arm="holdChest" obat headDown={0.2} />
    <FogDrift frame={g} time="siang" opacity={0.5} />
  </Cam></Bg>
);
/* 8a CU S1 — melepas tali tambat */
const S08a: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.5} ox={560} oy={1240}>
    <SkyRiver frame={g} time="siang" />
    <TiangRow count={1} x0={610} h={660} />
    <Kelotok x={520} y={1190} scale={0.9} frame={g} lampOn />
    <Dermaga />
    <Darma frame={g} g={g} x={362} kain={1} arm="tie" headDown={0.45} />
    <FogDrift frame={g} time="siang" opacity={0.45} />
  </Cam></Bg>
);
/* 8b MEDIUM S1 — membasahi kain lalu mengikat menutup hidung (R77 pindah wujud) */
const S08b: React.FC<{g: number}> = ({g}) => {
  const tied = g >= 1492;
  return (
    <Bg><Cam scale={1.15} oy={1140}>
      <SkyRiver frame={g} time="siang" />
      <Kelotok x={90} y={1180} scale={1} frame={g} lampOn motorSmoke={0.7} />
      <Dermaga /><ContactShadow x={530} />
      <Darma frame={g} g={g} x={380} kain={tied ? 2 : 3} arm={tied ? 'open' : 'wash'} headDown={tied ? 0 : 0.5} leanFwd={tied ? 0 : 0.5} />
      <FogDrift frame={g} time="siang" opacity={0.55} />
    </Cam></Bg>
  );
};
/* 9 WIDE S3 — LIMA tiang di belakang */
const S09: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.02}>
    <SkyRiver frame={g} time="kabut" horizon={1040} />
    <TiangRow count={5} x0={55} gap={205} h={580} />
    <Kelotok x={170} y={1180} scale={1} frame={g} lampOn motorSmoke={1} />
    <ContactShadow x={560} y={1560} w={520} opacity={0.35} />
    <Darma frame={g} g={g} x={420} ground={1480} kain={2} arm="idle" />
    <FogDrift frame={g} opacity={0.7} />
  </Cam></Bg>
);
/* 10 HIGH S3 — tiang EMPAT lalu TIGA */
const S10: React.FC<{g: number}> = ({g}) => {
  const count = g < 1812 ? 4 : 3;
  const push = interpolate(g, [STARTS[10], STARTS[11]], [1.0, 1.09], CL);
  return (
    <Bg><Cam scale={push} oy={980}>
      <SkyRiver frame={g} time="kabut" horizon={860} sunY={340} />
      <TiangRow count={count} x0={90} gap={240} h={520} y={1390} />
      <Kelotok x={240} y={1130} scale={0.82} frame={g} lampOn motorSmoke={0.8} />
      <Darma frame={g} g={g} x={450} ground={1386} width={240} kain={2} arm="idle" headDown={0.1} />
      <FogDrift frame={g} opacity={0.8} />
    </Cam></Bg>
  );
};
/* 11 MEDIUM S3 — Darma berteriak ke belakang */
const S11: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.25} oy={1120}>
    <SkyRiver frame={g} time="kabut" horizon={1040} />
    <TiangRow count={2} x0={90} gap={220} fadeLast={0.9} />
    <Kelotok x={180} y={1180} scale={1} frame={g} lampOn motorSmoke={0.6} />
    <Darma frame={g} g={g} x={430} ground={1480} flip kain={2} arm="shout" tremble={0.25} />
    <FogDrift frame={g} opacity={0.75} />
  </Cam></Bg>
);
/* 12 WIDE bayangan S3 — siluet besar di dinding kabut */
const S12: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.0}>
    <SkyRiver frame={g} time="kabut" horizon={1080} />
    <div style={{opacity: 0.5}}><Kelotok x={70} y={1220} scale={1.2} frame={g} /></div>
    <Darma frame={g} g={g} x={250} ground={1580} width={600} kain={2} arm="shout" opacity={0.7} />
    <FogDrift frame={g} opacity={0.95} dense={1.4} />
  </Cam></Bg>
);
/* 13 CU bayangan S3 — gema visual, Darma asli kecil menoleh */
const S13: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.12} oy={1080}>
    <SkyRiver frame={g} time="kabut" horizon={1080} />
    <Darma frame={g} g={g} x={40} ground={1460} width={520} kain={2} arm="shout" opacity={0.7} />
    <div style={{opacity: 0.45}}><Kelotok x={-60} y={1270} scale={1.05} frame={g} /></div>
    <Kelotok x={520} y={1260} scale={0.72} frame={g} lampOn />
    <Darma frame={g} g={g} x={660} ground={1476} width={210} flip kain={2} arm="idle" tremble={0.4} headUp={0.3} />
    <FogDrift frame={g} opacity={0.85} dense={1.2} />
  </Cam></Bg>
);
/* 14 MEDIUM S3 — mesin mati, mendayung dua tangan */
const S14: React.FC<{g: number}> = ({g}) => {
  const smoke = interpolate(g, [STARTS[14], STARTS[14] + 45], [1, 0], CL);
  return (
    <Bg><Cam scale={1.18} oy={1130}>
      <SkyRiver frame={g} time="kabut" horizon={1040} />
      <Kelotok x={150} y={1180} scale={1.02} frame={g} lampOn motorSmoke={smoke} />
      <Darma frame={g} g={g} x={400} ground={1480} kain={2} arm="row" leanFwd={0.35} />
      <FogDrift frame={g} opacity={0.8} />
    </Cam></Bg>
  );
};
/* 15 ECU S3 — bilah dayung menyentuh sesuatu gelap */
const S15: React.FC<{g: number}> = ({g}) => {
  const dip = Math.sin(g * 0.16) * 16;
  return (
    <Bg>
      <SkyRiver frame={g} time="kabut" horizon={620} sunY={300} />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        {/* sesuatu gelap tak berbentuk di bawah permukaan */}
        <ellipse cx="620" cy="1330" rx="330" ry="120" fill="rgba(16,12,8,0.72)" />
        <ellipse cx="560" cy="1300" rx="190" ry="74" fill="rgba(16,12,8,0.55)" />
        {[0, 1, 2].map((i) => {
          const t = ((g * 0.014 + i / 3) % 1);
          return <ellipse key={i} cx="620" cy="1260" rx={90 + t * 300} ry={26 + t * 74} fill="none" stroke={`rgba(255,240,200,${0.5 * (1 - t)})`} strokeWidth="6" />;
        })}
        {/* dayung besar diagonal, bilah masuk air */}
        <g transform={`translate(0 ${dip})`}>
          <path d="M180 420 L600 1180" stroke="#241a12" strokeWidth="42" strokeLinecap="round" />
          <path d="M196 430 L606 1170" stroke="rgba(255,205,110,0.4)" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="648" cy="1270" rx="72" ry="168" transform="rotate(-29 648 1270)" fill="#241a12" stroke="rgba(255,205,110,0.6)" strokeWidth="5" />
        </g>
      </svg>
      <FogDrift frame={g} opacity={0.7} />
    </Bg>
  );
};
/* 16 CU S3 — wajah di atas kain basah, mata lebar */
const S16: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.85} ox={500} oy={1010}>
    <SkyRiver frame={g} time="kabut" horizon={1040} />
    <Kelotok x={60} y={1210} scale={1} frame={g} lampOn />
    <Darma frame={g} g={g} x={350} ground={1480} kain={2} arm="open" tremble={0.65} headUp={0.15} />
    <FogDrift frame={g} opacity={0.8} />
  </Cam></Bg>
);
/* 17 WIDE kosong S3 — kabut total, ketukan dibalas dari bawah perahu */
const S17: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.0} oy={1020}>
    <SkyRiver frame={g} time="kabut" horizon={980} />
    <Kelotok x={300} y={1210} scale={0.72} frame={g} lampOn />
    <Darma frame={g} g={g} x={470} ground={1432} width={215} kain={2} arm="row" />
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      {[0, 1].map((i) => {
        const t = ((g * 0.02 + i * 0.5) % 1);
        return <ellipse key={i} cx="570" cy="1560" rx={70 + t * 260} ry={20 + t * 62} fill="none" stroke={`rgba(255,240,200,${0.55 * (1 - t)})`} strokeWidth="6" />;
      })}
    </svg>
    <FogDrift frame={g} opacity={1} dense={1.6} />
  </Cam></Bg>
);
/* 18 MEDIUM S3->S4 — lampu tinggi, SATU tiang + papan muncul */
const S18: React.FC<{g: number}> = ({g}) => {
  const reveal = interpolate(g, [STARTS[18] + 55, STARTS[18] + 150], [0, 1], CL);
  return (
    <Bg><Cam scale={1.12} oy={1100}>
      <SkyRiver frame={g} time="senja" horizon={1040} sunX={840} sunY={560} />
      <TiangRow count={1} x0={800} h={640} fadeLast={1 - reveal} />
      <PapanNama x={470} y={660} scale={0.72} opacity={reveal} hideYear frame={g} />
      <Kelotok x={60} y={1180} scale={0.98} frame={g} />
      <Darma frame={g} g={g} x={280} ground={1480} kain={2} arm="lampHigh" headUp={0.25} />
      <FogDrift frame={g} time="senja" opacity={0.75 - reveal * 0.3} />
    </Cam></Bg>
  );
};
/* 19 WIDE S4 — dermaga seberang senja, cat baru, papan foreground */
const S19: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.02}>
    <SkyRiver frame={g} time="senja" horizon={1020} sunX={850} sunY={540} />
    <RumahLanting x={520} y={700} scale={0.9} newPaint />
    <TiangRow count={3} x0={620} gap={190} h={540} />
    <Dermaga />
    <PapanNama x={30} y={800} scale={0.78} hideYear frame={g} />
    <Kelotok x={420} y={1210} scale={0.85} frame={g} />
    <Darma frame={g} g={g} x={610} ground={1470} width={240} kain={2} arm="lamp" />
    <FogDrift frame={g} time="senja" opacity={0.45} />
  </Cam></Bg>
);
/* 20 MEDIUM S4 — ibu mengayun bayi, Darma samar foreground */
const S20: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.1} oy={1100}>
    <SkyRiver frame={g} time="senja" horizon={1020} sunX={850} sunY={540} />
    <RumahLanting x={560} y={720} scale={0.85} newPaint />
    <Dermaga /><ContactShadow x={580} />
    <IbuMuda frame={g} g={g} x={430} bayi arm="cradle" headDown={0.4} />
    <Darma frame={g} g={g} x={30} ground={1500} width={280} kain={2} arm="idle" opacity={0.6} tremble={0.3} />
    <FogDrift frame={g} time="senja" opacity={0.4} />
  </Cam></Bg>
);
/* 21 CU S4 — wajah ibu + kepala bayi */
const S21: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.75} ox={610} oy={1030}>
    <SkyRiver frame={g} time="senja" horizon={1020} sunX={850} sunY={540} />
    <RumahLanting x={560} y={720} scale={0.85} newPaint />
    <Dermaga />
    <IbuMuda frame={g} g={g} x={450} bayi arm="cradle" headDown={0.45} />
    <FogDrift frame={g} time="senja" opacity={0.35} />
  </Cam></Bg>
);
/* 22 ECU S4 — papan 1998 REVEAL (hush f3777, BOOM f3921) */
const S22: React.FC<{g: number}> = ({g}) => {
  const push = interpolate(g, [STARTS[22], EVENTS.reveal_22, STARTS[23]], [1, 1.06, 1.16], CL);
  const flash = g >= EVENTS.reveal_22 ? Math.max(0, 0.5 - (g - EVENTS.reveal_22) * 0.03) : 0;
  return (
    <Bg><Cam scale={push} ox={540} oy={900}>
      <SkyRiver frame={g} time="senja" horizon={1080} sunX={880} sunY={520} />
      <Dermaga />
      <PapanNama x={105} y={540} scale={1.36} />
      <Darma frame={g} g={g} x={830} ground={1500} width={235} kain={2} arm="lamp" tremble={0.4} />
      <FogDrift frame={g} time="senja" opacity={0.3} />
      {flash > 0 && <div style={{position: 'absolute', inset: 0, background: '#ffe9b8', opacity: flash}} />}
    </Cam></Bg>
  );
};
/* 23 CU S4 — Darma melepas kain, bicara gemetar */
const S23: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.8} ox={500} oy={1010}>
    <SkyRiver frame={g} time="senja" horizon={1040} sunX={850} sunY={540} />
    <PapanNama x={560} y={700} scale={0.66} opacity={0.9} />
    <Dermaga />
    <Darma frame={g} g={g} x={350} kain={3} arm="holdKain" tremble={0.55} headDown={0.1} />
    <FogDrift frame={g} time="senja" opacity={0.35} />
  </Cam></Bg>
);
/* 24 MEDIUM S4 — ibu menoleh ke kabut kosong (profil berbalik) */
const S24: React.FC<{g: number}> = ({g}) => {
  const turned = g >= STARTS[24] + 70;
  return (
    <Bg><Cam scale={1.12} oy={1100}>
      <SkyRiver frame={g} time="senja" horizon={1020} sunX={850} sunY={540} />
      <RumahLanting x={600} y={720} scale={0.85} newPaint />
      <Dermaga /><ContactShadow x={610} />
      <IbuMuda frame={g} g={g} x={460} flip={turned} bayi arm="cradle" headDown={turned ? 0 : 0.4} headUp={turned ? 0.15 : 0} />
      <FogDrift frame={g} time="senja" opacity={0.55} />
    </Cam></Bg>
  );
};
/* 25 WIDE S4->S3 — mundur mendayung masuk kabut, kain terlipat di lampu */
const S25: React.FC<{g: number}> = ({g}) => {
  const x = interpolate(g, [STARTS[25], STARTS[26]], [470, 270], CL);
  return (
    <Bg><Cam scale={1.02}>
      <SkyRiver frame={g} time="kabut" horizon={1040} />
      <Kelotok x={x - 190} y={1180} scale={1} flip frame={g} lampOn kainFold />
      <Darma frame={g} g={g} x={x} ground={1480} flip kain={0} arm="row" leanFwd={0.3} />
      <FogDrift frame={g} opacity={0.9} dense={1.3} />
    </Cam></Bg>
  );
};
/* 26 WIDE S5 pagi — kelotok kosong, lampu menyala, kain terlipat (bookend) */
const S26: React.FC<{g: number}> = ({g}) => (
  <Bg><Cam scale={1.0}>
    <SkyRiver frame={g} time="pagi" sunX={300} sunY={420} />
    <RumahLanting x={590} y={730} scale={0.85} />
    <TiangRow count={5} x0={60} gap={215} />
    <Dermaga /><Kelotok x={110} y={1162} scale={1.05} frame={g} lampOn kainFold />
    <FogDrift frame={g} time="pagi" opacity={0.4} />
  </Cam></Bg>
);
/* 27 MEDIUM S5 — push ke lampu + kain, lalu kartu penutup f5070 */
const S27: React.FC<{g: number}> = ({g}) => {
  const push = interpolate(g, [STARTS[27], EVENTS.endcard], [1.05, 1.5], CL);
  const card = interpolate(g, [EVENTS.endcard, EVENTS.endcard + 18], [0, 1], CL);
  return (
    <Bg>
      <Cam scale={push} ox={850} oy={1330}>
        <SkyRiver frame={g} time="pagi" sunX={300} sunY={420} />
        <TiangRow count={3} x0={80} gap={230} />
        <Kelotok x={110} y={1160} scale={1.12} frame={g} lampOn kainFold />
        <Dermaga />
        <FogDrift frame={g} time="pagi" opacity={0.35} />
      </Cam>
      {card > 0 && <div style={{position: 'absolute', inset: 0, opacity: card}}><EndCard frame={g} /></div>}
    </Bg>
  );
};

const SHOTS: {from: number; to: number; el: React.FC<{g: number}>}[] = [
  {from: 0, to: STARTS[2], el: S01}, {from: STARTS[2], to: STARTS[3], el: S02},
  {from: STARTS[3], to: STARTS[4], el: S03}, {from: STARTS[4], to: STARTS[5], el: S04},
  {from: STARTS[5], to: STARTS[6], el: S05}, {from: STARTS[6], to: STARTS[7], el: S06},
  {from: STARTS[7], to: STARTS[8], el: S07}, {from: STARTS[8], to: 1450, el: S08a},
  {from: 1450, to: STARTS[9], el: S08b}, {from: STARTS[9], to: STARTS[10], el: S09},
  {from: STARTS[10], to: STARTS[11], el: S10}, {from: STARTS[11], to: STARTS[12], el: S11},
  {from: STARTS[12], to: STARTS[13], el: S12}, {from: STARTS[13], to: STARTS[14], el: S13},
  {from: STARTS[14], to: STARTS[15], el: S14}, {from: STARTS[15], to: STARTS[16], el: S15},
  {from: STARTS[16], to: STARTS[17], el: S16}, {from: STARTS[17], to: STARTS[18], el: S17},
  {from: STARTS[18], to: STARTS[19], el: S18}, {from: STARTS[19], to: STARTS[20], el: S19},
  {from: STARTS[20], to: STARTS[21], el: S20}, {from: STARTS[21], to: STARTS[22], el: S21},
  {from: STARTS[22], to: STARTS[23], el: S22}, {from: STARTS[23], to: STARTS[24], el: S23},
  {from: STARTS[24], to: STARTS[25], el: S24}, {from: STARTS[25], to: STARTS[26], el: S25},
  {from: STARTS[26], to: STARTS[27], el: S26}, {from: STARTS[27], to: 5130, el: S27},
];

const Subtitles: React.FC<{g: number}> = ({g}) => {
  const sub = SUBS.find((s) => g >= s.from && g < s.from + s.duration);
  if (!sub || g >= EVENTS.endcard) return null;
  const dialog = sub.speaker !== 'NARATOR';
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: 118, textAlign: 'center', pointerEvents: 'none'}}>
      {dialog && (
        <div style={{fontFamily: 'Arial, sans-serif', fontWeight: 'bold', fontSize: 34, letterSpacing: 3, color: '#ffd94d', textShadow: '0 2px 10px rgba(0,0,0,0.9)', marginBottom: 6}}>{sub.speaker}</div>
      )}
      <div style={{
        display: 'inline-block', fontFamily: 'Arial, sans-serif', fontWeight: 'bold', fontSize: 54, lineHeight: 1.28,
        color: dialog ? '#ffd94d' : '#ffffff', whiteSpace: 'pre-line',
        textShadow: '0 3px 0 rgba(0,0,0,0.85), 0 0 18px rgba(0,0,0,0.8)', padding: '8px 22px',
        background: 'rgba(0,0,0,0.38)', borderRadius: 16,
      }}>{sub.text}</div>
    </div>
  );
};

export const KabutVideo: React.FC = () => {
  const g = useCurrentFrame();
  const shot = SHOTS.find((s) => g >= s.from && g < s.to) ?? SHOTS[SHOTS.length - 1];
  const El = shot.el;
  return (
    <AbsoluteFill style={{background: '#17100a'}}>
      <El g={g} />
      {g < EVENTS.endcard && <TitleSmall />}
      <Subtitles g={g} />
      <Audio src={staticFile('assets/mix.wav')} />
    </AbsoluteFill>
  );
};
