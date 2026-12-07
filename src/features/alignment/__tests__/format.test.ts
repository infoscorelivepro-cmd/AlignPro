import { formatMm, formatPer100, moveText, shimText } from '../format';

describe('format', () => {
  it('usa la virgola e il segno', () => {
    expect(formatMm(0.2)).toBe('+0,20 mm');
    expect(formatMm(-0.456)).toBe('-0,46 mm');
    expect(formatMm(-0.001)).toBe('0,00 mm');
    expect(formatPer100(0.1)).toBe('+0,100 mm/100 mm');
  });

  it('descrive le correzioni ai piedi', () => {
    expect(shimText(0.45)).toBe('aggiungere 0,45 mm di spessori');
    expect(shimText(-0.85)).toBe('togliere 0,85 mm di spessori');
    expect(shimText(0.002)).toBe('nessuna correzione');
    expect(moveText(0.1)).toBe('spostare 0,10 mm verso ore 9');
    expect(moveText(-0.1)).toBe('spostare 0,10 mm verso ore 3');
  });
});
