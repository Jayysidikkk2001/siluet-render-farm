import React from 'react';
import {CharacterStage} from './Figure';
import type {Sub} from '../subs';
import type {PoseName} from './rig';

/* BAGAS — buruh pabrik shift malam, 26 tahun, PROTAGONIS (modul karakter
   bersama; SEMUA scene import ini, jangan gambar ulang). Kemeja kerja
   gelap lengan panjang digulung siku + kerah + 2 kancing amber, celana
   panjang gelap, sepatu kerja. Rambut pendek R66: belahan + helai
   terlihat, garis amber tipis. Signature props: keranjang belanja
   anyaman (basket — di tangan saat pulang, berisi buah setelah transaksi,
   dibalikkan di klimaks), robekan halaman buku (tearPage), menulis nama
   (writeName). Suara m28. */
export type BagasProps = {
  frame: number; g: number; x: number; ground?: number; flip?: boolean;
  subs?: Sub[];
  pose?: PoseName; sitAmt?: number; crouchAmt?: number; sitFloorAmt?: number;
  walkAmt?: number; walkPhase?: number; walkSwing?: number; walkKnee?: number; headDown?: number; headTurn?: number;
  headUp?: number;
  tremble?: number; point?: number; reachDown?: number; holdUp?: number;
  offer?: number; grip?: number; wave?: number; lantern?: number;
  lampDim?: number; freeze?: number; smile?: number;
  handsBehind?: number; leanFwd?: number;
  runLean?: number;
  countThree?: number; headShake?: number; headNod?: number;
  basket?: number; basketFull?: number; staff?: number;
  writeName?: number; tearPage?: number; flipBasket?: number;
  width?: number; // lebar wrapper (default 300; siluet jauh lebih kecil)
};

export const Bagas: React.FC<BagasProps> = (props) => (
  <CharacterStage {...props} variant="bagas" speaker="BAGAS" width={props.width ?? 300} />
);
