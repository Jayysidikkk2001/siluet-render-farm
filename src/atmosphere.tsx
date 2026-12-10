import React from 'react';
import {interpolate} from 'remotion';
import {INK} from './characters/rig';

/* Atmosfer kelir malam — pola Tiga Aturan (Fog, KelirGlow, AmberRays,
   CharGlow, FlashlightG). Semua deterministik dari frame. */

export const Fog: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 1}) => {
  const x1 = interpolate(frame % 600, [0, 600], [-300, 300]);
  const x2 = interpolate(frame % 900, [0, 900], [300, -300]);
  const x3 = interpolate(frame % 1200, [0, 1200], [-200, 200]);
  return (
    <div style={{opacity}}>
      {/* v2: pita kabut horizon (lapis jauh, drift paling lambat) */}
      <div style={{position: 'absolute', bottom: 640, left: -200, width: 1600, height: 320, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(200,215,230,0.10) 0%, rgba(200,215,230,0) 70%)', transform: `translateX(${x3}px)`, filter: 'blur(30px)'}} />
      <div style={{position: 'absolute', bottom: 320, left: -200, width: 1600, height: 420, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(200,215,230,0.16) 0%, rgba(200,215,230,0) 70%)', transform: `translateX(${x1}px)`, filter: 'blur(30px)'}} />
      <div style={{position: 'absolute', bottom: 90, left: -200, width: 1600, height: 380, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(190,205,225,0.12) 0%, rgba(190,205,225,0) 70%)', transform: `translateX(${x2}px)`, filter: 'blur(30px)'}} />
    </div>
  );
};

export const KelirGlow: React.FC<{frame: number; strength?: number}> = ({frame, strength = 1}) => {
  const flicker = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37 + 1.3);
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: strength * flicker}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 88% 62% at 50% 44%, rgba(255,196,92,0.34) 0%, rgba(255,170,70,0.16) 45%, rgba(120,70,20,0.05) 70%, rgba(0,0,0,0) 88%)'}} />
      <div style={{position: 'absolute', left: '18%', top: '16%', width: '64%', height: '52%', background: 'radial-gradient(ellipse, rgba(255,214,130,0.30) 0%, rgba(255,190,90,0.10) 55%, rgba(255,190,90,0) 78%)', filter: 'blur(6px)'}} />
    </div>
  );
};

export const AmberRays: React.FC<{frame: number; x?: number; y?: number; opacity?: number}> = ({frame, x = 50, y = 8, opacity = 0.3}) => {
  const sway = Math.sin(frame * 0.02) * 2;
  return (
    <div style={{position: 'absolute', inset: 0, opacity, pointerEvents: 'none', transform: `rotate(${sway}deg)`, transformOrigin: `${x}% ${y}%`, background: `conic-gradient(from 160deg at ${x}% ${y}%, transparent 0deg, rgba(255,205,110,0.15) 8deg, transparent 16deg, rgba(255,205,110,0.09) 26deg, transparent 36deg, rgba(255,205,110,0.13) 46deg, transparent 56deg)`}} />
  );
};

export const CharGlow = {filter: 'drop-shadow(0 0 7px rgba(255,190,90,0.35))'} as const;

/* Senter — <g> koordinat lokal (asal di genggaman, beam ke +x).
   JANGAN <svg> bersarang (bug Tiga Aturan f1100: senter jatuh ke lantai). */
export const FlashlightG: React.FC<{frame: number; on?: number; gradId?: string}> = ({frame, on = 1, gradId = 'beamgrad'}) => {
  const flick = 0.9 + 0.1 * Math.sin(frame * 1.7) * Math.sin(frame * 0.53);
  return (
    <g opacity={on * flick}>
      <polygon points="0,-14 430,-150 430,150 0,14" fill={`url(#${gradId})`} />
      <polygon points="0,-6 430,-60 430,60 0,6" fill="rgba(255,225,160,0.20)" />
      <rect x="-14" y="-16" width="52" height="32" rx="8" fill={INK} />
      <rect x="34" y="-20" width="16" height="40" rx="5" fill={INK} />
      <circle cx="52" cy="0" r="20" fill="#ffe9a8" opacity={0.9 * on} />
      <circle cx="52" cy="0" r="13" fill="#fffbe8" opacity={0.95 * on} />
      <rect x="-10" y="-10" width="40" height="5" rx="2.5" fill="rgba(255,214,130,0.5)" />
    </g>
  );
};

/* Debu/bara halus — posisi deterministik dari indeks (tanpa Math.random). */
export const Dust: React.FC<{frame: number; count?: number; opacity?: number}> = ({frame, count = 26, opacity = 0.5}) => {
  const dots = [];
  for (let i = 0; i < count; i++) {
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const fx = seed - Math.floor(seed);
    const seed2 = Math.sin(i * 78.233) * 12543.1234;
    const fy = seed2 - Math.floor(seed2);
    const x = ((fx * 1080 + frame * (0.12 + fx * 0.25)) % 1080 + 1080) % 1080;
    const y = 300 + fy * 1300 - ((frame * (0.35 + fy * 0.5) + i * 37) % 1400);
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.03 + i * 1.7));
    dots.push(
      <div key={i} style={{position: 'absolute', left: x, top: ((y % 1600) + 1600) % 1600, width: 3 + (i % 3), height: 3 + (i % 3), borderRadius: '50%', background: 'rgba(255,214,130,0.75)', opacity: opacity * tw, filter: 'blur(0.5px)'}} />
    );
  }
  return <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>{dots}</div>;
};

/* Lampu minyak — <g> koordinat lokal (asal di genggaman).
   v3 (revisi Paduka 9 Des 2026): BUKAN senter — cone/beam terarah
   DIHAPUS total. Cahaya = glow radial lembut warna amber hangat di
   sekitar api (berdenyut pelan seperti lampu minyak) + genangan cahaya
   lembut di tanah di bawah lampu yang meredup seiring jarak.
   `ground` = jarak dari genggaman ke tanah (px lokal), supaya genangan
   selalu jatuh di tanah meski tangan naik (cermin diangkat). dim 0..1
   = lampu meredup. JANGAN <svg> bersarang (bug Tiga Aturan f1100). */
export const LampG: React.FC<{frame: number; dim?: number; ground?: number}> = ({frame, dim = 0, ground = 228}) => {
  const flick = (0.94 + 0.06 * Math.sin(frame * 0.55) * Math.sin(frame * 0.21 + 1.3)) * (1 - dim * 0.75);
  const flame = 0.85 + 0.15 * Math.sin(frame * 2.3);
  return (
    <g opacity={flick}>
      {/* genangan cahaya lembut di tanah, meredup seiring jarak */}
      <ellipse cx="60" cy={ground - 6} rx="190" ry="40" fill="url(#lampglow-ground)" />
      {/* glow radial lembut di sekitar api — tanpa arah, tanpa tepi tajam */}
      <circle cx="6" cy="-20" r="150" fill="url(#lampglow)" />
      {/* badan lampu minyak */}
      <ellipse cx="6" cy="6" rx="26" ry="18" fill={INK} stroke="rgba(255,214,130,0.6)" strokeWidth="2" />
      <rect x="-6" y="-16" width="24" height="16" rx="4" fill={INK} stroke="rgba(255,214,130,0.5)" strokeWidth="2" />
      {/* api */}
      <ellipse cx="6" cy={-26 * flame} rx="7" ry={12 * flame} fill="#ffe9a8" opacity={0.95} />
      <ellipse cx="6" cy={-24 * flame} rx="3.5" ry={6 * flame} fill="#fffbe8" opacity={0.95} />
      {/* gagang */}
      <path d="M-18 -2 A14 14 0 0 1 -18 14" stroke={INK} strokeWidth="6" fill="none" />
    </g>
  );
};

/* Bayangan besar karakter di dinding (lapis 3, urutan 8 lapis). */
export const BigShadow: React.FC<{x: number; y: number; w: number; h: number; opacity?: number}> = ({x, y, w, h, opacity = 0.3}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 70%)', opacity, filter: 'blur(18px)'}} />
);
