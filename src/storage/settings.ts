import type { UnitSystem } from '../features/units/units';
import type { Language } from '../i18n';
import type { Db } from './db';

/** 'system' = segue la lingua del telefono. */
export type LanguagePreference = Language | 'system';

export type Settings = {
  language: LanguagePreference;
  units: UnitSystem;
};

export const DEFAULT_SETTINGS: Settings = { language: 'system', units: 'metric' };

const VALID: { [K in keyof Settings]: readonly Settings[K][] } = {
  language: ['system', 'it', 'en'],
  units: ['metric', 'imperial'],
};

export async function loadSettings(db: Db): Promise<Settings> {
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    'SELECT key, value FROM settings',
  );
  const settings: Settings = { ...DEFAULT_SETTINGS };
  for (const { key, value } of rows) {
    if (key === 'language' && (VALID.language as readonly string[]).includes(value)) {
      settings.language = value as LanguagePreference;
    }
    if (key === 'units' && (VALID.units as readonly string[]).includes(value)) {
      settings.units = value as UnitSystem;
    }
  }
  return settings;
}

export async function saveSetting<K extends keyof Settings>(
  db: Db,
  key: K,
  value: Settings[K],
): Promise<void> {
  if (!(VALID[key] as readonly string[]).includes(value)) {
    throw new RangeError(`Valore non valido per ${key}`);
  }
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    key,
    value,
  );
}
