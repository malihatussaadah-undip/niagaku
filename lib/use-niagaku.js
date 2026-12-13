"use client";

import { useEffect, useState } from "react";
import {
  CHANGE_EVENT,
  getAppState,
  getSession,
  stateAwal,
} from "./store";

/**
 * Hook demo: membaca sesi + data dari localStorage dan ikut ter-update
 * saat ada perubahan (generate, pembayaran, login, logout).
 */
export function useNiagaku() {
  const [data, setData] = useState({
    ready: false,
    user: null,
    state: stateAwal(),
  });

  useEffect(() => {
    const sinkron = () => {
      setData({
        ready: true,
        user: getSession(),
        state: getAppState(),
      });
    };

    sinkron();
    window.addEventListener(CHANGE_EVENT, sinkron);
    window.addEventListener("storage", sinkron);

    return () => {
      window.removeEventListener(CHANGE_EVENT, sinkron);
      window.removeEventListener("storage", sinkron);
    };
  }, []);

  return data;
}
