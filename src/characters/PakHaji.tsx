import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* PAK HAJI SUTRISNO — pemilik proyek, 55 tahun (modul karakter bersama;
   SEMUA scene import ini, jangan gambar ulang). HELM PUTIH selalu dipakai
   (beda warna dari helm kuning Darto) + kemeja rapi + pantofel, torso
   LEBIH LEBAR (slim 1,06, perut sedikit buncit). Tinggi sama dengan
   Darto (lebar 300). Gestur: menunjuk gambar proyek (point) saat memberi
   perintah, tatapan datar tegas. */
export type PakHajiProps = {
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

export const PakHaji: React.FC<PakHajiProps> = (props) => (
  <CharacterStage {...props} variant="pakhaji" speaker="PAK HAJI" width={300} />
);
