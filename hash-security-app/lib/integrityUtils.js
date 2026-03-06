// Utilidades server-side para integridad: recalcular hash y comparar de forma segura.
// Aquí usamos el módulo crypto nativo de Node.js.

import crypto from "crypto";

const NODE_HASH = {
  SHA256: "sha256",
  SHA384: "sha384",
  SHA512: "sha512"
};

function toHexBuffer(hex) {
  const h = String(hex || "").trim().toLowerCase();
  if (!/^[0-9a-f]+$/.test(h) || h.length % 2 !== 0) return null;
  return Buffer.from(h, "hex");
}

export function generateFileHash(text, algorithm) {
  const algo = NODE_HASH[String(algorithm || "").toUpperCase()];
  if (!algo) throw new Error("Algoritmo no soportado: " + algorithm);
  return crypto.createHash(algo).update(String(text), "utf8").digest("hex");
}

export function verifyIntegrity(text, expectedHash, algorithm) {
  const recalculated = generateFileHash(text, algorithm);
  const a = toHexBuffer(recalculated);
  const b = toHexBuffer(expectedHash);
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

