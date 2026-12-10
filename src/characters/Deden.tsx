import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* DEDEN — pemetik teh muda, 24 tahun, PROTAGONIS (modul karakter bersama;
   SEMUA scene import ini, jangan gambar ulang). Kemeja gelap lengan panjang
   digulung siku + kerah + 2 kancing amber, celana digulung betis, sandal
   jepit. Rambut pendek R66: belahan + helai terlihat, garis amber tipis.
   Signature props: keranjang anyaman di punggung (basket), lentera minyak
   di tangan (lantern — WAJIB nempel di genggaman di SEMUA frame), pucuk
   teh (offer), bersiul (whistle — bibir mengerucut), gemetar (tremble),
   membeku (freeze). Suara m22. */
export type DedenProps = {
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
  width?: number; // lebar wrapper (default 300; siluet jauh lebih kecil)
};

export const Deden: React.FC<DedenProps> = (props) => (
  <CharacterStage {...props} variant="deden" speaker="DEDEN" width={props.width ?? 300} />
);
