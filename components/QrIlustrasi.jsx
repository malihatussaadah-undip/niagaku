function hashSederhana(teks) {
  let hash = 2166136261;
  for (let i = 0; i < teks.length; i += 1) {
    hash ^= teks.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function polaFinder(x, y, asalX, asalY) {
  const dx = x - asalX;
  const dy = y - asalY;
  if (dx < 0 || dx > 6 || dy < 0 || dy > 6) return null;
  if (dx === 0 || dx === 6 || dy === 0 || dy === 6) return 1;
  if (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4) return 1;
  return 0;
}

/**
 * QR ilustrasi (bukan kode QRIS asli). Hanya untuk tampilan demo.
 */
export default function QrIlustrasi({ nilai = "NIAGAKU-DEMO", ukuran = 196 }) {
  const n = 25;
  const rand = hashSederhana(nilai);
  const kotak = [];

  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      let isi = polaFinder(x, y, 0, 0);
      if (isi === null) isi = polaFinder(x, y, n - 7, 0);
      if (isi === null) isi = polaFinder(x, y, 0, n - 7);
      if (isi === null) {
        const nilaiAcak = (x * 31 + y * 17 + rand + x * y * 7) % 11;
        isi = nilaiAcak < 5 ? 1 : 0;
      }
      if (isi) {
        kotak.push(
          <rect
            key={`${x}-${y}`}
            x={x + 2}
            y={y + 2}
            width="1"
            height="1"
            rx="0.14"
          />,
        );
      }
    }
  }

  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox={`0 0 ${n + 4} ${n + 4}`}
      fill="#14213d"
      role="img"
      aria-label="Kode QR ilustrasi untuk pembayaran demo"
      className="qr-svg"
    >
      <rect width={n + 4} height={n + 4} fill="#ffffff" />
      {kotak}
    </svg>
  );
}
