import {interpolate, useCurrentFrame} from 'remotion';

export const Video: React.FC = () => {
  const frame = useCurrentFrame();

  // Siluet hitam berjalan pelan dari kiri ke kanan, dengan bob naik-turun.
  const x = interpolate(frame, [0, 49], [80, 900]);
  const bob = Math.sin(frame * 0.45) * 14;
  const legSwing = Math.sin(frame * 0.45) * 28;

  return (
    <div
      style={{
        flex: 1,
        backgroundColor: '#0a0a12',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Bulan amber */}
      <div
        style={{
          position: 'absolute',
          width: 260,
          height: 260,
          borderRadius: '50%',
          backgroundColor: '#ffb347',
          top: 180,
          left: 410,
          opacity: 0.9,
        }}
      />
      {/* Garis tanah */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 520,
          height: 4,
          backgroundColor: '#3a2a18',
        }}
      />
      {/* Siluet berjalan: kepala + badan + kaki */}
      <div
        style={{
          position: 'absolute',
          left: x,
          bottom: 520 + bob,
        }}
      >
        {/* Kepala */}
        <div
          style={{
            width: 90,
            height: 90,
            borderRadius: '50%',
            backgroundColor: '#000000',
            marginLeft: 35,
          }}
        />
        {/* Badan */}
        <div
          style={{
            width: 110,
            height: 260,
            backgroundColor: '#000000',
            marginLeft: 25,
            marginTop: 8,
            borderRadius: '40px 40px 0 0',
          }}
        />
        {/* Kaki kiri */}
        <div
          style={{
            position: 'absolute',
            width: 34,
            height: 170,
            backgroundColor: '#000000',
            left: 30,
            top: 350,
            transform: `rotate(${legSwing}deg)`,
            transformOrigin: 'top center',
          }}
        />
        {/* Kaki kanan */}
        <div
          style={{
            position: 'absolute',
            width: 34,
            height: 170,
            backgroundColor: '#000000',
            left: 96,
            top: 350,
            transform: `rotate(${-legSwing}deg)`,
            transformOrigin: 'top center',
          }}
        />
      </div>
      {/* Teks */}
      <div
        style={{
          position: 'absolute',
          bottom: 260,
          left: 0,
          right: 0,
          textAlign: 'center',
          color: '#ffb347',
          fontSize: 96,
          fontFamily: 'sans-serif',
          fontWeight: 'bold',
        }}
      >
        TES FARM
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 170,
          left: 0,
          right: 0,
          textAlign: 'center',
          color: '#ffffff',
          fontSize: 44,
          fontFamily: 'sans-serif',
        }}
      >
        frame {frame} / 50
      </div>
    </div>
  );
};
