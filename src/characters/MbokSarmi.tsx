import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* MBOK SARMI — penjual sayur tua, 68 tahun (PEMBERI LARANGAN + RITUAL).
   Selendang kepala + sanggul, baju kurung gelap panjang + selendang
   diagonal. Kerudung R66: lipatan drape + bros wajik amber + rim light
   tepi. Sedikit membungkuk (leanFwd 0,12 dari Video). Berdiri di lapak
   paling ujung pasar (TIDAK PERNAH masuk ke dalam pasar). Signature:
   tongkat kayu (staff), lentera kecil (lantern), menunjuk pasar (point),
   menghitung tiga perkara (countThree), menggeleng (headShake),
   mengangguk (headNod). Suara f37. */
export type MbokSarmiProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean;
  subs?: Sub[];
  pose?: PoseName; sitAmt?: number; crouchAmt?: number; sitFloorAmt?: number;
  walkAmt?: number; walkPhase?: number; headDown?: number; headTurn?: number;
  tremble?: number; point?: number; reachDown?: number; holdUp?: number;
  offer?: number; grip?: number; wave?: number; lantern?: number;
  lampDim?: number; freeze?: number; smile?: number;
  handsBehind?: number; leanFwd?: number;
  countThree?: number; headShake?: number; headNod?: number;
  basket?: number; staff?: number;
};

export const MbokSarmi: React.FC<MbokSarmiProps> = (props) => (
  <CharacterStage {...props} variant="mboksarmi" speaker="MBOK SARMI" width={280} />
);
