import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {SpecFigure, specAnchorWorld, walkPhaseFromDistance} from '../rig/rig2';
import {DAMAR_SPEC, PAK_DARMA_SPEC, PAK_WIRYO_SPEC, PX_PER_M} from '../characters/spec';
import * as K from '../props/komponen';

/* Sheet QC komponen hutan damar/pencari rotan (2026-12-28, persetujuan
   Paduka "Gas buat komponen baru itu Zee"): batu-licin, bundel-rotan,
   parang (attach pinggang), rakit-bambu, pohon-damar. Skala meter sama,
   tokoh 1,63-1,72 m sebagai acuan. */
const Defs = () => (
  <defs>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="rgba(255,190,90,0.55)" />
      <stop offset="100%" stopColor="rgba(255,190,90,0)" />
    </radialGradient>
  </defs>);

const Label: React.FC<{x: number; y: number; text: string; size?: number}> =
({x, y, text, size = 36}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Arial" fontWeight="700"
    fontSize={size} fill="#ffe9bd">{text}</text>);

export const QcKomponenSahutan: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = 1.25, ground = 1180;
  // tokoh jalan: parang pinggang + bundel rotan pundak mengikuti gerak
  const walkX = 760 + (frame % 90) * 3.2;
  const phase = walkPhaseFromDistance(((frame % 90) * 3.2) / (PX_PER_M * cam));
  const hip = specAnchorWorld(PAK_DARMA_SPEC, 'jalan', 'hip',
    {x: walkX, groundY: ground, cameraScale: cam, frame, walkPhase: phase,
     action: {action: 'jalan', progress: 0.5, phase}});
  const shoulder = specAnchorWorld(PAK_DARMA_SPEC, 'jalan', 'shoulder',
    {x: walkX, groundY: ground, cameraScale: cam, frame, walkPhase: phase,
     action: {action: 'jalan', progress: 0.5, phase}});
  // tokoh menggenggam batu (close-up skala kamera besar)
  const gripX = 1500, gripGround = 1180, gripCam = 2.1;
  const hand = specAnchorWorld(DAMAR_SPEC, 'berdiri', 'near',
    {x: gripX, groundY: gripGround, cameraScale: gripCam, frame,
     action: {action: 'menggenggam', progress: 0.85, phase: 0}});
  const rakitY = 1960;
  return (
    <AbsoluteFill style={{background: '#0a0c1c'}}>
      <svg viewBox="0 0 2400 2400" style={{width: '100%', height: '100%'}}>
        <Defs />
        <Label x={1200} y={70} size={44}
          text="KOMPONEN HUTAN DAMAR 2026-12-28 — batu · rotan · parang · rakit · pohon damar" />
        {/* pohon damar tinggi + tokoh acuan */}
        <K.PohonDamar x={300} y={ground} frame={frame} s={0.40} hM={11} />
        <SpecFigure spec={PAK_WIRYO_SPEC} x={560} groundY={ground} cameraScale={cam}
          pose="berdiri" frame={frame} action="diam-bernapas" />
        <line x1={60} x2={2340} y1={ground} y2={ground}
          stroke="rgba(255,214,130,0.5)" strokeWidth="4" />
        <Label x={300} y={ground + 58} text="pohon-damar 11 m" />
        <Label x={560} y={ground + 112} text="pak-wiryo 1,63 m" />
        {/* jalan: parang pinggang + bundel pundak */}
        <ellipse cx={walkX} cy={ground - 300} rx="330" ry="380" fill="url(#glow)" opacity="0.45" />
        <K.BundelRotan x={shoulder.x} y={shoulder.y - 30} frame={frame} s={cam} rot={-13} />
        <SpecFigure spec={PAK_DARMA_SPEC} x={walkX} groundY={ground} cameraScale={cam}
          pose="jalan" walkPhase={phase} frame={frame}
          action="jalan" actionProgress={0.5} />
        <K.Parang x={hip.x} y={hip.y} frame={frame} s={cam} />
        <Label x={950} y={ground + 58} text="jalan: parang@pinggang + bundel-rotan@pundak" />
        {/* genggam batu close-up */}
        <ellipse cx={gripX + 120} cy={gripGround - 330} rx="320" ry="400" fill="url(#glow)" opacity="0.5" />
        <SpecFigure spec={DAMAR_SPEC} x={gripX} groundY={gripGround} cameraScale={gripCam}
          pose="berdiri" frame={frame} action="menggenggam" actionProgress={0.85} />
        <K.BatuLicin x={hand.x + 18} y={hand.y - 6} frame={frame} s={gripCam * 1.9} kilau={1} />
        <Label x={1620} y={ground + 58} text="batu-licin tergenggam (close-up)" />
        {/* batu mengapung + parang terhunus + bundel tanah */}
        <K.BatuLicin x={2050} y={880} frame={frame} s={3.2} mengapung={1} kilau={1} />
        <Label x={2050} y={1010} text="batu mengapung" />
        <K.Parang x={2050} y={430} frame={frame} s={1.7} terhunus={0.75} />
        <Label x={2050} y={640} text="parang terhunus" />
        {/* rakit dinaiki dua tokoh */}
        <K.Sungai x={1200} y={rakitY + 30} frame={frame} s={2.2} wM={7} arus={1} />
        <K.RakitBambu x={1200} y={rakitY} frame={frame} s={1.25} wM={3.4} goyang={1} />
        <SpecFigure spec={PAK_WIRYO_SPEC} x={980} groundY={rakitY} cameraScale={1.25}
          pose="berdiri" frame={frame} action="jinjit" actionProgress={0.5} />
        <SpecFigure spec={PAK_DARMA_SPEC} x={1400} groundY={rakitY} cameraScale={1.25}
          pose="berdiri" frame={frame} action="diam-bernapas" />
        <K.BundelRotan x={520} y={rakitY - 26} frame={frame} s={1.1} rot={4} />
        <Label x={1200} y={rakitY + 190} text="rakit-bambu 3,4 m dinaiki tokoh — kaki menapak permukaan rakit" />
      </svg>
    </AbsoluteFill>);
};
