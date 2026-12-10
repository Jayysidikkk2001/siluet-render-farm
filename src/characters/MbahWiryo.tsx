import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* MBAH WIRYO — sesepuh dusun, 72 tahun (PEMBERI LARANGAN + RITUAL).
   Blangkon R66: lipatan kain depan + simpul belakang + garis amber tipis;
   baju lurik gelap lengan panjang + sarung kotak gelap sampai mata kaki.
   Sedikit membungkuk (leanFwd 0,12 dari Video). Berdiri di pagar
   (TIDAK PERNAH mendekat ke sumur). Signature: tongkat kayu (staff),
   lampu minyak (lantern), menunjuk sumur (point), menghitung tiga
   perkara (countThree), menggeleng (headShake), mengangguk (headNod).
   Suara Musing Mirror. */
export type MbahWiryoProps = {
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
  pullRope?: number; pullBoth?: number; tieRope?: number; pour?: number;
  stepBack?: number; jawSet?: number; rope?: number; bucket?: number; pail?: number;
};

export const MbahWiryo: React.FC<MbahWiryoProps> = (props) => (
  <CharacterStage {...props} variant="mbahwiryo" speaker="MBAH WIRYO" width={280} />
);
