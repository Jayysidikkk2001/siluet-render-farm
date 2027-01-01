import React from 'react';
import {THEME} from '../theme';

/* UI teks terkunci Mendongak: Arial, judul atas-tengah, handle kiri-atas,
   subtitle putih bawah di atas scene + label pembicara emas. */
export const TitleBar: React.FC<{title: string; handle?: string}> = ({title, handle = '@siluetmalamstories'}) => (
  <>
    <div style={{position: 'absolute', top: THEME.handle.top, left: THEME.handle.left,
      fontFamily: THEME.font, fontWeight: THEME.handle.weight, fontSize: THEME.handle.size,
      color: THEME.handle.color, textShadow: '0 2px 10px rgba(0,0,0,0.9)'}}>{handle}</div>
    <div style={{position: 'absolute', top: THEME.title.top, left: 280, right: 40, textAlign: 'center',
      fontFamily: THEME.font, fontWeight: THEME.title.weight,
      fontSize: title.length > 22 ? 28 : THEME.title.size,
      letterSpacing: title.length > 22 ? 2 : THEME.title.letterSpacing, color: THEME.title.color,
      textShadow: '0 3px 14px rgba(0,0,0,0.95)'}}>{title}</div>
  </>
);

export const TitleCard: React.FC<{title: string; subtitle?: string; opacity?: number}> =
({title, subtitle, opacity = 1}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', opacity, pointerEvents: 'none'}}>
    <div style={{fontFamily: THEME.font, fontWeight: 900, fontSize: 92, letterSpacing: 6,
      color: '#f5c04e', textAlign: 'center', padding: '0 70px', lineHeight: 1.15,
      textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{title}</div>
    {subtitle && <div style={{marginTop: 26, fontFamily: THEME.font, fontWeight: 700,
      fontSize: 38, letterSpacing: 10, color: '#ffffff',
      textShadow: '0 3px 16px rgba(0,0,0,0.95)'}}>{subtitle}</div>}
  </div>
);

export const Subtitle: React.FC<{speaker?: string; text: string}> = ({speaker = 'NARATOR', text}) => (
  <div style={{position: 'absolute', left: 60, right: 60, bottom: THEME.subtitle.bottom,
    textAlign: 'center', pointerEvents: 'none'}}>
    <div style={{fontFamily: THEME.font, fontWeight: THEME.speaker.weight,
      fontSize: THEME.speaker.size, letterSpacing: THEME.speaker.letterSpacing,
      color: speaker === 'NARATOR' ? THEME.speaker.color : THEME.speaker.dialogColor,
      textShadow: '0 3px 12px rgba(0,0,0,0.95)', marginBottom: 10}}>{speaker}</div>
    <div style={{fontFamily: THEME.font, fontWeight: THEME.subtitle.weight,
      fontSize: THEME.subtitle.size, lineHeight: 1.28, color: THEME.subtitle.color,
      textShadow: '0 4px 18px rgba(0,0,0,0.98), 0 0 6px rgba(0,0,0,0.9)'}}>{text}</div>
  </div>
);

/* Teks layar hook <=5 kata (3 pemicu Paduka 20 Des): tampil di detik
   pertama bersama bisikan larangan, memudar sebelum beat kedua.
   Tidak menimpa subtitle (bawah) maupun judul permanen (atas). */
export const HookOverlay: React.FC<{text: string; opacity: number}> =
({text, opacity}) => opacity <= 0.01 ? null : (
  <div style={{position: 'absolute', left: 70, right: 70, top: 300,
    textAlign: 'center', opacity, pointerEvents: 'none'}}>
    <div style={{fontFamily: THEME.font, fontWeight: 900, fontSize: 76,
      letterSpacing: 3, lineHeight: 1.16, color: '#f5c04e',
      textShadow: '0 5px 26px rgba(0,0,0,0.97), 0 0 8px rgba(0,0,0,0.9)'}}>{text}</div>
  </div>
);

/* Grain tekstur ACC 30 Des: bintik deterministik per frame di atas
   scene, di bawah teks. Ringan (pola titik bergeser), bukan blur. */
export const GrainOverlay: React.FC<{frame: number}> = ({frame}) => {
  const dots = Array.from({length: 260}, (_, i) => {
    const seed = (i * 2654435761 + frame * 40503) >>> 0;
    const x = (seed % 1080), y = ((seed >> 10) % 1920);
    const r = 1 + ((seed >> 20) % 3) * 0.55;
    const o = 0.05 + ((seed >> 24) % 10) * 0.012;
    return <circle key={i} cx={x} cy={y} r={r}
      fill={i % 3 ? 'rgba(255,240,210,1)' : 'rgba(0,0,0,1)'} opacity={o} />;
  });
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0,
      width: '100%', height: '100%', pointerEvents: 'none'}}>{dots}</svg>
  );
};
