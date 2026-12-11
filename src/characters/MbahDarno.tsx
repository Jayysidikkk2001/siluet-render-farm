import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* MBAH DARNO — juru kunci kuburan, ~70 th.
   R74: UDENG/belangkon (simpul depan), KUMIS PUTIH TIPIS (bukan tebal,
   bukan janggut), punggung sedikit bungkuk (leanFwd permanen), TONGKAT
   KAYU di tangan belakang (staff=1, ujung nempel tanah), SARUNG
   KOTAK-KOTAK. Beda dari Mbah Joyo (botak + kumis tebal + janggut).
   Suara: Musing Mirror. Prop: dupa (Shot 17). */
export type MbahDarnoProps = {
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

export const MbahDarno: React.FC<MbahDarnoProps> = (props) => (
  <CharacterStage {...props} variant="mbahdarno" speaker="MBAH DARNO" width={props.width ?? 280} />
);
