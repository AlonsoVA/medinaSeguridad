import Link from "next/link";
import PageHeader from "../components/PageHeader";
import CardLink from "../components/CardLink";

export default function HomePage() {
  return (
    <div className="stack">
      <PageHeader
        title="Hash Security App"
        subtitle="Aplicación educativa para entender hashing, integridad, contraseñas y firmas simuladas."
      />

      <section className="grid">
        <CardLink
          title="Generador de Hash"
          description="Genera SHA256 / SHA384 / SHA512 a partir de un texto."
          href="/hash"
        />
        <CardLink
          title="Verificador de Integridad"
          description="Recalcula el hash y valida si el contenido fue alterado."
          href="/integrity"
        />
        <CardLink
          title="Gestión de Contraseñas"
          description="Hashea y verifica contraseñas con Bcrypt, PBKDF2 y SHA256Crypt."
          href="/passwords"
        />
        <CardLink
          title="Firma Digital (Simulada)"
          description="Guarda el hash como “firma” y valida si un documento cambió."
          href="/signatures"
        />
      </section>

      <section className="card">
        <h2>Notas importantes</h2>
        <ul className="list">
          <li>
            <strong>Hash != cifrado</strong>: un hash es un resumen unidireccional
            (no se “desencripta”).
          </li>
          <li>
            <strong>Integridad</strong>: si cambia 1 byte del mensaje, el hash
            cambia completamente (efecto avalancha).
          </li>
          <li>
            <strong>Contraseñas</strong>: se recomiendan funciones lentas (bcrypt,
            PBKDF2, scrypt, argon2) para resistir fuerza bruta.
          </li>
          <li>
            <strong>Firmas reales</strong>: usan criptografía asimétrica (clave
            privada/ pública). Aquí simulamos la idea guardando un hash.
          </li>
        </ul>
        <p className="muted">
          Ir a: <Link href="/hash">/hash</Link>,{" "}
          <Link href="/integrity">/integrity</Link>,{" "}
          <Link href="/passwords">/passwords</Link>,{" "}
          <Link href="/signatures">/signatures</Link>.
        </p>
      </section>
    </div>
  );
}

