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
    expect(row.angularityAcceptable).toBeCloseTo(0.03, 6); // 0,3 mils/pollice
  });

  it('rifiuta giri non validi', () => {
    expect(() => toleranceForRpm(0)).toThrow(RangeError);
  });
});

describe('evaluate', () => {
  const tol = toleranceForRpm(1500).tolerance; // offset 0,0508/0,0762 mm, ang 0,02/0,03 mm/100 mm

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
        vertical: { offsetAtCoupling: 0, slope: 0.0005 }, // angolo 0,05 mm/100 mm: fuori
        horizontal: { offsetAtCoupling: 0, slope: 0 },
      },
      geometry,
    );
    expect(evaluate(result, tol).overall).toBe('out');
  });
});
