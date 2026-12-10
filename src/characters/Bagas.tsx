import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* BAGAS — pemuda Klaten, 26 tahun, PROTAGONIS (modul karakter bersama;
   SEMUA scene import ini, jangan gambar ulang). Kemeja gelap lengan panjang
   digulung siku + kerah + 2 kancing amber, celana digulung betis, sandal
   jepit. Rambut pendek R66: belahan + helai terlihat, garis amber tipis.
   Signature props: TIMBA KAYU (di tangan saat menimba; ditarik ke atas
   dengan kedua tangan di klimaks), TALI TAMBANG (di tangan — mengendur
   lalu menegang sendiri; diikat ke tiang sumur di klimaks), EMBER SENG
   (di tanah samping sumur; diisi penuh di klimaks; dibawa pulang penuh).
   Pose baru: pullRope, pullBoth, tieRope, pour, stepBack, jawSet.
   Suara m28. */
export type BagasProps = {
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
  width?: number; // lebar wrapper (default 300; siluet jauh lebih kecil)
};

export const Bagas: React.FC<BagasProps> = (props) => (
  <CharacterStage {...props} variant="bagas" speaker="BAGAS" width={props.width ?? 300} />
);
