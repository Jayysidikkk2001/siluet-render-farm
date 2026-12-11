import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* WULAN — protagonis Kamboja, perempuan ~26 th, Klaten.
   R74: kepang satu ke samping + pita merah di ujung kepang, wajah oval,
   alis melengkung, TANPA tahi lalat. Kebaya Jawa + jarik batik garis +
   selendang pinggang. Suara: Thrilled Banner f31.
   R77: ribbon=1 di kepang Shot 1-20; Shot 21+ braidLoose=1, ribbon=0.
   Prop: keranjang anyaman (basketFront), bunga kamboja (kamboja),
   dupa (dupa: 1 belum nyala, 2 menyala). */
export type WulanProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean; shadow?: boolean;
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
  finger?: number; flowers?: number; holdWrist?: number;
  selendang?: number; gayung?: number; kendi?: number; selendangShoulder?: number;
  ribbon?: number; braidLoose?: number; basketFront?: number; kamboja?: number; dupa?: number;
  width?: number;
};

export const Wulan: React.FC<WulanProps> = (props) => (
  <CharacterStage {...props} variant="wulan" speaker="WULAN" width={props.width ?? 300} />
);
