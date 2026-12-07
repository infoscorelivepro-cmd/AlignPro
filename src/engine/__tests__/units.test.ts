import { fromMm, parseDecimal, slopeToMilsPerInch, toMm } from '../units';

describe('parseDecimal', () => {
  it.each([
    ['0,05', 0.05],
    ['0.05', 0.05],
    ['-0,12', -0.12],
    ['+3', 3],
    [',5', 0.5],
    [' 12,0 ', 12],
    ['5,', 5],
  ])('%s -> %d', (text, expected) => {
    expect(parseDecimal(text)).toBeCloseTo(expected, 12);
  });

  it.each(['', 'abc', '1,2,3', '1.000,5', '--1', '1e3', ','])('rifiuta %p', (text) => {
    expect(parseDecimal(text)).toBeNull();
  });
});

describe('conversioni', () => {
  it('mm <-> mils', () => {
    expect(toMm(1, 'mils')).toBeCloseTo(0.0254, 12);
    expect(fromMm(0.0254, 'mils')).toBeCloseTo(1, 12);
    expect(toMm(2, 'mm')).toBe(2);
  });

  it('pendenza in mils/pollice', () => {
    expect(slopeToMilsPerInch(0.0005)).toBeCloseTo(0.5, 12);
  });
});
