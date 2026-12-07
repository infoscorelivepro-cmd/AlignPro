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
    expect(result.errors.rpm).toBe('Campo obbligatorio');
    expect(result.errors['dialA.r6']).toBe('Campo obbligatorio');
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
      'dialB.r3': 'Numero non valido',
      rpm: 'Deve essere maggiore di zero',
      couplingToA: 'Non può essere negativo',
      frontToRearFeet: 'Deve essere maggiore di zero',
    });
  });

  it('rifiuta i due piani di lettura coincidenti', () => {
    const form = filled();
    form.couplingToA = '0';
    form.couplingToB = '0';
    const result = parseForm(form);
    if (result.ok) throw new Error('doveva fallire');
    expect(result.errors.couplingToB).toMatch(/distanza tra i comparatori/);
  });
});

describe('prefillFrom', () => {
  it('riporta geometria, giri e freccia, ma non le letture', () => {
    const parsed = parseForm(filled());
    if (!parsed.ok) throw new Error('modulo non valido');
    const form = prefillFrom(parsed.value);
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
