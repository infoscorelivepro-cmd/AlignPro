import { DatabaseSync } from 'node:sqlite';

import type { Db } from '../db';

/** Adattatore del SQLite integrato in Node all'interfaccia usata dall'app, solo per i test. */
export function memoryDb(): Db & { close(): void } {
  const db = new DatabaseSync(':memory:');
  return {
    async execAsync(source) {
      db.exec(source);
    },
    async runAsync(source, ...params) {
      const r = db.prepare(source).run(...params);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    async getFirstAsync<T>(source: string, ...params: (string | number | null)[]) {
      return (db.prepare(source).get(...params) as T | undefined) ?? null;
    },
    async getAllAsync<T>(source: string, ...params: (string | number | null)[]) {
      return db.prepare(source).all(...params) as T[];
    },
    close() {
      db.close();
    },
  };
}
