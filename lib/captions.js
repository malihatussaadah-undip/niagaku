import { formatRupiah } from "./plans";

const SAPAAN = {
  Santai: "Halo, kak! 👋",
  Formal: "Kepada pelanggan yang terhormat,",
  Heboh: "STOP SCROLL DULU! 🔥",
};

const PENUTUP = {
  Santai: "Mau pesan? Balas chat ini aja, ya. 😊",
  Formal: "Silakan hubungi kami untuk informasi dan pemesanan.",
  Heboh: "Stok terbatas, chat sekarang sebelum kehabisan! 🚀",
};

export const GAYA_BAHASA = ["Santai", "Formal", "Heboh"];

function rapikanHarga(harga) {
  const teks = String(harga || "").trim();
  if (!teks) return "harga spesial";
  if (/^[\d.\s]+$/.test(teks)) {
    const angka = Number(teks.replace(/[.\s]/g, ""));
    if (!Number.isNaN(angka)) return formatRupiah(angka);
  }
  return teks;
}

function daftarKeunggulan(unggul) {
  return String(unggul || "")
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1))
    .slice(0, 3);
}

function buatTag(nama) {
  return String(nama || "produk")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((kata) => kata[0].toUpperCase() + kata.slice(1).toLowerCase())
    .join("")
    .slice(0, 24);
}

function barisTarget(target, gaya) {
  const t = String(target || "").trim();
  if (!t) return "";
  if (gaya === "Formal") return `Pilihan tepat untuk ${t}.`;
  if (gaya === "Heboh") return `Buat ${t}, ini sih WAJIB COBA!`;
  return `Cocok banget buat ${t}.`;
}

/**
 * Versi demo: caption dibuat dari template, bukan memanggil layanan AI.
 * Nanti fungsi ini bisa diganti dengan pemanggilan API di server.
 */
export function buatCaption(input) {
  const nama = String(input.nama || "").trim() || "Produk";
  const harga = rapikanHarga(input.harga);
  const gaya = GAYA_BAHASA.includes(input.gaya) ? input.gaya : "Santai";
  const keunggulan = daftarKeunggulan(input.unggul);
  const target = barisTarget(input.target, gaya);
  const tag = buatTag(nama);
  const sapa = SAPAAN[gaya];
  const penutup = PENUTUP[gaya];

  const poin = (prefix) =>
    keunggulan.length
      ? keunggulan.map((k) => `${prefix} ${k}`).join("\n")
      : `${prefix} Kualitas terjaga dan siap dipesan`;

  const keunggulanSingkat = keunggulan.length
    ? keunggulan[0]
    : "kualitas terjaga";

  const instagram =
    gaya === "Formal"
      ? `${sapa}

Kami menghadirkan ${nama} dengan harga ${harga}.
Keunggulan yang Anda dapatkan:
${poin("•")}

${target || `Cocok untuk kebutuhan sehari-hari.`}

${penutup}
#umkmindonesia #jualanonline #${tag}`
      : `${sapa}
${nama} sudah ready lagi, nih! ✨

${poin("✅")}
${target}
Harga cuma ${harga}.

${penutup}
#umkmindonesia #jualanonline #${tag}`;

  const whatsapp =
    gaya === "Formal"
      ? `${sapa}

${nama} tersedia dengan harga ${harga}.

Keunggulan:
${poin("•")}

${target}

${penutup}`
      : `${sapa}
Ready ${nama}, harga ${harga}.

Kenapa harus coba?
${poin("✅")}

${target}

${penutup}`;

  const tiktok =
    gaya === "Formal"
      ? `${nama} — ${harga}
${keunggulanSingkat}.
${target || "Informasi dan pemesanan melalui kontak kami."}
#umkm #jualanonline #${tag}`
      : `${nama} cuma ${harga}? ${keunggulanSingkat}! 👀
${target || "Buat kamu yang suka kualitas!"}
${gaya === "Heboh" ? "Buruan, jangan sampai nyesel! 🔥" : "Yuk, checkout sekarang!"}
#fyp #umkm #${tag}`;

  return [
    { id: "instagram", platform: "Instagram", icon: "instagram", text: instagram },
    { id: "whatsapp", platform: "WhatsApp", icon: "whatsapp", text: whatsapp },
    { id: "tiktok", platform: "TikTok", icon: "tiktok", text: tiktok },
  ];
}

export const CONTOH_INPUT = {
  nama: "Keripik Tempe Bu Sri",
  harga: "12000",
  unggul: "Renyah tiap gigitan, tanpa pengawet, dibuat fresh setiap hari",
  target: "anak kos dan pekerja kantoran",
  gaya: "Santai",
};
