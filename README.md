# 4Wheel Rush 3D

Game balap rintangan kursi roda 3D untuk **PC** dan **HP / Tablet**, terinspirasi langsung dari **4Wheel Challenge** & *Stumble Guys*.

## Fitur Utama
- **Arena 1 Gaya 4Wheel Challenge (Skyward Plaza)**:
  - Lautan turquoise animasi dengan pulau pasir, pohon palem, bola pantai, 10 balon udara warna-warni, drone langit, dan langit sunset 3-warna.
  - Platform biru-kuning membulat tanpa sudut tajam (`ExtrudeGeometry`), pembatas hijau emerald, palang putar merah-putih, dan bola bumper membal interaktif.
- **5 Lintasan 3D Luas & Halus**:
  1. **Skyward Plaza** (Pemula) — Arena Pantai & Balon Udara ala 4Wheel Challenge.
  2. **Neon Factory Climb** (Menengah) — Zig-zag vertikal, kipas angin, es licin, lumpur, bandul ganda.
  3. **Summit Gauntlet** (Ekstrem) — Jembatan lebar, angin silang, menara sweeper & pendulum ganda.
  4. **Volcano Turbo Spire** (Chaos) — Revisi visual low-poly ala *Buggy Racing*: langit sunset 3-warna, lantai paving batu bertepi kuning-oranye, tiang obor `InstancedMesh`, batu basalt, siluet kawah, kristal amber, dan bayangan tegas.
  5. **Lava Caldera** (Ekstrem) — Platform basalt runtuh (*timed collapse*), kolam lava non-fatal, geyser periodik dengan peringatan, angin panas, dan bola magma parabola.
- **Karakter & Kursi Roda Toy 3D (Open-Source CC0)**: Menggunakan aset 3D `.glb` dari **Kenney (`kenney.nl`, lisensi CC0)** — termasuk model kursi roda 3D (`wheelchair`, `wheelchair-deluxe`, `wheelchair-power`), pembalap berkerangka tulang dinamis (`character-male`, `character-female`), kacamata balap, piala juara (`trophy`), gerbang start/finish, pembatas balap merah-putih, koin emas, kotak item, pohon palem pantai, batu kawah vulkanik, dan kristal amber. Lihat [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- **Level Bot AI (Santai / Normal / Pro)**: Pilih tingkat kesulitan bot di menu utama. Mengatur kecepatan bot, penghindaran rintangan (*hazard dodging*), kehalusan kemudi, pemakaian boost & item, serta pengali bonus koin (`0.8x` / `1.0x` / `1.35x`).
- **Efek Visual & Fisika Halus**: Dilengkapi *respawn invulnerability* (`1.25s` dengan kedip indikator), *impact hitstop*, *screen vignette flash* (`hit` / `respawn` / `boost`), cincin debu pendaratan (`emitLandingRing`), semburan awal boost (`playBoostStart`), kamera dinamis mengikuti kecepatan, serta bunyi benturan antar pembalap.
- **Kualitas Grafis 3-Tingkat & Mode Fullscreen HP**: Pilihan **Rendah / Seimbang / Tinggi** dengan batas `pixelRatio` & resolusi bayangan (`1024px` di HP, `2048px` di PC), pembersihan memori GPU saat ganti lintasan, penurunan partikel otomatis saat FPS turun, serta tombol Fullscreen (`⛶`) berindikator status aktif agar tidak terpotong bar browser di HP.
- **PWA Network-First (`sw.js`)**: Pembaruan game otomatis tersaji saat online di Vercel sekaligus tetap bisa dimainkan offline.
- **Pencahayaan ACES Filmic & 3-Point Rim Light**: Visual cerah berwarna jenuh dengan `AmbientLight`, `HemisphereLight`, dan `DirectionalLight` berbayangan bersih.
- **Stunt Combo & Ghost Racing + Delta Gap**: Kumpulkan Air Stunt beruntun untuk bonus koin & boost, serta lawan bayangan rekor terbaikmu lengkap dengan penunjuk jarak `Ghost: +/-m`.
- **Backend Vercel Leaderboard (`api/leaderboard.js`)**: Papan skor global Top 15 siap pakai di Vercel (dengan dukungan Vercel KV / Upstash Redis atau fallback in-memory).

## Kontrol
- **PC**: `WASD` / `Panah` (Kemudi & Gas), `Spasi` (Lompat), `Shift` (Wheelie Boost), `E` / `F` / `Klik Kiri` (Gunakan Item), `R` (Respawn), `Esc` (Jeda).
- **HP / Tablet**: Joystick sentuh di kiri + tombol `LOMPAT`, `BOOST`, `ITEM` di kanan, serta geser layar untuk memutar kamera.

## Cara Menjalankan & Deploy ke Vercel
1. **Lokal**: Buka [index.html](index.html) di browser atau jalankan `npx serve .` di folder project.
2. **Deploy FE + BE ke Vercel**: Push repo ke GitHub lalu import di **vercel.com** (Framework Preset: `Other`, Output Directory: `.`). Serverless API `/api/leaderboard` otomatis aktif.
