import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* EDO — pria ~35, suami Santi (ANTAGONIS TERUNGKAP).
   Sedikit lebih berisi dari Fajar + rambut berantakan + kaos lengan
   pendek + celana rumah. Signature props: LAMPU MINYAK (Shot 14),
   kusen pintu kamar Tata (dicengkeram Shot 08, 11). Setelah Shot 16
   HANYA voiceover surat + bayangan samar di dinding — tidak hidup lagi. */
export type EdoProps = {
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
  width?: number;
};

export const Edo: React.FC<EdoProps> = (props) => (
  <CharacterStage {...props} variant="edo" speaker="EDO" width={props.width ?? 310} />
);
