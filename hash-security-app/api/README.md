# Carpeta `/api` (estructura solicitada)

En Next.js **App Router**, las rutas API reales viven en:

- `app/api/hash/route.js`  → `POST /api/hash`
- `app/api/verify/route.js` → `POST /api/verify`
- `app/api/password/route.js` → `POST /api/password`

Esta carpeta `/api` existe para respetar la estructura pedida en el enunciado y
contiene utilidades de backend (por ejemplo, el store en memoria) que las rutas importan.

