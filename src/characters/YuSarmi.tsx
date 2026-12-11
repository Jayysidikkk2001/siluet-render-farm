import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* YU SARMI — tetangga, ~50 th.
   R74: KERUDUNG LILIT LEHER (lipatan drape + jepit amber + lilitan di
   leher, BUKAN gumpalan hitam), wajah BULAT, alis TIPIS. Kebaya + jarik
   + selendang bahu. Suara: Victorious Rosette f37. Dialog baris 12 saja. */
export type YuSarmiProps = {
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

export const YuSarmi: React.FC<YuSarmiProps> = (props) => (
  <CharacterStage {...props} variant="yusarmi" speaker="YU SARMI" width={props.width ?? 300} />
);
