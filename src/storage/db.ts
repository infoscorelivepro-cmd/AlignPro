/**
 * Sottoinsieme dell'API di expo-sqlite usato dall'app. Tenerlo minimo permette di
 * provare le query con il SQLite di Node nei test.
 */
export type Db = {
  execAsync(source: string): Promise<void>;
  runAsync(
    source: string,
    ...params: (string | number | null)[]
  ): Promise<{ lastInsertRowId: number; changes: number }>;
  getFirstAsync<T>(source: string, ...params: (string | number | null)[]): Promise<T | null>;
  getAllAsync<T>(source: string, ...params: (string | number | null)[]): Promise<T[]>;
};

export const DATABASE_NAME = 'alignpro.db';

/** Ogni voce porta il database alla versione successiva. Non modificare quelle esistenti. */
const MIGRATIONS: string[] = [
  `
  CREATE TABLE machines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    type TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE TABLE alignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    machine_id INTEGER NOT NULL REFERENCES machines(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    phase TEXT NOT NULL CHECK (phase IN ('as_found', 'as_left')),
    method TEXT NOT NULL CHECK (method IN ('reverse_dial')),
    rpm REAL NOT NULL CHECK (rpm > 0),
    input_json TEXT NOT NULL,
    overall TEXT NOT NULL CHECK (overall IN ('excellent', 'acceptable', 'out'))
  );
  CREATE INDEX alignments_machine_created ON alignments (machine_id, created_at DESC);
  `,
  `
  CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  `,
];

export const SCHEMA_VERSION = MIGRATIONS.length;

/** Prepara il database: chiavi esterne attive e migrazioni mancanti applicate in ordine. */
export async function migrate(db: Db): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  if (current > SCHEMA_VERSION) {
    throw new Error(`Database più recente dell'app (versione ${current})`);
  }
  for (let v = current; v < SCHEMA_VERSION; v++) {
    await db.execAsync(`BEGIN; ${MIGRATIONS[v]} PRAGMA user_version = ${v + 1}; COMMIT;`);
  }
}
