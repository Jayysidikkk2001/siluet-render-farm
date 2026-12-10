# Siluet Render Farm — JANGAN BERSIUL DI KEBUN TEH

Repo render farm publik (cara Boy: repo + workflow + `gh` CLI).
Isi saat ini: proyek Remotion episode **JANGAN BERSIUL DI KEBUN TEH**
(standalone, TAMAT) — komposisi `BersiulKebunTeh`, 1080×1920, 30 fps,
4426 frame (147,527 dtk).

## Cara dispatch

Tab Actions > "Render kartun (Remotion)" > Run workflow, atau via `gh`:

```bash
# Tes audio 150 frame (WAJIB sebelum render penuh episode baru)
gh workflow run render.yml --repo Jayysidikkk2001/siluet-render-farm \
  -f composition=BersiulKebunTeh -f total_frames=4426 -f chunks=1 \
  -f first_frame=0 -f last_frame=149 -f label=bersiul-audio150 \
  -f with_audio=true -f voice_file=public/assets/mix.wav

# Render penuh
gh workflow run render.yml --repo Jayysidikkk2001/siluet-render-farm \
  -f composition=BersiulKebunTeh -f total_frames=4426 -f chunks=20 \
  -f first_frame=0 -f last_frame=4425 -f label=bersiul \
  -f with_audio=true -f voice_file=public/assets/mix.wav
```

## Aturan keras (warisan tes farm)

- SELALU `--concurrency=1` (concurrency 2 merusak frame jadi mosaik).
- Browser HARUS Chromium full (Playwright), BUKAN headless-shell Remotion.
- `--gl=swangle` di semua render.
- Job combine me-mux `public/assets/mix.wav` APA ADANYA (TANPA loudnorm —
  mix sudah di-mix/master + QC; loudnorm -14 LUFS Boy hanya untuk VO mentah).
- Mux pakai `-shortest` (audio dipotong mengikuti video).
- JANGAN dispatch 2 run penuh barengan di 1 akun (nama artifact bentrok).
- Artifact retensi 7 hari; download ke folder kerja biasa, JANGAN /tmp.

## Isi repo

- `src/` — proyek Remotion episode (Root/Video/sets/atmosphere/characters).
- `public/assets/mix.wav` — mix final episode (VO + SFX + backsound),
  MD5 `13f333beecb609f27b5f5a56c38da361`, 147,527 dtk, 48 kHz stereo.
- `.github/workflows/render.yml` — workflow render (adaptasi Boy,
  combine tanpa loudnorm, entry `src/index.tsx`).
- `remotion.config.ts` — jpeg + overwrite.

## Riwayat

- Tes farm 50 frame (TesFarm) — LOLOS 2026-12-10 07.40 WIB.
- Tes audio 150 frame (Tumbal) — LOLOS 2026-12-10 08.04 WIB.
- Episode Tumbal Proyek v4 (commit c1fc8c8) — diganti isi repo ke Bersiul.
- Episode Bersiul: frame-check gate LULUS (log di proyek
  `remotion-bersiul-kebun-teh/out/framecheck-log.md`).
