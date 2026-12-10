import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, EVENTS, STARTS} from './timing';
import {AmberRays, Dust, Fog, KelirGlow} from './atmosphere';
import {Bagas} from './characters/Bagas';
import {MbokSarmi} from './characters/MbokSarmi';
import {Ibu} from './characters/Ibu';
import {Basket, ContactShadow, FogBank, GroundLantern, HouseSet, LedgerBook, MarketScale, MarketSet, TitleCard, VendorHand, VillageRoadSet} from './sets';

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const ramp = (g: number, a: number, b: number, c: number, d: number) =>
  interpolate(g, [a, b, c, d], [0, 1, 1, 0], CL);

/* Overlay SVG untuk prop di tanah/lapak — <g> butuh <svg>. */
const PropLayer: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    {children}
  </svg>
);

/* ---------------- OPENING: kartu judul + jalan desa kaki Lawu ---------------- */
const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const show = interpolate(frame, [0, 24], [0, 1], CL);
  const push = interpolate(frame, [0, SCENES.opening.dur], [1, 1.1], CL);
  // Bagas berjalan pulang (920 -> 560) selama 100 frame pertama, lalu berdiri
  const walkX = interpolate(frame, [10, 110], [920, 560], CL);
  const walkAmt = interpolate(frame, [10, 22, 98, 110], [0, 1, 1, 0], CL);
  const phase = (920 - walkX) / 53;
  const headTurn = interpolate(frame, [130, 160, 190, 211], [0, 0.5, 0.5, 0], CL); // menatap pasar di ujung jalan
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <VillageRoadSet frame={frame} fog={0.5} marketGlow={1} />
        <KelirGlow frame={frame} strength={0.5} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.2} />
        <ContactShadow x={walkX} opacity={0.5} />
        <Bagas frame={frame} g={frame} x={walkX} flip walkAmt={walkAmt} walkPhase={phase} basket={1} headTurn={headTurn} />
        <Dust frame={frame} />
        <Fog frame={frame} opacity={0.4} />
      </div>
      <TitleCard frame={frame} lines={['PASAR YANG BUKA', 'TENGAH MALAM']} small="SILUET MALAM STORIES" show={show} />
    </AbsoluteFill>
  );
};

/* ---------------- S1: jalan desa — Bagas berjalan, pasar makin dekat ---------------- */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  const push = interpolate(frame, [0, SCENES.s1.dur], [1, 1.12], CL);
  const fogUp = interpolate(frame, [0, SCENES.s1.dur], [0.5, 0.7], CL);
  // Bagas berjalan pulang (920 -> 560) selama baris 2, lalu melambat + menatap pasar
  const walkX = interpolate(g, [STARTS[1], STARTS[1] + 70], [920, 560], CL);
  const walkAmt = interpolate(g, [STARTS[1], STARTS[1] + 12, STARTS[1] + 58, STARTS[1] + 70], [0, 1, 1, 0], CL);
  const phase = (920 - walkX) / 53;
  const arrived = g >= STARTS[1] + 70;
  const headTurn = arrived ? interpolate(g, [STARTS[1] + 70, STARTS[1] + 100], [0, 0.6], CL) : 0;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <VillageRoadSet frame={frame} fog={fogUp} marketGlow={1} />
        <KelirGlow frame={frame} strength={0.5} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.18} />
        <ContactShadow x={walkX} opacity={0.5} />
        <Bagas frame={frame} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={phase} basket={1} headTurn={headTurn} />
        <Dust frame={frame} />
        <Fog frame={frame} opacity={fogUp} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S2: tepi pasar — Mbok Sarmi melarang (baris 3-7) ---------------- */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const push = interpolate(frame, [0, SCENES.s2.dur], [1, 1.08], CL);
  // Bagas masuk dari kanan, BERJALAN ke lapak Mbok (920 -> 740) selama baris 3
  const walkX = interpolate(g, [STARTS[2], STARTS[2] + 45], [920, 740], CL);
  const walkAmt = interpolate(g, [STARTS[2], STARTS[2] + 10, STARTS[2] + 35, STARTS[2] + 45], [0, 1, 1, 0], CL);
  const phase = (920 - walkX) / 53;
  const dedenIn = interpolate(g, [STARTS[2], STARTS[2] + 15], [0, 1], CL);
  const arrived = g >= STARTS[2] + 45;
  const zoom = interpolate(g, [STARTS[3], STARTS[3] + 60, STARTS[6] + 100], [1, 1.18, 1.18], CL);
  const point = ramp(g, STARTS[3] + 10, STARTS[3] + 30, STARTS[3] + 130, STARTS[3] + 160); // Mbok menunjuk pasar (baris 4)
  const nodSmall = ramp(g, STARTS[3] + 40, STARTS[3] + 60, STARTS[3] + 100, STARTS[3] + 130); // Bagas mengangguk kecil
  const smileDismiss = ramp(g, STARTS[4] + 10, STARTS[4] + 30, STARTS[4] + 80, STARTS[4] + 110); // Bagas senyum meremehkan (baris 5)
  const liftBasket = ramp(g, STARTS[4] + 15, STARTS[4] + 35, STARTS[4] + 80, STARTS[4] + 110); // Bagas mengangkat keranjang (baris 5)
  const shakeHead = ramp(g, STARTS[4] + 30, STARTS[4] + 50, STARTS[4] + 90, STARTS[4] + 120); // Mbok menggeleng (baris 5)
  const countThree = interpolate(g, [STARTS[5] + 10, STARTS[5] + 90, STARTS[5] + 220, STARTS[5] + 260], [0, 1, 1, 0], CL); // Mbok menghitung tiga (baris 6)
  const headDownListen = ramp(g, STARTS[5] + 20, STARTS[5] + 50, STARTS[5] + 200, STARTS[5] + 250); // Bagas menunduk (baris 6)
  const touchBasket = ramp(g, STARTS[6] + 10, STARTS[6] + 30, STARTS[6] + 110, STARTS[6] + 140); // Bagas menyentuh keranjang (baris 7)
  const nodOk = ramp(g, STARTS[6] + 60, STARTS[6] + 90, STARTS[6] + 130, STARTS[6] + 160); // Mbok mengangguk (baris 7)
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <MarketSet frame={frame} fog={0.5} mbokStall />
        <KelirGlow frame={frame} strength={0.5} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.18} />
        <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '500px 1000px'}}>
          <ContactShadow x={240} opacity={0.5} />
          <ContactShadow x={walkX} opacity={0.5 * dedenIn} />
          {/* Mbok Sarmi di depan lapak paling ujung: tongkat + lentera */}
          <MbokSarmi frame={frame} g={g} x={240} leanFwd={0.12} staff={1} lantern={1} point={point} headShake={shakeHead} countThree={countThree} headNod={nodOk} smile={nodOk * 0.4} />
          {/* Bagas: masuk berjalan, lalu berdiri di depan Mbok */}
          <div style={{opacity: dedenIn}}>
            <Bagas frame={frame} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={phase} basket={1} headTurn={arrived ? nodSmall * 0.3 : 0} headDown={headDownListen * 0.35} smile={smileDismiss} holdUp={liftBasket * 0.35} reachDown={touchBasket * 0.5} />
          </div>
          <Fog frame={frame} opacity={0.45} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S3: di dalam pasar — transaksi nama (baris 8-13) ---------------- */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  const push = interpolate(frame, [0, SCENES.s3.dur], [1, 1.1], CL);
  // Bagas masuk ke dalam pasar (900 -> 380) selama baris 8, berhenti di lapak buah
  const walkX = interpolate(g, [STARTS[7], STARTS[7] + 100], [900, 380], CL);
  const walkAmt = interpolate(g, [STARTS[7], STARTS[7] + 12, STARTS[7] + 88, STARTS[7] + 100], [0, 1, 1, 0], CL);
  const phase = (900 - walkX) / 53;
  const arrived = g >= STARTS[7] + 100;
  const lookAround = ramp(g, STARTS[7] + 80, STARTS[7] + 100, STARTS[8] + 60, STARTS[8] + 100); // menoleh kiri-kanan (baris 8-9)
  const offerFruit = ramp(g, STARTS[9] + 5, STARTS[9] + 25, STARTS[9] + 90, STARTS[9] + 120); // penjual mengulurkan buah (baris 10)
  const pocketSearch = ramp(g, STARTS[10] + 10, STARTS[10] + 30, STARTS[10] + 80, STARTS[10] + 110); // Bagas merogoh saku (baris 11)
  const placeBook = interpolate(g, [STARTS[11] + 10, STARTS[11] + 40], [0, 1], CL); // penjual meletakkan buku (baris 12)
  const hesitate = ramp(g, STARTS[11] + 40, STARTS[11] + 60, STARTS[11] + 140, STARTS[11] + 170); // Bagas ragu, tangan berhenti di atas buku
  // INSERT 1 — tangan menulis "BAGAS" (baris 13, pensil 2310): 2280-2370
  const insertWrite = interpolate(g, [STARTS[12], STARTS[12] + 15, EVENTS.scale_needle - 15, EVENTS.scale_needle], [0, 1, 1, 0], CL);
  const handWriteX = interpolate(g, [EVENTS.pencil_write, EVENTS.scale_needle - 20], [470, 620], CL);
  const nameShow = interpolate(g, [EVENTS.pencil_write, EVENTS.scale_needle - 20], [0, 1], CL);
  // INSERT 2 — timbangan bergerak sendiri (baris 13, jarum 2370): 2370-2462
  const insertScale = interpolate(g, [EVENTS.scale_needle, EVENTS.scale_needle + 15, STARTS[12] + 182 - 15, STARTS[12] + 182], [0, 1, 1, 0], CL);
  const needleSwing = interpolate(g, [EVENTS.scale_needle, EVENTS.scale_needle + 50], [-35, 0], CL);
  // jarum timbangan kecil di lapak (ikut insert 2)
  const needleSmall = interpolate(g, [EVENTS.scale_needle, EVENTS.scale_needle + 50], [-35, 0], CL);
  const bookOnStall = placeBook; // buku muncul di lapak sejak baris 12
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <MarketSet frame={frame} fog={0.7} />
        <KelirGlow frame={frame} strength={0.4} />
        <ContactShadow x={arrived ? 380 : walkX} opacity={0.55} />
        <PropLayer>
          {/* timbangan tua + buku catatan di atas lapak buah */}
          <MarketScale x={430} y={1260} scale={0.5} needle={needleSmall} />
          <g opacity={bookOnStall}>
            <LedgerBook x={660} y={1262} scale={0.42} open={1} showName={0} />
          </g>
        </PropLayer>
        {/* Bagas menghadap kanan ke lapak buah (flip=false saat tiba); saat berjalan flip=true (bergerak ke kiri) */}
        <Bagas frame={frame} g={g} x={arrived ? 380 : walkX} flip={!arrived} walkAmt={walkAmt} walkPhase={phase} basket={1} basketFull={g >= STARTS[12] ? 1 : 0} headTurn={lookAround * 0.4} reachDown={pocketSearch * 0.6 + hesitate * 0.5} headDown={hesitate * 0.3 + pocketSearch * 0.2} writeName={0} />
        {/* tangan penjual gaib DI ATAS Bagas (layer depan) supaya mengulurkan buah tetap terlihat */}
        <PropLayer>
          <g transform="translate(1400 0) scale(-1 1)">
            <VendorHand x={700} y={1280} gesture="offer" opacity={offerFruit} />
            <VendorHand x={700} y={1280} gesture="place" opacity={placeBook * (1 - offerFruit)} />
          </g>
        </PropLayer>
        <FogBank frame={frame} x={540} y={1150} w={760} h={340} opacity={0.55} />
        <Fog frame={frame} opacity={0.55} />
      </div>
      {/* INSERT close-up 1: tangan menulis "BAGAS" di buku */}
      <div style={{position: 'absolute', inset: 0, opacity: insertWrite, pointerEvents: 'none', background: 'radial-gradient(ellipse 90% 70% at 50% 50%, rgba(10,8,4,0.88) 0%, rgba(4,5,10,0.96) 100%)'}}>
        <PropLayer>
          <LedgerBook x={540} y={950} scale={1.7} open={1} showName={nameShow} />
          {/* tangan menulis: telapak + jari memegang pensil, TANPA lengan
              (close-up — lengan utuh malah terbaca papan melintang);
              ujung pensil DI garis tulisan "BAGAS" */}
          <g transform={`translate(${handWriteX} 1035)`}>
            <circle cx="0" cy="0" r="20" fill="#04060a" />
            <path d="M-14 8 Q-22 26 -8 30 Q2 32 8 18" stroke="#04060a" strokeWidth="14" strokeLinecap="round" fill="none" />
            <g transform="translate(-6 -6) rotate(38)">
              <rect x="-4" y="-36" width="8" height="32" fill="#d8a94e" />
              <path d="M-4 -36 L0 -46 L4 -36 Z" fill="#e8ddc0" />
              <rect x="-4" y="-8" width="8" height="6" fill="#04060a" />
            </g>
          </g>
        </PropLayer>
      </div>
      {/* INSERT close-up 2: timbangan bergerak sendiri, jarum berhenti di tengah */}
      <div style={{position: 'absolute', inset: 0, opacity: insertScale, pointerEvents: 'none', background: 'radial-gradient(ellipse 90% 70% at 50% 50%, rgba(10,8,4,0.88) 0%, rgba(4,5,10,0.96) 100%)'}}>
        <PropLayer>
          <MarketScale x={540} y={1050} scale={2.0} needle={needleSwing} />
        </PropLayer>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S4: nama dipanggil — jalan pulang hilang (baris 14-17) ---------------- */
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  const push = interpolate(frame, [0, SCENES.s4.dur], [1, 1.1], CL);
  const closeIn = interpolate(g, [STARTS[15], STARTS[15] + 120], [0, 1], CL); // lapak merapat (baris 16)
  const fogVibrate = ramp(g, STARTS[13] + 5, STARTS[13] + 25, STARTS[13] + 120, STARTS[13] + 160); // kabut bergetar (baris 14)
  const fogVibrate2 = ramp(g, STARTS[16] + 10, STARTS[16] + 30, STARTS[16] + 100, STARTS[16] + 140); // kabut bergetar (baris 17)
  const freezeTotal = interpolate(g, [STARTS[13] + 5, STARTS[13] + 20], [0, 1], CL); // membeku (baris 14)
  const tremble = interpolate(g, [STARTS[14], STARTS[14] + 30, STARTS[15], STARTS[15] + 40], [0, 0.7, 0.7, 0.3], CL); // gemetar (baris 15-16)
  const lookAround = ramp(g, STARTS[15] + 10, STARTS[15] + 30, STARTS[15] + 110, STARTS[15] + 150); // menoleh kiri-kanan cari jalan (baris 16)
  const stepBack = interpolate(g, [STARTS[16] + 10, STARTS[16] + 40], [0, 1], CL); // mundur selangkah (baris 17)
  const closeBook = interpolate(g, [EVENTS.book_close, EVENTS.book_close + 30], [0, 1], CL); // penjual menutup buku (baris 17)
  const bagasX = 380 + stepBack * 40;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <MarketSet frame={frame} fog={0.85} closeIn={closeIn} />
        <KelirGlow frame={frame} strength={0.35} />
        <ContactShadow x={bagasX} opacity={0.55} />
        <PropLayer>
          <MarketScale x={430} y={1260} scale={0.5} needle={0} />
          <LedgerBook x={660} y={1262} scale={0.42} open={1 - closeBook} showName={0} />
        </PropLayer>
        {/* Bagas menghadap kanan ke lapak/kabut; tangan penjual menutup buku (layer depan) */}
        <Bagas frame={frame} g={g} x={bagasX} walkAmt={0} walkPhase={0} basket={1} basketFull={1} freeze={freezeTotal} tremble={tremble} headTurn={lookAround * 0.5} />
        <PropLayer>
          <g transform="translate(1400 0) scale(-1 1)">
            <VendorHand x={700} y={1280} gesture="close" opacity={interpolate(g, [STARTS[16], STARTS[16] + 20], [0, 1], CL)} />
          </g>
        </PropLayer>
        <FogBank frame={frame} x={540} y={1050} w={820} h={360} opacity={0.7} vibrate={Math.max(fogVibrate, fogVibrate2)} />
        <Fog frame={frame} opacity={0.65} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S5: klimaks ritual (baris 18-22) ---------------- */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s5.from + frame;
  const push = interpolate(frame, [0, SCENES.s5.dur], [1, 1.1], CL);
  // Lentera lapak meredup satu-satu (baris 18)
  const lampDim = interpolate(g, [STARTS[17], STARTS[17] + 150], [0, 0.7], CL);
  const lookBasket = ramp(g, STARTS[18] + 10, STARTS[18] + 30, STARTS[18] + 90, STARTS[18] + 120); // menatap keranjang (baris 19)
  // Keranjang dibalikkan (baris 20, EVENTS.basket_flip): flip 0->1 dalam 25 frame
  const flip = interpolate(g, [EVENTS.basket_flip, EVENTS.basket_flip + 25], [0, 1], CL);
  const reachFlip = ramp(g, STARTS[19] + 5, STARTS[19] + 25, STARTS[19] + 60, STARTS[19] + 90);
  const carriedGone = interpolate(g, [EVENTS.basket_flip, EVENTS.basket_flip + 10], [1, 0], CL); // keranjang tangan hilang saat dibalik ke tanah
  // Jarum timbangan: sempat miring saat buah dikeluarkan, kembali ke tengah (baris 20)
  const needle = interpolate(g, [STARTS[19] + 20, EVENTS.scale_settle - 30, EVENTS.scale_settle, EVENTS.scale_settle + 30], [0, 25, 25, 0], CL);
  const offerScale = ramp(g, EVENTS.basket_flip + 30, EVENTS.basket_flip + 50, EVENTS.scale_settle + 20, EVENTS.scale_settle + 60); // menaruh buah di timbangan
  // INSERT — merobek halaman (baris 21, paper_tear 3655)
  const insertTear = interpolate(g, [STARTS[20], STARTS[20] + 15, STARTS[20] + 170, STARTS[20] + 185], [0, 1, 1, 0], CL);
  const tornAmt = interpolate(g, [EVENTS.paper_tear, EVENTS.paper_tear + 30], [0, 1], CL);
  const tearFall = interpolate(g, [EVENTS.paper_tear + 30, EVENTS.paper_tear + 90], [0, 120], CL);
  // Berlari pulang (baris 22, steps_run 3864): 380 -> 60 dalam 70 frame
  const runX = interpolate(g, [EVENTS.steps_run, EVENTS.steps_run + 70], [380, 60], CL);
  const runAmt = interpolate(g, [EVENTS.steps_run, EVENTS.steps_run + 12, EVENTS.steps_run + 58, EVENTS.steps_run + 70], [0, 1, 1, 0], CL);
  const runPhase = (380 - runX) / 53;
  const running = g >= EVENTS.steps_run;
  const fogCalm = interpolate(g, [EVENTS.hush, EVENTS.hush + 60], [0.85, 0.5], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <MarketSet frame={frame} fog={fogCalm} dim={lampDim} />
        <KelirGlow frame={frame} strength={0.4} />
        {/* lentera Mbok Sarmi dari tepi pasar — satu-satunya titik hangat di kejauhan */}
        <GroundLantern frame={frame} x={180} scale={0.5} dim={0} />
        <ContactShadow x={running ? runX : 380} opacity={0.55} />
        <PropLayer>
          <MarketScale x={430} y={1260} scale={0.5} needle={needle} />
          <LedgerBook x={660} y={1262} scale={0.42} open={1} showName={1} torn={tornAmt} />
          {/* keranjang tertinggal di pasar, terbalik dan kosong */}
          <Basket x={520} y={1460} flip={flip} full={0} />
        </PropLayer>
        <Bagas frame={frame} g={g} x={running ? runX : 380} flip={running} walkAmt={runAmt} walkPhase={runPhase} runLean={running ? 1 : 0} basket={carriedGone} basketFull={running ? 0 : 1} headDown={lookBasket * 0.4} flipBasket={reachFlip} offer={offerScale * 0.7} tremble={interpolate(g, [STARTS[17], STARTS[17] + 20, STARTS[18], STARTS[18] + 20], [0.4, 0.4, 0.4, 0], CL)} />
        <FogBank frame={frame} x={540} y={1100} w={860} h={380} opacity={fogCalm * 0.7} />
        <Fog frame={frame} opacity={fogCalm} />
      </div>
      {/* INSERT close-up: tangan merobek halaman buku */}
      <div style={{position: 'absolute', inset: 0, opacity: insertTear, pointerEvents: 'none', background: 'radial-gradient(ellipse 90% 70% at 50% 50%, rgba(10,8,4,0.88) 0%, rgba(4,5,10,0.96) 100%)'}}>
        <PropLayer>
          <LedgerBook x={540} y={950} scale={1.7} open={1} showName={1} torn={tornAmt} />
          <g transform={`translate(0 ${tearFall})`} opacity={tornAmt}>
            <path d="M470 900 L600 900 L590 990 L480 990 Z" fill="#e8ddc0" stroke="rgba(120,90,40,0.6)" strokeWidth="2" transform="rotate(8 535 945)" />
          </g>
        </PropLayer>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S6: rumah menjelang subuh + twist (baris 23-27) ---------------- */
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const push = interpolate(frame, [0, SCENES.s6.dur], [1, 1.08], CL);
  // Bagas sampai rumah pagi dari kanan (1080 -> 800) lalu berhenti di depan pintu
  const walkX = interpolate(g, [STARTS[22], STARTS[22] + 70], [1080, 800], CL);
  const walkAmt = interpolate(g, [STARTS[22], STARTS[22] + 12, STARTS[22] + 58, STARTS[22] + 70], [0, 1, 1, 0], CL);
  const phase = (1080 - walkX) / 53;
  const stopped = g >= STARTS[22] + 70;
  const zoom = interpolate(g, [STARTS[22], STARTS[22] + 60, STARTS[23] + 40], [1, 1.08, 1.08], CL);
  const freezeDoor = interpolate(g, [STARTS[23] + 5, STARTS[23] + 20], [0, 1], CL); // Bagas membeku di depan pintu (baris 24)
  const lookPage = ramp(g, STARTS[24] + 10, STARTS[24] + 30, STARTS[24] + 100, STARTS[24] + 140); // menatap robekan halaman kosong (baris 25)
  // SHOT AWAL DIULANG (baris 26): jalan desa + pasar + pejalan baru
  const repeatIn = interpolate(g, [STARTS[25], STARTS[25] + 30], [0, 1], CL);
  const morningOut = interpolate(g, [STARTS[25], STARTS[25] + 30], [1, 0], CL);
  const walkerX = interpolate(g, [EVENTS.steps_new_walker, EVENTS.steps_new_walker + 40], [860, 720], CL);
  const walkerAmt = interpolate(g, [EVENTS.steps_new_walker, EVENTS.steps_new_walker + 8, EVENTS.steps_new_walker + 32, EVENTS.steps_new_walker + 40], [0, 1, 1, 0], CL);
  const walkerPhase = (860 - walkerX) / 53;
  const fogVibrate = ramp(g, STARTS[26] + 5, STARTS[26] + 25, STARTS[26] + 100, STARTS[26] + 140); // kabut bergetar (baris 27)
  const cardIn = interpolate(g, [EVENTS.endcard, EVENTS.endcard + 60], [0, 1], CL); // kartu penutup mulai muncul
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <div style={{opacity: morningOut}}>
          <HouseSet frame={frame} fog={0.35} doorOpen={1} />
          <KelirGlow frame={frame} strength={0.25} />
          <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '640px 1000px'}}>
            <ContactShadow x={480} opacity={0.5} />
            <ContactShadow x={walkX} opacity={0.5} />
            {/* Ibu di ambang pintu, tangan di gagang pintu, menghadap Bagas (kanan) */}
            <Ibu frame={frame} g={g} x={480} headTurn={0.3} freeze={0} />
            {/* Bagas pagi: berjalan dari kanan, berhenti, membeku di depan pintu */}
            <Bagas frame={frame} g={g} x={walkX} flip walkAmt={walkAmt} walkPhase={phase} freeze={freezeDoor} headDown={stopped ? 0.2 + lookPage * 0.4 : 0} grip={lookPage * 0.7} />
            <Fog frame={frame} opacity={0.3} />
          </div>
        </div>
        {/* shot awal diulang: jalan desa + lapak berlentera + pejalan baru */}
        <div style={{opacity: repeatIn}}>
          <VillageRoadSet frame={frame} fog={0.55} marketGlow={1} />
          <KelirGlow frame={frame} strength={0.5} />
          <Bagas frame={frame} g={g} x={walkerX} flip walkAmt={walkerAmt} walkPhase={walkerPhase} basket={1} width={170} ground={1200} />
          <FogBank frame={frame} x={780} y={1000} w={500} h={260} opacity={0.5} vibrate={fogVibrate} />
          <Fog frame={frame} opacity={0.4} />
        </div>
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
      <VillageRoadSet frame={frame} fog={0.55} marketGlow={1} />
      <KelirGlow frame={frame} strength={0.6} />
      <AmberRays frame={frame} x={50} y={8} opacity={0.22} />
      <GroundLantern frame={frame} x={820} scale={0.7} />
      <Dust frame={frame} />
      <TitleCard frame={frame} lines={['SATU VIDEO,', 'SATU LARANGAN.']} small="SILUET MALAM STORIES" show={show} />
      <Fog frame={frame} opacity={0.5} />
    </AbsoluteFill>
  );
};

/* ---------------- subtitle (pola Tumbal/Bersiul) ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
        PASAR YANG BUKA TENGAH MALAM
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

export const PasarTengahMalamVideo: React.FC = () => {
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
