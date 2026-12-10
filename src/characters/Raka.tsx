import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* RAKA — driver ojol 28 thn (PROTAGONIS). Jaket ojol gelap + logo generik
   amber, rambut pendek R66 (belahan + helai). Helm sendiri dipakai saat
   berkendara (helmet 0..1, diramp di Video). Pose: duduk di motor (sit,
   pantat nempel jok, kaki di pijakan), duduk di bangku warung (sit),
   berjongkok di depan pintu (crouch), berjalan ke gerbang (walk).
   Suara m28 (usulan bible). */
export type RakaProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean;
  subs?: Sub[];
  pose?: PoseName; sitAmt?: number; crouchAmt?: number;
  walkAmt?: number; walkPhase?: number; walkSwing?: number; walkKnee?: number;
  headDown?: number; headTurn?: number;
  headUp?: number; tremble?: number; point?: number; reachDown?: number;
  holdUp?: number; holdBack?: number; offer?: number; freeze?: number; smile?: number;
  leanFwd?: number; headShake?: number; headNod?: number; helmet?: number;
  grip?: number; // tangan di setang motor (0..1)
  width?: number;
};

export const Raka: React.FC<RakaProps> = (props) => (
  <CharacterStage {...props} variant="ojolraka" speaker="RAKA" width={props.width ?? 300} />
);

/* DRIVER LAIN — siluet driver generik baris 26 (shot pembuka diulang).
   Modul Raka dipakai ulang TANPA wajah detail: helm selalu dipakai
   (helmet=1) sehingga wajah tertutup, suara tidak ada. */
export const DriverLain: React.FC<RakaProps> = (props) => (
  <CharacterStage {...props} variant="ojoldriver" speaker="NARATOR" width={props.width ?? 300} />
);
