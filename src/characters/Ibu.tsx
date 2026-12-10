import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* IBU (BU WENING) — ibu Bagas, 52 tahun (TWIST PAGI). HANYA di rumah,
   menjelang subuh (Adegan 6). Kerudung rumah R66: lipatan drape + bros
   amber + rim light tepi. Baju rumah gelap panjang, kerah bulat +
   1 kancing amber; selendang kecil di bahu. Berdiri di ambang pintu,
   tangan di gagang pintu (baris 23-24), menatap Bagas seperti orang
   asing. Suara f44. */
export type IbuProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean;
  subs?: Sub[];
  pose?: PoseName; sitAmt?: number; crouchAmt?: number; sitFloorAmt?: number;
  walkAmt?: number; walkPhase?: number; headDown?: number; headTurn?: number;
  tremble?: number; point?: number; reachDown?: number; holdUp?: number;
  offer?: number; grip?: number; wave?: number; lantern?: number;
  freeze?: number; smile?: number;
  handsBehind?: number; leanFwd?: number;
  countThree?: number; headShake?: number; headNod?: number;
  basket?: number; staff?: number;
};

export const Ibu: React.FC<IbuProps> = (props) => (
  <CharacterStage {...props} variant="ibu" speaker="IBU" width={285} />
);
