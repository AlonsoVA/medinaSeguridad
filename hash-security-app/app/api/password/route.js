import { NextResponse } from "next/server";
import {
  hashWithBcrypt,
  verifyBcrypt,
  hashWithPBKDF2,
  verifyPBKDF2,
  hashWithSHA256Crypt,
  verifySHA256Crypt
} from "../../../lib/passwordUtils";
import {
  clearPasswordEntry,
  getPasswordEntry,
  setPasswordEntry
} from "../../../api/_memoryStore";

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

  const action = String(body?.action || "").toLowerCase();

  if (action === "clear") {
    clearPasswordEntry();
    return NextResponse.json({ ok: true, cleared: true });
  }

  if (action === "status") {
    const entry = getPasswordEntry();
    return NextResponse.json({
      ok: true,
      hasStoredHash: Boolean(entry),
      algorithm: entry?.algorithm || null
    });
  }

  const password = typeof body?.password === "string" ? body.password : "";
  if (password.trim().length === 0) return badRequest("La contraseña es obligatoria.");
  if (password.length > 512) return badRequest("Contraseña demasiado larga (máx 512).");

  if (action === "hash") {
    const algorithm = String(body?.algorithm || "").toUpperCase();
    try {
      let hash;
      let params = {};

      if (algorithm === "BCRYPT") {
        const cost = Number(body?.cost ?? 10);
        hash = await hashWithBcrypt(password, cost);
        params = { cost };
      } else if (algorithm === "PBKDF2") {
        const iterations = Number(body?.iterations ?? 150000);
        hash = hashWithPBKDF2(password, { iterations });
        params = { iterations, digest: "sha256" };
      } else if (algorithm === "SHA256CRYPT") {
        const rounds = Number(body?.rounds ?? 5000);
        hash = hashWithSHA256Crypt(password, { rounds });
        params = { rounds };
      } else {
        return badRequest("Algoritmo de contraseña no soportado.", algorithm);
      }

      setPasswordEntry({ algorithm, hash, params, createdAt: Date.now() });
      return NextResponse.json({
        ok: true,
        stored: true,
        algorithm,
        params,
        // Solo para demo/educativo: nunca exponer hashes así en APIs reales.
        hash
      });
    } catch (e) {
      return badRequest("No se pudo hashear la contraseña.", String(e?.message || e));
    }
  }

  if (action === "verify") {
    const entry = getPasswordEntry();
    if (!entry) return badRequest("No hay ningún hash guardado en memoria todavía.");

    try {
      let valid = false;
      if (entry.algorithm === "BCRYPT") valid = await verifyBcrypt(password, entry.hash);
      else if (entry.algorithm === "PBKDF2") valid = verifyPBKDF2(password, entry.hash);
      else if (entry.algorithm === "SHA256CRYPT")
        valid = verifySHA256Crypt(password, entry.hash);
      else return badRequest("Algoritmo guardado no soportado.", entry.algorithm);

      return NextResponse.json({
        ok: true,
        algorithm: entry.algorithm,
        valid,
        message: valid ? "Login correcto" : "Contraseña incorrecta"
      });
    } catch (e) {
      return badRequest("No se pudo verificar la contraseña.", String(e?.message || e));
    }
  }

  return badRequest("Acción no soportada. Usa: hash | verify | status | clear");
}

