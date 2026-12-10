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
   Ratna berdiri ground=1504 (telapak 8 px di atas lantai — MELAYANG);
   Raka di motor ground=1417 (telapak di pijakan 1405); Ratna di jok
   ground=1400 (telapak 17 px di atas pijakan — MENGGANTUNG).
   Motor: roadY=1500, jok atas y=1285, grip setang (seatX+110, 1193). */
const FLOOR = 1500;
const RAKA_STAND = 1512;
const RATNA_STAND = 1504;
const RAKA_RIDE = 1417;
const RATNA_RIDE = 1400;
/* Posisi berkendara: Raka x -> seatX = x+152; Ratna jok belakang x = seatX-251. */
const rideSeatX = (rakaX: number) => rakaX + 152;
const rideRatnaX = (rakaX: number) => rideSeatX(rakaX) - 251;

/* Pengendara + motor sebagai satu unit (dipakai opening/s1/s2/s3/s4/s6). */
const RiderUnit: React.FC<{
  frame: number; g: number; rakaX: number; ratna?: boolean; ratnaX?: number;
  helmet?: number; grip?: number; spin?: number; shift?: number; bob?: number;
  headTurn?: number; smile?: number; headNod?: number; point?: number;
  tremble?: number; freeze?: number; headDown?: number; phoneGlow?: number;
  helmetHang?: number; ratnaSit?: number; ratnaOpacity?: number; ratnaNod?: number;
}> = ({frame, g, rakaX, ratna = false, ratnaX, helmet = 1, grip = 1, spin = 0, shift = 0, bob = 0, headTurn = 0, smile = 0, headNod = 0, point = 0, tremble = 0, freeze = 0, headDown = 0, phoneGlow = 1, helmetHang = 1, ratnaSit, ratnaOpacity = 1, ratnaNod = 0}) => {
  const seatX = rideSeatX(rakaX);
  return (
    <>
      <OjolBike frame={frame} seatX={seatX} roadY={FLOOR} spin={spin} bob={bob} phoneGlow={phoneGlow} helmetHang={helmetHang} />
      <ContactShadow x={seatX} y={FLOOR} rx={210} ry={16} opacity={0.4} />
      <Raka frame={frame} g={g} x={rakaX} ground={RAKA_RIDE} pose="sit" helmet={helmet} grip={grip} headTurn={headTurn} smile={smile} headNod={headNod} tremble={tremble} freeze={freeze} headDown={headDown} />
      {ratna && (
        <div style={{opacity: ratnaOpacity}}>
          <Ratna frame={frame} g={g} x={ratnaX ?? rideRatnaX(rakaX)} ground={RATNA_RIDE} pose="sit" sitAmt={ratnaSit ?? 1} point={point} headNod={ratnaNod} />
        </div>
      )}
    </>
  );
};

/* ---------------- OPENING: kartu judul + jalan kota tengah malam ---------------- */
const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const show = interpolate(frame, [0, 24], [0, 1], CL);
  const push = interpolate(frame, [0, SCENES.opening.dur], [1, 1.08], CL);
  const bob = Math.sin(frame * 0.5) * 1.5;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <CityStreetSet frame={frame} time="malam" fog={0.45} shift={0} />
        <KelirGlow frame={frame} strength={0.55} />
        <AmberRays frame={frame} x={50} y={8} opacity={0.2} />
        <RiderUnit frame={frame} g={frame} rakaX={388} helmet={1} bob={bob} />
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
  // Raka memasang helm sendiri selama baris 3 (g 356-420)
  const helmetOn = interpolate(g, [EVENTS.engine_start, EVENTS.engine_start + 64], [0, 1], CL);
  const headToPhone = ramp(g, STARTS[2] + 5, STARTS[2] + 25, STARTS[2] + 80, STARTS[2] + 110);
  const shrug = ramp(g, STARTS[2] + 90, STARTS[2] + 120, STARTS[2] + 150, STARTS[2] + 165);
  const bob = g >= EVENTS.engine_start ? Math.sin(g * 0.6) * 2 : Math.sin(g * 0.5) * 1.5;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <CityStreetSet frame={frame} time="malam" fog={0.45} shift={0} />
        <KelirGlow frame={frame} strength={0.5} />
        <RiderUnit frame={frame} g={g} rakaX={388} helmet={helmetOn} bob={bob} headTurn={headToPhone * 0.4} smile={shrug * 0.5} />
        <Dust frame={frame} />
        <Fog frame={frame} opacity={0.4} />
      </div>
      <OrderPhoneInsert title="ORDERAN BARU" lines={['Penjemputan: Jalan Kenanga.', 'Tujuan: Jalan Kenanga 27.']} show={insert} />
    </AbsoluteFill>
  );
};

/* ---------------- S2: gerbang rumah tua, penjemputan ---------------- */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s2.from + frame;
  const push = interpolate(frame, [0, SCENES.s2.dur], [1, 1.1], CL);
  // Ratna naik ke jok belakang selama baris 6 (g 864-964)
  const board = interpolate(g, [STARTS[5], STARTS[5] + 100], [0, 1], CL);
  const ratnaX = interpolate(board, [0, 1], [740, rideRatnaX(430)]);
  const ratnaGround = interpolate(board, [0, 1], [RATNA_STAND, RATNA_RIDE]);
  const ratnaSit = board;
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
        {/* motor berhenti di depan gerbang */}
        <OjolBike frame={frame} seatX={rideSeatX(430)} roadY={FLOOR} spin={spin} bob={riding ? Math.sin(g * 0.6) * 2 : Math.sin(g * 0.5) * 1.2} helmetHang={1} />
        <ContactShadow x={rideSeatX(430)} y={FLOOR} rx={210} ry={16} opacity={0.4} />
        <Raka frame={frame} g={g} x={430} ground={RAKA_RIDE} pose="sit" helmet={1} grip={1} offer={offerHelmet} headTurn={Math.max(headToRatna, lookBack * 0.5)} smile={shrug * 0.4} />
        {/* helm penumpang di tangan Raka saat disodorkan (tangan offer di (680,1242)) */}
        {offerHelmet > 0.05 && (
          <PropLayer>
            <g opacity={offerHelmet}>
              <PassengerHelmet x={680} y={1147} scale={0.65} />
            </g>
          </PropLayer>
        )}
        {/* Ratna: berdiri melayang di gerbang -> naik ke jok belakang */}
        <div style={{opacity: board < 1 ? 1 : 1}}>
          <ContactShadow x={ratnaX + 140} y={FLOOR} rx={80} ry={12} opacity={0.45 * (1 - board * 0.7)} />
          <Ratna frame={frame} g={g} x={ratnaX} ground={ratnaGround} pose={board > 0.05 ? 'sit' : 'stand'} sitAmt={ratnaSit} headDown={offerHelmet * 0.15} headTurn={0.1} />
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
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <CityStreetSet frame={frame} time="malam" fog={0.5} shift={shift} flicker={flicker} />
        <KelirGlow frame={frame} strength={0.45} />
        <RiderUnit frame={frame} g={g} rakaX={388} ratna headTurn={Math.max(lookBack * 0.5, lookLamp * 0.3, lookMirror * 0.4)} smile={smileSmall * 0.4} headNod={nodRaka * 0.5} spin={spin} bob={bob} point={pointFwd * 0.75} ratnaNod={nodRatna} />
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
  // Ratna berbalik ke gerbang + pintu menutup sendiri (EVENTS.door_close 2603)
  const toDoor = interpolate(g, [STARTS[16], STARTS[16] + 60], [0, 1], CL);
  const ratnaDoorX = interpolate(toDoor, [0, 1], [740, 560]);
  const doorClose = interpolate(g, [EVENTS.door_close, EVENTS.door_close + 18], [0, 1], CL);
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
        <Raka frame={frame} g={g} x={388} ground={RAKA_RIDE} pose="sit" helmet={1} grip={1} headTurn={rakaShock * 0.4} tremble={rakaShock * 0.4} headDown={headDownStare} />
        {/* Ratna: turun melayang -> bayar -> berbalik ke gerbang -> masuk */}
        <div style={{opacity: ratnaGone}}>
          <ContactShadow x={(toDoor > 0 ? ratnaDoorX : ratnaX) + 140} y={FLOOR} rx={80} ry={12} opacity={0.45 * (1 - (1 - alight) * 0.7)} />
          <Ratna frame={frame} g={g} x={toDoor > 0 ? ratnaDoorX : ratnaX} ground={ratnaGround} pose={alight < 1 ? 'sit' : 'stand'} sitAmt={ratnaSit} offer={payOffer} flip={toDoor > 0.3} headDown={payOffer * 0.2} />
        </div>
        {/* lembaran uang di tangan Ratna saat membayar */}
        {payOffer > 0.05 && moneyClose < 0.5 && (
          <PropLayer>
            <g opacity={payOffer}>
              <OldBanknote x={973} y={1252} scale={0.35} rotate={-8} />
            </g>
          </PropLayer>
        )}
        {/* insert close-up uang pas BESAR di tengah frame (baris 16) */}
        {moneyClose > 0.05 && (
          <PropLayer>
            <g opacity={moneyClose}>
              <OldBanknote x={540} y={1050} scale={1.15} rotate={-6} />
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
  const push = interpolate(frame, [0, SCENES.s5.dur], [1, 1.08], CL);
  // Pakde mengelap gelas (wipe berosilasi) sampai membeku di baris 21
  const freezePakde = interpolate(g, [STARTS[20], STARTS[20] + 30], [0, 1], CL);
  const wipe = (0.25 + 0.25 * Math.sin(g * 0.25)) * (1 - freezePakde);
  // Raka menyodorkan uang (baris 19) — Pakde memegang di bawah lampu (baris 20)
  const showMoney = ramp(g, STARTS[18] + 10, STARTS[18] + 30, STARTS[19] + 100, STARTS[19] + 130);
  const pakdeHold = ramp(g, STARTS[19] + 10, STARTS[19] + 30, STARTS[19] + 110, STARTS[19] + 140);
  const rakaPoint = ramp(g, STARTS[20] + 10, STARTS[20] + 30, STARTS[20] + 110, STARTS[20] + 140); // menunjuk arah jalan (baris 21)
  const rakaFreeze = interpolate(g, [STARTS[21], STARTS[21] + 30], [0, 1], CL);
  const headShake = ramp(g, STARTS[22] + 10, STARTS[22] + 30, STARTS[22] + 100, STARTS[22] + 130); // Pakde menggeleng (baris 23)
  const hpInsert = ramp(g, STARTS[22] + 10, STARTS[22] + 30, STARTS[22] + 110, STARTS[22] + 140); // layar HP "Dibuat 7 hari lalu"
  const nodRaka = ramp(g, STARTS[19] + 20, STARTS[19] + 40, STARTS[19] + 80, STARTS[19] + 110);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <CoffeeStallSet frame={frame} />
        <KelirGlow frame={frame} strength={0.5} />
        {/* Raka duduk di bangku warung (duduk beneran) */}
        <ContactShadow x={380} y={FLOOR} rx={110} ry={14} opacity={0.5} />
        <Raka frame={frame} g={g} x={230} ground={RAKA_STAND} pose="sit" offer={showMoney} point={rakaPoint} headNod={nodRaka * 0.5} tremble={rakaFreeze * 0.5} freeze={rakaFreeze * 0.6} />
        {/* Pakde di balik meja, mengelap gelas */}
        <ContactShadow x={805} y={FLOOR} rx={100} ry={14} opacity={0.5} />
        <Pakde frame={frame} g={g} x={660} ground={RAKA_STAND} flip leanFwd={0.1} reachDown={wipe} offer={pakdeHold} freeze={freezePakde} headDown={freezePakde * 0.25} headShake={headShake} />
        <CounterFront />
        {/* motor Raka terparkir di depan warung (kiri, kecil, foreground) */}
        <OjolBike frame={frame} seatX={110} roadY={FLOOR} scale={0.5} spin={0} bob={0} helmetHang={1} phoneGlow={0.4} headlight={0} />
        {/* lembaran uang: di tangan Raka (baris 19) lalu di tangan Pakde di bawah lampu (baris 20) */}
        {showMoney > 0.05 && pakdeHold < 0.5 && (
          <PropLayer>
            <g opacity={showMoney}>
              <OldBanknote x={505} y={1255} scale={0.3} rotate={-8} />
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
      <OrderPhoneInsert title="ORDERAN — KENANGA 27" lines={['Status: masih berjalan.']} sub="Dibuat 7 hari lalu" show={hpInsert} />
    </AbsoluteFill>
  );
};

/* ---------------- S6: klimaks ritual + twist pagi buta ---------------- */
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = SCENES.s6.from + frame;
  const push = interpolate(frame, [0, SCENES.s6.dur], [1, 1.08], CL);
  // Raka berjalan ke gerbang (baris 24, EVENTS.steps_ritual 3910): 900 -> 390
  const walkX = interpolate(g, [EVENTS.steps_ritual, EVENTS.steps_ritual + 70], [900, 390], CL);
  const walkAmt = interpolate(g, [EVENTS.steps_ritual, EVENTS.steps_ritual + 12, EVENTS.steps_ritual + 58, EVENTS.steps_ritual + 70], [0, 1, 1, 0], CL);
  const phase = (900 - walkX) / 53;
  const arrived = g >= EVENTS.steps_ritual + 70;
  // berjongkok di depan pintu + meletakkan helm & uang (EVENTS.helmet_put 4000)
  const crouch = interpolate(g, [EVENTS.helmet_put - 20, EVENTS.helmet_put + 20], [0, 1], CL);
  const placed = interpolate(g, [EVENTS.helmet_put, EVENTS.helmet_put + 20], [0, 1], CL);
  // menekan "Selesaikan orderan" (baris 25) + mundur selangkah
  const tapPhone = ramp(g, STARTS[24] + 10, STARTS[24] + 30, STARTS[24] + 90, STARTS[24] + 120);
  const stepBack = interpolate(g, [STARTS[24] + 60, STARTS[24] + 100], [0, 1], CL);
  const rakaX = arrived ? 390 + stepBack * 40 : walkX;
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
        <Raka frame={frame} g={g} x={rakaX} ground={RAKA_STAND} flip={!arrived} walkAmt={walkAmt} walkPhase={phase} pose={arrived ? 'crouch' : 'stand'} crouchAmt={crouch} headDown={crouch * 0.3 + 0.1} reachDown={crouch * 0.7} />
        {/* helm dibawa di tangan belakang saat berjalan */}
        {!arrived && walkAmt > 0.05 && (
          <PropLayer>
            <g opacity={walkAmt * (1 - placed)}>
              <PassengerHelmet x={walkX + 120} y={1274} scale={0.5} />
            </g>
          </PropLayer>
        )}
        {/* helm + uang diletakkan rapi di depan pintu */}
        <PropLayer>
          <g opacity={placed}>
            <PassengerHelmet x={470} y={FLOOR - 30} scale={0.9} />
            <OldBanknote x={650} y={FLOOR - 35} scale={0.45} rotate={-4} />
          </g>
        </PropLayer>
        <Fog frame={frame} opacity={0.5} />
      </div>
      {/* pagi buta: shot pembuka diulang, driver lain + Ratna sudah di jok */}
      <div style={{position: 'absolute', inset: 0, opacity: morning, transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
        <CityStreetSet frame={frame} time="pagi" fog={0.4} shift={(g - STARTS[25]) * 3} flicker={lampFlick} />
        <KelirGlow frame={frame} strength={0.35} />
        <RiderUnit frame={frame} g={g} rakaX={388} ratna helmet={1} bob={Math.sin(g * 0.5) * 1.5} phoneGlow={1} />
        <Fog frame={frame} opacity={0.35} />
      </div>
      {/* kilat notifikasi orderan yang sama berbunyi lagi */}
      {notifFlash > 0 && (
        <div style={{position: 'absolute', inset: 0, background: 'rgba(255,240,200,0.10)', opacity: notifFlash, pointerEvents: 'none'}} />
      )}
      <OrderPhoneInsert title="KENANGA 27" lines={['Orderan selesai?']} button="Selesaikan orderan" show={tapPhone * nightOut} />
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
      <div style={{position: 'absolute', top: 64, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 2px 0 #000, 0 0 14px rgba(0,0,0,0.9)'}}>
        OJEK ONLINE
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
