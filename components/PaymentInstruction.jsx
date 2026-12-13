import QrIlustrasi from "./QrIlustrasi";
import CopyButton from "./CopyButton";
import { Icon } from "./Icons";

export const NAMA_BANK = "BCA";
export const NOMOR_REKENING = "1234567890";
export const NAMA_PEMILIK = "Niagaku Demo";

export default function PaymentInstruction({ metode = "qris", idTransaksi = "DEMO" }) {
  if (metode === "transfer") {
    return (
      <div className="pay-instruction">
        <div className="bank-box">
          <span className="bank-label">
            <Icon name="bank" size={16} /> Transfer bank {NAMA_BANK}
          </span>
          <strong className="bank-number">{NOMOR_REKENING}</strong>
          <span className="bank-owner">a.n. {NAMA_PEMILIK}</span>
          <CopyButton text={NOMOR_REKENING} label="Salin nomor rekening" small />
        </div>
        <ol className="pay-steps">
          <li>Buka aplikasi m-banking dan pilih Transfer.</li>
          <li>Masukkan nomor rekening dan nominal sesuai pesanan.</li>
          <li>
            Cantumkan kode <strong>{idTransaksi}</strong> pada berita transfer.
          </li>
        </ol>
        <p className="demo-inline-note">
          <Icon name="alert" size={15} />
          Rekening di atas adalah contoh. Tidak ada uang yang benar-benar
          ditransfer.
        </p>
      </div>
    );
  }

  return (
    <div className="pay-instruction">
      <div className="qr-wrap">
        <QrIlustrasi nilai={`NIAGAKU-${idTransaksi}`} />
        <div className="qr-copy">
          <span className="qr-brand">QRIS · demo</span>
          <strong>Scan untuk membayar</strong>
          <p>
            Buka aplikasi e-wallet atau m-banking, lalu pindai kode di samping.
          </p>
          <span className="demo-inline-note">
            <Icon name="alert" size={15} />
            Kode QR ini ilustrasi, bukan kode pembayaran asli.
          </span>
        </div>
      </div>
    </div>
  );
}
