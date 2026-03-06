// Almacenamiento en memoria (DEMO).
// Importante: en entornos serverless, la memoria no es persistente.
// Para una app real se usaría base de datos/redis/etc.

export const memoryStore = {
  passwordEntry: null
};

export function setPasswordEntry(entry) {
  memoryStore.passwordEntry = entry;
}

export function getPasswordEntry() {
  return memoryStore.passwordEntry;
}

export function clearPasswordEntry() {
  memoryStore.passwordEntry = null;
}

