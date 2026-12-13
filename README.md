# Niagaku

Web SaaS untuk UMKM Indonesia: isi data jualan, dapatkan **3 caption promosi siap tempel** (Instagram, WhatsApp, TikTok) dalam sekali generate.

Proyek ini dibuat dengan **Next.js 16 (App Router)** dan **JavaScript**. Versi ini adalah **demo**: pembuatan caption, akun, kuota, riwayat, dan transaksi memakai data contoh di browser — belum memanggil AI atau payment gateway sungguhan.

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

`.env.local` **sudah masuk `.gitignore`** dan tidak akan ikut ter-commit.

```bash
# opsional
copy .env.example .env.local
```

Saat ini aplikasi belum membutuhkan kunci rahasia. File contoh berisi placeholder untuk pengembangan lanjutan (misalnya kunci API AI).

## Akun demo & cara mencoba

1. Buka `/masuk`, klik **Masuk dengan akun demo** (atau daftar dengan email apa saja dan kata sandi minimal 6 karakter).
2. Di dashboard, isi nama produk, harga, keunggulan, target pembeli, dan gaya bahasa.
3. Klik **Buat 3 caption**. Kuota berkurang 1 dan 3 caption muncul.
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
  globals.css         seluruh desain & responsif
  layout.js           metadata, html, body
components/           header, footer, form, kartu caption, pembayaran, dll.
lib/
  captions.js         pembuat caption demo (template, bukan AI)
  plans.js            data paket & format Rupiah
  store.js            sesi, kuota, riwayat, transaksi (localStorage)
  use-niagaku.js      hook sinkronisasi data demo
index.html            draf form awal — hanya acuan desain, tidak dipakai Next.js
```

## Mencari titik integrasi produksi

- **AI**: ganti isi `buatCaption()` di `lib/captions.js` dengan pemanggilan API di server (route handler/server action). Jangan taruh API key di komponen client.
- **Auth & database**: ganti `lib/store.js` dengan database dan sesi server. Saat ini autentikasi hanya simulasi.
- **Pembayaran**: ganti alur di `lib/store.js` dan `components/PaymentClient.jsx` dengan payment gateway (mis. Midtrans/Xendit), lalu verifikasi lewat webhook di server.
- **Kuota**: pindahkan pengurangan kuota ke server agar tidak bisa dimodifikasi dari browser.
- **Env**: simpan kunci rahasia di `.env.local` (sudah di-ignore) dan variabel server di dashboard hosting.

## Catatan

Desain memakai palet dari draf `index.html`: biru `#2447d8`, navy `#14213d`, kuning `#ffd23f`, dan latar `#eef3ff`. Tampilan sudah diuji untuk lebar HP 390px tanpa overflow horizontal.

Semua nominal, nomor rekening, QR, dan transaksi di aplikasi ini adalah contoh untuk keperluan demo.
