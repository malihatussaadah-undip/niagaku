# Niagaku

Web SaaS untuk UMKM Indonesia: isi data jualan, dapatkan **3 caption promosi siap tempel** (Instagram, WhatsApp, TikTok) dalam sekali generate.

Proyek ini dibuat dengan **Next.js 16 (App Router)** dan **JavaScript**. Caption dibuat oleh **Gemini API** yang dipanggil dari server (API key tidak pernah dikirim ke browser). Akun, kuota, riwayat, dan transaksi masih berupa **demo** yang disimpan di `localStorage`.

## Paket

| Paket | Harga | Kuota | Total caption |
| --- | --- | --- | --- |
| Gratis | Rp0 | 3 generate | 9 caption |
| UMKM | Rp15.000 sekali bayar | 30 generate | 90 caption |

Setiap 1 generate selalu menghasilkan 3 caption. Tidak ada langganan otomatis dan tidak ada testimoni palsu.

## Halaman

- `/` — landing page: hero, masalah & solusi, cara kerja, contoh hasil, fitur, harga, FAQ, footer
- `/harga` — detail paket, tabel perbandingan, cara pembayaran, FAQ harga
- `/masuk`, `/daftar` — login & registrasi demo (bisa pakai tombol **Masuk dengan akun demo**)
- `/dashboard` — form produk, hasil 3 caption, sisa kuota, riwayat
- `/pembayaran?paket=umkm` — ringkasan pesanan dan pembayaran QRIS
- `/transaksi` — daftar transaksi
- `/transaksi/[id]` — status transaksi + simulasi konfirmasi pembayaran

## Menjalankan

Prasyarat: **Node.js 20.9+** dan npm.

```bash
npm install
npm run dev
```

Buka <http://localhost:3000>.

Untuk build produksi:

```bash
npm run build
npm start
```

### Windows / PowerShell

Jika muncul error `npm.ps1 cannot be loaded because running scripts is disabled`, jalankan npm lewat `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

Alternatif lain, ubah kebijakan eksekusi PowerShell untuk pengguna saat ini:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## Environment

Caption membutuhkan kunci API Gemini. `.env.local` **sudah masuk `.gitignore`** dan tidak akan ikut ter-commit.

File `.env.local` sudah dibuat dengan isi awal:

```bash
GEMINI_API_KEY=
```

Isi dengan kunci dari <https://aistudio.google.com/apikey>:

```bash
GEMINI_API_KEY=kunci_rahasia_kamu
```

Lalu **hentikan dan jalankan ulang** `npm run dev` karena Next.js membaca environment saat server start.

Variabel opsional:

| Variabel | Default | Keterangan |
| --- | --- | --- |
| `GEMINI_MODEL` | `gemini-4-hydrogen` | Model Gemini yang dipakai. Berdasarkan dokumentasi resmi, `gemini-4-hydrogen` adalah model stabil terbaru yang mendukung structured text dan punya free tier. |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Dipakai untuk `robots.txt` dan `sitemap.xml`. |

Jika `.env.local` belum ada di komputer lain, salin dari contoh:

```bash
copy .env.example .env.local
```

> Jangan menaruh `GEMINI_API_KEY` di variabel `NEXT_PUBLIC_*` atau di komponen client. Kunci hanya dibaca di route handler server.

## Cara kerja caption

1. Form dashboard mengirim data produk ke `POST /api/generate` (route handler server).
2. Server memvalidasi input, menyusun prompt, lalu memanggil `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` dengan header `x-goog-api-key`.
3. Gemini diminta membalas tepat tiga bagian: Instagram, WhatsApp, dan TikTok.
4. Server mem-parsing balasan, memastikan ketiganya lengkap, lalu mengirim JSON `{ captions }` ke browser.
5. Kuota baru dipotong setelah ketiga caption berhasil diterima. Kalau gagal, kuota tidak berkurang.

Pesan kegagalan ditampilkan langsung di form, misalnya:

- **Kunci API tidak valid** → periksa `GEMINI_API_KEY` lalu restart server.
- **Kuota/batas Gemini tercapai (429)** → tunggu sebentar lalu coba lagi.
- **Koneksi/timeout** → periksa internet lalu ulangi.
- **Ditolak filter keamanan** → ubah sedikit deskripsi produk.
- **Format balasan tidak lengkap** → coba lagi; server tidak akan menyimpan hasil yang tidak lengkap.

## Akun demo & cara mencoba

1. Buka `/masuk`, klik **Masuk dengan akun demo** (atau daftar dengan email apa saja dan kata sandi minimal 6 karakter).
2. Di dashboard, isi nama produk, harga, keunggulan, target pembeli, dan gaya bahasa.
3. Klik **Buat 3 caption**. Gemini menulis caption, kuota berkurang 1, dan hasilnya muncul.
4. Buka **Top up kuota** → bayar dengan QRIS → **Buat pesanan & lanjut bayar**.
5. Di halaman status, klik **Simulasikan pembayaran (demo)**. Kuota 30 generate ditambahkan.
6. Cek ulang dashboard dan menu **Transaksi**.

> Kata sandi tidak disimpan di versi demo. Data akun, kuota, riwayat, dan transaksi disimpan di `localStorage` browser. Menghapus data situs akan mengembalikan semuanya ke kondisi awal.

## Struktur folder

```text
app/
  (marketing)/        landing page & harga
  (auth)/             masuk & daftar
  (app)/              dashboard, pembayaran, transaksi
  api/generate/       route handler server untuk memanggil Gemini
  globals.css         seluruh desain & responsif
  layout.js           metadata, html, body
components/           header, footer, form, kartu caption, pembayaran, dll.
lib/
  gemini.js           validasi input, prompt, panggilan Gemini, parsing hasil
  captions.js         daftar gaya bahasa + contoh caption statis untuk landing
  plans.js            data paket & format Rupiah
  store.js            sesi, kuota, riwayat, transaksi (localStorage)
  use-niagaku.js      hook sinkronisasi data demo
index.html            draf form awal — hanya acuan desain, tidak dipakai Next.js
```

## Mencari titik integrasi produksi

- **AI**: sudah memakai Gemini lewat `app/api/generate/route.js` dan `lib/gemini.js`. Untuk produksi, tambahkan rate limit / autentikasi di route handler supaya endpoint tidak bisa dipanggil bebas.
- **Auth & database**: ganti `lib/store.js` dengan database dan sesi server. Saat ini autentikasi hanya simulasi.
- **Pembayaran**: ganti alur di `lib/store.js` dan `components/PaymentClient.jsx` dengan payment gateway (mis. Midtrans/Xendit), lalu verifikasi lewat webhook di server.
- **Kuota**: pindahkan pengurangan kuota ke server agar tidak bisa dimodifikasi dari browser.
- **Env**: simpan kunci rahasia di `.env.local` (sudah di-ignore) dan variabel server di dashboard hosting.

## Catatan

Desain memakai palet dari draf `index.html`: biru `#2447d8`, navy `#14213d`, kuning `#ffd23f`, dan latar `#eef3ff`. Tampilan sudah diuji untuk lebar HP 390px tanpa overflow horizontal.

Semua nominal, nomor rekening, QR, dan transaksi di aplikasi ini adalah contoh untuk keperluan demo.
