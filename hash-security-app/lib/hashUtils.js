// Lógica criptográfica (hashes rápidos) para fines educativos.
// Usamos crypto-js porque funciona tanto en Node como en navegador.
// Nota: Para contraseñas NO se recomienda SHA-2 directo (es muy rápido).

import CryptoJS from "crypto-js";

export function sha256Hash(text) {
  return CryptoJS.SHA256(String(text)).toString(CryptoJS.enc.Hex);
}

export function sha384Hash(text) {
  return CryptoJS.SHA384(String(text)).toString(CryptoJS.enc.Hex);
}

export function sha512Hash(text) {
  return CryptoJS.SHA512(String(text)).toString(CryptoJS.enc.Hex);
}

export function hashByAlgorithm(text, algorithm) {
  const a = String(algorithm || "").toUpperCase();
  if (a === "SHA256") return sha256Hash(text);
  if (a === "SHA384") return sha384Hash(text);
  if (a === "SHA512") return sha512Hash(text);
  throw new Error("Algoritmo no soportado para hashing: " + algorithm);
}

