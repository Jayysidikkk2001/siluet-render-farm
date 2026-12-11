import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* DADAN — pemuda desa Sunda ~21 th (PROTAGONIS Kuburan).
   R74: kepala r43/cy113 lonjong rahang lancip, mata sipit miring NAIK
   rx4,6/ry3,8, poni depan RATA + helai jatuh, ALIS KANAN PATAH, lesung
   pipi kiri saat tertawa. Baju koko + celana gelap + sandal jepit.
   Signature props: LENTERA di tangan kiri (prop `lantern` Figure —
   pindah ke tangan belakang saat menunjuk, pola Babi/R77) + JARI
   TELUNJUK KANAN (prop `finger`: 1 normal, 2 kaku, 3 bengkok,
   4 menunjuk sendiri). */
export type DadanProps = {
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

export const Dadan: React.FC<DadanProps> = (props) => (
  <CharacterStage {...props} variant="dadan" speaker="DADAN" width={props.width ?? 295} />
);
