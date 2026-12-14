import { NextResponse } from "next/server";
import { getPlan } from "@/lib/plans";
import { ambilUserServer, buatKlienAdmin } from "@/lib/supabase/server";
import { mapTransaksi } from "@/lib/supabase/account";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Data pesanan tidak valid." },
      { status: 400 },
    );
  }

  const paket = String(body?.paket || "").trim();
  const plan = getPlan(paket);
  if (!paket || plan.id === "free") {
    return NextResponse.json(
      { error: "Paket yang dipilih tidak tersedia." },
      { status: 400 },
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

  const { data, error } = await admin
    .from("transactions")
    .insert({
      user_id: sesi.user.id,
      plan: plan.id,
      plan_name: plan.name,
      generate_count: plan.quota,
      amount: plan.price,
      method: "qris",
      status: "menunggu",
    })
    .select(
      "id, plan, plan_name, generate_count, amount, method, status, created_at, paid_at",
    )
    .single();

  if (error) {
    console.error("[transactions] Gagal membuat pesanan:", error);
    return NextResponse.json(
      {
        error:
          "Pesanan gagal dibuat. Pastikan file supabase/schema.sql sudah dijalankan, lalu coba lagi.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ transaction: mapTransaksi([data])[0] });
}
