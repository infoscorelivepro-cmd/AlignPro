import i18n from '../../../i18n';
import { createFormatter } from '../../units/format';
import { emptyForm, parseForm, prefillFrom, type ReverseDialForm } from '../form';

function filled(): ReverseDialForm {
  return {
    couplingToA: '100',
    couplingToB: '100',
    couplingToFrontFeet: '250',
    frontToRearFeet: '400',
    rpm: '1500',
    dialA: { r12: '0', r3: '0,1', r6: '0,2', r9: '0,1' },
    dialB: { r12: '0', r3: '-0,3', r6: '-0,6', r9: '-0,3' },
    sagA: '',
    sagB: '-0,02',
  };
}

describe('parseForm', () => {
  it('converte un modulo completo, con la virgola decimale', () => {
    const result = parseForm(filled());
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    expect(result.value.rpm).toBe(1500);
    expect(result.value.input.dialA).toEqual({ r12: 0, r3: 0.1, r6: 0.2, r9: 0.1 });
    expect(result.value.input.dialB.r6).toBeCloseTo(-0.6, 12);
    expect(result.value.input.sagA).toBe(0);
    expect(result.value.input.sagB).toBeCloseTo(-0.02, 12);
    expect(result.value.input.geometry).toEqual({ couplingToFrontFeet: 250, frontToRearFeet: 400 });
  });

  it('il modulo vuoto segnala i campi obbligatori ma non la freccia', () => {
    const result = parseForm(emptyForm());
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.rpm).toBe('required');
    expect(result.errors['dialA.r6']).toBe('required');
    expect(result.errors['dialA.r12']).toBeUndefined(); // precompilato a 0
    expect(result.errors.sagA).toBeUndefined();
  });

  it('segnala numeri non validi e valori fuori dominio', () => {
    const form = filled();
    form.dialB.r3 = 'abc';
    form.rpm = '0';
    form.couplingToA = '-5';
    form.frontToRearFeet = '0';
    const result = parseForm(form);
    if (result.ok) throw new Error('doveva fallire');
    expect(result.errors).toEqual({
      'dialB.r3': 'notANumber',
      rpm: 'mustBePositive',
      couplingToA: 'mustNotBeNegative',
      frontToRearFeet: 'mustBePositive',
    });
  });

  it('rifiuta i due piani di lettura coincidenti', () => {
    const form = filled();
    form.couplingToA = '0';
    form.couplingToB = '0';
    const result = parseForm(form);
    if (result.ok) throw new Error('doveva fallire');
    expect(result.errors.couplingToB).toBe('planesCoincide');
  });
});

describe('prefillFrom', () => {
  it('riporta geometria, giri e freccia, ma non le letture', () => {
    const parsed = parseForm(filled());
    if (!parsed.ok) throw new Error('modulo non valido');
    const fmt = createFormatter('it', 'metric', i18n.getFixedT('it'));
    const form = prefillFrom(parsed.value, fmt.input);
    expect(form.couplingToFrontFeet).toBe('250');
    expect(form.rpm).toBe('1500');
    expect(form.sagA).toBe('');
    expect(form.sagB).toBe('-0,02');
    expect(form.dialA).toEqual({ r12: '0', r3: '', r6: '', r9: '' });
    // Il modulo precompilato, una volta completate le letture, torna identico.
    const again = parseForm({ ...form, dialA: filled().dialA, dialB: filled().dialB });
    expect(again).toEqual(parsed);
  });
});

describe('unità imperiali', () => {
  it('converte mils e pollici in mm', () => {
    const result = parseForm(
      {
        ...filled(),
        couplingToA: '4',
        couplingToB: '4',
        couplingToFrontFeet: '10',
        frontToRearFeet: '16',
        dialA: { r12: '0', r3: '5', r6: '10', r9: '5' },
        sagB: '',
      },
      'imperial',
    );
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    expect(result.value.input.couplingToA).toBeCloseTo(101.6, 9);
    expect(result.value.input.geometry.frontToRearFeet).toBeCloseTo(406.4, 9);
    expect(result.value.input.dialA.r6).toBeCloseTo(0.254, 12);
    expect(result.value.rpm).toBe(1500);
  });

  it('precompila nelle unità imperiali', () => {
    const parsed = parseForm(filled());
    if (!parsed.ok) throw new Error('modulo non valido');
    const fmt = createFormatter('en', 'imperial', i18n.getFixedT('en'));
    const form = prefillFrom(parsed.value, fmt.input);
    expect(form.couplingToFrontFeet).toBe('9.8425'); // 250 mm
    expect(form.sagB).toBe('-0.787'); // -0,02 mm
  });
});
