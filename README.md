# Siluet Render Farm

Render farm GitHub Actions untuk channel **Siluet Malam Stories** — render video
Remotion (siluet horor 2D, 1080×1920, 30 fps) di runner GitHub, bukan di VM lokal.

Cara Boy: repo publik + workflow + `gh` CLI. Repo ini PUBLIK supaya Actions
minutes gratis unlimited (repo privat dibatasi 2.000 menit/bulan).

## Proyek saat ini

**Tumbal Proyek** — episode standalone TAMAT (komposisi `TumbalProyek`,
4794 frame, 159,879 dtk, master v4 ACC Paduka 2026-12-10).

- `src/` — komposisi Remotion (entry `src/index.tsx`)
- `public/assets/mix.wav` — mix audio episode yang sudah di-mix/master + QC
  (mean −17,3 dB, −15,78 LUFS). Workflow me-mux mix APA ADANYA, TANPA loudnorm.
- `.github/workflows/render.yml` — workflow render (dispatch manual saja)

## Cara pakai

```bash
gh workflow run render.yml --repo Jayysidikkk2001/siluet-render-farm \
  -f composition=TumbalProyek -f total_frames=4794 -f chunks=20 \
  -f first_frame=0 -f last_frame=4793 -f label=tumbal-v4 \
  -f with_audio=true -f voice_file=public/assets/mix.wav
gh run watch <run-id> --repo Jayysidikkk2001/siluet-render-farm --exit-status
gh run download <run-id> --repo Jayysidikkk2001/siluet-render-farm -n final-tumbal-v4
```

## Aturan keras

- Selalu `--concurrency=1` saat render (Remotion).
- Chromium Playwright full + `--gl=swangle`.
- Jangan 2 run penuh barengan di 1 akun.
- Jangan taruh rahasia/kredensial di repo ini — repo PUBLIK.
- Artifact disimpan 7 hari; kuota artifact 10 GB/akun.

## Riwayat tes

- Tes 50 frame (TesFarm): LOLOS 2026-12-10, run 48442004958, ±2 menit.
- Tes audio 150 frame (TumbalProyek + mix.wav): menyusul.
