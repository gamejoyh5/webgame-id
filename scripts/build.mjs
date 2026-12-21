// Generator situs statis WebGame ID.
// Mengambil daftar game dari feed resmi GameMonetize (izin embed), lalu membuat halaman HTML statis di /dist.
// Jalankan: node scripts/build.mjs            (ambil feed online)
//           node scripts/build.mjs --fixture  (pakai fixtures/sample.json untuk uji lokal)
import fs from 'node:fs';
import path from 'node:path';

const SITE = {
  name: 'WebGame ID',
  url: (process.env.SITE_URL || 'https://webgame-id.netlify.app').replace(/\/$/, ''),
  tagline: 'Main game online gratis langsung di browser',
  pages: Number(process.env.FEED_PAGES || 6), // 6 x 100 = 600 game
};
const OUT = path.resolve('dist');
const useFixture = process.argv.includes('--fixture');

// Nama kategori GameMonetize -> label Indonesia
const CAT_ID = {
  'Action': 'Aksi', 'Adventure': 'Petualangan', 'Arcade': 'Arcade', 'Puzzle': 'Puzzle', 'Racing': 'Balap',
  'Shooting': 'Tembak-tembakan', 'Sports': 'Olahraga', 'Hypercasual': 'Kasual', 'Girls': 'Dandan & Fashion',
  'Stickman': 'Stickman', 'Clicker': 'Clicker', 'Multiplayer': 'Multiplayer', 'Cooking': 'Memasak',
  '3D': '3D', 'Soccer': 'Sepak Bola', 'Boys': 'Anak Laki-laki', 'Zombie': 'Zombie', 'Bejeweled': 'Match 3',
  'Simulation': 'Simulasi', 'Strategy': 'Strategi', 'Io': '.io', '.IO': '.io', 'Kids': 'Anak-anak',
  'Driving': 'Mengemudi', 'Car': 'Mobil', 'Idle': 'Idle', 'Running': 'Lari', '2 Player': '2 Pemain',
  'Fighting': 'Pertarungan', 'Board': 'Papan', 'Cards': 'Kartu', 'Educational': 'Edukasi', 'Music': 'Musik',
};
const catLabel = (c) => CAT_ID[c] || c;
const catSlug = (c) => slugify(catLabel(c));
const MIN_CAT_INDEX = 6; // kategori dengan game lebih sedikit tidak diindeks (halaman tipis)

// Deskripsi singkat per kategori (bahasa Indonesia) untuk halaman kategori dan teks game.
const CAT_TEXT = {
  'Racing': ['adu cepat di lintasan', 'Kuasai tikungan, pakai nitro di jalan lurus, dan kejar waktu terbaik.'],
  'Driving': ['mengemudi kendaraan', 'Kendalikan kecepatan dan perhatikan rintangan di jalan.'],
  'Car': ['mobil dan balapan', 'Atur kecepatan dan cari jalur paling efisien.'],
  'Puzzle': ['mengasah otak lewat teka-teki', 'Pikirkan langkah sebelum bergerak; banyak level bisa diselesaikan dengan lebih dari satu cara.'],
  'Action': ['aksi cepat dan seru', 'Perhatikan pola gerak musuh dan manfaatkan setiap power-up.'],
  'Shooting': ['tembak-tembakan', 'Bidik dengan tenang, isi ulang di saat aman, dan cari posisi berlindung.'],
  'Arcade': ['arcade klasik yang mudah dimainkan', 'Kejar skor tertinggi dan pelajari pola permainannya.'],
  'Hypercasual': ['kasual yang cocok untuk main sebentar', 'Satu sesi hanya butuh beberapa menit, pas untuk mengisi waktu luang.'],
  'Adventure': ['petualangan menjelajahi dunia game', 'Jelajahi setiap sudut peta untuk menemukan item tersembunyi.'],
  'Sports': ['olahraga', 'Atur waktu dan tenaga dengan tepat untuk mengalahkan lawan.'],
  'Soccer': ['sepak bola', 'Atur umpan dan waktu tendangan untuk mencetak gol.'],
  'Girls': ['dandan, fashion, dan kreativitas', 'Padukan warna dan aksesori sesuai seleramu.'],
  'Cooking': ['memasak dan mengelola dapur', 'Layani pelanggan dengan cepat dan urutkan pesanan dengan rapi.'],
  'Stickman': ['stickman', 'Gerakannya sederhana, tapi butuh ketepatan waktu.'],
  'Clicker': ['clicker dan idle', 'Investasikan hasil klik ke upgrade agar penghasilan bertambah otomatis.'],
  'Idle': ['idle', 'Upgrade yang tepat membuat progres berjalan meski kamu tidak sedang bermain aktif.'],
  'Multiplayer': ['bermain bersama pemain lain', 'Kerja sama dan strategi sering lebih penting daripada kecepatan.'],
  '3D': ['dengan grafis 3D', 'Gunakan kamera dengan baik untuk melihat situasi di sekitarmu.'],
  'Zombie': ['bertahan dari serangan zombie', 'Jaga jarak, hemat amunisi, dan kenali tipe zombie yang lebih kuat.'],
  'Simulation': ['simulasi', 'Pelajari sistemnya pelan-pelan; keputusan kecil berpengaruh pada hasil akhir.'],
  'Strategy': ['strategi', 'Rencanakan sumber daya dan susunan unit sebelum menyerang.'],
  'Bejeweled': ['mencocokkan tiga', 'Cari kombinasi di bagian bawah papan untuk memicu reaksi berantai.'],
  'Kids': ['ramah anak', 'Permainannya sederhana dan cocok dimainkan bersama keluarga.'],
  'Boys': ['aksi dan tantangan', 'Ulangi level untuk mendapatkan skor dan bintang terbaik.'],
};
const catText = (c) => CAT_TEXT[c] || ['seru', 'Pelajari kontrolnya di level awal, lalu tingkatkan skormu.'];
const hashStr = (s) => [...String(s)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const pick = (arr, key) => arr[hashStr(key) % arr.length];

const TAG_ID = { '1 player': '1 pemain', '2 player': '2 pemain', 'multiplayer': 'multiplayer', '3d': '3D', '2d': '2D', 'mobile': 'bisa di HP', 'kids': 'ramah anak', 'puzzle': 'puzzle', 'racing': 'balap', 'driving': 'mengemudi', 'shooting': 'tembak-tembakan', 'action': 'aksi', 'arcade': 'arcade', 'adventure': 'petualangan', 'sports': 'olahraga', 'casual': 'kasual', 'skill': 'ketangkasan', 'physics': 'fisika', 'cooking': 'memasak', 'zombie': 'zombie', 'car': 'mobil', 'cars': 'mobil', 'simulator': 'simulator', 'simulation': 'simulasi', 'strategy': 'strategi', 'match 3': 'match 3', 'clicker': 'clicker', 'idle': 'idle', 'stickman': 'stickman', 'soccer': 'sepak bola', 'football': 'sepak bola', 'basketball': 'basket', 'animal': 'hewan', 'animals': 'hewan', 'endless': 'tanpa akhir', 'runner': 'lari', 'running': 'lari', 'fighting': 'pertarungan', 'horror': 'horor', 'escape': 'kabur', 'drift': 'drift', 'parking': 'parkir', 'bike': 'motor', 'motorbike': 'motor', 'truck': 'truk', 'bus': 'bus', 'dress up': 'dandan', 'makeover': 'makeover', 'coloring': 'mewarnai', 'educational': 'edukasi', 'math': 'matematika', 'word': 'kata', 'cards': 'kartu', 'board': 'papan', 'shooter': 'penembak', 'sniper': 'sniper', 'war': 'perang', 'tank': 'tank', 'plane': 'pesawat', 'space': 'luar angkasa', 'battle': 'pertempuran', 'jump': 'lompat', 'platform': 'platform', 'platformer': 'platformer', 'pixel': 'piksel', 'retro': 'retro', 'christmas': 'Natal', 'halloween': 'Halloween', 'hyper casual': 'kasual', 'ball': 'bola', 'merge': 'gabung', 'tower defense': 'tower defense', 'survival': 'bertahan hidup', 'rpg': 'RPG', 'building': 'membangun', 'farm': 'pertanian', 'city': 'kota', 'robot': 'robot', 'dinosaur': 'dinosaurus' };
const tagsId = (tags) => [...new Set(tags.map((x) => TAG_ID[x.toLowerCase()]).filter(Boolean))].slice(0, 6);

// Terjemahkan petunjuk kontrol umum (bahasa Inggris dari feed) ke daftar bahasa Indonesia.
function controlsId(how) {
  const s = ' ' + String(how || '').toLowerCase() + ' ';
  const out = [];
  if (/\bwasd\b/.test(s) && /arrow/.test(s)) out.push('WASD atau tombol panah: bergerak/mengemudi');
  else if (/\bwasd\b/.test(s)) out.push('WASD: bergerak');
  else if (/arrow/.test(s)) out.push('Tombol panah: bergerak');
  if (/mouse/.test(s) && /aim/.test(s)) out.push('Mouse: membidik');
  else if (/mouse/.test(s)) out.push('Mouse: mengarahkan dan memilih');
  if (/click|\blmb\b/.test(s)) out.push('Klik kiri: aksi utama');
  if (/\bspace\b|spacebar/.test(s)) out.push('Spasi: aksi khusus (misalnya lompat atau rem)');
  if (/\bshift\b/.test(s)) out.push('Shift: lari atau boost');
  if (/\besc\b|pause/.test(s)) out.push('Esc atau P: jeda');
  if (/touch|\btap\b|swipe|drag|mobile/.test(s)) out.push('HP: sentuh, tahan, atau geser layar');
  if (/gamepad|controller/.test(s)) out.push('Mendukung gamepad');
  return out;
}

function idText(g) {
  if (g.own) return { intro: g.intro, tip: g.tip, controls: g.controls };
  const label = catLabel(g.cat).toLowerCase();
  const [theme, tip] = catText(g.cat);
  const tg = tagsId(g.tags).filter((x) => x.toLowerCase() !== label);
  const open = pick([
    `${g.title} adalah game ${label} bertema ${theme} yang bisa kamu mainkan gratis langsung di browser.`,
    `Di ${g.title}, kamu bisa menikmati permainan ${theme} tanpa perlu mengunduh aplikasi apa pun.`,
    `${g.title} termasuk game kategori ${catLabel(g.cat)} dengan permainan ${theme}, dan bisa dimainkan gratis di HP maupun PC.`,
  ], g.id);
  const mid = tg.length ? pick([
    `Game ini memiliki ciri ${tg.join(', ')}.`,
    `Ciri khasnya: ${tg.join(', ')}.`,
    `Label game ini antara lain ${tg.join(', ')}.`,
  ], g.id + 'm') : '';
  const close = pick([
    'Tekan tombol Main sekarang, tunggu game selesai dimuat, lalu ikuti petunjuk di layar.',
    'Cukup tekan Main sekarang; game berjalan di dalam halaman ini tanpa install.',
    'Untuk pengalaman terbaik di HP, gunakan mode layar penuh dan putar layar bila perlu.',
  ], g.id + 'c');
  return { intro: [open, mid, close].filter(Boolean).join(' '), tip, controls: controlsId(g.how) };
}

function fitTitle(name) {
  for (const x of [`${name} – Main Gratis | ${SITE.name}`, `${name} | ${SITE.name}`, `${name} – Main Gratis`]) if (x.length <= 60) return x;
  return clip(name, 60);
}

const esc = (s = '') => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'game';
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };

async function loadGames() {
  if (useFixture) return JSON.parse(fs.readFileSync('fixtures/sample.json', 'utf8'));
  const all = [];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let p = 1; p <= SITE.pages; p++) {
    let arr = null;
    for (let attempt = 1; attempt <= 4 && arr === null; attempt++) {
      const res = await fetch(`https://gamemonetize.com/feed.php?format=0&num=100&page=${p}`);
      if (res.ok) { arr = await res.json(); break; }
      console.warn(`Feed halaman ${p}: HTTP ${res.status}, coba lagi (${attempt}/4)…`);
      await sleep(res.status === 429 ? 4000 * attempt : 1500);
    }
    if (arr === null) {
      if (all.length >= 100) { console.warn(`Feed halaman ${p} gagal, lanjut dengan ${all.length} game yang sudah ada.`); break; }
      throw new Error(`Feed GameMonetize gagal (halaman ${p}).`);
    }
    if (!Array.isArray(arr) || !arr.length) break;
    all.push(...arr);
    await sleep(1200); // jeda agar tidak kena rate limit
  }
  return all;
}

// Game buatan sendiri (data/own-games.json) – teks bahasa Indonesia ditulis manual, tidak lewat feed.
const OWN_HOSTS = /^https:\/\/(gamehihi\.com|messycat\.balaenastudio\.com|webgame-id\.netlify\.app|gamejoyh5\.github\.io|game\.play-level-devil\.com|jukir\.studios\.ai\.id|simulator\.jentiskitchen\.id|taploka\.io|warkopsimulator\.pages\.dev|[a-z0-9-]+\.phuongdev\.workers\.dev)\//;
function loadOwnGames() {
  const file = 'data/own-games.json';
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8')).filter((g) => g && g.title && OWN_HOSTS.test(g.url || '')).map((g) => ({
    own: true, id: String(g.id), slug: g.slug || slugify(g.title), title: String(g.title).trim(), desc: '', how: '',
    url: g.url, cat: g.category || 'Puzzle', tags: g.tags || [], thumb: g.thumb, w: Number(g.width) || 800, h: Number(g.height) || 600,
    developer: g.developer || '', external: g.external === true, intro: g.intro, tip: g.tip, controls: g.controls || [], metaDesc: g.metaDesc || '',
  }));
}

function normalize(raw, taken = []) {
  const seen = new Set(taken);
  const games = [];
  for (const g of raw) {
    if (!g || !g.url || !g.title || !/^https:\/\/html5\.gamemonetize\.(co|com)\//.test(g.url)) continue; // hanya embed resmi
    let slug = slugify(g.title);
    if (seen.has(slug)) slug = `${slug}-${g.id}`;
    seen.add(slug);
    games.push({
      id: String(g.id), slug, title: String(g.title).trim(),
      desc: String(g.description || '').trim(), how: String(g.instructions || '').trim(),
      url: g.url, cat: String(g.category || 'Arcade').trim(), tags: String(g.tags || '').split(',').map((t) => t.trim()).filter(Boolean).slice(0, 8),
      thumb: String(g.thumb || '').replace(/^http:/, 'https:'), w: Number(g.width) || 800, h: Number(g.height) || 600,
    });
  }
  return games;
}

const CSS = `:root{--bg:#f3f5f8;--card:#fff;--ink:#1d2433;--muted:#5d6678;--top:#1f2333;--acc:#ff5a1f;--line:#e3e7ee}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
a{color:inherit}img{display:block;max-width:100%}
.top{background:var(--top);color:#fff;position:sticky;top:0;z-index:5}
.top .in{max-width:1180px;margin:auto;display:flex;align-items:center;gap:18px;padding:10px 16px}
.logo{font-weight:900;letter-spacing:.5px;text-decoration:none;line-height:1}.logo b{color:var(--acc);font-size:20px}.logo small{display:block;font-size:10px;color:#9fb0d0;letter-spacing:2px}
.menu{display:flex;gap:16px;margin-left:auto}.menu a{text-decoration:none;font-weight:600;font-size:14px;color:#e7ebf5}.menu a:hover{color:#fff}
.search{display:flex}.search input{width:230px;border:0;border-radius:6px 0 0 6px;padding:8px 10px;font-size:14px}.search button{border:0;background:#5b6278;color:#fff;border-radius:0 6px 6px 0;padding:0 12px;cursor:pointer}
.cats{background:#fff;border-bottom:1px solid var(--line)}.cats .in{max-width:1180px;margin:auto;display:flex;gap:8px;padding:10px 16px;overflow-x:auto;scrollbar-width:none}
.cats a{flex:none;text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:5px 13px;font-size:14px;background:#fff}.cats a:hover,.cats a.on{border-color:var(--acc);color:var(--acc)}
main{max-width:1180px;margin:auto;padding:18px 16px 40px}
h1{font-size:clamp(22px,3.4vw,34px);text-align:center;font-weight:600;margin:10px 0 20px;line-height:1.25}
.sec{margin:22px 0}.sec h2{font-size:16px;text-transform:uppercase;letter-spacing:.5px;border-bottom:1px solid var(--line);padding-bottom:6px;margin:0 0 14px;display:flex;justify-content:space-between}.sec h2 a{font-size:13px;text-transform:none;color:var(--acc);text-decoration:none}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:12px}
.g{text-decoration:none;background:var(--card);border-radius:10px;overflow:hidden;box-shadow:0 1px 3px #0002;transition:transform .15s}.g:hover{transform:translateY(-3px)}
.g img{aspect-ratio:4/3;object-fit:cover;width:100%;height:auto;background:#dfe3ea}.g span{display:block;font-size:12.5px;font-weight:600;padding:6px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.art{background:var(--card);border-radius:12px;padding:20px 24px;margin-top:28px;box-shadow:0 1px 3px #0001}.art h2{font-size:21px;margin:18px 0 6px}.art h3{font-size:17px;margin:14px 0 4px}.art p,.art li{color:var(--muted)}
.crumb{font-size:13px;color:var(--muted);margin-bottom:10px}.crumb a{text-decoration:none;color:var(--acc)}
.play{background:#000;border-radius:12px;overflow:hidden;position:relative}
.play .cover{position:relative;aspect-ratio:16/9;display:grid;place-items:center;background:#111;cursor:pointer;text-decoration:none}
.play .cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.72);transition:filter .2s}.play .cover:hover img{filter:brightness(.6)}
.pbtn{position:relative;display:inline-flex;align-items:center;gap:8px;border:0;border-radius:10px;background:var(--acc);color:#fff;font-weight:800;font-size:19px;padding:14px 32px;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.4);transition:transform .15s,filter .15s}.pbtn svg{width:18px;height:18px;fill:#fff}.play .cover:hover .pbtn,.pbtn:focus-visible{transform:scale(1.06);filter:brightness(1.08)}@media(max-width:600px){.pbtn{font-size:16px;padding:11px 24px}.pbtn svg{width:15px;height:15px}}
.btn{display:inline-block;border:0;border-radius:10px;background:var(--acc);color:#fff;font-weight:800;font-size:17px;padding:12px 28px;cursor:pointer;text-decoration:none}
.play iframe{display:block;width:100%;aspect-ratio:16/9;max-height:calc(100vh - 110px);border:0;background:#000}
.play .wait{position:absolute;left:0;right:0;top:40%;text-align:center;color:#cfd8ec;font-size:14px;pointer-events:none}
.bar{display:flex;gap:10px;justify-content:space-between;align-items:center;padding:10px 12px;background:var(--top);color:#fff;font-size:14px}.bar button{background:#3a4057;color:#fff;border:0;border-radius:6px;padding:6px 12px;cursor:pointer}
.tags a{display:inline-block;font-size:12.5px;background:#eef1f6;border-radius:999px;padding:3px 10px;margin:0 4px 6px 0;text-decoration:none}
footer{background:var(--top);color:#9fb0d0;font-size:13px}footer .in{max-width:1180px;margin:auto;padding:22px 16px;display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between}footer a{color:#cfd8ec;text-decoration:none;margin-right:14px}
#results:empty{display:none}
@media(max-width:760px){.menu{display:none}.search{margin-left:auto}.search input{width:140px}.grid{grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:9px}.art{padding:16px}}`;

function layout({ title, desc, canon, body, cats, activeCat = '', ld = null, robots = 'index,follow', ogImage }) {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="google-site-verification" content="_CAIJ62bXBug2PxYAN9xIKWwb_PAzFs5GofkeVYhkFs">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE.url}${canon}">
<meta name="robots" content="${robots}"><meta name="theme-color" content="#1f2333">
<meta property="og:type" content="website"><meta property="og:site_name" content="${SITE.name}"><meta property="og:locale" content="id_ID">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE.url}${canon}">
${ogImage ? `<meta property="og:image" content="${esc(ogImage)}"><meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="manifest" href="/manifest.webmanifest">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
<style>${CSS}</style></head><body>
<header class="top"><div class="in"><a class="logo" href="/"><b>WEBGAME</b><small>ID · GAME ONLINE</small></a>
<nav class="menu"><a href="/rekomendasi/">👍 Rekomendasi</a><a href="/terbaru/">⭐ Terbaru</a><a href="/pilihan/">🏆 Pilihan</a></nav>
<form class="search" action="/cari/" role="search"><input name="q" type="search" placeholder="Cari game…" aria-label="Cari game"><button aria-label="Cari">🔍</button></form></div></header>
<nav class="cats" aria-label="Kategori"><div class="in">${cats.map((c) => `<a href="/kategori/${c.slug}/"${c.slug === activeCat ? ' class="on"' : ''}>${esc(c.label)}</a>`).join('')}</div></nav>
<main>${body}</main>
<footer><div class="in"><div><a href="/tentang/">Tentang</a><a href="/privasi/">Privasi</a><a href="/sitemap.xml">Sitemap</a></div><div>© ${new Date().getFullYear()} ${SITE.name}. Game disediakan oleh GameMonetize dan pengembang masing-masing.</div></div></footer>
</body></html>`;
}

const card = (g) => `<a class="g" href="/game/${g.slug}/" title="${esc(g.title)}"><img src="${esc(g.thumb)}" alt="${esc(g.title)}" width="512" height="384" loading="lazy" decoding="async"><span>${esc(g.title)}</span></a>`;
const grid = (list) => `<div class="grid">${list.map(card).join('')}</div>`;

function write(rel, html) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function homeArticle(total, cats) {
  const top = cats.slice(0, 6).map((c) => `<a href="/kategori/${c.slug}/">${esc(c.label)}</a>`).join(', ');
  return `<article class="art"><h2>Main game online gratis di WebGame ID</h2>
<p><strong>WebGame ID</strong> adalah kumpulan ${total}+ game HTML5 yang bisa langsung dimainkan di browser HP maupun PC, tanpa unduh dan tanpa install. Cukup buka halaman game, tekan tombol main, dan game langsung berjalan.</p>
<h3>Banyak pilihan kategori</h3><p>Game dikelompokkan per kategori supaya mudah dicari, misalnya ${top}. Gunakan kolom pencarian di atas untuk menemukan game favoritmu dengan cepat.</p>
<h3>Game resmi dan aman</h3><p>Sebagian besar game di situs ini dimuat langsung dari GameMonetize, penyedia game HTML5 yang memberi izin embed resmi kepada situs mitra, ditambah beberapa game buatan pengembang kami sendiri. Setiap halaman game mencantumkan cara bermain, kategori, dan tag agar kamu tahu apa yang akan dimainkan.</p>
<h3>Bisa dimainkan di HP</h3><p>Sebagian besar game mendukung layar sentuh. Untuk pengalaman terbaik di HP, putar layar ke mode lanskap dan gunakan tombol layar penuh pada halaman game.</p></article>`;
}

function gameArticle(g) {
  const x = idText(g);
  const ctrl = x.controls.length ? `<h3>Kontrol</h3><ul>${x.controls.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : `<h3>Kontrol</h3><p>Kontrol dijelaskan di layar awal game. Di HP, umumnya cukup sentuh atau geser layar.</p>`;
  const orig = (g.desc || g.how) ? `<details style="margin-top:12px"><summary>Deskripsi asli dari pengembang (bahasa Inggris)</summary><div lang="en">${g.desc ? `<p>${esc(g.desc)}</p>` : ''}${g.how ? `<p><strong>Instructions:</strong> ${esc(g.how)}</p>` : ''}</div></details>` : '';
  return `<article class="art"><h2>Tentang ${esc(g.title)}</h2><p>${esc(x.intro)}</p>${ctrl}
<h3>Tips</h3><p>${esc(x.tip)}</p>
<h3>Info game</h3><ul><li>Kategori: <a href="/kategori/${catSlug(g.cat)}/">${esc(catLabel(g.cat))}</a></li><li>Platform: browser HP dan PC (HTML5)</li><li>Harga: gratis</li><li>${g.own ? `Pengembang: ${esc(g.developer)}` : 'Penyedia: GameMonetize'}</li></ul>${orig}
${g.tags.length ? `<div class="tags">${g.tags.map((t) => `<a href="/cari/?q=${encodeURIComponent(t)}" rel="nofollow">#${esc(t)}</a>`).join('')}</div>` : ''}</article>`;
}

function gamePage(g, related, cats) {
  const x = idText(g);
  const desc = g.metaDesc ? clip(g.metaDesc, 155) : clip(`Main ${g.title} gratis di browser HP & PC tanpa unduh. Game ${catLabel(g.cat).toLowerCase()} ${catText(g.cat)[0]}. ${x.tip}`, 155);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'VideoGame', name: g.title, url: `${SITE.url}/game/${g.slug}/`, image: g.thumb, description: clip(x.intro, 300), genre: catLabel(g.cat), gamePlatform: ['Web browser'], applicationCategory: 'Game', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR' } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE.url}/` },
      { '@type': 'ListItem', position: 2, name: catLabel(g.cat), item: `${SITE.url}/kategori/${catSlug(g.cat)}/` },
      { '@type': 'ListItem', position: 3, name: g.title, item: `${SITE.url}/game/${g.slug}/` }] }] };
  const body = `<div class="crumb"><a href="/">Beranda</a> › <a href="/kategori/${catSlug(g.cat)}/">${esc(catLabel(g.cat))}</a> › ${esc(g.title)}</div>
<h1 style="text-align:left;margin:0 0 12px">${esc(g.title)}</h1>
${g.external ? `<div class="play" id="play"><a class="cover" href="${esc(g.url)}" target="_blank" rel="noopener"><img src="${esc(g.thumb)}" alt="${esc(g.title)}" width="1280" height="720" fetchpriority="high"><span class="pbtn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17a1 1 0 0 0 1.5.86l14-8.5a1 1 0 0 0 0-1.72l-14-8.5A1 1 0 0 0 6 3.5z"/></svg>Main sekarang</span></a>
<div class="bar"><span>Game dibuka di tab baru (situs resmi pengembang)</span></div></div>` : `<div class="play" id="play"><div class="cover"><img src="${esc(g.thumb)}" alt="${esc(g.title)}" width="1280" height="720" fetchpriority="high"><button class="pbtn" id="start" ><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17a1 1 0 0 0 1.5.86l14-8.5a1 1 0 0 0 0-1.72l-14-8.5A1 1 0 0 0 6 3.5z"/></svg>Main sekarang</button></div>
<div class="bar"><span>${esc(g.title)}</span><button id="fs">⛶ Layar penuh</button></div></div>`}
<section class="sec"><h2>Game serupa <a href="/kategori/${catSlug(g.cat)}/">Lihat semua</a></h2>${grid(related)}</section>
${gameArticle(g)}
${g.external ? '' : `<script>(function(){var u=${JSON.stringify(g.url)},p=document.getElementById('play');p.querySelector('.cover').onclick=function(){var c=p.querySelector('.cover'),f=document.createElement('iframe');f.src=u;f.title=${JSON.stringify(g.title)};f.allow='autoplay; fullscreen; gamepad';f.setAttribute('allowfullscreen','');f.loading='eager';f.style.aspectRatio=${JSON.stringify(g.w+'/'+g.h)};var w=document.createElement('div');w.className='wait';w.textContent='Memuat game… game besar bisa butuh 10–30 detik. Jika macet, klik di area game.';c.replaceWith(f);p.insertBefore(w,p.firstChild);f.addEventListener('load',function(){setTimeout(function(){w.remove()},1500)});p.scrollIntoView({behavior:'smooth',block:'start'});};document.getElementById('fs').onclick=function(){var e=p.querySelector('iframe')||p;(e.requestFullscreen||e.webkitRequestFullscreen||function(){}).call(e);};})();</script>`}`;
  return layout({ title: fitTitle(g.title), desc, canon: `/game/${g.slug}/`, body, cats, activeCat: catSlug(g.cat), ld, ogImage: g.thumb });
}

function listPage({ title, h1, desc, canon, list, cats, activeCat, intro, robots }) {
  const body = `<div class="crumb"><a href="/">Beranda</a> › ${esc(h1)}</div><h1>${esc(h1)}</h1>${intro ? `<p style="text-align:center;color:var(--muted);margin-top:-8px">${esc(intro)}</p>` : ''}${grid(list)}`;
  return layout({ title, desc, canon, body, cats, activeCat, robots });
}

async function main() {
  const own = loadOwnGames();
  const games = [...own, ...normalize(await loadGames(), own.map((g) => g.slug))];
  if (games.length < 3) throw new Error(`Terlalu sedikit game (${games.length}); build dihentikan agar situs tidak kosong.`);
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.cpSync('static', OUT, { recursive: true });

  // kategori, diurutkan menurut jumlah game
  const byCat = new Map();
  for (const g of games) { const s = catSlug(g.cat); if (!byCat.has(s)) byCat.set(s, { slug: s, label: catLabel(g.cat), raw: g.cat, list: [] }); byCat.get(s).list.push(g); }
  const cats = [...byCat.values()].sort((a, b) => b.list.length - a.list.length);

  // urutan: feed = terbaru; "trending" & "pilihan" dipilih deterministik agar stabil antar-build
  const latest = games;
  const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const trending = [...games].sort((a, b) => hash(a.id + 't') - hash(b.id + 't')); // urutan acak tetap, BUKAN data popularitas
  const picks = cats.flatMap((c) => c.list.slice(0, 3));

  const homeLd = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', name: SITE.name, url: `${SITE.url}/`, inLanguage: 'id-ID', potentialAction: { '@type': 'SearchAction', target: `${SITE.url}/cari/?q={q}`, 'query-input': 'required name=q' } }] };
  write('index.html', layout({
    title: `${SITE.name} – Main Game Online Gratis di Browser HP & PC`,
    desc: `Main ${games.length}+ game online gratis langsung di browser HP dan PC tanpa unduh: aksi, balap, puzzle, memasak, olahraga, dan banyak lagi di ${SITE.name}.`,
    canon: '/', cats, ld: homeLd,
    body: `<h1>WebGame ID — Main Game Online Gratis Langsung di Browser</h1>
<section class="sec"><h2>✸ Game terbaru <a href="/terbaru/">Lihat semua</a></h2>${grid(latest.slice(0, 24))}</section>
<section class="sec"><h2>🏆 Game pilihan <a href="/pilihan/">Lihat semua</a></h2>${grid(picks.slice(0, 16))}</section>
<section class="sec"><h2>👍 Rekomendasi untukmu <a href="/rekomendasi/">Lihat semua</a></h2>${grid(trending.slice(0, 24))}</section>
${homeArticle(games.length, cats)}`,
  }));

  write('terbaru/index.html', listPage({ title: `Game Terbaru – ${SITE.name}`, h1: 'Game Terbaru', desc: `Daftar game HTML5 terbaru yang bisa dimainkan gratis di browser HP dan PC di ${SITE.name}.`, canon: '/terbaru/', list: latest.slice(0, 120), cats }));
  write('rekomendasi/index.html', listPage({ title: `Rekomendasi Game – ${SITE.name}`, h1: 'Rekomendasi Game', desc: `Rekomendasi game online gratis dari berbagai kategori yang bisa langsung dimainkan di browser HP dan PC di ${SITE.name}.`, canon: '/rekomendasi/', list: trending.slice(0, 120), cats }));
  write('pilihan/index.html', listPage({ title: `Game Pilihan – ${SITE.name}`, h1: 'Game Pilihan', desc: `Game pilihan dari tiap kategori di ${SITE.name}: aksi, balap, puzzle, dan lainnya, gratis di browser.`, canon: '/pilihan/', list: picks.slice(0, 120), cats }));

  for (const c of cats) {
    write(`kategori/${c.slug}/index.html`, listPage({
      title: `Game ${c.label} Online Gratis – ${SITE.name}`, h1: `Game ${c.label}`,
      desc: `Main ${c.list.length} game ${c.label.toLowerCase()} online gratis di browser HP dan PC, tanpa unduh, di ${SITE.name}.`,
      canon: `/kategori/${c.slug}/`, list: c.list, cats, activeCat: c.slug,
      intro: `${c.list.length} game ${c.label.toLowerCase()} bertema ${catText(c.raw)[0]} yang bisa langsung dimainkan gratis. ${catText(c.raw)[1]}`,
      robots: c.list.length < MIN_CAT_INDEX ? 'noindex,follow' : 'index,follow',
    }));
  }

  for (const g of games) {
    const pool = byCat.get(catSlug(g.cat)).list.filter((x) => x !== g);
    const related = (pool.length >= 12 ? pool : pool.concat(trending.filter((x) => x !== g && !pool.includes(x)))).slice(0, 12);
    write(`game/${g.slug}/index.html`, gamePage(g, related, cats));
  }

  // pencarian (client-side, data kecil)
  write('search.json', JSON.stringify(games.map((g) => [g.slug, g.title, g.thumb, catLabel(g.cat), g.tags.join(' ')])));
  write('cari/index.html', layout({
    title: `Cari Game – ${SITE.name}`, desc: `Cari game online gratis di ${SITE.name}.`, canon: '/cari/', cats, robots: 'noindex,follow',
    body: `<h1 id="ttl">Cari game</h1><div class="grid" id="results"></div><p id="none" style="display:none;text-align:center;color:var(--muted)">Game tidak ditemukan. Coba kata lain.</p>
<script>(async function(){var q=(new URLSearchParams(location.search).get('q')||'').trim(),t=document.getElementById('ttl');document.querySelector('.search input').value=q;if(!q)return;t.textContent='Hasil pencarian: '+q;var d=await (await fetch('/search.json')).json(),k=q.toLowerCase(),r=d.filter(function(x){return (x[1]+' '+x[3]+' '+x[4]).toLowerCase().indexOf(k)>-1}).slice(0,120),el=document.getElementById('results');if(!r.length){document.getElementById('none').style.display='block';return}el.innerHTML=r.map(function(x){var a=document.createElement('a');a.className='g';a.href='/game/'+x[0]+'/';var i=document.createElement('img');i.src=x[2];i.alt=x[1];i.loading='lazy';var s=document.createElement('span');s.textContent=x[1];a.append(i,s);return a.outerHTML}).join('')})();</script>`,
  }));

  const simple = (slug, h, html, d) => write(`${slug}/index.html`, layout({ title: `${h} – ${SITE.name}`, desc: d, canon: `/${slug}/`, cats, body: `<article class="art"><h1 style="text-align:left">${h}</h1>${html}</article>` }));
  simple('tentang', 'Tentang WebGame ID', `<p>${SITE.name} adalah situs kumpulan game HTML5 gratis berbahasa Indonesia. Game dimuat dari GameMonetize, penyedia game HTML5 yang memberikan izin embed kepada situs mitra. Hak cipta tiap game tetap milik pengembangnya masing-masing.</p><p>Jika kamu pemilik game dan ingin game dihapus dari situs ini, hubungi GameMonetize atau kirim permintaan melalui halaman game di GameMonetize.</p>`, `Tentang ${SITE.name}: situs kumpulan game HTML5 gratis berbahasa Indonesia yang bisa dimainkan langsung di browser HP dan PC.`);
  simple('privasi', 'Kebijakan Privasi', `<p>${SITE.name} tidak meminta pendaftaran dan tidak menyimpan data pribadi pengunjung. Game yang dimuat dari GameMonetize dapat menampilkan iklan dan menggunakan cookie sesuai kebijakan GameMonetize dan mitra iklannya.</p>`, `Kebijakan privasi ${SITE.name}: kami tidak meminta pendaftaran, dan game dari GameMonetize dapat memakai cookie serta iklan.`);

  write('404.html', layout({ title: `Halaman tidak ditemukan – ${SITE.name}`, desc: 'Halaman tidak ditemukan.', canon: '/404.html', cats, robots: 'noindex', body: `<h1>Halaman tidak ditemukan</h1><p style="text-align:center"><a class="btn" href="/">Kembali ke beranda</a></p>${grid(trending.slice(0, 12))}` }));

  const today = new Date().toISOString().slice(0, 10);
  const urls = ['/', '/terbaru/', '/rekomendasi/', '/pilihan/', '/tentang/', '/privasi/', ...cats.filter((c) => c.list.length >= MIN_CAT_INDEX).map((c) => `/kategori/${c.slug}/`), ...games.map((g) => `/game/${g.slug}/`)];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE.url}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  const redir = ['/trending/ /rekomendasi/ 301', '/trending/* /rekomendasi/ 301'];
  for (const c of cats) { const old = slugify(c.raw); if (old !== c.slug) redir.push(`/kategori/${old}/ /kategori/${c.slug}/ 301`); }
  write('_redirects', redir.join('\n') + '\n');
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

  console.log(`OK: ${games.length} game, ${cats.length} kategori, ${urls.length} URL di sitemap.`);
}

main().catch((e) => { console.error('BUILD GAGAL:', e.message); process.exit(1); });
