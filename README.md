# 4Wheel Rush 3D

Game balap rintangan kursi roda 3D untuk **PC** dan **HP / Tablet**, terinspirasi langsung dari **4Wheel Challenge** & *Stumble Guys*.

## Fitur Utama
- **Arena 1 Gaya 4Wheel Challenge (Skyward Plaza)**:
  - Lautan turquoise animasi dengan pulau pasir, pohon palem, bola pantai, 10 balon udara warna-warni, drone langit, dan langit sunset 3-warna.
  - Platform biru-kuning membulat tanpa sudut tajam (`ExtrudeGeometry`), pembatas hijau emerald, palang putar merah-putih, dan bola bumper membal interaktif.
- **4 Lintasan 3D Luas & Halus**:
  1. **Skyward Plaza** (Pemula) — Arena Pantai & Balon Udara ala 4Wheel Challenge.
  2. **Neon Factory Climb** (Menengah) — Zig-zag vertikal, kipas angin, es licin, lumpur, bandul ganda.
  3. **Summit Gauntlet** (Ekstrem) — Jembatan lebar, angin silang, menara sweeper & pendulum ganda.
  4. **Volcano Turbo Spire** (Chaos) — Konveyor turbo, jembatan kaca berkedip, bandul ganda, tanjakan kawah.
- **Karakter & Kursi Roda Toy 3D**: Pembalap bergaya karakter toy membulat dengan beanie/topi/mahkota, pegangan dorong belakang kursi roda, 6 jari-jari roda LED menyala, dan aura boost.
- **Pencahayaan ACES Filmic & 3-Point Rim Light**: Visual cerah hidup dengan bayangan lembut `2048px`.
- **Stunt Combo & Ghost Racing + Delta Gap**: Kumpulkan Air Stunt beruntun untuk bonus koin & boost, serta lawan bayangan rekor terbaikmu lengkap dengan penunjuk jarak `Ghost: +/-m`.
- **Backend Vercel Leaderboard (`api/leaderboard.js`)**: Papan skor global Top 15 siap pakai di Vercel (dengan dukungan Vercel KV / Upstash Redis atau fallback in-memory).

## Kontrol
- **PC**: `WASD` / `Panah` (Kemudi & Gas), `Spasi` (Lompat), `Shift` (Wheelie Boost), `E` / `F` / `Klik Kiri` (Gunakan Item), `R` (Respawn), `Esc` (Jeda).
- **HP / Tablet**: Joystick sentuh di kiri + tombol `LOMPAT`, `BOOST`, `ITEM` di kanan, serta geser layar untuk memutar kamera.

## Cara Menjalankan & Deploy ke Vercel
1. **Lokal**: Buka [index.html](index.html) di browser atau jalankan `npx serve .` di folder project.
2. **Deploy FE + BE ke Vercel**: Push repo ke GitHub lalu import di **vercel.com** (Framework Preset: `Other`, Output Directory: `.`). Serverless API `/api/leaderboard` otomatis aktif.
