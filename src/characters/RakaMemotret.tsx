import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* RAKA — pria ~30, adik Santi, penyelidik (PROTAGONIS).
   Lebih ramping dari Edo + rambut rapi (belahan + helai) + kemeja
   lengan panjang + celana panjang. Signature props: SURAT Edo
   (Shot 20-23, genggaman nempel R64), LAMPU MINYAK (Shot 25 malam). */
export type RakaMemotretProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean;
  subs?: Sub[];
  pose?: PoseName; sitAmt?: number; crouchAmt?: number; sitFloorAmt?: number;
  walkAmt?: number; walkPhase?: number; walkSwing?: number; walkKnee?: number; headDown?: number; headTurn?: number;
  headUp?: number; sleep?: number;
  tremble?: number; point?: number; reachDown?: number; holdUp?: number;
  offer?: number; grip?: number; wave?: number; lantern?: number;
  lampDim?: number; freeze?: number; smile?: number;
  handsBehind?: number; leanFwd?: number;
  pointUp?: number; runLean?: number;
  shield?: number; holdBack?: number;
  countThree?: number; whistle?: number; headShake?: number; headNod?: number;
  basket?: number; staff?: number; earCover?: number;
  pullRope?: number; pullBoth?: number; tieRope?: number; pour?: number;
  stepBack?: number; jawSet?: number; rope?: number; bucket?: number; pail?: number;
  gapit?: number;
  leanIn?: number; holdLetter?: number; hugChild?: number; coverMouth?: number; doll?: number;
  holdCamera?: number; holdRoll?: number; holdPhoto?: number;
  chestCam?: number; headFlip?: number;
  holdPhotoKind?: 'jendela' | 'dariDalam' | 'kosong';
  width?: number;
};

export const RakaMemotret: React.FC<RakaMemotretProps> = (props) => (
  <CharacterStage {...props} variant="rakam" speaker="RAKA" width={props.width ?? 300} />
);
