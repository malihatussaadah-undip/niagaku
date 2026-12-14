import { NextResponse } from "next/server";
import { buatCaptionGemini, GeminiError } from "@/lib/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Data permintaan tidak valid. Muat ulang halaman lalu coba lagi." },
      { status: 400 },
    );
  }

  try {
    const captions = await buatCaptionGemini(input);
    return NextResponse.json({ captions });
  } catch (error) {
    if (error instanceof GeminiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    console.error("[generate] Kesalahan tak terduga:", error);
    return NextResponse.json(
      {
        error:
          "Terjadi kesalahan tak terduga saat membuat caption. Coba lagi sebentar lagi.",
        code: "TAK_TERDUGA",
      },
      { status: 500 },
    );
  }
}
