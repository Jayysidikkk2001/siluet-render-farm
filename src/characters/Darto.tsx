import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* DARTO — mandor muda 30 tahun, PROTAGONIS (modul karakter bersama; SEMUA
   scene import ini, jangan gambar ulang). HELM PROYEK KUNING selalu
   dipakai (signature) + ROMPI ORANYE/AMBER + sepatu boot. Tinggi dewasa
   penuh (lebar 300), gender jelas laki-laki. Signature props: menunjuk
   crane (pointUp), nampan sesaji (tray), berlari (runLean), jongkok
   (pose crouch) menaruh sesaji, gemetar (tremble), membeku (freeze). */
export type DartoProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean;
  subs?: Sub[];
  pose?: PoseName; sitAmt?: number; crouchAmt?: number;
  walkAmt?: number; walkPhase?: number; headDown?: number; headTurn?: number;
  tremble?: number; point?: number; reachDown?: number; holdUp?: number;
  offer?: number; grip?: number; wave?: number; lantern?: number;
  lampDim?: number; mirror?: number; mirrorRaise?: number;
  almostTurn?: number; freeze?: number; smile?: number;
  handsBehind?: number; leanFwd?: number;
  pointUp?: number; tray?: number; runLean?: number;
};

export const Darto: React.FC<DartoProps> = (props) => (
  <CharacterStage {...props} variant="darto" speaker="DARTO" width={300} />
);
