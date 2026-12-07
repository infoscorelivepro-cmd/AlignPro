import { MM_PER_MIL } from '../../engine';

/**
 * Sistema di unità mostrato all'utente. Internamente tutto è in mm.
 * - metric: letture e distanze in mm, angolarità in mm/100 mm
 * - imperial: letture in mils, distanze in pollici, angolarità in mils/pollice
 */
export type UnitSystem = 'metric' | 'imperial';

/** reading = letture dei comparatori, offset, correzioni ai piedi; distance = quote della macchina. */
export type Quantity = 'reading' | 'distance';

const MM_PER_INCH = 25.4;

const MM_PER_UNIT: Record<UnitSystem, Record<Quantity, number>> = {
  metric: { reading: 1, distance: 1 },
  imperial: { reading: MM_PER_MIL, distance: MM_PER_INCH },
};

export const SYMBOL: Record<UnitSystem, Record<Quantity, string>> = {
  metric: { reading: 'mm', distance: 'mm' },
  imperial: { reading: 'mils', distance: 'in' },
};

export const ANGULARITY_SYMBOL: Record<UnitSystem, string> = {
  metric: 'mm/100 mm',
  imperial: 'mils/in',
};

/** Decimali mostrati e proposti nei campi. */
export const DIGITS: Record<UnitSystem, Record<Quantity | 'angularity', number>> = {
  metric: { reading: 2, distance: 0, angularity: 3 },
  imperial: { reading: 1, distance: 2, angularity: 2 },
};

export function toMm(value: number, q: Quantity, sys: UnitSystem): number {
  return value * MM_PER_UNIT[sys][q];
}

export function fromMm(valueMm: number, q: Quantity, sys: UnitSystem): number {
  return valueMm / MM_PER_UNIT[sys][q];
}

/** Da mm/100 mm (motore) all'unità di angolarità scelta. 1 mil/in = 0,1 mm/100 mm. */
export function angularityFromPer100(per100: number, sys: UnitSystem): number {
  return sys === 'metric' ? per100 : per100 * 10;
}
