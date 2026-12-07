import { alignmentResult } from './alignment';
import type { AlignmentResult, MachineGeometry, PlaneLine } from './types';

/**
 * Metodo dei comparatori invertiti (reverse dial).
 *
 * Comparatore A: montato sull'albero della macchina mobile, legge il mozzo della
 * macchina fissa nel piano A, a distanza `couplingToA` dal centro del giunto (lato fisso).
 * Comparatore B: montato sull'albero della macchina fissa, legge il mozzo della
 * macchina mobile nel piano B, a distanza `couplingToB` dal centro del giunto (lato mobile).
 *
 * Letture in mm, con il segno del comparatore: positivo = stelo che rientra.
 * Le posizioni dell'orologio sono viste da dietro la macchina mobile guardando la fissa.
 * Di solito si azzera a ore 12 (r12 = 0), ma non è obbligatorio.
 */
export type DialReadings = {
  r12: number;
  r3: number;
  r6: number;
  r9: number;
};

export type ReverseDialInput = {
  dialA: DialReadings;
  dialB: DialReadings;
  /** Distanza centro giunto -> piano di lettura A, mm. */
  couplingToA: number;
  /** Distanza centro giunto -> piano di lettura B, mm. */
  couplingToB: number;
  /**
   * Freccia della staffa (bar sag) di ciascun comparatore: lettura a ore 6 con
   * azzeramento a ore 12 su un tubo rigido. Di norma negativa. Default 0.
   */
  sagA?: number;
  sagB?: number;
  geometry: MachineGeometry;
};

export type ValidityCheck = {
  dial: 'A' | 'B';
  /** (r12 + r6) - (r3 + r9), mm: dovrebbe essere vicino a zero. */
  discrepancy: number;
  ok: boolean;
};

export type ReverseDialResult = AlignmentResult & {
  validity: ValidityCheck[];
};

/** Tolleranza predefinita sulla regola "alto + basso = sinistra + destra", mm. */
export const DEFAULT_VALIDITY_TOLERANCE = 0.03;

/** Escursione verticale (ore 6 rispetto a ore 12) corretta per la freccia, mm. */
export function verticalTir(d: DialReadings, sag = 0): number {
  return d.r6 - d.r12 - sag;
}

/** Escursione orizzontale (ore 3 rispetto a ore 9), mm. La freccia si annulla. */
export function horizontalTir(d: DialReadings): number {
  return d.r3 - d.r9;
}

export function validityCheck(
  dial: 'A' | 'B',
  d: DialReadings,
  tolerance = DEFAULT_VALIDITY_TOLERANCE,
): ValidityCheck {
  const discrepancy = d.r12 + d.r6 - (d.r3 + d.r9);
  return { dial, discrepancy, ok: Math.abs(discrepancy) <= tolerance };
}

/**
 * Retta della macchina mobile da due escursioni.
 * Nel piano A la mobile è a +tirA/2 rispetto alla fissa; nel piano B a -tirB/2.
 */
export function lineFromTirs(
  tirA: number,
  tirB: number,
  couplingToA: number,
  couplingToB: number,
): PlaneLine {
  if (!(couplingToA >= 0) || !(couplingToB >= 0) || couplingToA + couplingToB <= 0) {
    throw new RangeError('Le distanze dei piani di lettura non sono valide');
  }
  const xA = -couplingToA;
  const xB = couplingToB;
  const yA = tirA / 2;
  const yB = -tirB / 2;
  const slope = (yB - yA) / (xB - xA);
  return { slope, offsetAtCoupling: yA - slope * xA };
}

export function reverseDial(
  input: ReverseDialInput,
  validityTolerance = DEFAULT_VALIDITY_TOLERANCE,
): ReverseDialResult {
  const { dialA, dialB, couplingToA, couplingToB, sagA = 0, sagB = 0, geometry } = input;
  const vertical = lineFromTirs(
    verticalTir(dialA, sagA),
    verticalTir(dialB, sagB),
    couplingToA,
    couplingToB,
  );
  const horizontal = lineFromTirs(
    horizontalTir(dialA),
    horizontalTir(dialB),
    couplingToA,
    couplingToB,
  );
  return {
    ...alignmentResult({ vertical, horizontal }, geometry),
    validity: [
      validityCheck('A', dialA, validityTolerance),
      validityCheck('B', dialB, validityTolerance),
    ],
  };
}
