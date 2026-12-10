/* Shared rig math — walk rig v2 (Tiga Aturan, terverifikasi verify_walk.py).
   Geometri: hip y=356, knee y=448, ankle y=536 (rest), ground 540.
   Ayunan kaki ±27°, lutut sin(ph-85°)^2*44+4, bob eksak dari geometri kaki,
   sepatu di posisi ankle hasil hitung (IK analitik), 53 px/rad.
   Digeneralisasi dengan hipY supaya pose sit/crouch memakai matematika yang
   sama (bukan gambar ulang): hipY=356 berdiri, 436 duduk, 426 jongkok. */
export const FPS = 30;
export const INK = '#04060a';
export const sec = (s: number) => Math.round(s * FPS);
export const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const rotPt = (px: number, py: number, cx: number, cy: number, deg: number): [number, number] => {
  const th = (deg * Math.PI) / 180;
  return [
    cx + (px - cx) * Math.cos(th) - (py - cy) * Math.sin(th),
    cy + (px - cx) * Math.sin(th) + (py - cy) * Math.cos(th),
  ];
};

/* Sudut kaki saat jalan (walkPhase digerakkan JARAK, bukan waktu).
   swingAmp/kneePeak bisa diubah per segmen (tangga = langkah pendek +
   lutut naik tinggi) — pxPerRad di Video.tsx HARUS cocok dengan
   swingAmp (terverifikasi verify_fix.py): stride(px) = pxPerRad * pi. */
export function legAngles(ph: number, front: boolean, swingAmp = 27, kneePeak = 44): {swing: number; knee: number} {
  const swing = Math.sin(front ? ph : ph + Math.PI) * swingAmp;
  const kneeSin = Math.sin(ph - (85 * Math.PI) / 180);
  const knee = Math.pow(Math.max(0, front ? kneeSin : -kneeSin), 2) * kneePeak + 4;
  return {swing, knee};
}

/* Posisi ankle hasil hitung (rantai paha 92 + betis 88). */
export function anklePos(ph: number, front: boolean, hipY = 356, swingAmp = 27, kneePeak = 44): [number, number, number] {
  const hipX = front ? 158 : 146;
  const kneeX = front ? 162 : 150;
  const ankX = front ? 158 : 146;
  const {swing, knee} = legAngles(ph, front, swingAmp, kneePeak);
  const kneeY = hipY + 92;
  const [ax1, ay1] = rotPt(ankX, hipY + 180, kneeX, kneeY, -knee);
  const [ax, ay] = rotPt(ax1, ay1, hipX, hipY, swing);
  return [ax, ay, knee];
}

/* Ankle untuk pose diam (sit/crouch): sudut paha/lutut tetap. */
export function anklePosFixed(swing: number, knee: number, front: boolean, hipY: number): [number, number] {
  const hipX = front ? 158 : 146;
  const kneeX = front ? 162 : 150;
  const ankX = front ? 158 : 146;
  const kneeY = hipY + 92;
  const [ax1, ay1] = rotPt(ankX, hipY + 180, kneeX, kneeY, -knee);
  return rotPt(ax1, ay1, hipX, hipY, swing);
}

/* Bob sinkron langkah (eksak dari geometri kaki). */
export function walkBob(ph: number, hipY = 356, swingAmp = 27, kneePeak = 44): number {
  const [, y1] = anklePos(ph, true, hipY, swingAmp, kneePeak);
  const [, y2] = anklePos(ph, false, hipY, swingAmp, kneePeak);
  return Math.max(0, Math.min(hipY + 180 - y1, hipY + 180 - y2));
}

export function footAngle(ph: number, front: boolean): number {
  return Math.max(0, Math.sin(ph - 0.6 + (front ? 0 : Math.PI))) * 8;
}

/* Pose: blend numerik 0..1 supaya transisi duduk<->berdiri dan
   jongkok<->berdiri mulus (bukan potong gambar). Sudut negatif = paha
   ke depan (+x, karakter menghadap kanan). Terverifikasi numerik:
   sit  -> ankle (245, 536) sol 548, kaki di depan pinggul.
   crouch -> ankle (265, 540) sol 552, lutut jauh ke depan. */
export type PoseName = 'stand' | 'sit' | 'crouch' | 'sitFloor';
export const POSE_LEGS: Record<PoseName, {hipDrop: number; thigh: number; knee: number}> = {
  stand: {hipDrop: 0, thigh: 0, knee: 4},
  sit: {hipDrop: 80, thigh: -80, knee: -80},
  crouch: {hipDrop: 70, thigh: -70, knee: -55},
  /* sitFloor = DUDUK BERSILA DI LANTAI (revisi Loteng 2026-12-10): pantat
     nempel tikar (hipDrop 138 -> hipY 494, torso bawah y=510), paha
     hampir horizontal ke depan, betis terlipat ke belakang, sepatu di
     lantai (ankle 170,536 sol 548), lutut ke depan-rendah (250,498).
     Terverifikasi numerik (verify_fix.py). Beda dari 'sit' (duduk di
     kursi tanpa kursi: pantat 104px di atas lantai) dan 'crouch'
     (jongkok: pantat tinggi, kaki menapak). */
  sitFloor: {hipDrop: 138, thigh: -85, knee: -147},
};
