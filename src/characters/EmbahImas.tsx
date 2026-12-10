import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* EMBAH IMAS — penjaga kebun teh, 68 tahun (PEMBERI LARANGAN + RITUAL).
   Kerudung R66: lipatan drape + bros wajik amber + rim light tepi;
   kebaya gelap panjang + selendang diagonal. Sedikit membungkuk
   (leanFwd 0,12 dari Video). Berdiri di ujung barisan / depan gubuk
   timbang (TIDAK PERNAH masuk barisan). Signature: tongkat kayu (staff),
   lentera minyak (lantern), menunjuk kabut (point), menghitung tiga
   perkara (countThree), menggeleng (headShake), mengangguk (headNod).
   Suara f32. */
export type EmbahImasProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean;
  subs?: Sub[];
  pose?: PoseName; sitAmt?: number; crouchAmt?: number; sitFloorAmt?: number;
  walkAmt?: number; walkPhase?: number; headDown?: number; headTurn?: number;
  tremble?: number; point?: number; reachDown?: number; holdUp?: number;
  offer?: number; grip?: number; wave?: number; lantern?: number;
  freeze?: number; smile?: number;
  handsBehind?: number; leanFwd?: number;
  countThree?: number; whistle?: number; headShake?: number; headNod?: number;
  basket?: number; staff?: number; earCover?: number;
};

export const EmbahImas: React.FC<EmbahImasProps> = (props) => (
  <CharacterStage {...props} variant="embahimas" speaker="EMBAH IMAS" width={280} />
);
