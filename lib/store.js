import { PLANS, getPlan } from "./plans";

const SESSION_KEY = "niagaku:session:v1";
const PROFILES_KEY = "niagaku:profiles:v1";
const STATE_PREFIX = "niagaku:state:v1:";

export const CHANGE_EVENT = "niagaku:change";

function bisaPakaiStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

function bacaJSON(kunci, cadangan) {
  if (!bisaPakaiStorage()) return cadangan;
  try {
    const mentah = window.localStorage.getItem(kunci);
    return mentah ? JSON.parse(mentah) : cadangan;
  } catch {
    return cadangan;
  }
}

function tulisJSON(kunci, nilai) {
  if (!bisaPakaiStorage()) return;
  try {
    window.localStorage.setItem(kunci, JSON.stringify(nilai));
  } catch {
    // Penyimpanan penuh atau diblokir — aplikasi tetap jalan tanpa persistensi.
  }
}

function beritahu() {
  if (!bisaPakaiStorage()) return;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function stateAwal() {
  return {
    quota: PLANS.free.quota,
    plan: "free",
    history: [],
    transactions: [],
  };
}

function kunciState(email) {
  return `${STATE_PREFIX}${String(email || "tamu").toLowerCase()}`;
}

export function getSession() {
  return bacaJSON(SESSION_KEY, null);
}

function ambilProfil(email) {
  const profiles = bacaJSON(PROFILES_KEY, {});
  return profiles[String(email || "").toLowerCase()] || null;
}

function simpanProfil(profil) {
  const profiles = bacaJSON(PROFILES_KEY, {});
  profiles[profil.email.toLowerCase()] = profil;
  tulisJSON(PROFILES_KEY, profiles);
}

function pastikanState(email) {
  const kunci = kunciState(email);
  const tersimpan = bacaJSON(kunci, null);
  if (tersimpan && typeof tersimpan.quota === "number") return tersimpan;
  const baru = stateAwal();
  tulisJSON(kunci, baru);
  return baru;
}

export function masuk({ email, nama }) {
  const emailBersih = String(email || "").trim().toLowerCase();
  if (!emailBersih) return null;

  const profilLama = ambilProfil(emailBersih);
  const namaBersih =
    String(nama || "").trim() ||
    profilLama?.nama ||
    emailBersih.split("@")[0].replace(/[._-]/g, " ");

  const profil = {
    nama: namaBersih,
    email: emailBersih,
    dibuatPada: profilLama?.dibuatPada || new Date().toISOString(),
  };

  simpanProfil(profil);
  tulisJSON(SESSION_KEY, { nama: profil.nama, email: profil.email });
  pastikanState(emailBersih);
  beritahu();
  return profil;
}

export function daftar({ email, nama }) {
  return masuk({ email, nama });
}

export function keluar() {
  if (!bisaPakaiStorage()) return;
  window.localStorage.removeItem(SESSION_KEY);
  beritahu();
}

export function getAppState() {
  const sesi = getSession();
  if (!sesi) return stateAwal();
  const state = pastikanState(sesi.email);
  return {
    ...stateAwal(),
    ...state,
    history: Array.isArray(state.history) ? state.history : [],
    transactions: Array.isArray(state.transactions) ? state.transactions : [],
  };
}

function simpanState(state) {
  const sesi = getSession();
  if (!sesi) return;
  tulisJSON(kunciState(sesi.email), state);
  beritahu();
}

function idUnik(prefix = "NGK") {
  const waktu = Date.now().toString(36).toUpperCase();
  const acak = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `${prefix}-${waktu}${acak}`;
}

export function catatGenerate(input, captions) {
  const state = getAppState();
  if (!getSession() || state.quota < 1) {
    return { ok: false, pesan: "Kuota generate kamu sudah habis." };
  }

  const entri = {
    id: idUnik("CAP"),
    createdAt: new Date().toISOString(),
    input,
    captions,
  };

  const berikutnya = {
    ...state,
    quota: Math.max(0, state.quota - 1),
    history: [entri, ...state.history].slice(0, 60),
  };

  simpanState(berikutnya);
  return { ok: true, entri, state: berikutnya };
}

export function buatTransaksi({ paket = "umkm", metode = "qris" }) {
  const sesi = getSession();
  if (!sesi) return null;

  const plan = getPlan(paket);
  if (plan.id === "free") return null;

  const state = getAppState();
  const transaksi = {
    id: idUnik("TRX"),
    paket: plan.id,
    namaPaket: plan.name,
    jumlahGenerate: plan.quota,
    nominal: plan.price,
    metode,
    status: "menunggu",
    dibuatPada: new Date().toISOString(),
    dibayarPada: null,
  };

  simpanState({
    ...state,
    transactions: [transaksi, ...state.transactions],
  });

  return transaksi;
}

export function getTransaksi(id) {
  const state = getAppState();
  return state.transactions.find((item) => item.id === id) || null;
}

export function lunasiTransaksi(id) {
  const state = getAppState();
  const transaksi = state.transactions.find((item) => item.id === id);
  if (!transaksi) return null;

  if (transaksi.status === "lunas") {
    return transaksi;
  }

  const plan = getPlan(transaksi.paket);
  const diperbarui = {
    ...transaksi,
    status: "lunas",
    dibayarPada: new Date().toISOString(),
  };

  simpanState({
    ...state,
    plan: plan.id,
    quota: state.quota + plan.quota,
    transactions: state.transactions.map((item) =>
      item.id === id ? diperbarui : item,
    ),
  });

  return diperbarui;
}
