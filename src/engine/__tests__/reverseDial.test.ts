import { positionAt } from '../alignment';
import { reverseDial, type DialReadings } from '../reverseDial';
import type { PlaneLine } from '../types';

const geometry = { couplingToFrontFeet: 250, frontToRearFeet: 400 };

/**
 * Simulatore indipendente: dato il disallineamento reale, calcola cosa
 * leggerebbe ciascun comparatore dalla geometria del raggio, senza usare le
 * formule inverse del motore.
 * Coordinate trasversali: (su, verso ore 9).
 */
function simulate(
  vertical: PlaneLine,
  horizontal: PlaneLine,
  couplingToA: number,
  couplingToB: number,
  sagA = 0,
  sagB = 0,
): { dialA: DialReadings; dialB: DialReadings } {
  const dirs = { r12: [1, 0], r3: [0, -1], r6: [-1, 0], r9: [0, 1] } as const;
  const sagAt = { r12: 0, r3: 0.5, r6: 1, r9: 0.5 } as const;
  const read = (d: [number, number], sag: number): DialReadings => {
    const radius = (k: keyof typeof dirs) => d[0] * dirs[k][0] + d[1] * dirs[k][1];
    const out = {} as DialReadings;
    for (const k of Object.keys(dirs) as (keyof typeof dirs)[]) {
      out[k] = radius(k) - radius('r12') + sag * sagAt[k];
    }
    return out;
  };
  const xA = -couplingToA;
  const xB = couplingToB;
  // A gira con la mobile e tocca la fissa: vettore dall'asse mobile all'asse fisso.
  const dA: [number, number] = [-positionAt(vertical, xA), -positionAt(horizontal, xA)];
  // B gira con la fissa e tocca la mobile: vettore dall'asse fisso all'asse mobile.
  const dB: [number, number] = [positionAt(vertical, xB), positionAt(horizontal, xB)];
  return { dialA: read(dA, sagA), dialB: read(dB, sagB) };
}

describe('reverseDial', () => {
  it('risolve un caso calcolato a mano', () => {
    // Mobile a +0,10 mm nel piano A (x=-100) e +0,30 mm nel piano B (x=+100).
    const result = reverseDial({
      dialA: { r12: 0, r3: 0.1, r6: 0.2, r9: 0.1 },
      dialB: { r12: 0, r3: -0.3, r6: -0.6, r9: -0.3 },
      couplingToA: 100,
      couplingToB: 100,
      geometry,
    });
    expect(result.vertical.offset).toBeCloseTo(0.2, 10);
    expect(result.vertical.angularityPer100).toBeCloseTo(0.1, 10);
    // Piedi anteriori a x=250: 0,2 + 0,001*250 = 0,45 -> togliere 0,45.
    expect(result.vertical.feet.front).toBeCloseTo(-0.45, 10);
    // Piedi posteriori a x=650: 0,2 + 0,001*650 = 0,85 -> togliere 0,85.
    expect(result.vertical.feet.rear).toBeCloseTo(-0.85, 10);
    expect(result.horizontal.offset).toBeCloseTo(0, 10);
    expect(result.validity.every((v) => v.ok)).toBe(true);
  });

  it.each([
    [{ offsetAtCoupling: 0.12, slope: 0.0004 }, { offsetAtCoupling: -0.05, slope: -0.0009 }, 80, 120],
    [{ offsetAtCoupling: -0.3, slope: 0.002 }, { offsetAtCoupling: 0.07, slope: 0 }, 50, 50],
    [{ offsetAtCoupling: 0, slope: -0.0015 }, { offsetAtCoupling: 0.4, slope: 0.0011 }, 150, 30],
  ])('ricostruisce il disallineamento simulato %#', (vertical, horizontal, a, b) => {
    const sagA = -0.04;
    const sagB = -0.03;
    const readings = simulate(vertical, horizontal, a, b, sagA, sagB);
    const result = reverseDial({ ...readings, couplingToA: a, couplingToB: b, sagA, sagB, geometry });

    expect(result.vertical.line.offsetAtCoupling).toBeCloseTo(vertical.offsetAtCoupling, 10);
    expect(result.vertical.line.slope).toBeCloseTo(vertical.slope, 10);
    expect(result.horizontal.line.offsetAtCoupling).toBeCloseTo(horizontal.offsetAtCoupling, 10);
    expect(result.horizontal.line.slope).toBeCloseTo(horizontal.slope, 10);

    // Dopo le correzioni ai piedi la mobile deve trovarsi sulla linea della fissa.
    for (const plane of ['vertical', 'horizontal'] as const) {
      const line = plane === 'vertical' ? vertical : horizontal;
      const front = geometry.couplingToFrontFeet;
      const rear = front + geometry.frontToRearFeet;
      expect(positionAt(line, front) + result[plane].feet.front).toBeCloseTo(0, 10);
      expect(positionAt(line, rear) + result[plane].feet.rear).toBeCloseTo(0, 10);
    }
    expect(result.validity.every((v) => v.ok)).toBe(true);
  });

  it('segnala letture incoerenti (alto + basso diverso da sinistra + destra)', () => {
    const result = reverseDial({
      dialA: { r12: 0, r3: 0.1, r6: 0.2, r9: 0.2 },
      dialB: { r12: 0, r3: 0, r6: 0, r9: 0 },
      couplingToA: 100,
      couplingToB: 100,
      geometry,
    });
    expect(result.validity[0]).toMatchObject({ dial: 'A', ok: false });
    expect(result.validity[0].discrepancy).toBeCloseTo(-0.1, 10);
    expect(result.validity[1].ok).toBe(true);
  });

  it('rifiuta distanze non valide', () => {
    const zero = { r12: 0, r3: 0, r6: 0, r9: 0 };
    expect(() =>
      reverseDial({ dialA: zero, dialB: zero, couplingToA: 0, couplingToB: 0, geometry }),
    ).toThrow(RangeError);
    expect(() =>
      reverseDial({
        dialA: zero,
        dialB: zero,
        couplingToA: 100,
        couplingToB: 100,
        geometry: { couplingToFrontFeet: 0, frontToRearFeet: 100 },
      }),
    ).toThrow(RangeError);
  });
});
