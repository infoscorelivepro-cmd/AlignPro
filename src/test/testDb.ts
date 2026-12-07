import { migrate } from '../storage/db';
import { memoryDb } from '../storage/testing/nodeDb';

/** Database in memoria condiviso tra il test e le schermate (via mock di useDb). */
export const testDb = { current: memoryDb() };

export async function resetTestDb() {
  testDb.current.close();
  testDb.current = memoryDb();
  await migrate(testDb.current);
}
