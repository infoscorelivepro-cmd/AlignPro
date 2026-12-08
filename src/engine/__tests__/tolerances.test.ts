import { alignmentResult } from '../alignment';
import { evaluate, TOLERANCE_TABLE, toleranceForRpm } from '../tolerances';

const geometry = { couplingToFrontFeet: 200, frontToRearFeet: 300 };

describe('toleranceForRpm', () => {
  it('usa la riga con giri uguali o superiori', () => {
    expect(toleranceForRpm(1500).tolerance.rpm).toBe(1800);
    expect(toleranceForRpm(1800).tolerance.rpm).toBe(1800);
    expect(toleranceForRpm(100).tolerance.rpm).toBe(600);
  });

  it("oltre l'ultima riga usa la più stretta e lo segnala", () => {
    const { tolerance, beyondTable } = toleranceForRpm(10000);
    expect(tolerance.rpm).toBe(7200);
    expect(beyondTable).toBe(true);
  });

  it('converte la tabella in mm e mm/100 mm', () => {
    const row = TOLERANCE_TABLE.find((t) => t.rpm === 1800)!;
    expect(row.offsetAcceptable).toBeCloseTo(0.0762, 6); // 3 mils
    expect(row.angularityExcellent).toBeCloseTo(0.03, 6); // 0,3 mils/pollice
    expect(row.angularityAcceptable).toBeCloseTo(0.05, 6); // 0,5 mils/pollice
  });

  it('rifiuta giri non validi', () => {
    expect(() => toleranceForRpm(0)).toThrow(RangeError);
  });
});

describe('evaluate', () => {
  const tol = toleranceForRpm(1500).tolerance; // offset 0,0508/0,0762 mm, ang 0,03/0,05 mm/100 mm

  it('classifica ottimo, accettabile e fuori tolleranza', () => {
    const result = alignmentResult(
      {
        vertical: { offsetAtCoupling: 0.04, slope: 0.0001 }, // ottimo, ottimo
        horizontal: { offsetAtCoupling: -0.07, slope: -0.0002 }, // accettabile, ottimo
      },
      geometry,
    );
    const ev = evaluate(result, tol);
    expect(ev.vertical).toEqual({ offset: 'excellent', angularity: 'excellent' });
    expect(ev.horizontal).toEqual({ offset: 'acceptable', angularity: 'excellent' });
    expect(ev.overall).toBe('acceptable');
  });

  it('il risultato complessivo è il peggiore', () => {
    const result = alignmentResult(
      {
        vertical: { offsetAtCoupling: 0, slope: 0.0007 }, // angolo 0,07 mm/100 mm: fuori
        horizontal: { offsetAtCoupling: 0, slope: 0 },
      },
      geometry,
    );
    expect(evaluate(result, tol).overall).toBe('out');
  });
});

describe('tabella pubblicata (giunti corti, Bloch 2004 / PRÜFTECHNIK 2002)', () => {
  // [giri, offset ottimo mils, offset accettabile mils, ang. ottimo mils/", ang. accettabile mils/"]
  const published: [number, number, number, number, number][] = [
    [600, 5.0, 9.0, 1.0, 1.5],
    [900, 3.0, 6.0, 0.7, 1.0],
    [1200, 2.5, 4.0, 0.5, 0.8],
    [1800, 2.0, 3.0, 0.3, 0.5],
    [3600, 1.0, 1.5, 0.2, 0.3],
    [7200, 0.5, 1.0, 0.1, 0.2],
  ];

  it.each(published)('%i giri/min coincide con la tabella', (rpm, oe, oa, ae, aa) => {
    const row = TOLERANCE_TABLE.find((t) => t.rpm === rpm)!;
    expect(row.offsetExcellent).toBeCloseTo(oe * 0.0254, 9);
    expect(row.offsetAcceptable).toBeCloseTo(oa * 0.0254, 9);
    expect(row.angularityExcellent).toBeCloseTo(ae * 0.1, 9);
    expect(row.angularityAcceptable).toBeCloseTo(aa * 0.1, 9);
  });

  it('esempio PRÜFTECHNIK: 1800 giri, offset -1,6 e 1,0 mils sono "ottimo"', () => {
    const tol = toleranceForRpm(1800).tolerance;
    const result = alignmentResult(
      {
        vertical: { offsetAtCoupling: -1.6 * 0.0254, slope: 0 },
        horizontal: { offsetAtCoupling: 1.0 * 0.0254, slope: 0 },
      },
      geometry,
    );
    expect(evaluate(result, tol).overall).toBe('excellent');
  });

  it('esempio PRÜFTECHNIK: giunto da 3" a 1800 giri, gap massimo 0,9 mils', () => {
    const tol = toleranceForRpm(1800).tolerance;
    // mm/100 mm -> mils/pollice (x10), per 3 pollici di diametro
    expect(tol.angularityExcellent * 10 * 3).toBeCloseTo(0.9, 9);
  });
});
