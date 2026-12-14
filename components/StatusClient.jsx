"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useNiagaku } from "@/lib/use-niagaku";
import { formatRupiah } from "@/lib/plans";
import { formatTanggal } from "@/lib/format";
import { Icon } from "./Icons";
import PaymentInstruction from "./PaymentInstruction";

export default function StatusClient() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));
  const { ready, user, state, error: galatAkun, refresh } = useNiagaku();
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [galat, setGalat] = useState("");

  const transaksi = state.transactions.find((item) => item.id === id);

  async function lunasi() {
    setGalat("");
    setKonfirmasi(true);

    try {
      const respons = await fetch(
        `/api/transactions/${encodeURIComponent(id)}/pay`,
        { method: "POST" },
      );
      const data = await respons.json().catch(() => null);

      if (!respons.ok) {
        setGalat(
          data?.error ||
            "Pembayaran tidak dapat dikonfirmasi. Coba lagi sebentar lagi.",
        );
        return;
      }

      await refresh();
    } catch {
      setGalat(
        "Tidak dapat menghubungi server. Periksa koneksi internet lalu coba lagi.",
      );
    } finally {
      setKonfirmasi(false);
    }
  }

  if (!ready) {
    return (
      <div className="container app-page">
        <div className="skeleton skeleton--judul" />
        <div className="skeleton skeleton--besar" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container app-page">
        <div className="gate-card">
          <span className="gate-icon">
            <Icon name="lock" size={26} />
          </span>
          <span className="eyebrow">Perlu masuk</span>
          <h1>Masuk untuk melihat transaksi.</h1>
          <p>Status pembayaran terhubung dengan akun yang membuat pesanan.</p>
          {galatAkun && (
            <p className="form-error" role="alert">
              <Icon name="alert" size={17} />
              {galatAkun}
            </p>
          )}
          <div className="gate-actions">
            <Link
              href={`/masuk?next=${encodeURIComponent(`/transaksi/${id}`)}`}
              className="btn btn--primary"
            >
              Masuk
              <Icon name="arrow-right" size={18} />
            </Link>
            <Link href="/harga" className="btn btn--secondary">
              Lihat paket
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!transaksi) {
    return (
      <div className="container app-page">
        <div className="gate-card">
          <span className="gate-icon">
            <Icon name="receipt" size={26} />
          </span>
          <span className="eyebrow">Transaksi</span>
          <h1>Transaksi tidak ditemukan.</h1>
          <p>
            Kode transaksi <strong>{id || "-"}</strong> tidak ditemukan di
            akunmu. Pastikan kamu membuka tautan dari akun yang sama.
          </p>
          <div className="gate-actions">
            <Link href="/transaksi" className="btn btn--primary">
              Lihat semua transaksi
            </Link>
            <Link href="/harga" className="btn btn--secondary">
              Kembali ke harga
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const lunas = transaksi.status === "lunas";
  const metode = transaksi.metode === "transfer" ? "Transfer BCA" : "QRIS";

  return (
    <div className="container app-page status-page">
      <Link href="/transaksi" className="back-link">
        <Icon name="arrow-right" size={15} className="back-icon" />
        Semua transaksi
      </Link>

      <div className={`status-hero card${lunas ? " status-hero--lunas" : " status-hero--menunggu"}`}>
        <span className="status-icon" aria-hidden="true">
          <Icon name={lunas ? "check" : "clock"} size={30} />
        </span>
        <div className="status-hero-copy">
          <span className="eyebrow">Status transaksi</span>
          <h1>{lunas ? "Pembayaran berhasil." : "Menunggu pembayaran."}</h1>
          <p>
            {lunas
              ? `Kuota ${transaksi.jumlahGenerate} generate sudah ditambahkan ke akunmu.`
              : "Selesaikan pembayaran, lalu tekan tombol konfirmasi simulasi di bawah."}
          </p>
        </div>
        <span className={`status-badge ${lunas ? "status-badge--lunas" : "status-badge--menunggu"}`}>
          <span className="dot" aria-hidden="true" />
          {lunas ? "Lunas" : "Menunggu"}
        </span>
      </div>

      <div className="payment-grid">
        <div className="payment-main">
          <section className="card">
            <div className="card-head">
              <div>
                <span className="card-kicker">Detail pesanan</span>
                <h2>{transaksi.namaPaket}</h2>
              </div>
              <span className="chip">{transaksi.id}</span>
            </div>

            <dl className="detail-list">
              <div>
                <dt>Kode transaksi</dt>
                <dd className="mono">{transaksi.id}</dd>
              </div>
              <div>
                <dt>Paket</dt>
                <dd>
                  {transaksi.namaPaket} · {transaksi.jumlahGenerate} generate
                </dd>
              </div>
              <div>
                <dt>Total caption</dt>
                <dd>{transaksi.jumlahGenerate * 3} caption</dd>
              </div>
              <div>
                <dt>Nominal</dt>
                <dd>
                  <strong>{formatRupiah(transaksi.nominal)}</strong>
                </dd>
              </div>
              <div>
                <dt>Metode</dt>
                <dd>{metode}</dd>
              </div>
              <div>
                <dt>Dibuat</dt>
                <dd>{formatTanggal(transaksi.dibuatPada)}</dd>
              </div>
            </dl>

            <ol className="timeline">
              <li className="is-done">
                <span className="timeline-dot" aria-hidden="true" />
                <div>
                  <strong>Pesanan dibuat</strong>
                  <span>{formatTanggal(transaksi.dibuatPada)}</span>
                </div>
              </li>
              <li className={lunas ? "is-done" : "is-current"}>
                <span className="timeline-dot" aria-hidden="true" />
                <div>
                  <strong>{lunas ? "Pembayaran diterima" : "Menunggu pembayaran"}</strong>
                  <span>
                    {lunas
                      ? formatTanggal(transaksi.dibayarPada)
                      : "Selesaikan sesuai metode yang dipilih"}
                  </span>
                </div>
              </li>
              <li className={lunas ? "is-done" : ""}>
                <span className="timeline-dot" aria-hidden="true" />
                <div>
                  <strong>Kuota ditambahkan</strong>
                  <span>
                    {lunas
                      ? `+${transaksi.jumlahGenerate} generate`
                      : "Otomatis setelah pembayaran dikonfirmasi"}
                  </span>
                </div>
              </li>
            </ol>
          </section>
        </div>

        <aside className="payment-main">
          {lunas ? (
            <div className="card success-card">
              <span className="success-icon">
                <Icon name="check" size={26} />
              </span>
              <h2>Kuota siap dipakai</h2>
              <p>
                {transaksi.jumlahGenerate} generate telah masuk. Setiap generate
                menghasilkan 3 caption, jadi ada{" "}
                <strong>{transaksi.jumlahGenerate * 3} caption</strong> yang bisa
                kamu buat.
              </p>
              <Link href="/dashboard" className="btn btn--primary btn--block">
                Buat caption sekarang
                <Icon name="arrow-right" size={18} />
              </Link>
              <Link href="/harga" className="btn btn--secondary btn--block">
                Lihat paket
              </Link>
              <p className="demo-note">
                <Icon name="shield" size={15} />
                Simulasi selesai. Tidak ada uang yang ditagih.
              </p>
            </div>
          ) : (
            <div className="card">
              <div className="card-head">
                <div>
                  <span className="card-kicker">Pembayaran</span>
                  <h2>{metode}</h2>
                </div>
              </div>

              <PaymentInstruction metode={transaksi.metode} idTransaksi={transaksi.id} />

              {galat && (
                <p className="form-error" role="alert">
                  <Icon name="alert" size={17} />
                  {galat}
                </p>
              )}

              <button
                type="button"
                className="btn btn--primary btn--block"
                onClick={lunasi}
                disabled={konfirmasi}
              >
                <Icon name="check" size={18} />
                {konfirmasi ? "Memproses…" : "Konfirmasi pembayaran (simulasi)"}
              </button>
              <p className="pay-note">
                Status dan kuota diproses di server. Pada sistem sungguhan,
                status berubah setelah pembayaran diverifikasi payment gateway.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
