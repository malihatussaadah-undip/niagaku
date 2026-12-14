"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function stateKosong() {
  return {
    quota: 0,
    plan: "free",
    history: [],
    transactions: [],
  };
}

/**
 * Membaca akun, kuota, riwayat, dan transaksi dari server Supabase.
 * Tidak ada data kuota/transaksi yang disimpan atau diubah di browser.
 */
export function useNiagaku() {
  const [data, setData] = useState({
    ready: false,
    user: null,
    state: stateKosong(),
    error: "",
  });
  const aktifRef = useRef(true);

  const refresh = useCallback(async () => {
    try {
      const respons = await fetch("/api/account", { cache: "no-store" });
      const hasil = await respons.json().catch(() => null);

      if (respons.status === 401) {
        if (aktifRef.current) {
          setData({
            ready: true,
            user: null,
            state: stateKosong(),
            error: "",
          });
        }
        return null;
      }

      if (!respons.ok) {
        throw new Error(hasil?.error || "Gagal membaca data akun.");
      }

      const berikutnya = {
        ready: true,
        user: hasil.user,
        state: {
          ...stateKosong(),
          ...hasil.profile,
          history: Array.isArray(hasil.history) ? hasil.history : [],
          transactions: Array.isArray(hasil.transactions)
            ? hasil.transactions
            : [],
        },
        error: "",
      };

      if (aktifRef.current) setData(berikutnya);
      return berikutnya;
    } catch (error) {
      if (aktifRef.current) {
        setData((sebelumnya) => ({
          ...sebelumnya,
          ready: true,
          error: error?.message || "Gagal menghubungi server.",
        }));
      }
      return null;
    }
  }, []);

  useEffect(() => {
    aktifRef.current = true;
    refresh();

    return () => {
      aktifRef.current = false;
    };
  }, [refresh]);

  return { ...data, refresh };
}
