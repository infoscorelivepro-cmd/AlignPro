import type {
  AlignmentResult,
  FeetCorrection,
  MachineGeometry,
  PlaneLine,
  PlaneResult,
} from './types';
import { slopeToMmPer100mm } from './units';

/** Posizione della macchina mobile in un punto x dell'asse, mm. */
export function positionAt(line: PlaneLine, x: number): number {
  return line.offsetAtCoupling + line.slope * x;
}

/** Correzioni ai piedi: quanto spostare ogni piede per portare la mobile in linea. */
export function feetCorrection(line: PlaneLine, geometry: MachineGeometry): FeetCorrection {
  assertGeometry(geometry);
  const frontX = geometry.couplingToFrontFeet;
  const rearX = geometry.couplingToFrontFeet + geometry.frontToRearFeet;
  return {
    front: -positionAt(line, frontX),
    rear: -positionAt(line, rearX),
  };
}

export function planeResult(line: PlaneLine, geometry: MachineGeometry): PlaneResult {
  return {
    line,
    offset: line.offsetAtCoupling,
    angularityPer100: slopeToMmPer100mm(line.slope),
    feet: feetCorrection(line, geometry),
  };
}

/** Punto d'incontro tra metodi di misura e risultati: ogni metodo produce le due rette. */
export function alignmentResult(
  lines: { vertical: PlaneLine; horizontal: PlaneLine },
  geometry: MachineGeometry,
): AlignmentResult {
  return {
    vertical: planeResult(lines.vertical, geometry),
    horizontal: planeResult(lines.horizontal, geometry),
  };
}

function assertGeometry(geometry: MachineGeometry): void {
  if (!(geometry.couplingToFrontFeet > 0) || !(geometry.frontToRearFeet > 0)) {
    throw new RangeError('Le distanze dei piedi devono essere maggiori di zero');
  }
}
