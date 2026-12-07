/**
 * @jest-environment node
 */
import { migrate } from '../db';
import { DEFAULT_SETTINGS, loadSettings, saveSetting } from '../settings';
import { memoryDb } from '../testing/nodeDb';

describe('settings', () => {
  let db: ReturnType<typeof memoryDb>;
  beforeEach(async () => {
    db = memoryDb();
    await migrate(db);
  });
  afterEach(() => db.close());

  it('senza salvataggi restituisce i valori predefiniti', async () => {
    expect(await loadSettings(db)).toEqual(DEFAULT_SETTINGS);
  });

  it('salva e sovrascrive', async () => {
    await saveSetting(db, 'units', 'imperial');
    await saveSetting(db, 'language', 'en');
    await saveSetting(db, 'language', 'it');
    expect(await loadSettings(db)).toEqual({ language: 'it', units: 'imperial' });
  });

  it('rifiuta e ignora valori non validi', async () => {
    await expect(saveSetting(db, 'units', 'cubits' as never)).rejects.toThrow(RangeError);
    await db.runAsync("INSERT INTO settings (key, value) VALUES ('units', 'cubits')");
    expect((await loadSettings(db)).units).toBe('metric');
  });

  it('migra un database della versione 1 senza perdere dati', async () => {
    const old = memoryDb();
    await old.execAsync(
      "CREATE TABLE machines (id INTEGER PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL); PRAGMA user_version = 1;",
    );
    await old.runAsync("INSERT INTO machines (name, created_at) VALUES ('Pompa', 'x')");
    await migrate(old);
    expect(await loadSettings(old)).toEqual(DEFAULT_SETTINGS);
    const row = await old.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM machines');
    expect(row?.n).toBe(1);
    old.close();
  });
});
