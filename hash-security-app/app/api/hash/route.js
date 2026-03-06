import { NextResponse } from "next/server";
import { hashByAlgorithm } from "../../../lib/hashUtils";

function badRequest(message, details) {
  return NextResponse.json({ ok: false, message, details }, { status: 400 });
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return badRequest("JSON inválido.");
  }

  const text = typeof body?.text === "string" ? body.text : "";
  const algorithm =
    typeof body?.algorithm === "string" ? body.algorithm.toUpperCase() : "SHA256";

  if (text.trim().length === 0) return badRequest("El texto no puede estar vacío.");
  if (text.length > 50000) return badRequest("El texto es demasiado largo (máx 50k).");

  try {
    const hash = hashByAlgorithm(text, algorithm);
    return NextResponse.json({ ok: true, algorithm, hash });
  } catch (e) {
    return badRequest("No se pudo generar el hash.", String(e?.message || e));
  }
}

