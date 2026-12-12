# Cari Deal SpillPromo — Web Pencari Deal (Merry Shipmas 2026, Open Build)

Web publik sederhana: ketik nama produk dan budget maksimal, langsung ketemu
deal SpillPromo yang masih aktif, lengkap dengan kartu deal bergambar
(judul + harga sudah di dalam gambar), label peringatan untuk diskon ekstrem,
dan link beli `/go`. Tanpa login, mobile-first.

## v2 — 12 Des 2026 (dari feedback tester pertama @ruizhe)

- **What changed:** kartu deal tidak lagi mengulang judul dan harga sebagai
  teks di bawah gambar, dan diskon >= 90% kini tampil dengan label
  peringatan "Diskon ekstrem, cek harga asli di toko".
- **Why it is better:** hasil tidak lagi terlihat dobel, dan diskon yang
  kelihatan terlalu bagus langsung dapat konteks jujur tanpa angka aslinya
  diubah.

## Jalankan demo lokal (satu perintah)

```sh
./run.sh
```

Lalu buka **http://localhost:8080** di browser. Contoh sudah terisi
(`sunscreen`), tinggal ubah dan hasil langsung berubah. Tombol **Reset**
mengosongkan semua filter. Tidak ada build step, tidak ada akun, tidak ada
kredensial.

Tes offline:

```sh
node tests/test-search.js
```

## Data: asli, tapi snapshot (bukan feed live)

- `data/deals.json` berisi **50 deal asli SpillPromo** yang diambil dari
  `GET https://spillpromo.id/api/deals?limit=50` pada 12 Des 2026, 22:08 WIB,
  lewat helper yang sudah ada (kredensial tersimpan, tidak pernah ditulis ke
  repo ini). UI menampilkan waktu snapshotnya secara jujur di bawah judul.
- Endpoint `/api/deals` **wajib `x-api-key`** (dicek: tanpa key balasannya
  401). Karena itu browser tidak bisa memanggil API-nya langsung tanpa
  membocorkan key. v1 ini memakai snapshot; untuk versi live, yang dibutuhkan
  adalah proxy kecil di sisi server (key lewat env) atau refresh snapshot
  terjadwal. Lihat `scripts/fetch-deals.py` untuk memperbarui snapshot:
  `python3 scripts/fetch-deals.py --limit 50`.
- Tidak ada data yang dikarang: semua judul, harga, dan persen diskon di demo
  ini adalah deal beneran. Satu deal tanpa gambar memakai placeholder.

## Deploy ke Dokploy (cari.spillpromo.id)

Repo ini **publik** dengan nama `spillpromo-deal-search` di akun
`chossopian` (`https://github.com/chossopian/spillpromo-deal-search`)
— diperlukan Dokploy + bukti progres buat juri Merry Shipmas.
**Status 12 Des 2026 malam: repo sudah dibuat Cos, v1 sudah di-push dan
sudah live di `https://cari.spillpromo.id`** (deploy key baru + push
berhasil 22:22 WIB; Cos klik deploy di Dokploy).

Jenis aplikasi: **static** (HTML + JS + JSON). Tidak ada build step, tidak
ada env yang dibutuhkan, tidak ada kredensial di repo.

**Cara deploy di Dokploy — langkah klik Cos:**

1. **DNS dulu (Cloudflare, grey-cloud):** buat record A `cari` → IP VPS 2
   (`161.118.204.66`, verifikasi di dashboard Dokploy kalau ragu), mode
   **DNS only (awan abu-abu, jangan di-proxy dulu)**. Proxied record
   memutus ACME Traefik (Cloudflare mencegat `/.well-known/acme-challenge/`,
   403) sehingga sertifikat gagal terbit. Setelah sertifikat terbit dan
   situs bisa dibuka lewat HTTPS, baru boleh di-proxy.
2. **Dokploy → Create → Application.** Pilih **GitHub** sebagai provider,
   repo `chossopian/spillpromo-deal-search`, branch `main`.
3. **Build Type: Dockerfile** (file `Dockerfile` sudah ada di repo:
   `nginx:alpine`, menyajikan isi repo, port **80**). Tidak perlu isi
   build command, tidak perlu env.
4. **Domains:** isi `cari.spillpromo.id`. Pastikan port aplikasi **80**.
5. Klik **Deploy**. Tunggu sampai status Running dan sertifikat HTTPS
   terbit (cek dengan buka `https://cari.spillpromo.id`).
6. Kalau sudah bisa dibuka, ganti record Cloudflare ke **Proxied** (awan
   oranye) dan cek lagi situsnya tetap bisa dibuka.
7. Tempel link `https://cari.spillpromo.id` ke proyek di aplikasi
   Merry Shipmas (My Project → public link).

**Catatan:** Dokploy di VPS 2 berada di belakang Traefik; domain baru harus
dibuat dulu di Cloudflare (langkah 1) sebelum deploy, supaya Traefik bisa
menerbitkan sertifikat untuk domain itu.

## Refresh snapshot harian (rencana, belum aktif)

`scripts/refresh-snapshot.sh` — ambil ulang 50 deal terbaru + commit lokal.
**Tidak push otomatis, tidak ada cron.** Cara menjalankan manual:

```sh
bash scripts/refresh-snapshot.sh
git push origin main   # manual, setelah dicek
```

Mengaktifkan refresh harian (cron) adalah keputusan Cos.

## File

| File | Isi |
|---|---|
| `index.html` | Halaman utama (form cari, state kosong, state error) |
| `styles.css` | Gaya mobile-first |
| `app.js` | Wiring browser: muat data, render kartu, state kosong/error |
| `search.js` | Logika murni cari/filter/urut/format (dipakai browser + tes) |
| `data/deals.json` | Snapshot 50 deal asli + `fetched_at` |
| `scripts/fetch-deals.py` | Perbarui snapshot (tanpa kredensial di file) |
| `scripts/refresh-snapshot.sh` | Rencana refresh harian (manual, tanpa cron, tanpa auto-push) |
| `tests/test-search.js` | 16 tes offline (termasuk 2 tes label diskon ekstrem) |
| `Dockerfile` | Deploy Dokploy: nginx:alpine, port 80, tanpa build step |
| `run.sh` | Demo lokal satu perintah |
| `LOG.md` | Log kosong: launch link, perubahan, feedback, pelajaran |

## Event user counter (Connect your app)

Tempatnya sudah disiapkan di `app.js` (`EVENTS_ENABLED = false`,
fungsi `sendEvent()`). **Sengaja MATI** saat tes dan demo lokal; tidak ada
event yang dikirim ke mana pun. Untuk menghidupkan nanti, isi `sendEvent()`
dengan endpoint counter resmi dan ubah flagnya.

## Panduan 30 detik buat juri

1. Buka halaman, contoh `sunscreen` sudah terisi dan hasilnya langsung tampil.
2. Ganti kata kunci jadi `kalung`, hasil berubah. Isi budget `50000`, hanya
   deal di bawah Rp50.000 yang tersisa.
3. Ganti urutan jadi "Harga termurah", urutan kartu berubah.
4. Ketik kata ngawur, muncul state kosong dengan tombol reset.
5. Klik "Lihat Deal" di satu kartu, terbuka link `spillpromo.id/go/...`
   ke produk aslinya.

## Yang belum terverifikasi

- Perilaku saat gambar deal lambat/gagal dimuat (fallback placeholder ada di
  kode, belum diuji di browser; di headless Chrome gambar eksternal tidak
  ke-load sehingga yang terlihat hanya placeholder — di browser HP asli
  gambar ke-load normal, sesuai laporan tester @ruizhe).
- Gerbang Feedback 2/2/1: diberikan 2/2 (ApplyTrack, Quote Checker),
  diterima 1/2 (@ruizhe) per 12 Des 22:56 WIB; v2 ini adalah 1 perubahan
  yang di-link ke catatan @ruizhe (tombol "Publish linked version" di
  Inbox aplikasi Merry Shipmas).
