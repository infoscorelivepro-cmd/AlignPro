import i18n from '../../../i18n';
import { createFormatter } from '../format';
import { fromMm, toMm } from '../units';

const fmt = (lang: 'it' | 'en', units: 'metric' | 'imperial') =>
  createFormatter(lang, units, i18n.getFixedT(lang));

describe('units', () => {
  it('converte letture e distanze', () => {
    expect(toMm(10, 'reading', 'imperial')).toBeCloseTo(0.254, 12);
    expect(toMm(10, 'distance', 'imperial')).toBeCloseTo(254, 12);
    expect(fromMm(0.254, 'reading', 'imperial')).toBeCloseTo(10, 12);
    expect(toMm(3, 'reading', 'metric')).toBe(3);
  });
});

describe('createFormatter', () => {
  it('metrico in italiano', () => {
    const f = fmt('it', 'metric');
    expect(f.reading(0.2)).toBe('+0,20 mm');
    expect(f.reading(-0.001)).toBe('0,00 mm');
    expect(f.distance(250)).toBe('250 mm');
    expect(f.angularity(0.1)).toBe('+0,100 mm/100 mm');
    expect(f.shim(0.45)).toBe('aggiungere 0,45 mm di spessori');
    expect(f.shim(-0.85)).toBe('togliere 0,85 mm di spessori');
    expect(f.move(0.002)).toBe('nessuna correzione');
    expect(f.move(-0.1)).toBe('spostare 0,10 mm verso ore 3');
    expect(f.grade('out')).toBe('Fuori tolleranza');
    expect(f.input(0.05, 'reading')).toBe('0,05');
  });

  it('imperiale in inglese', () => {
    const f = fmt('en', 'imperial');
    expect(f.reading(0.254)).toBe('+10.0 mils');
    expect(f.distance(254)).toBe('10.00 in');
    expect(f.angularity(0.1)).toBe('+1.00 mils/in'); // 0,1 mm/100 mm = 1 mil/in
    expect(f.shim(-0.0762)).toBe('remove 3.0 mils of shims');
    expect(f.move(0.0254)).toBe('move 1.0 mils towards 9 o’clock');
    expect(f.move(0.001)).toBe('no correction'); // 0,04 mils -> 0,0
    expect(f.grade('excellent')).toBe('Excellent');
    expect(f.input(0.127, 'reading')).toBe('5');
    expect(f.input(101.6, 'distance')).toBe('4');
  });

  it('imperiale in italiano usa la virgola', () => {
    const f = fmt('it', 'imperial');
    expect(f.reading(0.0381)).toBe('+1,5 mils');
    expect(f.input(0.0381, 'reading')).toBe('1,5');
  });
});
