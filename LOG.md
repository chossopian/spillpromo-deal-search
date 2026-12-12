# Log Proyek — Cari Deal SpillPromo (Merry Shipmas 2026, Open Build)

Log ini diisi dengan fakta saja. Jangan karang user, review, atau angka
pemakaian. Bagian yang masih kosong berarti belum terjadi.

## Launch link

- Demo lokal: `http://localhost:8080` (`./run.sh`)
- URL publik: `https://cari.spillpromo.id` (live sejak 12 Des 2026 malam, Dokploy VPS 2)
- Repo publik: `https://github.com/chossopian/spillpromo-deal-search`

## Apa yang berubah minggu ini

### v1 — 12 Des 2026 (demo lokal)
- Web pencari deal: kolom cari + filter budget + urutkan (diskon terbesar /
  harga termurah / harga termahal), kartu deal (foto, nama, harga coret,
  harga diskon, persen, link `/go`), state kosong, state error + tombol
  Coba Lagi, tombol Reset. Tanpa login, mobile-first.
- Data: snapshot 50 deal asli SpillPromo (`data/deals.json`,
  diambil 12 Des 2026 22:08 WIB dari `GET /api/deals?limit=50`).
  Label snapshot tampil jujur di UI.
- Tes offline: 14 tes, semua lolos (`node tests/test-search.js`).
- Event user counter disiapkan tapi MATI (`EVENTS_ENABLED = false`).

### v2 — 12 Des 2026 (malam, dari feedback tester pertama @ruizhe)
- Kartu deal tidak lagi mengulang judul + harga sebagai teks di bawah
  gambar: gambarnya adalah kartu deal hasil render SpillPromo yang
  SUDAH memuat toko, judul, harga, dan badge diskon di dalam gambar.
  Di bawah gambar kini hanya tampil kategori + tombol "Lihat Deal".
  Judul tetap ada sebagai `alt` gambar + heading tersembunyi (aksesibilitas).
- Label peringatan baru untuk diskon ekstrem (>= 90%): "Diskon ekstrem
  -N% — cek harga asli di toko sebelum beli." Angka harga/diskon asli
  tidak diubah. 9 dari 50 deal di snapshot kena label ini.
- Footer versi: v2. Tes offline: 16 tes, semua lolos.

## Feedback

### Diterima dari builder lain
- **@ruizhe, 12 Des 2026 22:39 WIB** (diuji di `https://cari.spillpromo.id`,
  tugas: cari "sunscreen" budget maks Rp200.000):
  - "Yes, smooth"
  - Bingung: tiap hasil tampil dua kali — kartu gambar lalu judul/harga
    yang sama sebagai teks di bawahnya, terlihat seperti render dobel.
    Juga -96% (Rp288k ke Rp12k) butuh sanity flag: harga asli beneran
    atau harga coret yang digelembungin?
  - Suka: data snapshot asli + timestamp + peringatan jujur harga bisa
    berubah; filter budget + urut diskon persis cara deal hunter mikir.

### Diberikan ke proyek builder lain
- Review 1: ApplyTrack (@skipperchen0224).
- Review 2: Quote Checker (@mobsuba) — UI bahasa Jepang, link Render
  sempat menolak koneksi lalu kebuka di tab baru.
- Status gerbang 12 Des 22:56 WIB: diberikan 2/2, diterima 1/2.

### Perubahan yang di-ship dari feedback
- **v2 (12 Des 2026 malam):** perbaikan kartu dobel + label diskon
  ekstrem, dari catatan @ruizhe di atas. Di-link ke catatan itu saat
  publish v2 di aplikasi Merry Shipmas ("Publish linked version").

## Pelajaran

- Gambar deal SpillPromo (`deal-images/cards/`) adalah kartu hasil
  render yang SUDAH memuat toko, judul, harga, dan badge diskon.
  Jangan render ulang info yang sama sebagai teks HTML di bawahnya —
  tester membacanya sebagai render dobel. Teks di bawah gambar hanya
  untuk info yang TIDAK ada di gambar (kategori) + peringatan.
- Diskon >= 90% butuh label peringatan yang terlihat, bukan
  menyembunyikan angkanya: user curiga harga coretnya digelembungin.
