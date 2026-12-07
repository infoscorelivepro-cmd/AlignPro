/** 1 mil = 0,001 pollici = 0,0254 mm. */
export const MM_PER_MIL = 0.0254;

export type LengthUnit = 'mm' | 'mils';

export function toMm(value: number, unit: LengthUnit): number {
  return unit === 'mm' ? value : value * MM_PER_MIL;
}

export function fromMm(valueMm: number, unit: LengthUnit): number {
  return unit === 'mm' ? valueMm : valueMm / MM_PER_MIL;
}

/** Pendenza adimensionale (mm/mm) -> mm ogni 100 mm. */
export function slopeToMmPer100mm(slope: number): number {
  return slope * 100;
}

/** Pendenza adimensionale (in/in) -> mils per pollice. 1 mil/in = 0,1 mm/100 mm. */
export function slopeToMilsPerInch(slope: number): number {
  return slope * 1000;
}

const DECIMAL_RE = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/;

/**
 * Converte un numero scritto dall'utente accettando sia la virgola sia il punto
 * come separatore decimale ("0,05", "-0.12", ",5"). Restituisce null se il testo
 * non è un numero valido. Non accetta separatori delle migliaia.
 */
export function parseDecimal(text: string): number | null {
  const trimmed = text.trim().replace(/\s+/g, '');
  if (!DECIMAL_RE.test(trimmed)) return null;
  const value = Number(trimmed.replace(',', '.'));
  return Number.isFinite(value) ? value : null;
}
