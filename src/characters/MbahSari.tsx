import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* MBAH SARI — tetua perempuan desa (modul karakter bersama; SEMUA scene
   import ini, jangan gambar ulang). Kebaya gelap + selendang, sanggul,
   tinggal di rumah panggung. Sedikit lebih pendek dari Raka (lebar 280),
   agak membungkuk (leanFwd kecil di scene). Pemberi larangan. Hanya
   muncul Bagian 1 (peringatan) dan disebut-sebut sesudahnya.
   Signature: tatapan serius, genggaman lengan Raka. */
export type MbahSariProps = {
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

export const MbahSari: React.FC<MbahSariProps> = (props) => (
  <CharacterStage {...props} variant="mbahsari" speaker="MBAH SARI" width={280} />
);
