import type { AlignmentResult, Plane } from './types';
import { MM_PER_MIL } from './units';

/**
 * Tabella indicativa per giunti flessibili corti, in unità imperiali come viene
 * comunemente pubblicata (offset in mils, angolarità in mils/pollice).
 * I valori del costruttore della macchina o del giunto hanno sempre la precedenza.
 * Da confermare prima dell'uso in produzione.
 */
const IMPERIAL_TABLE = [
  { rpm: 600, offsetExcellent: 5.0, offsetAcceptable: 9.0, angExcellent: 0.5, angAcceptable: 1.0 },
  { rpm: 900, offsetExcellent: 3.0, offsetAcceptable: 6.0, angExcellent: 0.4, angAcceptable: 0.7 },
  { rpm: 1200, offsetExcellent: 2.5, offsetAcceptable: 4.0, angExcellent: 0.3, angAcceptable: 0.5 },
  { rpm: 1800, offsetExcellent: 2.0, offsetAcceptable: 3.0, angExcellent: 0.2, angAcceptable: 0.3 },
  { rpm: 3600, offsetExcellent: 1.0, offsetAcceptable: 1.5, angExcellent: 0.1, angAcceptable: 0.2 },
  { rpm: 7200, offsetExcellent: 0.5, offsetAcceptable: 1.0, angExcellent: 0.05, angAcceptable: 0.1 },
] as const;

export type Tolerance = {
  /** Riga della tabella usata, giri/min. */
  rpm: number;
  /** Offset al giunto, mm. */
  offsetExcellent: number;
  offsetAcceptable: number;
  /** Angolarità, mm ogni 100 mm. */
  angularityExcellent: number;
  angularityAcceptable: number;
};

/** 1 mil/pollice = 0,1 mm/100 mm. */
const MM100_PER_MIL_PER_INCH = 0.1;

export const TOLERANCE_TABLE: readonly Tolerance[] = IMPERIAL_TABLE.map((row) => ({
  rpm: row.rpm,
  offsetExcellent: row.offsetExcellent * MM_PER_MIL,
  offsetAcceptable: row.offsetAcceptable * MM_PER_MIL,
  angularityExcellent: row.angExcellent * MM100_PER_MIL_PER_INCH,
  angularityAcceptable: row.angAcceptable * MM100_PER_MIL_PER_INCH,
}));

/**
 * Tolleranza per una velocità: si usa la prima riga con giri >= velocità (scelta
 * prudente). Oltre l'ultima riga si usa l'ultima e `beyondTable` è true.
 */
export function toleranceForRpm(rpm: number): { tolerance: Tolerance; beyondTable: boolean } {
  if (!(rpm > 0)) throw new RangeError('I giri al minuto devono essere maggiori di zero');
  const row = TOLERANCE_TABLE.find((t) => t.rpm >= rpm);
  if (row) return { tolerance: row, beyondTable: false };
  return { tolerance: TOLERANCE_TABLE[TOLERANCE_TABLE.length - 1], beyondTable: true };
}

export type Grade = 'excellent' | 'acceptable' | 'out';

function grade(value: number, excellent: number, acceptable: number): Grade {
  const v = Math.abs(value);
  if (v <= excellent) return 'excellent';
  if (v <= acceptable) return 'acceptable';
  return 'out';
}

export type PlaneEvaluation = { offset: Grade; angularity: Grade };

export type Evaluation = Record<Plane, PlaneEvaluation> & {
  overall: Grade;
  tolerance: Tolerance;
};

const ORDER: Grade[] = ['excellent', 'acceptable', 'out'];

export function evaluate(result: AlignmentResult, tolerance: Tolerance): Evaluation {
  const plane = (p: Plane): PlaneEvaluation => ({
    offset: grade(result[p].offset, tolerance.offsetExcellent, tolerance.offsetAcceptable),
    angularity: grade(
      result[p].angularityPer100,
      tolerance.angularityExcellent,
      tolerance.angularityAcceptable,
    ),
  });
  const vertical = plane('vertical');
  const horizontal = plane('horizontal');
  const all = [vertical.offset, vertical.angularity, horizontal.offset, horizontal.angularity];
  const overall = ORDER[Math.max(...all.map((g) => ORDER.indexOf(g)))];
  return { vertical, horizontal, overall, tolerance };
}
