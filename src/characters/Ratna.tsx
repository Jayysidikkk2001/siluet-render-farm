import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* RATNA — penumpang berkebaya (ANCAMAN SAMAR). Kebaya rapi + sanggul R66
   (bentuk bulat + semat amber + rim light), ekspresi DATAR di semua adegan.
   KAKI TIDAK PERNAH MENAPAK — staging di Video memakai ground = lantai+4
   (sole = ground-12 -> 8 px di atas garis lantai) saat berdiri, dan
   ground lebih tinggi saat duduk di jok (kaki menggantung di atas pijakan).
   Ia menolak helm (tidak mengambilnya) dan membayar uang pas.
   Suara f44 (usulan bible). */
export type RatnaProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean;
  subs?: Sub[];
  pose?: PoseName; sitAmt?: number; crouchAmt?: number;
  walkAmt?: number; walkPhase?: number; headDown?: number; headTurn?: number;
  tremble?: number; point?: number; reachDown?: number;
  offer?: number; freeze?: number; headShake?: number; headNod?: number;
  width?: number;
};

export const Ratna: React.FC<RatnaProps> = (props) => (
  <CharacterStage {...props} variant="ratna" speaker="RATNA" width={props.width ?? 280} />
);
