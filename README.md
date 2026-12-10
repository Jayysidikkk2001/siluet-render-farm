# siluet-render-farm — TES

Repo ini adalah repo tes render farm Siluet Malam Stories.

Isinya proyek Remotion MINIMAL untuk membuktikan render via GitHub
Actions jalan: satu komposisi `TesFarm` (50 frame, 1080x1920, 30fps,
tanpa audio, tanpa aset binary) — siluet hitam berjalan + teks "TES FARM".

Cara menjalankan tes:
1. Buka tab **Actions** di repo ini.
2. Pilih workflow **Render video**.
3. Klik **Run workflow** → **Run workflow**.
4. Tunggu sampai selesai, lalu unduh artifact **test.mp4**.

Setelah tes ini lolos, repo ini akan dipakai untuk render episode
Remotion penuh (3 jalur paralel seperti farm Lux).
