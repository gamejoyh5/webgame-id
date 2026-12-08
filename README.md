# WebGame ID

Portal game HTML5 berbahasa Indonesia di Netlify: https://webgame-id.netlify.app/

- Daftar game diambil saat build dari feed resmi GameMonetize (izin embed). Hanya URL `html5.gamemonetize.co(m)` yang diterima.
- Build: `node scripts/build.mjs` (Netlify menjalankan ini otomatis, output `dist/`).
- Uji lokal tanpa internet: `node scripts/build.mjs --fixture`.
- Jumlah game: env `FEED_PAGES` (default 6 × 100).
