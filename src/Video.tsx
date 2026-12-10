import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SUBS} from './subs';
import {SCENES, EVENTS, STARTS} from './timing';
import {AmberRays, Dust, Fog, KelirGlow} from './atmosphere';
import {Raka, DriverLain} from './characters/Raka';
import {Ratna} from './characters/Ratna';
import {Pakde} from './characters/Pakde';
import {CityStreetSet, CoffeeStallSet, ContactShadow, CounterFront, OjolBike, OldBanknote, OldHouseSet, OrderPhoneInsert, PassengerHelmet, PropLayer, TitleCard} from './sets';

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const ramp = (g: number, a: number, b: number, c: number, d: number) =>
  interpolate(g, [a, b, c, d], [0, 1, 1, 0], CL);

/* Geometri panggung (dihitung dari rig Figure: sole = ground-12):
   lantai jalan/rumah/warung y=1500; berdiri ground=1512 (telapak di lantai);
   REVISI v2: Ratna berdiri ground=1462 (telapak ~50 px di atas lantai —
   MELAYANG TERBACA; v1 1504 cuma 8 px, kebaca menapak); Raka di motor
   ground=1417 (telapak di pijakan 1405); Ratna di jok ground=1382
   (pinggul ~18 px di atas jok — MELAYANG di atas jok, kaki menggantung
   dengan sepatu rim-amber; v1 1400, kaki hilang di bodi motor).
   Motor: roadY=1500, jok atas y=1285, grip setang (seatX+110, 1193). */
const FLOOR = 1500;
const RAKA_STAND = 1512;
const RATNA_STAND = 1462;
const RAKA_RIDE = 1417;
const RATNA_RIDE = 1382;
/* Posisi berkendara: Raka x -> seatX = x+152; Ratna jok belakang x = seatX-295
   (REVISI v2: -251 -> -295 + lebar Ratna 250 — v1 Ratna kebaca duduk BERDAMPINGAN). */
const rideSeatX = (rakaX: number) => rakaX + 152;
const rideRatnaX = (rakaX: number) => rideSeatX(rakaX) - 295;

/* Pengendara + motor sebagai satu unit (dipakai opening/s1/s2/s3/s4/s6).
   REVISI v2: driver 'lain' untuk shot pagi buta (v1 yang naik malah Raka
   lagi); Ratna lebar 250 + posisi -295 (terpisah dari Raka). */
const RiderUnit: React.FC<{
  frame: number; g: number; rakaX: number; ratna?: boolean; ratnaX?: number;
  driver?: 'raka' | 'lain';
  helmet?: number; grip?: number; spin?: number; shift?: number; bob?: number;
  headTurn?: number; smile?: number; headNod?: number; point?: number;
  tremble?: number; freeze?: number; headDown?: number; phoneGlow?: number;
  helmetHang?: number; ratnaSit?: number; ratnaOpacity?: number; ratnaNod?: number;
  holdUp?: number;
}> = ({frame, g, rakaX, ratna = false, ratnaX, driver = 'raka', helmet = 1, grip = 1, spin = 0, shift = 0, bob = 0, headTurn = 0, smile = 0, headNod = 0, point = 0, tremble = 0, freeze = 0, headDown = 0, phoneGlow = 1, helmetHang = 1, ratnaSit, ratnaOpacity = 1, ratnaNod = 0, holdUp = 0}) => {
  const seatX = rideSeatX(rakaX);
  const riderProps = {frame, g, x: rakaX, ground: RAKA_RIDE, pose: 'sit' as const, helmet, grip, headTurn, smile, headNod, tremble, freeze, headDown, holdUp};
  return (
    <>
      <OjolBike frame={frame} seatX={seatX} roadY={FLOOR} spin={spin} bob={bob} phoneGlow={phoneGlow} helmetHang={helmetHang} />
      <ContactShadow x={seatX} y={FLOOR} rx={210} ry={16} opacity={0.4} />
      {driver === 'lain' ? <DriverLain {...riderProps} /> : <Raka {...riderProps} />}
      {ratna && (
        <div style={{opacity: ratnaOpacity}}>
          <Ratna frame={frame} g={g} x={ratnaX ?? rideRatnaX(rakaX)} ground={RATNA_RIDE} pose="sit" sitAmt={ratnaSit ?? 1} point={point} headNod={ratnaNod} width={250} />
        </div>
      )}
    </>
  );
};

/* ---------------- OPENING: kartu judul + jalan kota tengah malam ---------------- */
const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  // REVISI v2: judul memudar di akhir opening (v1 menutupi frame sampai potong)
  const show = interpolate(frame, [0, 24, 110, 141], [0, 1, 1, 0], CL);
  const push = interpolate(frame, [0, SCENES.opening.dur], [1, 1.08], CL);
  const bob = Math.sin(frame * 0.5) * 1.5;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <CityStreetSet frame={frame} time="malam" fog={0.45} shift={0} />
        <KelirGlow frame={frame} strength={0.55} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.2} />
        {/* REVISI v2: helmet=0 — Raka BELUM berhelm di shot pembuka (v1 sudah
            berhelm sejak detik 2, padahal baru memasang di baris 3) */}
        <RiderUnit frame={frame} g={frame} rakaX={388} helmet={0} bob={bob} />
        <Dust frame={frame} />
        <Fog frame={frame} opacity={0.4} />
      </div>
      <TitleCard frame={frame} lines={['OJEK ONLINE', 'PENUMPANG YANG', 'SUDAH MENINGGAL']} small="SILUET MALAM STORIES" show={show} />
    </AbsoluteFill>
  );
};

/* ---------------- S1: orderan masuk + Raka memasang helm ---------------- */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s1.from + frame;
  const push = interpolate(frame, [0, SCENES.s1.dur], [1, 1.12], CL);
  // insert layar HP selama baris 2 (g 147-332)
  const insert = ramp(g, STARTS[1] + 5, STARTS[1] + 25, STARTS[2] - 25, STARTS[2] - 5);
  // Raka memasang helm sendiri selama baris 3 (g 356-420) — REVISI v2: helm
  // muncul cepat + tangan NAIK ke kepala (v1 helm cuma fade-in, tangan tetap di setang)
  const helmetOn = interpolate(g, [EVENTS.engine_start, EVENTS.engine_start + 40], [0, 1], CL);
  const putOn = ramp(g, EVENTS.engine_start, EVENTS.engine_start + 16, EVENTS.engine_start + 48, EVENTS.engine_start + 64);
  const headToPhone = ramp(g, STARTS[2] + 5, STARTS[2] + 25, STARTS[2] + 80, STARTS[2] + 110);
  const shrug = ramp(g, STARTS[2] + 90, STARTS[2] + 120, STARTS[2] + 150, STARTS[2] + 165);
  const bob = g >= EVENTS.engine_start ? Math.sin(g * 0.6) * 2 : Math.sin(g * 0.5) * 1.5;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <CityStreetSet frame={frame} time="malam" fog={0.45} shift={0} />
        <KelirGlow frame={frame} strength={0.5} />
        <RiderUnit frame={frame} g={g} rakaX={388} helmet={helmetOn} bob={bob} grip={1 - putOn} holdUp={putOn * 0.7} headDown={putOn * 0.3} headTurn={headToPhone * 0.4} smile={shrug * 0.5} />
        <Dust frame={frame} />
        <Fog frame={frame} opacity={0.4} />
      </div>
      {/* REVISI v2: kartu dipindah ke atas (y=170) — v1 menutupi seluruh tubuh Raka */}
      <OrderPhoneInsert title="ORDERAN BARU" lines={['Penjemputan: Jalan Kenanga.', 'Tujuan: Jalan Kenanga 27.']} show={insert} y={170} />
    </AbsoluteFill>
  );
};

/* ---------------- S2: gerbang rumah tua, penjemputan ---------------- */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const push = interpolate(frame, [0, SCENES.s2.dur], [1, 1.1], CL);
  // REVISI v3 (R69b): Ratna BERJALAN ke motor, bukan meluncur patung.
  // board 0→0,65: jalan (walkAmt 1, fase dari jarak, kaki tetap melayang
  // 50 px — ciri hantu); board 0,65→1: naik ke jok — walkAmt padam dulu,
  // lalu sitAmt naik (pola S6: pose-blend mulai dari 0 tepat saat jalan
  // berhenti, tanpa snap). Hadap kiri selama jalan (flip = arah gerak),
  // balik kanan saat duduk (arah jalan saat boncengan) — snap flip di
  // tengah mount, pola S4 (flip saat berbalik ke pintu).
  const board = interpolate(g, [STARTS[5], STARTS[5] + 140], [0, 1], CL);
  const WALK_END = 0.65;
  const mountT = interpolate(board, [WALK_END, 1], [0, 1], CL);
  const ratnaWalk = board < WALK_END
    ? interpolate(board, [0, 0.05, WALK_END], [0, 1, 1], CL)
    : interpolate(mountT, [0, 0.5], [1, 0], CL);
  const ratnaSit = interpolate(mountT, [0.5, 1], [0, 1], CL);
  const ratnaX = board < WALK_END
    ? interpolate(board, [0, WALK_END], [740, 440])
    : interpolate(board, [WALK_END, 1], [440, rideRatnaX(430)]);
  const ratnaGround = board < WALK_END
    ? RATNA_STAND
    : interpolate(board, [WALK_END, 1], [RATNA_STAND, RATNA_RIDE]) - Math.sin(mountT * Math.PI) * 25;
  const ratnaPhase = (740 - ratnaX) / 53; // fase jalan dari jarak (standar rig)
  const ratnaFlip = board < 0.825; // hadap kiri saat jalan, balik kanan saat duduk
  const riding = g >= STARTS[6];
  const shift = riding ? (g - STARTS[6]) * 4 : 0;
  const spin = riding ? (g - STARTS[6]) * 0.08 : 0;
  const offerHelmet = ramp(g, STARTS[4] + 10, STARTS[4] + 30, STARTS[4] + 110, STARTS[4] + 140); // Raka menyodorkan helm (baris 5)
  const lookBack = ramp(g, STARTS[5] + 20, STARTS[5] + 40, STARTS[5] + 90, STARTS[5] + 120); // Raka menoleh, kening berkerut (baris 6)
  const shrug = ramp(g, STARTS[5] + 90, STARTS[5] + 120, STARTS[6] - 10, STARTS[6] + 20);
  const headToRatna = interpolate(g, [STARTS[3], STARTS[3] + 40], [0, 0.35], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <OldHouseSet frame={frame} variant="gate" doorClose={1} />
        <KelirGlow frame={frame} strength={0.45} />
        {/* motor berhenti di depan gerbang — REVISI v3 (R69a): helm gantung
            HILANG di frame yang sama persis helm tawaran muncul (threshold
            0,05 yang sama) — jendela tumpang tindih NOL, hanya SATU helm di
            layar kapan pun (v2: threshold 0,5 → 9 frame dua helm sekaligus).
            HP mount ikut pindah ke tangan (phoneGlow = 1 - offerHelmet). */}
        <OjolBike frame={frame} seatX={rideSeatX(430)} roadY={FLOOR} spin={spin} bob={riding ? Math.sin(g * 0.6) * 2 : Math.sin(g * 0.5) * 1.2} helmetHang={offerHelmet > 0.05 ? 0 : 1} phoneGlow={1 - offerHelmet} />
        <ContactShadow x={rideSeatX(430)} y={FLOOR} rx={210} ry={16} opacity={0.4} />
        {/* REVISI v2: grip dilepas saat helm disodorkan (v1 grip=1 menimpa offer —
            tangan tetap di setang, helm melayang tanpa dipegang) */}
        <Raka frame={frame} g={g} x={430} ground={RAKA_RIDE} pose="sit" helmet={1} grip={1 - offerHelmet} offer={offerHelmet} headTurn={Math.max(headToRatna, lookBack * 0.5)} smile={shrug * 0.4} />
        {/* helm penumpang di tangan Raka saat disodorkan — REVISI v2: dasar helm
            tepat di tangan (y 1230, v1 1147 — tangan berhenti di bawah helm) */}
        {offerHelmet > 0.05 && (
          <PropLayer>
            <g opacity={offerHelmet}>
              <PassengerHelmet x={680} y={1230} scale={0.65} />
            </g>
          </PropLayer>
        )}
        {/* REVISI v3 (R69a): HP orderan di tangan kiri Raka saat menyodorkan
            helm (Paduka: "seharusnya tadi hp") — HP pindah dari mount ke
            tangan (crossfade dengan phoneGlow di atas), jadi objek kedua
            terbaca jelas sebagai HP, bukan helm. Tangan kiri (belakang) Raka
            di (526, 1256) — dihitung dari rig Figure (backHand 96,322 +
            hipDrop sit 80, ground 1417, tinggi Figure 560). */}
        {offerHelmet > 0.05 && (
          <PropLayer>
            <g opacity={offerHelmet} transform="translate(526 1256) rotate(-10)">
              <rect x="-14" y="-22" width="28" height="44" rx="6" fill="#0a0812" stroke="rgba(255,214,130,0.8)" strokeWidth="2.5" />
              <rect x="-10" y="-18" width="20" height="36" rx="4" fill="#ffe9a8" opacity="0.95" />
              <rect x="-7" y="-14" width="14" height="4" rx="2" fill="#c9701e" />
              <rect x="-7" y="-7" width="14" height="3" rx="1.5" fill="#8a5a20" />
              <circle cx="0" cy="12" r="4" fill="#c9701e" />
            </g>
          </PropLayer>
        )}
        {/* Ratna: berjalan melayang di gerbang -> naik ke jok belakang */}
        <div style={{opacity: board < 1 ? 1 : 1}}>
          {/* REVISI v2: bayangan Ratna samar saja (0,12) — hantu melayang tak
              berbayang penuh di tanah (v1 0,45, membuatnya kebaca menapak) */}
          <ContactShadow x={ratnaX + 140} y={FLOOR} rx={80} ry={12} opacity={0.12} />
          <Ratna frame={frame} g={g} x={ratnaX} ground={ratnaGround} pose="sit" sitAmt={ratnaSit} walkAmt={ratnaWalk} walkPhase={ratnaPhase} flip={ratnaFlip} headDown={offerHelmet * 0.15} headTurn={0.1} />
        </div>
        <Fog frame={frame} opacity={0.45} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S3: perjalanan malam, tracking dari samping ---------------- */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s3.from + frame;
  const push = interpolate(frame, [0, SCENES.s3.dur], [1, 1.1], CL);
  // REVISI v2: punch-in ke Ratna saat baris 10 + gerak kamera lateral pelan
  // (v1 satu wide shot statis 25 dtk, tak ada close-up sama sekali)
  const punch = ramp(g, STARTS[9] + 5, STARTS[9] + 25, STARTS[10] + 60, STARTS[10] + 90);
  const zoom = push * (1 + punch * 0.18);
  const originX = 50 - punch * 15;
  const originY = 60 - punch * 6;
  const drift = Math.sin(g * 0.01) * 18;
  // close-up spion baris 12 (v1: spion cuma oval 15 px tanpa pantulan)
  const mirrorClose = ramp(g, STARTS[11] + 10, STARTS[11] + 30, STARTS[11] + 100, STARTS[11] + 130);
  // kecepatan melambat saat baris 13 (EVENTS.engine_slow 1981)
  const shift = g < EVENTS.engine_slow
    ? (g - SCENES.s3.from) * 6
    : (EVENTS.engine_slow - SCENES.s3.from) * 6 + (g - EVENTS.engine_slow) * 2;
  const spin = shift / 62;
  const bob = Math.sin(g * 0.55) * 2.5;
  const lookBack = ramp(g, STARTS[8] + 10, STARTS[8] + 30, STARTS[8] + 90, STARTS[8] + 120); // Raka menoleh (baris 9)
  const smileSmall = ramp(g, STARTS[8] + 20, STARTS[8] + 40, STARTS[9] - 10, STARTS[9] + 20); // senyum kecil lalu hilang (baris 10)
  const nodRaka = ramp(g, STARTS[9] + 10, STARTS[9] + 30, STARTS[9] + 50, STARTS[9] + 70);
  const flicker = ramp(g, EVENTS.lamp_flicker, EVENTS.lamp_flicker + 12, EVENTS.lamp_flicker + 40, EVENTS.lamp_flicker + 55); // lampu berkedip (baris 11)
  const lookLamp = ramp(g, STARTS[10] + 20, STARTS[10] + 40, STARTS[10] + 80, STARTS[10] + 110);
  const lookMirror = ramp(g, STARTS[11] + 10, STARTS[11] + 30, STARTS[11] + 90, STARTS[11] + 120); // melirik spion (baris 12)
  const nodRatna = ramp(g, STARTS[11] + 40, STARTS[11] + 60, STARTS[11] + 90, STARTS[11] + 110); // Ratna mengangguk pelan sekali
  const pointFwd = ramp(g, STARTS[12] + 10, STARTS[12] + 30, STARTS[12] + 80, STARTS[12] + 110); // Ratna menunjuk ke depan (baris 13)
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom}) translateX(${drift}px)`, transformOrigin: `${originX}% ${originY}%`}}>
        <CityStreetSet frame={frame} time="malam" fog={0.5} shift={shift} flicker={flicker} />
        <KelirGlow frame={frame} strength={0.45} />
        <RiderUnit frame={frame} g={g} rakaX={388} ratna headTurn={Math.max(lookBack * 0.5, lookLamp * 0.3, lookMirror * 0.4)} smile={smileSmall * 0.4} headNod={nodRaka * 0.5} spin={spin} bob={bob} point={pointFwd * 0.75} ratnaNod={nodRatna} />
        {/* REVISI v2: close-up spion baris 12 — pantulan wajah Ratna di spion besar.
            Posisi pojok kanan-atas (tak menutupi penunggang); pantulan BESAR di
            dalam bingkai (v1 spion raksasa di tengah + pantulan kecil tak terbaca) */}
        {mirrorClose > 0.05 && (
          <PropLayer>
            <g opacity={mirrorClose}>
              <ellipse cx="860" cy="850" rx="125" ry="155" fill="#0a0a12" stroke="#d8a94e" strokeWidth="10" />
              <ellipse cx="860" cy="850" rx="105" ry="135" fill="rgba(255,240,200,0.14)" />
              <circle cx="860" cy="820" r="52" fill="#04060a" />
              <circle cx="808" cy="772" r="24" fill="#04060a" />
              <path d="M792 760 L822 782" stroke="rgba(255,214,130,0.85)" strokeWidth="4" strokeLinecap="round" />
              <ellipse cx="842" cy="816" rx="6" ry="8" fill="rgba(255,240,200,0.95)" />
              <path d="M810 892 C840 882 878 892 888 922 L810 922 Z" fill="#04060a" />
            </g>
          </PropLayer>
        )}
        <Dust frame={frame} />
        <Fog frame={frame} opacity={0.45} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S4: rumah Kenanga 27, sampai tujuan ---------------- */
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s4.from + frame;
  const push = interpolate(frame, [0, SCENES.s4.dur], [1, 1.1], CL);
  // Ratna turun tanpa suara selama baris 14 (g 2081-2180)
  const alight = interpolate(g, [STARTS[13], STARTS[13] + 100], [0, 1], CL);
  const ratnaX = interpolate(alight, [0, 1], [rideRatnaX(388), 740]);
  const ratnaGround = interpolate(alight, [0, 1], [RATNA_RIDE, RATNA_STAND]);
  const ratnaSit = 1 - alight;
  // Ratna menyerahkan uang (baris 15) — tangan offer + lembaran di tangan
  const payOffer = ramp(g, STARTS[14] + 10, STARTS[14] + 30, STARTS[14] + 70, STARTS[14] + 100);
  const moneyClose = ramp(g, STARTS[15] + 10, STARTS[15] + 30, STARTS[15] + 110, STARTS[15] + 140); // insert uang BESAR (baris 16)
  // Ratna berbalik ke gerbang + pintu menutup sendiri — REVISI v2: Ratna
  // berjalan ke TENGAH PINTU BARU (x775, dulu 560 ke pintu lama yang tertutup
  // motor); pintu menutup SETELAH Ratna masuk (v1 menutup duluan di 2603)
  const toDoor = interpolate(g, [STARTS[16], STARTS[16] + 60], [0, 1], CL);
  const ratnaDoorX = interpolate(toDoor, [0, 1], [740, 775]);
  const doorClose = interpolate(g, [STARTS[17] + 40, STARTS[17] + 58], [0, 1], CL);
  const ratnaGone = interpolate(g, [STARTS[17] + 20, STARTS[17] + 50], [1, 0], CL); // Ratna masuk, hilang dari frame
  const rakaShock = ramp(g, STARTS[13] + 20, STARTS[13] + 40, STARTS[13] + 120, STARTS[13] + 160); // mata membesar menatap kaki
  const holdBack = ramp(g, STARTS[16] + 10, STARTS[16] + 30, STARTS[16] + 70, STARTS[16] + 100); // angkat tangan lalu turun (baris 17)
  const headDownStare = interpolate(g, [STARTS[17], STARTS[17] + 40], [0, 0.25], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <OldHouseSet frame={frame} variant="house" doorClose={doorClose} />
        <KelirGlow frame={frame} strength={0.4} />
        <OjolBike frame={frame} seatX={rideSeatX(388)} roadY={FLOOR} spin={0} bob={Math.sin(g * 0.5) * 1.2} helmetHang={1} />
        <ContactShadow x={rideSeatX(388)} y={FLOOR} rx={210} ry={16} opacity={0.4} />
        {/* REVISI v2: grip dilepas saat tangan terangkat menahan (v1 grip=1
            menimpa holdBack — tangan tak pernah terangkat) */}
        <Raka frame={frame} g={g} x={388} ground={RAKA_RIDE} pose="sit" helmet={1} grip={1 - holdBack} holdBack={holdBack} headTurn={rakaShock * 0.4} tremble={rakaShock * 0.4} headDown={headDownStare} />
        {/* Ratna: turun melayang -> bayar -> berbalik ke gerbang -> masuk */}
        <div style={{opacity: ratnaGone}}>
          {/* REVISI v2: bayangan Ratna samar (0,12) — hantu melayang (v1 0,45) */}
          <ContactShadow x={(toDoor > 0 ? ratnaDoorX : ratnaX) + 140} y={FLOOR} rx={80} ry={12} opacity={0.12} />
          <Ratna frame={frame} g={g} x={toDoor > 0 ? ratnaDoorX : ratnaX} ground={ratnaGround} pose={alight < 1 ? 'sit' : 'stand'} sitAmt={ratnaSit} offer={payOffer} flip={toDoor > 0.3} headDown={payOffer * 0.2} />
        </div>
        {/* lembaran uang di tangan Ratna saat membayar — REVISI v2: di ANTARA
            kedua tangan (x800, v1 973 di pinggang Ratna, kebaca kotak putih);
            Raka meraih dari kiri, Ratna menyerahkan dari kanan */}
        {payOffer > 0.05 && moneyClose < 0.5 && (
          <PropLayer>
            <g opacity={payOffer}>
              <OldBanknote x={800} y={1230} scale={0.45} rotate={-8} />
            </g>
          </PropLayer>
        )}
        {/* insert close-up uang pas (baris 16) — REVISI v2: diperkecil + turun
            ke dada/pangkuan Raka (v1 scale 1,15 di y1050 menutupi kepalanya) */}
        {moneyClose > 0.05 && (
          <PropLayer>
            <g opacity={moneyClose}>
              <OldBanknote x={540} y={1290} scale={0.72} rotate={-6} />
            </g>
          </PropLayer>
        )}
        <Fog frame={frame} opacity={0.5} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S5: warung kopi, pengungkapan ---------------- */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s5.from + frame;
  // REVISI v2: zoom masuk 1,22 (v1 1,08 — karakter kecil, 45% atas frame kosong)
  const push = interpolate(frame, [0, SCENES.s5.dur], [1, 1.22], CL);
  // punch-in ke Pakde saat pengungkapan baris 22 (close-up yang hilang di v1)
  const punchPakde = ramp(g, STARTS[21] + 5, STARTS[21] + 25, STARTS[22] + 60, STARTS[22] + 90);
  const zoom5 = push * (1 + punchPakde * 0.2);
  const origin5X = 50 + punchPakde * 22;
  const origin5Y = 68 - punchPakde * 8;
  // Pakde mengelap gelas (wipe berosilasi) sampai membeku di baris 21
  const freezePakde = interpolate(g, [STARTS[20], STARTS[20] + 30], [0, 1], CL);
  // Raka menyodorkan uang (baris 19) — Pakde memegang di bawah lampu (baris 20)
  const showMoney = ramp(g, STARTS[18] + 10, STARTS[18] + 30, STARTS[19] + 100, STARTS[19] + 130);
  const pakdeHold = ramp(g, STARTS[19] + 10, STARTS[19] + 30, STARTS[19] + 110, STARTS[19] + 140);
  // REVISI v2: wipe berhenti saat Pakde memegang uang (v1 tangan berosilasi
  // menjauhi lembaran — uang kebaca tak dipegang)
  const wipe = (0.25 + 0.25 * Math.sin(g * 0.25)) * (1 - freezePakde) * (1 - pakdeHold);
  const rakaPoint = ramp(g, STARTS[20] + 10, STARTS[20] + 30, STARTS[20] + 110, STARTS[20] + 140); // menunjuk arah jalan (baris 21)
  const rakaFreeze = interpolate(g, [STARTS[21], STARTS[21] + 30], [0, 1], CL);
  const headShake = ramp(g, STARTS[22] + 10, STARTS[22] + 30, STARTS[22] + 100, STARTS[22] + 130); // Pakde menggeleng (baris 23)
  const hpInsert = ramp(g, STARTS[22] + 10, STARTS[22] + 30, STARTS[22] + 110, STARTS[22] + 140); // layar HP "Dibuat 7 hari lalu"
  const nodRaka = ramp(g, STARTS[19] + 20, STARTS[19] + 40, STARTS[19] + 80, STARTS[19] + 110);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom5})`, transformOrigin: `${origin5X}% ${origin5Y}%`}}>
        <CoffeeStallSet frame={frame} />
        <KelirGlow frame={frame} strength={0.5} />
        {/* Raka duduk di bangku warung (duduk beneran) */}
        <ContactShadow x={380} y={FLOOR} rx={110} ry={14} opacity={0.5} />
        <Raka frame={frame} g={g} x={230} ground={RAKA_STAND} pose="sit" offer={showMoney} point={rakaPoint} headNod={nodRaka * 0.5} tremble={rakaFreeze * 0.5} freeze={rakaFreeze * 0.6} />
        {/* Pakde di balik meja, mengelap gelas */}
        <ContactShadow x={805} y={FLOOR} rx={100} ry={14} opacity={0.5} />
        <Pakde frame={frame} g={g} x={660} ground={RAKA_STAND} flip leanFwd={0.1} reachDown={wipe} offer={pakdeHold} freeze={freezePakde} headDown={freezePakde * 0.25} headShake={headShake} />
        <CounterFront />
        {/* REVISI v2: gelas di tangan Pakde saat mengelap (v1 tak ada gelas di tangannya) */}
        {wipe > 0.02 && (
          <PropLayer>
            <g opacity={Math.min(1, wipe * 4)}>
              <rect x="878" y="1308" width="26" height="36" rx="4" fill="rgba(255,220,150,0.55)" stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
            </g>
          </PropLayer>
        )}
        {/* motor Raka terparkir di depan warung — REVISI v2: masuk frame penuh
            (v1 seatX 110 scale 0,5, terpotong tepi kiri, kebaca gerobak) */}
        <OjolBike frame={frame} seatX={180} roadY={FLOOR} scale={0.62} spin={0} bob={0} helmetHang={1} phoneGlow={0.4} headlight={0} />
        {/* lembaran uang — REVISI v2: di tangan yang memegang (dihitung dengan
            hipDrop pose duduk: tangan Raka (480,1322), tangan Pakde flip (708,1251);
            v1 uang melayang 67 px di atas tangan Raka) */}
        {showMoney > 0.05 && pakdeHold < 0.5 && (
          <PropLayer>
            <g opacity={showMoney}>
              <OldBanknote x={500} y={1320} scale={0.25} rotate={-8} />
            </g>
          </PropLayer>
        )}
        {pakdeHold > 0.05 && (
          <PropLayer>
            <g opacity={pakdeHold}>
              <OldBanknote x={700} y={1260} scale={0.35} rotate={6} />
            </g>
          </PropLayer>
        )}
        <Dust frame={frame} />
      </div>
      {/* REVISI v2: kartu dipindah ke atas (y=150) — v1 menutupi kepala kedua karakter */}
      <OrderPhoneInsert title="ORDERAN — KENANGA 27" lines={['Status: masih berjalan.']} sub="Dibuat 7 hari lalu" show={hpInsert} y={150} />
    </AbsoluteFill>
  );
};

/* ---------------- S6: klimaks ritual + twist pagi buta ---------------- */
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const push = interpolate(frame, [0, SCENES.s6.dur], [1, 1.08], CL);
  // Raka berjalan ke gerbang (baris 24, EVENTS.steps_ritual 3910) — REVISI v2:
  // target ke depan PINTU BARU (x700-840): 560 (v1 390, jauh dari pintu)
  const walkX = interpolate(g, [EVENTS.steps_ritual, EVENTS.steps_ritual + 70], [900, 560], CL);
  const walkAmt = interpolate(g, [EVENTS.steps_ritual, EVENTS.steps_ritual + 12, EVENTS.steps_ritual + 58, EVENTS.steps_ritual + 70], [0, 1, 1, 0], CL);
  const phase = (900 - walkX) / 53;
  const arrived = g >= EVENTS.steps_ritual + 70;
  // berjongkok di depan pintu + meletakkan helm & uang (EVENTS.helmet_put 4000)
  const crouch = interpolate(g, [EVENTS.helmet_put - 20, EVENTS.helmet_put + 20], [0, 1], CL);
  const placed = interpolate(g, [EVENTS.helmet_put, EVENTS.helmet_put + 20], [0, 1], CL);
  // menekan "Selesaikan orderan" (baris 25) + mundur selangkah
  const tapPhone = ramp(g, STARTS[24] + 10, STARTS[24] + 30, STARTS[24] + 90, STARTS[24] + 120);
  const stepBack = interpolate(g, [STARTS[24] + 60, STARTS[24] + 100], [0, 1], CL);
  const rakaX = arrived ? 560 + stepBack * 40 : walkX;
  // REVISI v2: helm + uang DIBAWA — helm di tangan depan (flip: walkX+120),
  // uang di tangan belakang (walkX+180); saat jongkok keduanya turun ke depan
  // pintu (helm 700, uang 795) dan crossfade ke yang tergeletak (v1 helm
  // melayang lalu hilang, uang/HP tak pernah ada)
  const carryHX = interpolate(crouch, [0, 1], [rakaX + 120, 700]);
  const carryHY = interpolate(crouch, [0, 1], [1300, FLOOR - 24]);
  const carryMX = interpolate(crouch, [0, 1], [rakaX + 180, 795]);
  const carryMY = interpolate(crouch, [0, 1], [1280, FLOOR - 18]);
  const carrying = g >= EVENTS.steps_ritual ? 1 : 0;
  // potong ke pagi buta: shot pembuka diulang (baris 26, STARTS[25] 4308)
  const morning = interpolate(g, [STARTS[25], STARTS[25] + 30], [0, 1], CL);
  const nightOut = 1 - morning;
  const notifFlash = ramp(g, EVENTS.notif_order2, EVENTS.notif_order2 + 8, EVENTS.notif_order2 + 30, EVENTS.notif_order2 + 50);
  const lampFlick = ramp(g, EVENTS.notif_order2 + 60, EVENTS.notif_order2 + 75, EVENTS.notif_order2 + 100, EVENTS.notif_order2 + 120);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      {/* malam: Raka di depan gerbang rumah Kenanga 27 */}
      <div style={{position: 'absolute', inset: 0, opacity: nightOut, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <OldHouseSet frame={frame} variant="house" doorClose={1} />
        <KelirGlow frame={frame} strength={0.4} />
        <ContactShadow x={rakaX + 150} y={FLOOR} rx={90} ry={14} opacity={0.5} />
        {/* REVISI v2: jalan dengan lutut lebih menekuk (walkKnee 58) + condong
            ke depan (v1 kaki gunting lurus, torso tegak, kesan meluncur);
            jongkok membungkuk ke depan (leanFwd) supaya terbaca jongkok */}
        <Raka frame={frame} g={g} x={rakaX} ground={RAKA_STAND} flip={!arrived} walkAmt={walkAmt} walkPhase={phase} walkKnee={58} walkSwing={30} leanFwd={walkAmt * 0.5 + crouch * 0.9} pose={arrived ? 'crouch' : 'stand'} crouchAmt={crouch} headDown={crouch * 0.3 + 0.1} reachDown={crouch * 0.7} />
        {/* helm + uang dibawa di tangan + HP menyala di saku (tiga perkara lengkap) */}
        {carrying > 0 && placed < 1 && (
          <PropLayer>
            <g opacity={1 - placed}>
              <PassengerHelmet x={carryHX} y={carryHY} scale={0.5} />
              <OldBanknote x={carryMX} y={carryMY} scale={0.18} rotate={-8} />
              <rect x={rakaX + 138} y={1230} width="26" height="40" rx="6" fill="#ffe9a8" opacity={0.9} />
              <rect x={rakaX + 138} y={1230} width="26" height="40" rx="6" fill="none" stroke="rgba(255,214,130,0.7)" strokeWidth="2" />
            </g>
          </PropLayer>
        )}
        {/* helm + uang diletakkan rapi di depan pintu — REVISI v2: helm tanpa
            tali (v1 kebaca bangku), uang tergeletak datar (v1 berdiri seperti papan) */}
        <PropLayer>
          <g opacity={placed}>
            <PassengerHelmet x={700} y={FLOOR - 24} scale={0.7} straps={false} />
            <OldBanknote x={795} y={FLOOR - 18} scale={0.35} rotate={-4} flat />
          </g>
        </PropLayer>
        <Fog frame={frame} opacity={0.5} />
      </div>
      {/* pagi buta: shot pembuka diulang, DRIVER LAIN + Ratna sudah di jok
          — REVISI v2: driver="lain" (v1 yang naik malah Raka lagi); roda
          berputar mengikuti latar (v1 spin=0, gambar diam) */}
      <div style={{position: 'absolute', inset: 0, opacity: morning, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <CityStreetSet frame={frame} time="pagi" fog={0.4} shift={(g - STARTS[25]) * 3} flicker={lampFlick} />
        <KelirGlow frame={frame} strength={0.35} />
        <RiderUnit frame={frame} g={g} rakaX={388} ratna driver="lain" helmet={1} bob={Math.sin(g * 0.5) * 1.5} phoneGlow={1} spin={(g - STARTS[25]) * 3 / 62} />
        <Fog frame={frame} opacity={0.35} />
      </div>
      {/* kilat notifikasi orderan yang sama berbunyi lagi */}
      {notifFlash > 0 && (
        <div style={{position: 'absolute', inset: 0, background: 'rgba(255,240,200,0.10)', opacity: notifFlash, pointerEvents: 'none'}} />
      )}
      {/* REVISI v2: kartu dipindah ke atas (y=150) — v1 menutupi kepala Raka */}
      <OrderPhoneInsert title="KENANGA 27" lines={['Orderan selesai?']} button="Selesaikan orderan" show={tapPhone * nightOut} y={150} />
    </AbsoluteFill>
  );
};

/* ---------------- CLOSING: kartu penutup ---------------- */
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const show = interpolate(frame, [0, 20], [0, 1], CL);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <CityStreetSet frame={frame} time="pagi" fog={0.4} shift={frame * 1.5} flicker={0} />
      <KelirGlow frame={frame} strength={0.5} />
      <TitleCard frame={frame} lines={['SATU VIDEO,', 'SATU LARANGAN.']} small="SILUET MALAM STORIES" show={show} />
      <Fog frame={frame} opacity={0.4} />
    </AbsoluteFill>
  );
};

/* ---------------- subtitle (pola Tumbal/Bersiul) ---------------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {/* REVISI v2: label judul disembunyikan selama opening (v1 dobel dengan kartu judul) */}
      {frame >= SCENES.s1.from && (
        <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
          OJEK ONLINE
        </div>
      )}
      {SUBS.map((sub, i) => {
        const local = frame - sub.from;
        if (local < 0 || local >= sub.duration) return null;
        // REVISI v2: fade-out hanya 3 frame terakhir (v1 6 frame — subtitle
        // memudar jadi abu-abu di tengah kalimat)
        const opacity = Math.min(
          interpolate(local, [0, 6], [0, 1], CL),
          interpolate(local, [sub.duration - 3, sub.duration], [1, 0], CL)
        );
        const isNarration = sub.speaker === 'NARATOR';
        return (
          <div key={i} style={{position: 'absolute', bottom: 200, left: 60, right: 60, textAlign: 'center', opacity}}>
            <div style={{display: 'inline-block', background: 'rgba(0,0,0,0.52)', borderRadius: 18, padding: '12px 26px 16px', maxWidth: '100%'}}>
              <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 32, color: '#FFD600', letterSpacing: 4, textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.95)', marginBottom: 8}}>{sub.speaker}</div>
              <div style={{fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 48, lineHeight: 1.25, color: isNarration ? 'white' : '#FFD600', textShadow: '0 3px 0 #000, 0 0 18px rgba(0,0,0,0.95)'}}>{sub.text}</div>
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

export const OjekOnlineVideo: React.FC = () => {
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
