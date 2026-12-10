import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* RAKA — pemuda 22 tahun (modul karakter bersama; SEMUA scene import ini,
   jangan gambar ulang). Baju gelap, sarung diselempang di bahu, membawa
   lampu minyak. Tinggi dewasa penuh (lebar 300), gender jelas laki-laki,
   wajah sederhana terbaca. Signature props: lampu minyak, cermin kecil
   peninggalan ibu. */
export type RakaProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean;
  subs?: Sub[];
  pose?: PoseName; sitAmt?: number; crouchAmt?: number;
  walkAmt?: number; walkPhase?: number; headDown?: number; headTurn?: number;
  tremble?: number; point?: number; reachDown?: number; holdUp?: number;
  offer?: number; grip?: number; wave?: number; lantern?: number;
  lampDim?: number; mirror?: number; mirrorRaise?: number;
  almostTurn?: number; freeze?: number; smile?: number;
  handsBehind?: number; leanFwd?: number;
};

export const Raka: React.FC<RakaProps> = (props) => (
  <CharacterStage {...props} variant="raka" speaker="RAKA" width={300} />
);
