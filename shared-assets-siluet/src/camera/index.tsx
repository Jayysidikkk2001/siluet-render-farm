import React from 'react';
import {easeIO, clamp01} from '../rig/rig';

/* Grammar kamera keluar-masuk Mendongak/Kelir sebagai parameter.
   progress 0..1 sepanjang shot. Episode memilih mode, tidak bikin kamera sendiri. */
export type CameraMode = 'diam' | 'push-in' | 'kamera-masuk' | 'kamera-keluar' | 'pan' | 'tracking';

export const cameraTransform = (mode: CameraMode, progress: number) => {
  const p = easeIO(clamp01(progress));
  switch (mode) {
    case 'push-in': return {scale: 1 + p * 0.06, x: 0, y: 0}; // sabar ±6%/shot
    case 'kamera-masuk': return {scale: 1 + p * 0.55, x: 0, y: p * 90}; // masuk ke subjek/detail
    case 'kamera-keluar': return {scale: 1.55 - p * 0.55, x: 0, y: 90 - p * 90}; // pull-back reveal
    case 'pan': return {scale: 1.08, x: -70 + p * 140, y: 0};
    case 'tracking': return {scale: 1.12, x: 90 - p * 180, y: 0};
    default: return {scale: 1, x: 0, y: 0};
  }
};

export const CameraRig: React.FC<{
  mode?: CameraMode; progress: number; focusX?: number; focusY?: number;
  children: React.ReactNode;
}> = ({mode = 'diam', progress, focusX = 50, focusY = 62, children}) => {
  const c = cameraTransform(mode, progress);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0,
        transform: `translate(${c.x}px ${c.y}px) scale(${c.scale})`,
        transformOrigin: `${focusX}% ${focusY}%`}}>{children}</div>
    </div>
  );
};
