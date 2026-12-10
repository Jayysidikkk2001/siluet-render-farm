# Render Farm — OJEK ONLINE v2 REVISI TOTAL (Remotion)

Repo farm render untuk episode stok **OJEK ONLINE: PENUMPANG YANG SUDAH MENINGGAL**
(REVISI TOTAL v2) — proyek Remotion + workflow GitHub Actions
(adaptasi dari panduan Boy, `~/workspace/render-farm-boy/`).

- Komposisi: `OjekOnline`, 1080×1920, 30fps, **4879 frame (162,633 dtk)**
- Audio: `public/assets/mix.wav` (stereo 48 kHz, MD5
  `3c9b32109fdd2700b4ab2ac9dcc384d4`) — di-mux APA ADANYA di job
  combine, **TANPA loudnorm** (master audio sudah di-mix/master + QC).
- Cerita: Raka (ojol) antar Ratna (kebaya, sanggul) ke Jalan Kenanga 27;
  kakinya tak pernah menyentuh tanah; ia sudah meninggal seminggu lalu.
  Raka kembalikan helm + uang pas + selesaikan orderan — orderan yang
  sama berdering lagi untuk pengemudi berikutnya.
- REVISI TOTAL v2 (Paduka 2026-12-10 12.15 WIB: "revisi semuanya masih
  cacat produksi"): ~45 cacat v1 diperbaiki — kaki Ratna melayang di
  semua momen, helm tunggal di tangan, pintu terlihat + menutup sesudah
  Ratna masuk, close-up spion + Pakde, jalan jongkok S6, pagi buta.

## Cara dispatch

```bash
gh workflow run render.yml --repo Jayysidikkk2001/siluet-render-farm \
  -f composition=OjekOnline -f total_frames=4879 -f chunks=20 \
  -f first_frame=0 -f last_frame=-1 -f label=ojek-v2 \
  -f with_audio=true -f voice_file=public/assets/mix.wav
gh run watch <run-id> --repo Jayysidikkk2001/siluet-render-farm --exit-status
gh run download <run-id> --repo Jayysidikkk2001/siluet-render-farm -n final-ojek-v2
```

Tes audio dulu (WAJIB sebelum penuh): label `ojek-v2-test150`,
chunks=1, first_frame=0, last_frame=149, with_audio=true — final 5 dtk
DENGAN audio; level harus mendekati mix asli (mean −17,3 dB),
BUKAN −14 LUFS.

## Aturan keras

- SELALU `--concurrency=1`; Chromium full Playwright + `--gl=swangle`.
- JANGAN 2 run penuh barengan di 1 akun; jangan download artifact ke `/tmp`.
- Toleransi cek durasi combine 0,5 dtk (±15 frame) — concat 20 chunk
  selalu meleset beberapa frame (drift batas chunk, bukan cacat).
- Artifact disimpan 7 hari — download segera setelah run hijau.
