# BRIEF MENDONGAK — SUMBER TUNGGAL GAYA CHANNEL (Paduka, 2026-12-18)

Patokan satu-satunya: episode **Jangan Mendongak** yang tayang. File ini mengalahkan
semua brief/skill/detail lama yang bertabrakan (arsip: `~/workspace/arsip-standar-lama-2026-12-18/`).
Referensi luar (Kelir Malam, Kepo Nalar, dll) hanya untuk teknik kamera + kelimpahan
aset hidup, TIDAK untuk gaya gambar, cerita, atau branding.

## Gambar
- Vertikal 9:16 layar penuh. Tanah/kaki tokoh di 82–85% tinggi frame, langit gelap besar di atas.
- Palet terkunci: langit radial cokelat-hitam `#45300e` (46%) → `#121022` → `#04060e` → `#02030a`;
  glow amber lembut di tengah, bulan sabit kecil `#f3e2b8`, vignette kuat, kabut berlapis.
- Dunia siluet menyeluruh: latar, rumah, pohon, objek = siluet biru-abu gelap berlapis
  (`#0d1126` dekat, lebih terang berkabut di jauh). Warna HANYA aksen cahaya: jendela/lampu
  amber `#ffca7a`, rim emas `rgba(255,214,130,.55)`, kunang-kunang, mata merah ancaman.
  Latar/objek berwarna penuh (dinding cokelat terang, daun hijau, sawah terang) = cacat konsep.
- Komposisi napas Mendongak: sedikit elemen besar terbaca + kabut; aset pendukung secukupnya
  sampai dunia terasa dihuni, bukan pasar malam penuh objek. Satu fokus per shot, subjek
  terpisah tegas dari latar (tidak hitam-di-hitam).

## Karakter
- Siluet **hitam legam** `#000000`, massa padat (torso pakaian lebar, bahu berisi, leher lebar
  menyatu, kepala proporsi manusia), profil, rim emas tipis hanya di tepi luar menghadap cahaya.
  Dilarang: boneka tali/lidi, sendi engsel terlihat, wajah pucat topeng, facial planes berwarna,
  aksen pakaian mencolok, detail kartun. Wajah terbaca dari bentuk profil + gerak kepala/badan.
- Tiap tokoh beda wajah/rambut/pakaian (parameter library, bukan komponen baru).
- **Kaki manusia tanpa kecuali**: lutut selalu ke depan arah hadap, telapak datar menapak,
  tumit naik hanya di akhir dorongan. IK tungkai turun hadap kanan: offset lutut `(uy,-ux)`.
- **Tangan manusia**: jari terbaca; memegang = jari melingkari gagang/tali + ibu jari mengunci,
  titik genggam tepat di benda; memanggil = jari terulur terbuka; bebas = jari rileks menekuk.
  Gumpalan ellipse tanpa jari = cacat signifikan.
- Gerak berbobot: fase jalan dari jarak tempuh, telapak menapak diam saat stance, bob torso
  sinkron, lengan ayun berlawanan, kain/hem follow-through, berhenti deselerasi + settle,
  menoleh berurutan kepala→bahu→lengan. Melayang/meluncur/boneka tali = cacat signifikan.

## Kamera, dunia hidup, skala
- Kamera keluar-masuk wajib di beat tepat: push-in lambat shot sabar; kamera masuk melewati
  foreground/frame-in-frame (jendela, pintu, daun buram); kamera keluar pull-back reveal;
  foreground parallax buram; rack focus; match transition; tracking. Halus easing sinematik.
- Benda hidup tiap scene: api lampu berdenyut/berayun, daun/rumput angin, kabut mengalir,
  air beriak, jemuran berkibar, asap naik, kunang-kunang, bayangan bergeser, benda ritual
  bereaksi di twist. Scene benda mati total = cacat.
- Skala meter nyata, diaudit piksel: dewasa ±1,6 m, anak ±1,2 m, pintu 2,05×0,9 m,
  jendela 1,2×0,95 m ambang 0,9 m, plafon 2,7 m, kendi 0,35 m, lampu minyak 0,25 m,
  pagar 1,1 m, pisang 3–5 m, aren 8–15 m. Pintu/jendela raksasa = cacat signifikan.

## Teks
- Font **Arial** semua. Judul kecil putih Arial 800 ls4 permanen atas-tengah; handle kecil
  redup kiri-atas; kartu judul pembuka emas Arial 900 + subjudul daerah putih ber-spasi.
- Subtitle Arial 800 ±52px putih di bawah **di atas scene** (bukan bidang hitam 65/35),
  label pembicara emas 32px ls4 (`NARATOR`; dialog krem `#FFC966`), bayangan teks hitam
  tebal, maks 2 baris, persis naskah, sinkron audio, terbaca tanpa suara.

## Cerita, suara, durasi
- Horor pamali/legenda lokal orisinal, standalone selesai dalam satu episode (tanpa Bagian 2).
  Hook baris 1 = larangan pamali ≤12 kata di 3 detik pertama; twist ditahan, payoff 10 detik
  terakhir. Genre flavour berganti tiap episode, tidak sama dua kali berurutan.
- Anti-template sejak naskah: tempat bernama berkarakter, latar/benda/pekerjaan khas tempat itu,
  dialog khas tokoh + dialek ringan, narasi sensorik spesifik, aset unik dari naskah. Uji
  template (ganti nama, masih masuk akal di episode lain = tulis ulang) + tes "karena" tiap
  perpindahan scene, tertulis sebelum storyboard. Tiap scene footage berubah; set ulang
  hanya bila ≥3 dari 5 (waktu, cahaya, skala shot, framing, staging) berubah. Malam bukan default.
- Suara terkunci: hook ElevenLabs Nilasari `[whispers softly]`, lalu 1–3 kata pertama
  `[speaking normally]`, lalu narator Sulafat normal. Credits hanya hook; hook tidak dipakai
  ulang antar-episode. Backsound ±−22 dB di bawah VO, jeda napas 0,6–1,1 dtk.
- Durasi target 120–170 dtk, cap keras 175 dtk; potong dari setup, bukan klimaks.

## Produksi — aturan library (Paduka, 2026-12-18 20.08 WIB)
- Satu project **`~/workspace/shared-assets-siluet/`** satu-satunya sumber rig/karakter/
  background/prop/fx/ui/kamera. Episode **wajib import** dari situ.
- **Dilarang bikin rig/komponen visual baru di dalam episode.** Butuh komponen baru →
  usulkan dulu ke Paduka, jangan diam-diam bikin.
- Episode berikutnya hanya boleh mengganti: **naskah JSON, audio, pilihan aset** dari library.
- Hasil library (sheet karakter + 3 background) ditunjukkan ke Paduka sebelum episode berikutnya.

## QC — gerbang sebelum verdict
- Self-QC 7 area pada file hasil render sebenarnya (bukan kode): karakter, gerak/anatomi,
  latar/cahaya/objek, frame rusak, kesinambungan, audio/subtitle/sinkron, teknis.
- Gerbang utama **objek, kaki, tangan**: klip bergerak + crop kaki diperbesar 10 frame
  berurutan satu siklus jalan + crop tangan tiap beat (memegang/memanggil/bebas) + tabel
  skala piksel + frame tiap shot dibandingkan gaya Mendongak + audio penuh didengar/ditranskrip.
- Angka kode/still saja tidak sah. Cacat signifikan = jangan publish; perbaiki bagian itu,
  render ulang, cek lagi. Jangan klaim "dikunci". Render penuh/test di GitHub farm;
  lokal hanya skrip, preview kecil, still QC. `@remotion/effects` dilarang di farm.
- Verdict Paduka 1 naskah, 2 suara, 3 visual, 4 gerak, 5 audio, 6 durasi, 7 lain; 0 = boleh
  upload. Pujian lunak bukan persetujuan. Preview ringan beberapa MB untuk verdict.
