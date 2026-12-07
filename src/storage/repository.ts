import type { Grade, ReverseDialInput } from '../engine';
import type { Db } from './db';

export type Machine = {
  id: number;
  name: string;
  type: string;
  createdAt: string;
};

export type Phase = 'as_found' | 'as_left';

export type AlignmentRecord = {
  id: number;
  machineId: number;
  createdAt: string;
  phase: Phase;
  method: 'reverse_dial';
  rpm: number;
  input: ReverseDialInput;
  overall: Grade;
};

export type NewAlignment = Omit<AlignmentRecord, 'id' | 'createdAt'>;

type MachineRow = { id: number; name: string; type: string; created_at: string };
type AlignmentRow = {
  id: number;
  machine_id: number;
  created_at: string;
  phase: Phase;
  method: 'reverse_dial';
  rpm: number;
  input_json: string;
  overall: Grade;
};

const toMachine = (r: MachineRow): Machine => ({
  id: r.id,
  name: r.name,
  type: r.type,
  createdAt: r.created_at,
});

const toAlignment = (r: AlignmentRow): AlignmentRecord => ({
  id: r.id,
  machineId: r.machine_id,
  createdAt: r.created_at,
  phase: r.phase,
  method: r.method,
  rpm: r.rpm,
  input: JSON.parse(r.input_json) as ReverseDialInput,
  overall: r.overall,
});

const now = () => new Date().toISOString();

export async function listMachines(db: Db): Promise<Machine[]> {
  const rows = await db.getAllAsync<MachineRow>(
    'SELECT id, name, type, created_at FROM machines ORDER BY name COLLATE NOCASE, id',
  );
  return rows.map(toMachine);
}

export async function getMachine(db: Db, id: number): Promise<Machine | null> {
  const row = await db.getFirstAsync<MachineRow>(
    'SELECT id, name, type, created_at FROM machines WHERE id = ?',
    id,
  );
  return row ? toMachine(row) : null;
}

export async function createMachine(
  db: Db,
  machine: { name: string; type: string },
): Promise<Machine> {
  const name = machine.name.trim();
  if (!name) throw new Error('Il nome della macchina è obbligatorio');
  const createdAt = now();
  const { lastInsertRowId } = await db.runAsync(
    'INSERT INTO machines (name, type, created_at) VALUES (?, ?, ?)',
    name,
    machine.type.trim(),
    createdAt,
  );
  return { id: lastInsertRowId, name, type: machine.type.trim(), createdAt };
}

/** Elimina la macchina e tutto il suo storico. */
export async function deleteMachine(db: Db, id: number): Promise<void> {
  await db.runAsync('DELETE FROM machines WHERE id = ?', id);
}

export async function saveAlignment(db: Db, a: NewAlignment): Promise<AlignmentRecord> {
  const createdAt = now();
  const { lastInsertRowId } = await db.runAsync(
    `INSERT INTO alignments (machine_id, created_at, phase, method, rpm, input_json, overall)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    a.machineId,
    createdAt,
    a.phase,
    a.method,
    a.rpm,
    JSON.stringify(a.input),
    a.overall,
  );
  return { ...a, id: lastInsertRowId, createdAt };
}

/** Storico di una macchina, dal più recente. */
export async function listAlignments(db: Db, machineId: number): Promise<AlignmentRecord[]> {
  const rows = await db.getAllAsync<AlignmentRow>(
    `SELECT id, machine_id, created_at, phase, method, rpm, input_json, overall
     FROM alignments WHERE machine_id = ? ORDER BY created_at DESC, id DESC`,
    machineId,
  );
  return rows.map(toAlignment);
}

export async function latestAlignment(
  db: Db,
  machineId: number,
): Promise<AlignmentRecord | null> {
  const [first] = await listAlignments(db, machineId);
  return first ?? null;
}
