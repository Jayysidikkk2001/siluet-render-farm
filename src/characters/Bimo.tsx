import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* BIMO — pemuda Grabag ~22 th (PROTAGONIS Sendang).
   R74: rambut pendek belah samping, PONI LURUS jatuh ke kanan, rahang
   tegas, ALIS TEBAL LURUS, tanpa kumis. Kemeja kerja digulung + celana
   gelap + sandal jepit. Suara: Exhilarated Drum m41.
   Prop: selendang putih (tangan depan / bahu), gayung bambu (tangan
   depan), kendi (tangan belakang). Lentera TIDAK dibawa (di batu).
   Bayangan darat: ADA S1 (S01–S10), HILANG S2+ (shadow={false}). */
export type BimoProps = {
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

export const Bimo: React.FC<BimoProps> = (props) => (
  <CharacterStage {...props} variant="bimo" speaker="BIMO" width={props.width ?? 300} />
);
