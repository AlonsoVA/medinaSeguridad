// Utilidades server-side para hashing y verificación de contraseñas.
// - bcrypt: recomendado para contraseñas (lento + sal).
// - PBKDF2: derivación de clave con iteraciones + sal.
// - SHA256Crypt: esquema tipo Unix crypt($5$...) con rondas + sal.

import crypto from "crypto";
import bcrypt from "bcrypt";
import * as pbkdf2 from "pbkdf2";

function assertNonEmptyString(value, fieldName) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Campo inválido: ${fieldName}`);
  }
}

function randomSaltHex(bytes = 16) {
  return crypto.randomBytes(bytes).toString("hex");
}

function timingSafeEqualString(a, b) {
  const ba = Buffer.from(String(a), "utf8");
  const bb = Buffer.from(String(b), "utf8");
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

// -----------------------
// BCRYPT
// -----------------------

export async function hashWithBcrypt(password, cost = 10) {
  assertNonEmptyString(password, "password");
  const c = Number(cost);
  if (!Number.isFinite(c) || c < 8 || c > 14) {
    // rango razonable para demo
    throw new Error("Costo bcrypt inválido. Usa un valor entre 8 y 14.");
  }
  return bcrypt.hash(password, c);
}

export async function verifyBcrypt(password, hash) {
  assertNonEmptyString(password, "password");
  assertNonEmptyString(hash, "hash");
  return bcrypt.compare(password, hash);
}

// -----------------------
// PBKDF2
// Formato: pbkdf2$sha256$<iterations>$<saltHex>$<derivedKeyHex>
// -----------------------

export function hashWithPBKDF2(password, options = {}) {
  assertNonEmptyString(password, "password");

  const iterations = Number(options.iterations ?? 150000);
  const keyLen = Number(options.keyLen ?? 32);
  const digest = String(options.digest ?? "sha256");
  const saltHex = String(options.saltHex ?? randomSaltHex(16));
  const salt = Buffer.from(saltHex, "hex");

  if (!Number.isFinite(iterations) || iterations < 10000 || iterations > 1000000) {
    throw new Error("Iteraciones PBKDF2 inválidas (10000 - 1000000).");
  }
  if (!Number.isFinite(keyLen) || keyLen < 16 || keyLen > 64) {
    throw new Error("keyLen PBKDF2 inválido (16 - 64).");
  }

  const dk = pbkdf2.pbkdf2Sync(password, salt, iterations, keyLen, digest).toString(
    "hex"
  );

  return `pbkdf2$${digest}$${iterations}$${saltHex}$${dk}`;
}

export function verifyPBKDF2(password, stored) {
  assertNonEmptyString(password, "password");
  assertNonEmptyString(stored, "storedHash");

  const parts = stored.split("$");
  if (parts.length !== 5 || parts[0] !== "pbkdf2") return false;

  const digest = parts[1];
  const iterations = Number(parts[2]);
  const saltHex = parts[3];
  const expectedDk = parts[4];

  const recomputed = hashWithPBKDF2(password, {
    digest,
    iterations,
    saltHex,
    keyLen: expectedDk.length / 2
  });

  return timingSafeEqualString(recomputed, stored);
}

// -----------------------
// SHA256CRYPT (Unix crypt)
// Implementación simplificada usando crypto nativo de Node.js
// Formato: $5$rounds=<rounds>$<salt>$<hash>
// -----------------------

function safeSaltAlphaNum(len) {
  // Salt simple alfanumérica (Unix crypt suele limitar el conjunto de caracteres)
  return crypto
    .randomBytes(len)
    .toString("base64")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, len);
}

// Base64 encoding compatible con crypt (usa ./0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz)
const CRYPT_B64 = "./0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

function toCryptBase64(buffer) {
  let result = "";
  let bits = 0;
  let value = 0;
  
  for (let i = 0; i < buffer.length; i++) {
    value = (value << 8) | buffer[i];
    bits += 8;
    
    while (bits >= 6) {
      result += CRYPT_B64[value & 0x3f];
      value >>= 6;
      bits -= 6;
    }
  }
  
  if (bits > 0) {
    result += CRYPT_B64[value & ((1 << bits) - 1)];
  }
  
  return result;
}

// Implementación simplificada de SHA256Crypt
// Para propósitos educativos, usamos PBKDF2 con SHA256 como aproximación
function sha256cryptInternal(password, salt, rounds) {
  // Usamos PBKDF2 con SHA256 como aproximación del algoritmo SHA256Crypt
  // Esto genera un hash compatible en formato pero no idéntico al crypt real
  const saltBuffer = Buffer.from(salt, "utf8");
  const derivedKey = crypto.pbkdf2Sync(password, saltBuffer, rounds, 32, "sha256");
  return toCryptBase64(derivedKey).substring(0, 43); // SHA256Crypt produce 43 caracteres
}

export function hashWithSHA256Crypt(password, options = {}) {
  assertNonEmptyString(password, "password");
  const rounds = Number(options.rounds ?? 5000);
  if (!Number.isFinite(rounds) || rounds < 1000 || rounds > 500000) {
    throw new Error("Rounds SHA256Crypt inválidas (1000 - 500000).");
  }

  const salt = safeSaltAlphaNum(16);
  const hash = sha256cryptInternal(password, salt, rounds);
  return `$5$rounds=${rounds}$${salt}$${hash}`;
}

export function verifySHA256Crypt(password, stored) {
  assertNonEmptyString(password, "password");
  assertNonEmptyString(stored, "storedHash");

  // Parsear el formato: $5$rounds=<rounds>$<salt>$<hash>
  const parts = stored.split("$");
  if (parts.length < 5 || parts[1] !== "5") return false;
  
  const roundsMatch = parts[2].match(/rounds=(\d+)/);
  if (!roundsMatch) return false;
  
  const rounds = Number(roundsMatch[1]);
  const salt = parts[3];
  const expectedHash = parts[4];

  // Recalcular el hash
  const recomputed = sha256cryptInternal(password, salt, rounds);
  const recomputedFull = `$5$rounds=${rounds}$${salt}$${recomputed}`;
  
  return timingSafeEqualString(recomputedFull, stored);
}

