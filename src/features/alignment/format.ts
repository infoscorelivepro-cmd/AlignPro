import type { Grade } from '../../engine';

const nf = (digits: number) =>
  new Intl.NumberFormat('it-IT', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    signDisplay: 'exceptZero',
  });

const MM = nf(2);
const PER100 = nf(3);

/** Arrotonda e toglie lo zero negativo, così -0,001 diventa 0,00. */
function clean(value: number, digits: number): number {
  const factor = 10 ** digits;
  const rounded = Math.round(value * factor) / factor;
  return rounded === 0 ? 0 : rounded;
}

export function formatMm(value: number): string {
  return `${MM.format(clean(value, 2))} mm`;
}

export function formatPer100(value: number): string {
  return `${PER100.format(clean(value, 3))} mm/100 mm`;
}

/** Testo della correzione per i piedi nel piano verticale. */
export function shimText(correction: number): string {
  const v = clean(correction, 2);
  if (v === 0) return 'nessuna correzione';
  return v > 0
    ? `aggiungere ${formatMm(v).replace('+', '')} di spessori`
    : `togliere ${formatMm(-v).replace('+', '')} di spessori`;
}

/** Testo della correzione per i piedi nel piano orizzontale. */
export function moveText(correction: number): string {
  const v = clean(correction, 2);
  if (v === 0) return 'nessuna correzione';
  return v > 0
    ? `spostare ${formatMm(v).replace('+', '')} verso ore 9`
    : `spostare ${formatMm(-v).replace('+', '')} verso ore 3`;
}

export const GRADE_LABEL: Record<Grade, string> = {
  excellent: 'Ottimo',
  acceptable: 'Accettabile',
  out: 'Fuori tolleranza',
};

export const GRADE_COLOR: Record<Grade, string> = {
  excellent: '#1E8E3E',
  acceptable: '#B26A00',
  out: '#C5221F',
};
