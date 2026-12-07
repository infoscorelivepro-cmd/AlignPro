import { useSQLiteContext } from 'expo-sqlite';

import type { Db } from './db';

/** Database dell'app, fornito da SQLiteProvider in App.tsx. */
export function useDb(): Db {
  return useSQLiteContext() as unknown as Db;
}
