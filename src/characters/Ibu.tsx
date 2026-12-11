import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* IBU — ibu Dadan, perempuan paruh baya Sunda ~48 th (PERINGATAN).
   R74: kepala r45/cy117 oval panjang, mata SAYU rx3,4/ry4,8 (ujung luar
   turun), KERUDUNG IKAT BELAKANG + simpul tengkuk (tanpa bros), DUA
   GARIS KERUTAN DAHI + tahi lalat di atas bibir kanan. Kebaya gelap +
   kain batik di pinggang. HANYA di beranda/rumah — TIDAK PERNAH di
   kuburan. */
export type IbuProps = {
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
  finger?: number; flowers?: number; holdWrist?: number;
  width?: number;
};

export const Ibu: React.FC<IbuProps> = (props) => (
  <CharacterStage {...props} variant="ibu" speaker="IBU" width={props.width ?? 280} />
);
