# Hash Security App (Next.js + React + JavaScript)

Aplicación web **educativa y funcional** para demostrar el uso de **algoritmos hash** y **validación de datos** en seguridad informática:

- Integridad de la información
- Firmas “digitales” (simuladas)
- Gestión de contraseñas (hash + verificación)

> **Importante**: este proyecto es para aprendizaje. En una app real debes endurecer validaciones, no exponer hashes, usar persistencia real, rate limiting, etc.

## Cómo correr el proyecto

Desde la carpeta del proyecto:

```bash
cd medinaSeguridad/hash-security-app
npm install
npm run dev
```

Luego abre `http://localhost:3000`.

## Dependencias (principales)

- **next**, **react**, **react-dom**: framework + UI (App Router)
- **crypto-js**: hashing SHA256/SHA384/SHA512 (usable en Node y browser)
- **crypto** (Node.js built-in): integridad + comparación segura (`timingSafeEqual`) + salts
- **bcrypt**: hashing de contraseñas con costo adaptativo
- **pbkdf2**: derivación de clave PBKDF2 (iteraciones + sal)
- **sha-crypt**: SHA256Crypt (formato tipo Unix `$5$...`)

## Estructura del proyecto

```
hash-security-app/
  app/
    api/
      hash/route.js        POST /api/hash
      verify/route.js      POST /api/verify
      password/route.js    POST /api/password
    page.js                Home
    hash/page.js           Generador de Hash
    integrity/page.js      Verificador de Integridad
    passwords/page.js      Gestión de Contraseñas
    signatures/page.js     Firma Digital (Simulada)
  components/
    Nav.js
    PageHeader.js
    AlgorithmInfo.js
    ResultBox.js
    CardLink.js
  lib/
    hashUtils.js           SHA256/SHA384/SHA512 (crypto-js)
    integrityUtils.js      Integridad (crypto Node)
    passwordUtils.js       Bcrypt, PBKDF2, SHA256Crypt
  api/
    _memoryStore.js        store en memoria (simulación)
    README.md              nota sobre App Router
  styles/
    globals.css
  package.json
```

## Rutas API (backend)

### `POST /api/hash`

Genera hash SHA2.

Body JSON:

```json
{ "text": "hola", "algorithm": "SHA256" }
```

Respuesta:

```json
{ "ok": true, "algorithm": "SHA256", "hash": "..." }
```

### `POST /api/verify`

Verifica integridad (recalcula y compara).

Body JSON:

```json
{ "text": "hola", "hash": "<hash esperado>", "algorithm": "SHA256" }
```

Respuesta:

```json
{ "ok": true, "valid": true, "message": "Integridad válida" }
```

### `POST /api/password`

Hash y verificación de contraseñas con “memoria” simulada.

- Crear hash y guardarlo:

```json
{ "action": "hash", "algorithm": "BCRYPT", "password": "secret", "cost": 10 }
```

- Verificar (login) contra el hash guardado:

```json
{ "action": "verify", "password": "secret" }
```

- Ver estado:

```json
{ "action": "status" }
```

- Limpiar memoria:

```json
{ "action": "clear" }
```

## Notas de seguridad (por qué está separado así)

- La UI está en `app/*/page.js` (React).
- El “backend” está en `app/api/*/route.js` (Next API Routes con App Router).
- La lógica criptográfica está en `lib/*` (reutilizable y testeable).

Además:

- **Integridad** usa comparación segura (`crypto.timingSafeEqual`) en `lib/integrityUtils.js`.
- **Contraseñas** usan funciones lentas (bcrypt / PBKDF2 / SHA256Crypt) en `lib/passwordUtils.js`.
- El “almacenamiento” en `api/_memoryStore.js` es solo demostración y no persistirá siempre.

