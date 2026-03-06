const INFO = {
  SHA256:
    "SHA-256 produce 256 bits (64 hex). Muy usado para integridad y como parte de protocolos. No es ideal para contraseñas porque es rápido.",
  SHA384:
    "SHA-384 produce 384 bits (96 hex). Variante de SHA-2 con mayor salida y resistencia teórica que SHA-256.",
  SHA512:
    "SHA-512 produce 512 bits (128 hex). Muy usado para integridad. En 64-bit suele ser rápido, por lo que tampoco es ideal para contraseñas.",
  BCRYPT:
    "bcrypt es un hash adaptativo para contraseñas: usa sal y un costo (work factor) que lo hace lento y resistente a fuerza bruta.",
  PBKDF2:
    "PBKDF2 deriva una clave aplicando HMAC muchas veces (iteraciones) + sal. Mientras más iteraciones, más costoso para atacantes (y para ti).",
  SHA256CRYPT:
    "SHA256Crypt (Unix crypt SHA-256) es un esquema con sal y rondas. Se usa en sistemas tipo Unix para almacenar hashes de contraseñas."
};

export default function AlgorithmInfo({ algorithm }) {
  if (!algorithm) return null;

  return (
    <div className="callout">
      <div className="calloutTitle">¿Qué es {algorithm}?</div>
      <div className="calloutBody">{INFO[algorithm] || "—"}</div>
    </div>
  );
}

