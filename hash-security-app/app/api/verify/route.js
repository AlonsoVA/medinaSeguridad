import { NextResponse } from "next/server";
import { verifyIntegrity } from "../../../lib/integrityUtils";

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
  const expectedHash = typeof body?.hash === "string" ? body.hash : "";
  const algorithm =
    typeof body?.algorithm === "string" ? body.algorithm.toUpperCase() : "SHA256";

  if (text.trim().length === 0) return badRequest("El texto no puede estar vacío.");
  if (expectedHash.trim().length === 0)
    return badRequest("El hash esperado no puede estar vacío.");

  try {
    const valid = verifyIntegrity(text, expectedHash, algorithm);
    return NextResponse.json({
      ok: true,
      algorithm,
      valid,
      message: valid ? "Integridad válida" : "Datos alterados"
    });
  } catch (e) {
    return badRequest("No se pudo verificar integridad.", String(e?.message || e));
  }
}

