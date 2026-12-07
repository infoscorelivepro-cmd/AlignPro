import type { TFunction } from 'i18next';

import type { Grade } from '../../engine';
import type { Language } from '../../i18n';
import {
  ANGULARITY_SYMBOL,
  angularityFromPer100,
  DIGITS,
  fromMm,
  SYMBOL,
  type Quantity,
  type UnitSystem,
} from './units';

const LOCALE: Record<Language, string> = { it: 'it-IT', en: 'en-US' };

export const GRADE_COLOR: Record<Grade, string> = {
  excellent: '#1E8E3E',
  acceptable: '#B26A00',
  out: '#C5221F',
};

export type Formatter = ReturnType<typeof createFormatter>;

/** Formattazione di numeri, unità e correzioni secondo lingua e unità scelte. */
export function createFormatter(language: Language, units: UnitSystem, t: TFunction) {
  const locale = LOCALE[language];

  const number = (value: number, digits: number, signed: boolean) => {
    const factor = 10 ** digits;
    const rounded = Math.round(value * factor) / factor;
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      signDisplay: signed ? 'exceptZero' : 'auto',
    }).format(rounded === 0 ? 0 : rounded);
  };

  const quantity = (mm: number, q: Quantity, signed: boolean) =>
    `${number(fromMm(mm, q, units), DIGITS[units][q], signed)} ${SYMBOL[units][q]}`;

  /** Valore arrotondato come verrebbe mostrato: per decidere "nessuna correzione". */
  const shown = (mm: number) => {
    const factor = 10 ** DIGITS[units].reading;
    return Math.round(fromMm(mm, 'reading', units) * factor) / factor;
  };

  return {
    language,
    units,
    locale,
    /** Lettura, offset o correzione (mm in ingresso), con segno. */
    reading: (mm: number) => quantity(mm, 'reading', true),
    /** Come reading, senza segno: per limiti e valori assoluti. */
    readingAbs: (mm: number) => quantity(Math.abs(mm), 'reading', false),
    distance: (mm: number) => quantity(mm, 'distance', false),
    /** Angolarità in mm/100 mm in ingresso. */
    angularity: (per100: number, signed = true) =>
      `${number(angularityFromPer100(per100, units), DIGITS[units].angularity, signed)} ${
        ANGULARITY_SYMBOL[units]
      }`,
    /** Numero per un campo di testo, nell'unità scelta e con il separatore della lingua. */
    input: (mm: number, q: Quantity) => {
      const v = fromMm(mm, q, units);
      const text = String(Number(v.toFixed(DIGITS[units][q] + 2)));
      return language === 'it' ? text.replace('.', ',') : text;
    },
    shim: (mm: number) => {
      const v = shown(mm);
      if (v === 0) return t('feet.none');
      const value = quantity(Math.abs(mm), 'reading', false);
      return t(v > 0 ? 'feet.addShims' : 'feet.removeShims', { value });
    },
    move: (mm: number) => {
      const v = shown(mm);
      if (v === 0) return t('feet.none');
      const value = quantity(Math.abs(mm), 'reading', false);
      return t(v > 0 ? 'feet.moveTo9' : 'feet.moveTo3', { value });
    },
    grade: (g: Grade) => t(`grade.${g}`),
    dateTime: (iso: string) =>
      new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso)),
    symbols: { reading: SYMBOL[units].reading, distance: SYMBOL[units].distance },
  };
}
