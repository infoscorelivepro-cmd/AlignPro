/**
 * @jest-environment node
 */
import { migrate, SCHEMA_VERSION } from '../db';
import {
  createMachine,
  deleteMachine,
  getMachine,
  latestAlignment,
  listAlignments,
  listMachines,
  saveAlignment,
  type NewAlignment,
} from '../repository';
import { memoryDb } from '../testing/nodeDb';

const input = {
  dialA: { r12: 0, r3: 0.1, r6: 0.2, r9: 0.1 },
  dialB: { r12: 0, r3: -0.3, r6: -0.6, r9: -0.3 },
  couplingToA: 100,
  couplingToB: 100,
  geometry: { couplingToFrontFeet: 250, frontToRearFeet: 400 },
};

function alignment(machineId: number, phase: NewAlignment['phase'] = 'as_found'): NewAlignment {
  return { machineId, phase, method: 'reverse_dial', rpm: 1500, input, overall: 'out' };
}

describe('repository', () => {
  let db: ReturnType<typeof memoryDb>;

  beforeEach(async () => {
    db = memoryDb();
    await migrate(db);
  });
  afterEach(() => db.close());

  it('applica le migrazioni una sola volta', async () => {
    await migrate(db);
    const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    expect(row?.user_version).toBe(SCHEMA_VERSION);
  });

  it('crea, elenca in ordine alfabetico e legge le macchine', async () => {
    const pompa = await createMachine(db, { name: '  Pompa 2 ', type: 'Centrifuga' });
    await createMachine(db, { name: 'motore', type: '' });
    expect(pompa.name).toBe('Pompa 2');
    expect((await listMachines(db)).map((m) => m.name)).toEqual(['motore', 'Pompa 2']);
    expect(await getMachine(db, pompa.id)).toEqual(pompa);
    expect(await getMachine(db, 999)).toBeNull();
  });

  it('rifiuta una macchina senza nome', async () => {
    await expect(createMachine(db, { name: '   ', type: 'x' })).rejects.toThrow('obbligatorio');
  });

  it('salva lo storico e lo restituisce dal più recente', async () => {
    const m = await createMachine(db, { name: 'Pompa', type: '' });
    const first = await saveAlignment(db, alignment(m.id, 'as_found'));
    const second = await saveAlignment(db, alignment(m.id, 'as_left'));
    const history = await listAlignments(db, m.id);
    expect(history.map((a) => a.id)).toEqual([second.id, first.id]);
    expect(history[0].input).toEqual(input);
    expect(history[0].phase).toBe('as_left');
    expect((await latestAlignment(db, m.id))?.id).toBe(second.id);
  });

  it("eliminare una macchina cancella anche il suo storico", async () => {
    const m = await createMachine(db, { name: 'Pompa', type: '' });
    const other = await createMachine(db, { name: 'Altra', type: '' });
    await saveAlignment(db, alignment(m.id));
    await saveAlignment(db, alignment(other.id));
    await deleteMachine(db, m.id);
    const count = await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM alignments');
    expect(count?.n).toBe(1);
    expect(await listAlignments(db, other.id)).toHaveLength(1);
  });

  it('il database rifiuta valori non validi', async () => {
    const m = await createMachine(db, { name: 'Pompa', type: '' });
    await expect(saveAlignment(db, { ...alignment(m.id), rpm: 0 })).rejects.toThrow();
    await expect(saveAlignment(db, alignment(12345))).rejects.toThrow();
  });
});
