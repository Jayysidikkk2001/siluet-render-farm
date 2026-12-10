# Siluet Render Farm — OJEK ONLINE: PENUMPANG YANG SUDAH MENINGGAL

Repo render farm publik (cara Boy: repo + workflow + `gh` CLI).
Isi saat ini: proyek Remotion episode **OJEK ONLINE: PENUMPANG YANG
SUDAH MENINGGAL** (standalone, TAMAT) — komposisi `OjekOnline`,
1080×1920, 30 fps, 4879 frame (162,628 dtk).

## Cara dispatch

Tab Actions > "Render kartun (Remotion)" > Run workflow, atau via `gh`:

```bash
# Tes audio 150 frame (WAJIB sebelum render penuh episode baru)
gh workflow run render.yml --repo Jayysidikkk2001/siluet-render-farm \
  -f composition=OjekOnline -f total_frames=4879 -f chunks=1 \
  -f first_frame=0 -f last_frame=149 -f label=ojek-audio150 \
  -f with_audio=true -f voice_file=public/assets/mix.wav

# Render penuh
gh workflow run render.yml --repo Jayysidikkk2001/siluet-render-farm \
  -f composition=OjekOnline -f total_frames=4879 -f chunks=20 \
  -f first_frame=0 -f last_frame=4878 -f label=ojek-full \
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
  Farm digilir dengan episode paralel (Pasar Tengah Malam) — cek
  `gh run list` sebelum dispatch render penuh.
- Artifact retensi 7 hari; download ke folder kerja biasa, JANGAN /tmp.

## Isi repo

- `src/` — proyek Remotion episode (Root/Video/sets/atmosphere/characters).
- `public/assets/mix.wav` — mix final episode (VO + SFX + backsound),
  MD5 `3c9b32109fdd2700b4ab2ac9dcc384d4`, 162,628 dtk, 48 kHz stereo.
- `.github/workflows/render.yml` — workflow render (adaptasi Boy,
  combine tanpa loudnorm, entry `src/index.tsx`).
- `remotion.config.ts` — jpeg + overwrite.

## Riwayat

- Tes farm 50 frame (TesFarm) — LOLOS 2026-12-10 07.40 WIB.
- Tes audio 150 frame (Tumbal) — LOLOS 2026-12-10 08.04 WIB.
- Episode Tumbal Proyek v4 — render farm, LOLOS.
- Episode Bersiul Kebun Teh — run 48456476198, LOLOS 2026-12-10.
- Episode Ojek Online: frame-check gate LULUS (log di proyek
  `remotion-ojek-online/out/framecheck-log.md`).
