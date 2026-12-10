import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* PAKDE — pemilik warung kopi, ±55-60 thn (PEMBERI PENGUNGKAPAN).
   Kemeja + celemek warung, uban di pelipis + kumis tipis (R66).
   Pose: berdiri di balik meja (wipe = mengelap gelas, reachDown
   berosilasi di Video), memegang uang di bawah lampu (offer),
   membeku (freeze), menggeleng pelan (headShake). Suara m? — Musing
   Mirror (usulan bible). */
export type PakdeProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean;
  subs?: Sub[];
  pose?: PoseName;
  headDown?: number; headTurn?: number; tremble?: number;
  reachDown?: number; offer?: number; freeze?: number;
  leanFwd?: number; headShake?: number; headNod?: number;
  width?: number;
};

export const Pakde: React.FC<PakdeProps> = (props) => (
  <CharacterStage {...props} variant="pakde" speaker="PAKDE" width={props.width ?? 290} />
);
