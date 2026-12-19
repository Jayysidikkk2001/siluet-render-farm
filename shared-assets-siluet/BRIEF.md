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

## Kamera, dunia hidup, skala (verdict 0 Paduka 2026-12-19 14.40 WIB: "kamera + latar ini pakai terus")
- **Bahasa kamera wajib jauh→dekat lalu dekat→jauh, bergantian per beat** (tes rig 10 detik v2):
  mulai jauh/wide tokoh kecil di lingkungan berlapis → kamera masuk terus menembus foreground
  (daun buram, bingkai jendela/pintu) + rack focus sampai dekat tokoh besar wajah/tangan terbaca
  → tracking parallax berlapis (far/mid/subject/fore bergerak beda kecepatan) sambil mendekat
  → frame-in-frame di beat kunci (menunjuk/melarang/reveal) → kamera keluar dekat→jauh
  pull-back reveal bangunan menyala + ruang kosong, berakhir lebar. Push-in pelan doang BUKAN
  bahasa kamera ini. Match transition + easing sinematik halus tetap berlaku.
- **Latar/objek bangunan siluet berlapis, bukan etalase/rak datar**: atap, dinding + samping
  kedalaman, tiang, papan nama, jendela/pintu cahaya amber skala meter, etalase/prop kecil
  proporsional di meja, bangku/karung/peti satu garis tanah. Lapisan wajib: foreground
  (daun/pagar buram) + midground tokoh + background (rumah/pohon/bulan/kabut). Objek kunci
  tidak mendominasi subjek; interior tidak separuh kosong.
- Benda hidup tiap scene: api lampu berdenyut/berayun, daun/rumput angin, kabut mengalir,
  air beriak, jemuran berkibar, asap naik, kunang-kunang, bayangan bergeser, benda ritual
  bereaksi di twist. Scene benda mati total = cacat.
- Skala meter nyata, diaudit piksel: dewasa ±1,6 m, anak ±1,2 m, pintu 2,05×0,9 m,
  jendela 1,2×0,95 m ambang 0,9 m, plafon 2,7 m, kendi 0,35 m, lampu minyak 0,25 m,
  pagar 1,1 m, pisang 3–5 m, aren 8–15 m. Pintu/jendela raksasa = cacat signifikan.

## Tempat/set/aset anti-template (Paduka 2026-12-19 14.41 WIB: "tempat aset studio jangan template")
- **Tempat/set tiap episode wajib unik dari ceritanya**: nama tempat, arsitektur (bentuk atap,
  bahan dinding, denah/komposisi ruang), objek ritual + benda khas tempat itu, komposisi shot.
  Dilarang memakai set jadi yang sama antar-episode — kamar yang sama, kebun yang sama, gang
  yang sama dengan hanya ganti tokoh/prop = template = cacat signifikan.
- **Studio/library menyediakan KOMPONEN, bukan set jadi template**: background library adalah
  bahan (bangunan, pohon, pagar, perabot, prop) yang dirakit/diatur per episode dari JSON
  (pilihan, posisi, skala meter, varian, cahaya, foreground), bukan panggung tetap berkomposisi
  terkunci yang tinggal ditempeli tokoh. Background berkomposisi tetap hanya boleh jadi titik
  awal bila hasil akhirnya terbukti beda nyata dari episode lain.
- Set/ruang yang terpaksa dipakai ulang (dalam episode sama atau antar-episode) wajib **≥3 dari
  5 berubah** — waktu, cahaya, skala shot, framing, staging — **plus ≥1 elemen unik episode**
  yang hanya masuk akal di cerita itu (objek ritual, papan nama tempat, arsitektur khas,
  perabot/pekerjaan khas tokoh). Berubahnya harus terbaca di frame render, bukan cuma di JSON.
- **Uji template visual wajib sebelum render/verdict**: tukar tempat/set/aset episode ini dengan
  episode lain — masih cocok/tidak janggal = gagal, buat ulang setnya. Bukti QC: sheet frame
  kunci episode ini berdampingan episode sebelumnya; penonton harus bisa membedakan tempatnya
  tanpa membaca judul/subtitle. Gagal uji ini = jangan render final, jangan minta verdict.
- Interior tiap rumah beda: perabot, dekor dinding, pintu/jendela, lantai mengikuti tokoh/
  pekerjaan/daerahnya; dilarang satu kamar generik (ranjang+foto+jam+sesaji yang sama) untuk
  semua rumah. Eksterior tiap tempat beda: siluet bangunan, vegetasi, pagar/gerbang, papan nama.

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
- **Bukti gerak kamera dari render**: frame berurutan tiap shot + persen tinggi frame tokoh
  awal/puncak/akhir (jauh ±16% → dekat ±45% → jauh lagi di tes v2) membuktikan jauh→dekat→jauh
  benar-benar bergerak. Pelajaran bug 2026-12-19: transform kamera lama `translate(x px y px)`
  tanpa koma = CSS tidak valid, browser membuang seluruh transform, kamera masuk/keluar/
  tracking selama ini tidak pernah bergerak walau kode mengklaimnya. Klaim kode soal kamera
  tidak sah; hanya frame render berurutan yang sah.
- Angka kode/still saja tidak sah. Cacat signifikan = jangan publish; perbaiki bagian itu,
  render ulang, cek lagi. Jangan klaim "dikunci". Render penuh/test di GitHub farm;
  lokal hanya skrip, preview kecil, still QC. `@remotion/effects` dilarang di farm.
- Verdict Paduka 1 naskah, 2 suara, 3 visual, 4 gerak, 5 audio, 6 durasi, 7 lain; 0 = boleh
  upload. Pujian lunak bukan persetujuan. Preview ringan beberapa MB untuk verdict.

## Karakter berspek + gerbang QC (audit Claude, diadopsi Paduka 2026-12-19; verdict 0 rig Laras/Pak Darma)
- **Satu sumber + spek meter**: tiap tokoh dibuat SEKALI di `shared-assets-siluet/src/characters/spec.ts`,
  semua scene/video/agent import dari library; dilarang gambar ulang tokoh. Spek per tokoh: tinggi (m),
  tinggi kepala, tebal badan, tinggi hem, ciri siluet. Ukuran px = meter × `PX_PER_M=269`, konstanta
  SAMA dengan prop. Skala selalu seragam x=y; jangan diregangkan agar muat frame — atur kamera
  (`cameraScale` JSON, bukan override tinggi; `scale` dilarang untuk tokoh berspek). Ubah spek =
  naikkan `spec.version` + kabari Paduka.
- **Spek v1 terkunci**: Laras 1,55 m (sanggul, anting, sinjang sebetis, bahu sempit, tegak),
  Pak Darma 1,68 m (kopiah, jenggot, sarung sebetis, bahu lebar, sedikit membungkuk).
  Dipakai di JSON lewat `"spec":"laras"|"pak-darma"` + `pose` preset + `x/xEnd` + `flip` + `cameraScale`.
  Tokoh lain BELUM berspek: tokoh baru wajib dibuatkan spek dulu (usulkan ke Paduka), jangan diam-diam
  pakai variant lama untuk tokoh bernama baru.
- **Rig, bukan gambar per pose**: komponen berbagian (kepala+penutup, leher, torso, lengan atas,
  lengan bawah+tangan, paha, betis, kaki, kain bawah) pivot+panjang tetap di SEMUA pose; pose = preset
  sudut rotasi, pose baru = preset baru bukan path baru. Kain bawah (sinjang/sarung) bagian sendiri
  mengikuti paha/lutut — hem bukan garis lurus ditempel. Menghadap kiri = flip komponen yang sama.
- **Siluet**: hitam pekat `#000`; identitas dari siluet (tinggi, bahu, postur, penutup kepala, profil
  wajah dahi/hidung/dagu). Profil wajah tiap tokoh BEDA, dilarang menyalin wajah tokoh lain lalu dibalik.
  Lengan/prop penting dipisah dari badan supaya pose terbaca saat hitam. Garis emas dibuat sekali di
  komponen; scene tidak boleh menambah/mengubahnya.
- **Tetap dipertahankan**: gaya Mendongak; jalan x→xEnd fase dari jarak tempuh, telapak menapak tidak
  meluncur; narasi+dialog sinkron.
- **Gerbang QC sebelum minta approve** (di atas QC 7 area): render still tiap pose berdampingan skala
  sama dengan prop + garis acuan 1 m/1,5 m/pintu 2,05 m; ukur dari HASIL RENDER (boleh render debug
  warna per bagian): tinggi+lebar kepala, tebal badan, panjang lengan/paha/betis, tinggi hem berdiri —
  selisih antar pose tokoh sama maks 3%, tinggi vs spek maks 3%; tes buta hitam penuh tanpa label harus
  bisa dibedakan; tata letak tanpa teks menimpa objek/terpotong, prop satu garis tanah; lampirkan bukti
  screenshot (turnaround + frame kunci tiap scene) dan tabel angka — **dilarang menulis "lolos QC"
  tanpa bukti ini**; pengecek harus MELIHAT gambar, idealnya sesi/agent lain bukan pembuat; gagal satu
  poin = perbaiki, ulangi QC. Aturan yang tak bisa dipenuhi dilaporkan beserta alasannya, jangan
  dilewati diam-diam.
