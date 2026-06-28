const path = require('path');
const fs = require('fs');
const { createClient } = require('@libsql/client');

// Local: usa arquivo SQLite. Producao (Vercel): usa Turso via TURSO_DATABASE_URL/TURSO_AUTH_TOKEN.
const url = process.env.TURSO_DATABASE_URL || `file:${path.join(__dirname, 'oficina.db')}`;
const authToken = process.env.TURSO_AUTH_TOKEN;

const client = createClient({ url, authToken });

let schemaReady = null;

function ensureSchema() {
  if (!schemaReady) {
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(Boolean);
    schemaReady = client.batch(statements, 'write');
  }
  return schemaReady;
}

// libsql nao aceita "undefined" como bind value (precisa ser null) - normaliza aqui
// para nao exigir esse cuidado manualmente em cada rota.
function sanitize(args) {
  return args.map(a => (a === undefined ? null : a));
}

async function get(sql, args = []) {
  const result = await client.execute({ sql, args: sanitize(args) });
  return result.rows[0];
}

async function all(sql, args = []) {
  const result = await client.execute({ sql, args: sanitize(args) });
  return result.rows;
}

async function run(sql, args = []) {
  return client.execute({ sql, args: sanitize(args) });
}

module.exports = { client, ensureSchema, get, all, run };
