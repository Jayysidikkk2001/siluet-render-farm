import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, EVENTS, STARTS} from './timing';
import {AmberRays, Dust, Fog, KelirGlow} from './atmosphere';
import {Darto} from './characters/Darto';
import {PakHaji} from './characters/PakHaji';
import {PakWiryo} from './characters/PakWiryo';
import {BuLastri} from './characters/BuLastri';
import {ConstructionSet, ContactShadow, OfficeSet, PancangClose, SecondShadows, TitleCard, WarungSet} from './sets';

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const ramp = (g: number, a: number, b: number, c: number, d: number) =>
  interpolate(g, [a, b, c, d], [0, 1, 1, 0], CL);

/* ---------------- OPENING: kartu judul + lokasi proyek malam ---------------- */
const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const show = interpolate(frame, [0, 24], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <ConstructionSet frame={frame} />
      <KelirGlow frame={frame} strength={0.6} />
      <AmberRays frame={frame} x={50} y={8} opacity={0.2} />
      <Dust frame={frame} />
      <TitleCard frame={frame} lines={['TUMBAL', 'PROYEK']} small="SILUET MALAM STORIES" show={show} />
      <Fog frame={frame} opacity={0.5} />
    </AbsoluteFill>
  );
};

/* ---------------- S1: lokasi proyek malam — Darto berjalan ke tiang pancang ---------------- */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  const push = interpolate(frame, [0, SCENES.s1.dur], [1, 1.16], CL);
  // Darto masuk dari kanan, BERJALAN ke tengah (menghadap kiri = flip),
  // lalu BERHENTI di depan tiang pancang ketiga (visual baris 2)
  const walkX = interpolate(g, [STARTS[1], STARTS[1] + 130], [800, 520], CL);
  const walkAmt = interpolate(g, [STARTS[1], STARTS[1] + 12, STARTS[1] + 118, STARTS[1] + 130], [0, 1, 1, 0], CL);
  const phase = (800 - walkX) / 53;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <ConstructionSet frame={frame} push={push} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.2} />
        <KelirGlow frame={frame} strength={0.6} />
        {/* v2: bayangan kontak Darto — kaki menapak di tanah, bukan melayang */}
        <ContactShadow x={walkX} opacity={0.5} />
        <Darto frame={frame} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={phase} headDown={walkAmt < 0.5 ? 0.25 : 0} />
        <Fog frame={frame} opacity={0.55} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S2: warung Bu Lastri, sore (kilas balik) ---------------- */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const push = interpolate(frame, [0, SCENES.s2.dur], [1, 1.14], CL);
  // Darto masuk dari kanan bawah, berjalan ke Bu Lastri (flip), lalu
  // pergi ke kanan (berbalik badan, walk out) setelah baris 7
  const walkX = interpolate(g, [STARTS[2], STARTS[2] + 150], [920, 560], CL);
  const walkAmt = interpolate(g, [STARTS[2], STARTS[2] + 12, STARTS[2] + 138, STARTS[2] + 150], [0, 1, 1, 0], CL);
  const phase = (920 - walkX) / 53;
  const dartoIn = interpolate(g, [STARTS[2], STARTS[2] + 20], [0, 1], CL);
  const wave = ramp(g, STARTS[4] + 20, STARTS[4] + 40, STARTS[4] + 90, STARTS[4] + 110); // Darto melambaikan tangan (baris 5)
  const offer = ramp(g, STARTS[3] + 10, STARTS[3] + 30, STARTS[3] + 130, STARTS[3] + 160); // Bu Lastri menyodorkan sesaji (baris 4)
  const leaveX = interpolate(g, [STARTS[6] + 90, STARTS[6] + 260], [560, 940], CL);
  const leaveAmt = interpolate(g, [STARTS[6] + 90, STARTS[6] + 102, STARTS[6] + 248, STARTS[6] + 260], [0, 1, 1, 0], CL);
  const leavePhase = (leaveX - 560) / 53;
  const leaving = g >= STARTS[6] + 90;
  const turnFade = interpolate(g, [STARTS[6] + 90, STARTS[6] + 102], [0, 1], CL);
  const watchHim = ramp(g, STARTS[6] + 90, STARTS[6] + 110, STARTS[6] + 260, STARTS[6] + 290); // Bu Lastri menatap sampai menghilang
  const lookDarto = interpolate(g, [STARTS[2], STARTS[2] + 20, STARTS[4], STARTS[4] + 20], [0, 1, 1, 0], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <WarungSet frame={frame} push={push} trayTaken={offer} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.18} />
        <KelirGlow frame={frame} strength={0.5} />
        {/* v2: bayangan kontak — Bu Lastri, Pak Wiryo (di bangku), Darto */}
        <ContactShadow x={300} opacity={0.5} />
        <ContactShadow x={740} y={1420} rx={70} ry={12} opacity={0.4} />
        <ContactShadow x={leaving ? leaveX : walkX} opacity={0.5 * dartoIn} />
        {/* Bu Lastri berdiri di warung, menyodorkan nampan sesaji */}
        <BuLastri frame={frame} g={g} x={300} offer={offer} tray={offer} headTurn={Math.max(lookDarto, watchHim)} />
        {/* Pak Wiryo DUDUK di bangku warung (ground 1420 = tinggi bangku) */}
        <PakWiryo frame={frame} g={g} x={740} ground={1420} flip pose="sit" leanFwd={0.12} headTurn={lookDarto} />
        {/* Darto: masuk (flip) lalu pergi (berbalik, tidak flip) */}
        <div style={{opacity: dartoIn * (leaving ? 1 - turnFade : 1)}}>
          <Darto frame={frame} g={g} x={leaving ? leaveX : walkX} flip walkAmt={leaving ? 0 : walkAmt} walkPhase={leaving ? leavePhase : phase} wave={wave} smile={wave} headTurn={lookDarto} />
        </div>
        {leaving && (
          <div style={{opacity: turnFade}}>
            <Darto frame={frame} g={g} x={leaveX} walkAmt={leaveAmt} walkPhase={leavePhase} />
          </div>
        )}
        <Fog frame={frame} opacity={0.5} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S3: kantor proyek, sore ---------------- */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  const push = interpolate(frame, [0, SCENES.s3.dur], [1, 1.08], CL);
  // Pak Haji menunjuk gambar proyek (baris 9); Darto mendengarkan, tangan
  // di belakang punggung, mengangguk pelan
  const point = ramp(g, STARTS[8] + 10, STARTS[8] + 30, STARTS[8] + 130, STARTS[8] + 160);
  const nod = ramp(g, STARTS[8] + 40, STARTS[8] + 60, STARTS[8] + 100, STARTS[8] + 130);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <OfficeSet frame={frame} push={push} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.18} />
        <KelirGlow frame={frame} strength={0.5} />
        {/* v2: bayangan kontak Pak Haji + Darto */}
        <ContactShadow x={640} opacity={0.5} />
        <ContactShadow x={360} opacity={0.5} />
        <PakHaji frame={frame} g={g} x={640} flip point={point} />
        <Darto frame={frame} g={g} x={360} handsBehind={1} headDown={0.15 + nod * 0.15} />
        <Fog frame={frame} opacity={0.5} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S4: proyek malam, eskalasi ---------------- */
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  const push = interpolate(frame, [0, SCENES.s4.dur], [1, 1.1], CL);
  // Darto berjalan pelan sendirian (baris 10), lalu berhenti
  const walkX = interpolate(g, [STARTS[9], STARTS[9] + 150], [300, 560], CL);
  const walkAmt = interpolate(g, [STARTS[9], STARTS[9] + 12, STARTS[9] + 138, STARTS[9] + 150], [0, 1, 1, 0], CL);
  const phase = (walkX - 300) / 53;
  const stopped = g >= STARTS[9] + 150;
  const hookSwing = interpolate(g, [STARTS[10], STARTS[10] + 60], [0, 1], CL); // crane bergerak sendiri (baris 11)
  const pointUp = ramp(g, STARTS[11] + 10, STARTS[11] + 30, STARTS[11] + 90, STARTS[11] + 120); // Darto menunjuk crane (baris 12)
  const freeze = interpolate(g, [STARTS[12], STARTS[12] + 30], [0, 1], CL); // Darto membeku (baris 13)
  const secondAmt = interpolate(g, [EVENTS.steps3, EVENTS.steps3 + 40], [0, 1], CL); // bayangan langkah kedua
  const defiant = ramp(g, STARTS[13] + 10, STARTS[13] + 30, STARTS[13] + 120, STARTS[13] + 150); // dada membusung (baris 14)
  const lampDim = interpolate(g, [STARTS[14], STARTS[14] + 90], [0, 0.8], CL); // lampu sorot meredup (baris 15)
  const pancangOp = interpolate(g, [STARTS[15], STARTS[15] + 45, SCENES.s4.from + SCENES.s4.dur - 40, SCENES.s4.from + SCENES.s4.dur], [0, 1, 1, 0], CL); // close-up nama DARTO
  const tremble = interpolate(g, [STARTS[16], STARTS[16] + 30, SCENES.s4.from + SCENES.s4.dur], [0, 0.6, 0.6], CL); // Darto gemetar (baris 17)
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <ConstructionSet frame={frame} dim={lampDim} hookSwing={hookSwing} push={push} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.14} />
        <KelirGlow frame={frame} strength={0.5} />
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <SecondShadows g={g} x={walkX} phase={phase} amt={secondAmt * (stopped ? 1 : 0)} />
        </svg>
        {/* v2: bayangan kontak Darto */}
        <ContactShadow x={560} opacity={0.5} />
        <Darto frame={frame} g={g} x={560} walkAmt={walkAmt} walkPhase={phase} pointUp={pointUp} freeze={freeze} tremble={tremble} leanFwd={defiant * -0.1} headTurn={pointUp * 0.3} />
        <Fog frame={frame} opacity={0.75} />
      </div>
      {/* close-up BESAR tiang pancang: tiga nama lama + "DARTO" masih basah */}
      <PancangClose frame={frame} op={pancangOp} name="DARTO" />
    </AbsoluteFill>
  );
};

/* ---------------- S5: klimaks ritual ----------------
   Dua fase: warung (baris 18–19, Darto berlari mengambil sesaji) lalu
   CUT ke tiang pancang (baris 20–22, jongkok, kemenyan, benang merah,
   tiang turun). */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s5.from + frame;
  const push = interpolate(frame, [0, SCENES.s5.dur], [1, 1.1], CL);
  const cutAt = STARTS[19] - 6; // CUT warung -> pancang
  const warungPhase = g < cutAt;
  // --- fase warung: Darto BERLARI masuk (baris 18) ---
  const runX = interpolate(g, [STARTS[17], STARTS[17] + 120], [950, 620], CL);
  const runAmt = interpolate(g, [STARTS[17], STARTS[17] + 10, STARTS[17] + 110, STARTS[17] + 120], [0, 1, 1, 0], CL);
  const runPhase = (950 - runX) / 53;
  const offer5 = ramp(g, STARTS[18] + 10, STARTS[18] + 30, STARTS[18] + 120, STARTS[18] + 150); // Bu Lastri menyerahkan nampan (baris 19)
  const point5 = ramp(g, STARTS[18] + 60, STARTS[18] + 80, STARTS[18] + 140, STARTS[18] + 170); // menunjuk ke arah pancang
  // --- fase pancang: Darto JONGKOK (baris 20–21) ---
  const crouch = interpolate(g, [STARTS[19], STARTS[19] + 40], [0, 1], CL);
  const reach = ramp(g, STARTS[19] + 20, STARTS[19] + 50, STARTS[19] + 160, STARTS[19] + 200); // meletakkan sesaji + mengikat benang
  const trayCarry = interpolate(g, [STARTS[19], STARTS[19] + 60], [1, 0], CL); // nampan diletakkan di tanah
  const smoke = interpolate(g, [EVENTS.incense, EVENTS.incense + 60], [0, 1], CL); // asap kemenyan naik
  const thread = interpolate(g, [STARTS[19] + 100, STARTS[19] + 220], [0, 1], CL); // benang merah melingkar di tiang
  const pileDrop = interpolate(g, [EVENTS.rumble, EVENTS.rumble + 90], [0, 60], CL); // tiang pancang TURUN 60 px (baris 22)
  const pileShake = pileDrop > 0 && pileDrop < 60 ? Math.sin(frame * 9.1) * 2 : 0;
  const smokeY = (frame * 0.7) % 160; // v4: asap naik lebih lambat, lebih lama terlihat
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      {warungPhase ? (
        <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
          <WarungSet frame={frame} push={push} trayTaken={offer5} />
          <AmberRays frame={frame} x={50} y={8} opacity={0.18} />
          <KelirGlow frame={frame} strength={0.5} />
          {/* v2: bayangan kontak Bu Lastri + Darto berlari */}
          <ContactShadow x={300} opacity={0.5} />
          <ContactShadow x={runX} opacity={0.5} />
          <BuLastri frame={frame} g={g} x={300} offer={offer5} tray={offer5} point={point5} />
          <Darto frame={frame} g={g} x={runX} flip walkAmt={runAmt} walkPhase={runPhase} runLean={runAmt} />
          <Fog frame={frame} opacity={0.5} />
        </div>
      ) : (
        <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
          <ConstructionSet frame={frame} push={push} />
          <AmberRays frame={frame} x={50} y={8} opacity={0.14} />
          <KelirGlow frame={frame} strength={0.5} />
          {/* tiang pancang ketiga TURUN (overlay menutup tiang di set, lalu turun) */}
          {/* v2: overlay pancang bertekstur beton (sambungan + speckle) */}
          <div style={{position: 'absolute', left: 475, top: 1160 + pileDrop, width: 130, height: 300, background: 'repeating-linear-gradient(0deg, transparent 0 46px, rgba(0,0,0,0.28) 46px 48px), radial-gradient(circle at 30% 25%, rgba(0,0,0,0.3) 0 4px, transparent 5px), radial-gradient(circle at 70% 60%, rgba(255,255,255,0.05) 0 3px, transparent 4px), linear-gradient(180deg, #33363b 0%, #26292e 55%, #1d1f23 100%)', border: '4px solid rgba(255,214,130,0.65)', borderRadius: 6, transform: `translateX(${pileShake}px)`}} />
          {/* benang merah melingkar di tiang pancang — v2: lebih tebal + simpul */}
          <div style={{position: 'absolute', left: 470, top: 1300 + pileDrop, width: 140, height: 26, border: '7px solid rgba(217,60,60,0.95)', borderRadius: 13, opacity: thread}} />
          <div style={{position: 'absolute', left: 466, top: 1330 + pileDrop, width: 148, height: 24, border: '6px solid rgba(217,60,60,0.9)', borderRadius: 12, opacity: thread * 0.85}} />
          <div style={{position: 'absolute', left: 470, top: 1360 + pileDrop, width: 140, height: 26, border: '7px solid rgba(217,60,60,0.95)', borderRadius: 13, opacity: thread}} />
          <div style={{position: 'absolute', left: 598, top: 1306 + pileDrop, width: 18, height: 18, borderRadius: '50%', background: 'rgba(217,60,60,0.95)', opacity: thread}} />
          {/* asap kemenyan naik dari kaki pancang — v2: lebih besar, lebih tebal, 3 kepul */}
          {/* v2: kolom asap di kanan pancang (x 600–690) supaya tidak tertutup badan Darto */}
          <div style={{position: 'absolute', left: 615, top: 1400 - smokeY, opacity: smoke * (1 - smokeY / 200), width: 110, height: 150, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(216,208,192,0.68) 0%, rgba(216,208,192,0) 70%)', filter: 'blur(7px)'}} />
          <div style={{position: 'absolute', left: 645, top: 1420 - smokeY * 0.7, opacity: smoke * 0.8 * (1 - smokeY / 220), width: 84, height: 118, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(216,208,192,0.58) 0%, rgba(216,208,192,0) 70%)', filter: 'blur(6px)'}} />
          <div style={{position: 'absolute', left: 600, top: 1430 - smokeY * 0.85, opacity: smoke * 0.6 * (1 - smokeY / 240), width: 68, height: 98, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(216,208,192,0.5) 0%, rgba(216,208,192,0) 70%)', filter: 'blur(5px)'}} />
          <div style={{position: 'absolute', left: 585, top: 1440 - smokeY * 0.55, opacity: smoke * 0.5 * (1 - smokeY / 260), width: 130, height: 170, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(216,208,192,0.5) 0%, rgba(216,208,192,0) 70%)', filter: 'blur(8px)'}} />
          {/* sesaji di kaki pancang (diletakkan Darto) */}
          <div style={{position: 'absolute', left: 390, top: 1420, opacity: 1 - trayCarry, width: 140, height: 46}}>
            <svg viewBox="0 0 120 40" style={{width: '100%', height: '100%'}}>
              <ellipse cx="60" cy="24" rx="56" ry="12" fill="#14260f" stroke="rgba(255,214,130,0.75)" strokeWidth="2.5" />
              <ellipse cx="40" cy="16" rx="14" ry="9" fill="#e8ddc0" opacity="0.85" />
              <circle cx="76" cy="14" r="8" fill="#c98a2e" />
              <circle cx="96" cy="20" r="5" fill="#d94f4f" />
            </svg>
          </div>
          {/* v2: bayangan kontak Darto jongkok */}
          <ContactShadow x={380} rx={80} opacity={0.55} />
          <Darto frame={frame} g={g} x={380} pose="crouch" crouchAmt={crouch} reachDown={reach} tray={trayCarry} headDown={0.2} />
          <Fog frame={frame} opacity={0.6} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- S6: kartu akhir / twist — pagi, jembatan berdiri ---------------- */
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const push = interpolate(frame, [0, SCENES.s6.dur], [1, 1.08], CL);
  // mobil Pak Haji masuk gerbang (kiri -> tengah, pelan)
  const carX = interpolate(g, [EVENTS.car, EVENTS.car + 180], [-320, 380], CL);
  const pancangOp = interpolate(g, [STARTS[23], STARTS[23] + 45, SCENES.s6.from + SCENES.s6.dur - 30, SCENES.s6.from + SCENES.s6.dur], [0, 1, 1, 0], CL); // close-up "H. SUTRISNO"
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <ConstructionSet frame={frame} morning hookSwing={0.4} push={push} />
        <KelirGlow frame={frame} strength={0.3} />
        {/* v2: bayangan kontak mobil */}
        <ContactShadow x={carX + 130} y={1452} rx={120} ry={12} opacity={0.45} />
        {/* mobil Pak Haji (siluet) masuk gerbang */}
        <div style={{position: 'absolute', left: carX, top: 1330, width: 260, height: 140}}>
          <svg viewBox="0 0 260 140" style={{width: '100%', height: '100%'}}>
            <ellipse cx="130" cy="128" rx="120" ry="10" fill="rgba(0,0,0,0.4)" />
            <path d="M10 118 L20 66 Q30 34 90 30 L140 26 Q200 28 220 66 L240 118 Z" fill="#0a0d14" />
            <path d="M60 40 L130 36 L170 64 L70 66 Z" fill="rgba(180,200,220,0.35)" />
            <circle cx="50" cy="118" r="24" fill="#05070a" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
            <circle cx="200" cy="118" r="24" fill="#05070a" stroke="rgba(255,214,130,0.4)" strokeWidth="3" />
          </svg>
        </div>
        <Fog frame={frame} opacity={0.4} />
      </div>
      {/* close-up tiang pancang: nama "H. SUTRISNO" */}
      <PancangClose frame={frame} op={pancangOp} name="H. SUTRISNO" />
    </AbsoluteFill>
  );
};

/* ---------------- CLOSING: kartu penutup ---------------- */
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const show = interpolate(frame, [10, 40], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <ConstructionSet frame={frame} />
      <KelirGlow frame={frame} strength={0.7} />
      <AmberRays frame={frame} x={50} y={8} opacity={0.22} />
      <Dust frame={frame} />
      <TitleCard frame={frame} lines={['SATU VIDEO,', 'SATU LARANGAN.']} small="SILUET MALAM STORIES" show={show} />
      <Fog frame={frame} opacity={0.5} />
    </AbsoluteFill>
  );
};

/* ---------------- subtitle (pola Menoleh) ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
        TUMBAL PROYEK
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

export const TumbalProyekVideo: React.FC = () => {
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
