# Render Farm — JANGAN MENIMBA DI SUMUR TUA (Remotion)

Repo farm render untuk episode stok **JANGAN MENIMBA DI SUMUR TUA**
(standalone, TAMAT) — proyek Remotion + workflow GitHub Actions
(adaptasi dari panduan Boy, `~/workspace/render-farm-boy/`).

- Komposisi: `SumurTua`, 1080×1920, 30fps, **4653 frame (155,091 dtk)**
- Audio: `public/assets/mix.wav` (stereo 48 kHz, MD5
  `be9580e119366732e8c40db68706ee59`) — di-mux APA ADANYA di job
  combine, **TANPA loudnorm** (master audio sudah di-mix/master + QC).
- Cerita: Bagas menimba di sumur tua setelah magrib; timba naik
  sendiri, wajah di air memanggilnya turun; ia selamat dengan tiga
  perkara Mbah Wiryo — tapi yang di bawah sudah belajar menimba.

## Cara dispatch

```bash
gh workflow run render.yml --repo Jayysidikkk2001/siluet-render-farm \
  -f composition=SumurTua -f total_frames=4653 -f chunks=20 \
  -f first_frame=0 -f last_frame=-1 -f label=sumurtua-v1 \
  -f with_audio=true -f voice_file=public/assets/mix.wav
gh run watch <run-id> --repo Jayysidikkk2001/siluet-render-farm --exit-status
gh run download <run-id> --repo Jayysidikkk2001/siluet-render-farm -n final-sumurtua-v1
```

Tes audio dulu (WAJIB sebelum penuh): label `sumurtua-test150`,
chunks=1, first_frame=0, last_frame=149, with_audio=true — final 5 dtk
DENGAN audio; level harus mendekati mix asli (mean −17,3 dB),
BUKAN −14 LUFS.

## Aturan keras

- SELALU `--concurrency=1`; Chromium full Playwright + `--gl=swangle`.
- JANGAN 2 run penuh barengan di 1 akun; jangan download artifact ke `/tmp`.
- Toleransi cek durasi combine 0,5 dtk (±15 frame) — concat 20 chunk
  selalu meleset beberapa frame (drift batas chunk, bukan cacat).
- Artifact disimpan 7 hari — download segera setelah run hijau.
