import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* PAK WIRYO — kuli tua, 62 tahun, PEMBERI LARANGAN (modul karakter
   bersama; SEMUA scene import ini, jangan gambar ulang). TOPI CAPING
   (signature) + baju lusuh + sandal, sedikit membungkuk (leanFwd kecil
   di scene). Sedikit lebih pendek dari Darto (lebar 280). Pose: DUDUK di
   bangku warung (pose sit), menatap Darto. */
export type PakWiryoProps = {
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

export const PakWiryo: React.FC<PakWiryoProps> = (props) => (
  <CharacterStage {...props} variant="pakwiryo" speaker="PAK WIRYO" width={280} />
);
