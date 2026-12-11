import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* IBU SENDANG — ~45 th.
   R74: KERUDUNG LILIT LEHER (bukan kerudung bulat), sanggul kecil di
   belakang, wajah bulat, ALIS TIPIS, TANPA tahi lalat. Daster kampung +
   kain batik pita horizontal di pinggang. Suara: Uplifting Chime f44.
   Muncul: S04 (jalan setapak) + S11–S12 (teras terbuka). */
export type IbuSendangProps = {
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

export const IbuSendang: React.FC<IbuSendangProps> = (props) => (
  <CharacterStage {...props} variant="ibusendang" speaker="IBU" width={props.width ?? 290} />
);
