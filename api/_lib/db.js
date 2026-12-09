import { createClient } from '@libsql/client';

let client = null;

// Lazily-created singleton so tests can point TURSO_DATABASE_URL at a local file.
export function getDb() {
  if (client) return client;

  const url = process.env.TURSO_DATABASE_URL;
  if (!url) {
    throw new Error('TURSO_DATABASE_URL env var is not set');
  }

  client = createClient({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  });
  return client;
}

export default getDb;
