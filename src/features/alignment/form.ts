import type { DialReadings, ReverseDialInput } from '../../engine';
import { parseDecimal } from '../../engine';
import { toMm, type Quantity, type UnitSystem } from '../units/units';

/** Testo grezzo dei campi, come digitato dall'utente, nell'unità scelta nelle impostazioni. */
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

/** Chiave di traduzione dell'errore (sotto `errors.`). */
export type FormError =
  | 'required'
  | 'notANumber'
  | 'mustBePositive'
  | 'mustNotBeNegative'
  | 'planesCoincide';

export type FormErrors = Partial<Record<FieldKey, FormError>>;

/** Misure validate, sempre in mm. */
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

type Rule = 'any' | 'positive' | 'nonNegative';

/**
 * Converte e valida il modulo. Restituisce l'input per il motore, in mm, oppure gli
 * errori campo per campo. La freccia della staffa è facoltativa: vuota vale 0.
 */
export function parseForm(
  form: ReverseDialForm,
  units: UnitSystem = 'metric',
): { ok: true; value: ParsedForm } | { ok: false; errors: FormErrors } {
  const errors: FormErrors = {};

  const parse = (key: FieldKey, text: string, rule: Rule, optional = false): number => {
    if (text.trim() === '') {
      if (!optional) errors[key] = 'required';
      return 0;
    }
    const value = parseDecimal(text);
    if (value === null) {
      errors[key] = 'notANumber';
      return 0;
    }
    if (rule === 'positive' && !(value > 0)) errors[key] = 'mustBePositive';
    if (rule === 'nonNegative' && value < 0) errors[key] = 'mustNotBeNegative';
    return value;
  };

  const read = (key: FieldKey, text: string, q: Quantity, rule: Rule, optional = false) =>
    toMm(parse(key, text, rule, optional), q, units);

  const readDial = (name: 'dialA' | 'dialB'): DialReadings => ({
    r12: read(`${name}.r12`, form[name].r12, 'reading', 'any'),
    r3: read(`${name}.r3`, form[name].r3, 'reading', 'any'),
    r6: read(`${name}.r6`, form[name].r6, 'reading', 'any'),
    r9: read(`${name}.r9`, form[name].r9, 'reading', 'any'),
  });

  const couplingToA = read('couplingToA', form.couplingToA, 'distance', 'nonNegative');
  const couplingToB = read('couplingToB', form.couplingToB, 'distance', 'nonNegative');
  if (!errors.couplingToA && !errors.couplingToB && couplingToA + couplingToB <= 0) {
    errors.couplingToB = 'planesCoincide';
  }

  const value: ParsedForm = {
    rpm: parse('rpm', form.rpm, 'positive'),
    input: {
      dialA: readDial('dialA'),
      dialB: readDial('dialB'),
      couplingToA,
      couplingToB,
      sagA: read('sagA', form.sagA, 'reading', 'any', true),
      sagB: read('sagB', form.sagB, 'reading', 'any', true),
      geometry: {
        couplingToFrontFeet: read(
          'couplingToFrontFeet',
          form.couplingToFrontFeet,
          'distance',
          'positive',
        ),
        frontToRearFeet: read('frontToRearFeet', form.frontToRearFeet, 'distance', 'positive'),
      },
    },
  };

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, value };
}

/** Converte un numero in mm nel testo di un campo, nell'unità e lingua scelte. */
export type InputFormatter = (mm: number, q: Quantity) => string;

/**
 * Modulo precompilato con la geometria e i giri di una misura precedente.
 * Le letture dei comparatori restano vuote: vanno sempre rilevate di nuovo.
 */
export function prefillFrom(previous: ParsedForm, input: InputFormatter): ReverseDialForm {
  const { input: m, rpm } = previous;
  const sag = (v: number | undefined) => (v ? input(v, 'reading') : '');
  return {
    ...emptyForm(),
    couplingToA: input(m.couplingToA, 'distance'),
    couplingToB: input(m.couplingToB, 'distance'),
    couplingToFrontFeet: input(m.geometry.couplingToFrontFeet, 'distance'),
    frontToRearFeet: input(m.geometry.frontToRearFeet, 'distance'),
    rpm: String(rpm),
    sagA: sag(m.sagA),
    sagB: sag(m.sagB),
  };
}
