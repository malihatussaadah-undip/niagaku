# Niagaku

Web SaaS untuk UMKM Indonesia: isi data jualan, dapatkan **3 caption promosi siap tempel** (Instagram, WhatsApp, TikTok) dalam sekali generate.

Proyek ini dibuat dengan **Next.js 16 (App Router)** dan **JavaScript**.

- Caption dibuat oleh **Gemini API** yang dipanggil dari server.
- Login, kuota, riwayat, dan transaksi memakai **Supabase**.
- Kunci API tidak pernah dikirim ke browser.
- Kuota dan transaksi **tidak bisa diubah dari browser**; RLS aktif dan semua perubahan dilakukan server.

## Paket

| Paket | Harga | Kuota | Total caption |
| --- | --- | --- | --- |
| Gratis | Rp0 | 3 generate | 9 caption |
| UMKM | Rp15.000 sekali bayar | 30 generate | 90 caption |

Setiap 1 generate selalu menghasilkan 3 caption. Tidak ada langganan otomatis dan tidak ada testimoni palsu.

## Halaman

- `/` — landing page: hero, masalah & solusi, cara kerja, contoh hasil, fitur, harga, FAQ, footer
- `/harga` — detail paket, tabel perbandingan, cara pembayaran, FAQ harga
- `/masuk`, `/daftar` — login & registrasi email lewat Supabase Auth
- `/dashboard` — form produk, hasil 3 caption, sisa kuota, riwayat dari database
- `/pembayaran?paket=umkm` — ringkasan pesanan dan pembayaran QRIS
- `/transaksi` — daftar transaksi dari database
- `/transaksi/[id]` — status transaksi + konfirmasi pembayaran simulasi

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

## 1. Siapkan Supabase

Project Supabase yang dipakai:

```text
https://vjqttmbcsmfuegaklptm.supabase.co
```

### Jalankan file SQL

1. Buka **Supabase Dashboard → SQL Editor → New query**.
2. Salin seluruh isi [`supabase/schema.sql`](supabase/schema.sql) ke editor.
3. Klik **Run**.
4. Pastikan tidak ada error. File ini membuat:
   - tabel `profiles`, `captions`, dan `transactions`;
   - trigger profil otomatis untuk setiap user baru dengan kuota awal **3**;
   - RLS + policy baca milik sendiri;
   - fungsi server untuk mengurangi/mengembalikan kuota dan melunasi transaksi;
   - `GRANT` eksplisit untuk `authenticated` dan `service_role`.

> Opsi **“Grant API access to new tables automatically”** tidak diperlukan. Semua izin ditulis eksplisit di file SQL.

### Aktifkan login email

1. Buka **Authentication → Providers → Email**.
2. Pastikan provider **Email** aktif.
3. Untuk pengembangan lokal, cara termudah: matikan **Confirm email** agar user langsung masuk setelah daftar.
4. Jika **Confirm email** tetap aktif, buka **Authentication → URL Configuration** lalu isi:
   - **Site URL**: `http://localhost:3000`
   - **Redirect URLs**: `http://localhost:3000/auth/callback`

   Untuk produksi, tambahkan juga URL domain aslimu, misalnya `https://domainmu.com/auth/callback`.

## 2. Isi environment

`.env.local` **sudah masuk `.gitignore`** dan tidak akan ikut ter-commit. File ini sudah dibuat dan berisi URL project, kunci Gemini, serta variabel Supabase yang masih kosong.

Ambil kunci di **Supabase Dashboard → Project Settings → API**:

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL` (sudah terisi)
- **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY`

Contoh isi `.env.local`:

```bash
GEMINI_API_KEY=kunci_gemini_kamu
NEXT_PUBLIC_SUPABASE_URL=https://vjqttmbcsmfuegaklptm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=anon_public_key_kamu
SUPABASE_SERVICE_ROLE_KEY=service_role_key_kamu
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **Penting:** `SUPABASE_SERVICE_ROLE_KEY` melewati RLS. Simpan hanya di server. Jangan pernah memberi prefix `NEXT_PUBLIC_`, jangan menaruhnya di komponen client, dan jangan commit nilainya.

Setelah mengubah `.env.local`, **hentikan dan jalankan ulang** `npm run dev` karena Next.js membaca environment saat server start.

Variabel opsional:

| Variabel | Default | Keterangan |
| --- | --- | --- |
| `GEMINI_MODEL` | `gemini-4-hydrogen` | Model Gemini. Berdasarkan dokumentasi resmi, `gemini-4-hydrogen` adalah model stabil terbaru yang mendukung structured text dan punya free tier. |
| `NEXT_PUBLIC_APP_URL` | origin request | Dipakai untuk tautan konfirmasi email, `robots.txt`, dan `sitemap.xml`. |

Jika `.env.local` belum ada di komputer lain, salin dari contoh:

```powershell
copy .env.example .env.local
```

## 3. Coba aplikasinya

1. Buka `/daftar`, isi nama, email, dan kata sandi minimal 6 karakter.
2. Jika konfirmasi email aktif, buka tautan di email lalu masuk. Jika dimatikan, langsung masuk ke dashboard.
3. Di dashboard, isi nama produk, harga, keunggulan, target pembeli, dan gaya bahasa.
4. Klik **Buat 3 caption**. Server memeriksa dan mengurangi kuota, memanggil Gemini, lalu menyimpan hasil ke tabel `captions`.
5. Buka **Top up kuota** → **Buat pesanan & lanjut bayar**.
6. Di halaman status, klik **Konfirmasi pembayaran (simulasi)**. Kuota 30 generate ditambahkan lewat fungsi database, bukan dari browser.
7. Cek ulang dashboard dan menu **Transaksi**.

Catatan: pembayaran QRIS masih **simulasi**. Tidak ada uang sungguhan yang ditagih.

## Cara kerja dan keamanan

### Login

- Login dan registrasi memakai **Supabase Auth** dengan email + kata sandi.
- Sesi disimpan sebagai cookie lewat `@supabase/ssr` dan diperbarui di `proxy.js`.
- Tidak ada lagi akun demo atau data akun di `localStorage`.

### Kuota

1. `POST /api/generate` memeriksa sesi user di server.
2. Kuota dikurangi **atomik** lewat fungsi `kurangi_kuota()` di database.
3. Jika Gemini gagal, kuota dikembalikan lewat `kembalikan_kuota()`.
4. Caption hanya disimpan setelah Gemini berhasil dan kuota berhasil dipotong.
5. Browser tidak punya izin `UPDATE` ke tabel `profiles`, jadi kuota tidak bisa diubah dari DevTools.

### Riwayat

- Setiap hasil generate disimpan di tabel `captions` milik user.
- Dashboard membaca riwayat lewat `GET /api/account`.
- RLS memastikan user hanya bisa membaca barisnya sendiri.

### Transaksi

- Pesanan dibuat server lewat `POST /api/transactions`.
- Harga dan jumlah kuota diambil dari paket di server, bukan dari body request.
- Konfirmasi simulasi memanggil `POST /api/transactions/[id]/pay`, yang menjalankan fungsi database `bayar_transaksi()`.
- Fungsi memakai row lock dan idempoten: transaksi yang sudah lunas tidak menambah kuota dua kali.
- Browser hanya punya izin `SELECT` ke tabel `transactions`.

### RLS dan GRANT

File SQL:

- mengaktifkan RLS pada `profiles`, `captions`, dan `transactions`;
- hanya memberi policy `SELECT` untuk baris milik user yang login;
- mencabut izin tulis dari `anon` dan `authenticated`;
- memberi `service_role` akses penuh untuk operasi server;
- memberi `authenticated` hanya `SELECT` yang diperlukan;
- mencabut `EXECUTE` fungsi kuota/transaksi dari `public`, `anon`, dan `authenticated`, lalu memberikannya hanya ke `service_role`.

## Pesan kegagalan

Pesan ditampilkan langsung di form atau halaman transaksi, misalnya:

- **Supabase belum dikonfigurasi** → isi tiga variabel Supabase di `.env.local` lalu restart server.
- **Gagal membaca data akun** → pastikan `supabase/schema.sql` sudah dijalankan.
- **Kunci API Gemini tidak valid** → periksa `GEMINI_API_KEY` lalu restart server.
- **Kuota/batas Gemini tercapai (429)** → tunggu sebentar lalu coba lagi.
- **Koneksi/timeout** → periksa internet lalu ulangi.
- **Ditolak filter keamanan** → ubah sedikit deskripsi produk.
- **Format balasan tidak lengkap** → coba lagi; server tidak menyimpan hasil yang tidak lengkap.
- **Kuota habis** → beli paket UMKM atau tunggu penambahan kuota.

## Struktur folder

```text
app/
  (marketing)/        landing page & harga
  (auth)/             masuk & daftar
  (app)/              dashboard, pembayaran, transaksi
  api/account/        data akun, kuota, riwayat, transaksi
  api/auth/           login, register, logout
  api/generate/       route handler server untuk Gemini
  api/transactions/   pembuatan & pelunasan transaksi
  auth/callback/      callback konfirmasi email Supabase
  globals.css         seluruh desain & responsif
  layout.js           metadata, html, body
components/           header, footer, form, kartu caption, pembayaran, dll.
lib/
  gemini.js           validasi input, prompt, panggilan Gemini, parsing hasil
  supabase/           klien server, service role, helper akun, konfigurasi
  captions.js         daftar gaya bahasa + contoh caption statis untuk landing
  plans.js            data paket & format Rupiah
  use-niagaku.js      hook data akun dari server
proxy.js              refresh sesi Supabase + proteksi halaman
supabase/schema.sql   tabel, RLS, GRANT, trigger, dan fungsi database
index.html            draf form awal — hanya acuan desain, tidak dipakai Next.js
```

## Sebelum produksi

- Ganti `NEXT_PUBLIC_APP_URL` dengan domain produksi dan tambahkan URL callback di Supabase.
- Aktifkan konfirmasi email dan atur template email sesuai domain.
- Ganti pembayaran simulasi dengan payment gateway (mis. Midtrans/Xendit) dan verifikasi lewat webhook server.
- Tambahkan rate limit di route `/api/generate` dan `/api/transactions`.
- Simpan `GEMINI_API_KEY` dan `SUPABASE_SERVICE_ROLE_KEY` di Environment Variables hosting, bukan di file yang ter-commit.
- Jika service role key pernah bocor, segera rotate di Supabase Dashboard.

## Catatan

Desain memakai palet dari draf `index.html`: biru `#2447d8`, navy `#14213d`, kuning `#ffd23f`, dan latar `#eef3ff`. Tampilan sudah diuji untuk lebar HP 390px tanpa overflow horizontal.

Semua nominal, nomor rekening, QR, dan transaksi di aplikasi ini adalah contoh untuk keperluan demo.
