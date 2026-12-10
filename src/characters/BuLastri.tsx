import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* BU LASTRI — pemilik warung, 50 tahun, PEMBERI RITUAL (modul karakter
   bersama; SEMUA scene import ini, jangan gambar ulang). KERUDUNG
   (signature) + kebaya/daster gelap panjang + selendang. Sedikit lebih
   pendek dari Darto (lebar 280). Signature: NAMPAN SESAJI — dipegang
   dengan prop offer/tray (menyodorkan di Adegan 2, menyerahkan di
   Adegan 5), menunjuk ke arah pancang (point). */
export type BuLastriProps = {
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

export const BuLastri: React.FC<BuLastriProps> = (props) => (
  <CharacterStage {...props} variant="bulastri" speaker="BU LASTRI" width={280} />
);
