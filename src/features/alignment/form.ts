import type { DialReadings, ReverseDialInput } from '../../engine';
import { parseDecimal } from '../../engine';

/** Testo grezzo dei campi, come digitato dall'utente. Lunghezze e letture in mm. */
export type ReverseDialForm = {
  couplingToA: string;
  couplingToB: string;
  couplingToFrontFeet: string;
  frontToRearFeet: string;
  rpm: string;
  dialA: Record<keyof DialReadings, string>;
  dialB: Record<keyof DialReadings, string>;
  sagA: string;
  sagB: string;
};

export type FieldKey =
  | 'couplingToA'
  | 'couplingToB'
  | 'couplingToFrontFeet'
  | 'frontToRearFeet'
  | 'rpm'
  | 'sagA'
  | 'sagB'
  | `dialA.${keyof DialReadings}`
  | `dialB.${keyof DialReadings}`;

export type FormErrors = Partial<Record<FieldKey, string>>;

export type ParsedForm = { input: ReverseDialInput; rpm: number };

const EMPTY_DIAL = { r12: '0', r3: '', r6: '', r9: '' };

export function emptyForm(): ReverseDialForm {
  return {
    couplingToA: '',
    couplingToB: '',
    couplingToFrontFeet: '',
    frontToRearFeet: '',
    rpm: '',
    dialA: { ...EMPTY_DIAL },
    dialB: { ...EMPTY_DIAL },
    sagA: '',
    sagB: '',
  };
}

const REQUIRED = 'Campo obbligatorio';
const NOT_A_NUMBER = 'Numero non valido';
const MUST_BE_POSITIVE = 'Deve essere maggiore di zero';
const MUST_NOT_BE_NEGATIVE = 'Non può essere negativo';

type Rule = 'any' | 'positive' | 'nonNegative';

/**
 * Converte e valida il modulo. Restituisce l'input per il motore oppure gli errori
 * campo per campo. La freccia della staffa è facoltativa: vuota vale 0.
 */
export function parseForm(
  form: ReverseDialForm,
): { ok: true; value: ParsedForm } | { ok: false; errors: FormErrors } {
  const errors: FormErrors = {};

  const read = (key: FieldKey, text: string, rule: Rule, optional = false): number => {
    if (text.trim() === '') {
      if (!optional) errors[key] = REQUIRED;
      return 0;
    }
    const value = parseDecimal(text);
    if (value === null) {
      errors[key] = NOT_A_NUMBER;
      return 0;
    }
    if (rule === 'positive' && !(value > 0)) errors[key] = MUST_BE_POSITIVE;
    if (rule === 'nonNegative' && value < 0) errors[key] = MUST_NOT_BE_NEGATIVE;
    return value;
  };

  const readDial = (name: 'dialA' | 'dialB'): DialReadings => ({
    r12: read(`${name}.r12`, form[name].r12, 'any'),
    r3: read(`${name}.r3`, form[name].r3, 'any'),
    r6: read(`${name}.r6`, form[name].r6, 'any'),
    r9: read(`${name}.r9`, form[name].r9, 'any'),
  });

  const couplingToA = read('couplingToA', form.couplingToA, 'nonNegative');
  const couplingToB = read('couplingToB', form.couplingToB, 'nonNegative');
  if (!errors.couplingToA && !errors.couplingToB && couplingToA + couplingToB <= 0) {
    errors.couplingToB = 'La distanza tra i comparatori deve essere maggiore di zero';
  }

  const value: ParsedForm = {
    rpm: read('rpm', form.rpm, 'positive'),
    input: {
      dialA: readDial('dialA'),
      dialB: readDial('dialB'),
      couplingToA,
      couplingToB,
      sagA: read('sagA', form.sagA, 'any', true),
      sagB: read('sagB', form.sagB, 'any', true),
      geometry: {
        couplingToFrontFeet: read('couplingToFrontFeet', form.couplingToFrontFeet, 'positive'),
        frontToRearFeet: read('frontToRearFeet', form.frontToRearFeet, 'positive'),
      },
    },
  };

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, value };
}

const toText = (n: number | undefined) =>
  n === undefined || n === 0 ? '' : String(n).replace('.', ',');

/**
 * Modulo precompilato con la geometria e i giri di una misura precedente.
 * Le letture dei comparatori restano vuote: vanno sempre rilevate di nuovo.
 */
export function prefillFrom(previous: ParsedForm): ReverseDialForm {
  const { input, rpm } = previous;
  return {
    ...emptyForm(),
    couplingToA: String(input.couplingToA).replace('.', ','),
    couplingToB: String(input.couplingToB).replace('.', ','),
    couplingToFrontFeet: String(input.geometry.couplingToFrontFeet).replace('.', ','),
    frontToRearFeet: String(input.geometry.frontToRearFeet).replace('.', ','),
    rpm: String(rpm).replace('.', ','),
    sagA: toText(input.sagA),
    sagB: toText(input.sagB),
  };
}
