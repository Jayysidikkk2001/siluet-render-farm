# siluet-render-farm — PASAR YANG BUKA TENGAH MALAM

Render farm GitHub Actions untuk channel **Siluet Malam Stories** (horor siluet 2D,
vertikal 9:16). Repo ini PUBLIK — jangan taruh rahasia apa pun di sini.

Isi saat ini: proyek Remotion episode **PASAR YANG BUKA TENGAH MALAM**
(standalone, TAMAT) — komposisi `PasarTengahMalam`, 1080×1920, 30 fps,
4996 frame (166,542 dtk). Cerita: Bagas menulis namanya di buku penjual pasar
gaib Lawu, pulang tanpa nama — ibunya bertanya "Cari siapa, Nak?".

## Cara dispatch

Tab Actions > "Render kartun (Remotion)" > Run workflow, atau via `gh`:

```bash
# Tes audio 150 frame (WAJIB sebelum render penuh episode baru)
gh workflow run render.yml --repo Jayysidikkk2001/siluet-render-farm \
  -f composition=PasarTengahMalam -f total_frames=4996 -f chunks=1 \
  -f first_frame=0 -f last_frame=149 -f label=pasar-audio150 \
  -f with_audio=true -f voice_file=public/assets/mix.wav

# Render penuh
gh workflow run render.yml --repo Jayysidikkk2001/siluet-render-farm \
  -f composition=PasarTengahMalam -f total_frames=4996 -f chunks=20 \
  -f first_frame=0 -f last_frame=4995 -f label=pasar \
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
  Farm digilir dengan episode paralel (Ojek Online) — cek
  `gh run list` sebelum dispatch render penuh.
- Artifact retensi 7 hari; download ke folder kerja biasa, JANGAN /tmp.

## Isi repo

- `src/` — proyek Remotion episode (Root/Video/sets/atmosphere/characters).
- `public/assets/mix.wav` — mix final episode (VO + SFX + backsound),
  MD5 `5ce59084c66ac554f042b038ea3fe9c8`, 166,542 dtk, 48 kHz stereo.
- `.github/workflows/render.yml` — workflow render (adaptasi Boy,
  combine tanpa loudnorm, entry `src/index.tsx`).
- `remotion.config.ts` — jpeg + overwrite.

## Riwayat

- Tes farm 50 frame (TesFarm) — LOLOS 2026-12-10 07.40 WIB.
- Tes audio 150 frame (Tumbal) — LOLOS 2026-12-10 08.04 WIB.
- Episode Tumbal Proyek v4 — render farm, LOLOS.
- Episode Bersiul Kebun Teh — run 48456476198, LOLOS 2026-12-10.
- Episode Ojek Online — run penuh 48466900568 GAGAL (17 mnt, 2026-12-10);
  penyebab belum diselidiki (bukan tugas repo ini).
