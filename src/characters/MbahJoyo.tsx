import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* MBAH JOYO — juru kunci Sendang Sekar Langit, ~70 th.
   R74: kepala BOTAK + rambut putih di samping, KUMIS PUTIH TEBAL +
   JANGGUT PENDEK, sarung kotak-kotak, TONGKAT BAMBU (staff={1}, tangan
   belakang, ujung menapak tanah). Baju lurik + sarung kotak sampai mata
   kaki. Suara: Masterful Hull m21. Muncul: S15–S16, S23. */
export type MbahJoyoProps = {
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
  width?: number;
};

export const MbahJoyo: React.FC<MbahJoyoProps> = (props) => (
  <CharacterStage {...props} variant="mbahjoyo" speaker="MBAH JOYO" width={props.width ?? 295} />
);
