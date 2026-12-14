import { NextResponse } from "next/server";
import { ambilUserServer, buatKlienAdmin } from "@/lib/supabase/server";
import { mapTransaksi } from "@/lib/supabase/account";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const POLA_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request, { params }) {
  const { id } = await params;

  if (!POLA_UUID.test(String(id || ""))) {
    return NextResponse.json(
      { error: "Transaksi tidak ditemukan." },
      { status: 404 },
    );
  }

  const sesi = await ambilUserServer();
  if (sesi.error) {
    return NextResponse.json(
      { error: sesi.pesan },
      { status: sesi.error === "sesi" ? 401 : 503 },
    );
  }

  const admin = buatKlienAdmin();
  if (!admin) {
    return NextResponse.json(
      {
        error:
          "SUPABASE_SERVICE_ROLE_KEY belum diisi. Tambahkan kunci service role di .env.local (hanya untuk server).",
      },
      { status: 503 },
    );
  }

  const { data, error } = await admin.rpc("bayar_transaksi", {
    p_user_id: sesi.user.id,
    p_transaction_id: id,
  });

  if (error) {
    console.error("[transactions] Gagal melunasi transaksi:", error);
    return NextResponse.json(
      {
        error:
          "Pembayaran tidak dapat diproses di server. Pastikan file supabase/schema.sql sudah dijalankan.",
      },
      { status: 500 },
    );
  }

  const baris = Array.isArray(data) ? data[0] : data;

  if (!baris) {
    return NextResponse.json(
      { error: "Transaksi tidak ditemukan di akunmu." },
      { status: 404 },
    );
  }

  return NextResponse.json({ transaction: mapTransaksi([baris])[0] });
}
