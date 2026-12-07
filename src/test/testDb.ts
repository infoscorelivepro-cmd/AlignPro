import { migrate } from '../storage/db';
import { saveSetting } from '../storage/settings';
import { memoryDb } from '../storage/testing/nodeDb';

/** Database in memoria condiviso tra il test e le schermate (via mock di useDb). */
export const testDb = { current: memoryDb() };

export async function resetTestDb() {
  testDb.current.close();
  testDb.current = memoryDb();
  await migrate(testDb.current);
  // I test delle schermate controllano i testi italiani, indipendentemente dalla lingua del sistema.
  await saveSetting(testDb.current, 'language', 'it');
}
