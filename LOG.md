# Log Proyek — Cari Deal SpillPromo (Merry Shipmas 2026, Open Build)

Log ini diisi dengan fakta saja. Jangan karang user, review, atau angka
pemakaian. Bagian yang masih kosong berarti belum terjadi.

## Launch link

- Demo lokal: `http://localhost:8080` (`./run.sh`)
- URL publik: _(belum ada — deploy menunggu keputusan Cos)_
- Repo publik: _(belum ada)_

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

## Feedback

### Diterima dari builder lain
_(belum ada)_

### Diberikan ke proyek builder lain
_(belum ada — target: 2 catatan, tes min 45 detik tiap proyek)_

### Perubahan yang di-ship dari feedback
_(belum ada — target: 1 perubahan)_

## Pelajaran

_(belum ada)_
