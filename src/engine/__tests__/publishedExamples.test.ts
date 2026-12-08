import { reverseDial, verticalTir, type DialReadings } from '../reverseDial';

/**
 * Confronto del motore con formule ed esempi risolti pubblicati (verifica del 2026-12-08).
 *
 * Fonti:
 * [P] PRÜFTECHNIK / LUDECA, "A Practical Guide to Shaft Alignment", ed. 4 (2002),
 *     metodo dei comparatori invertiti, pp. 41-43.
 * [E] PRÜFTECHNIK, "An Engineer's Guide: Shaft Alignment, Vibration Analysis,
 *     Dynamic Balancing", ed. 7 (2010), esempio con freccia, pp. 47-49.
 * [R] "Reverse Rim Dial Indicator Alignment Overview", cap. 3 (esempio "Sample Data"
 *     e esempio grafico), copia su pdfcoffee.com.
 *
 * Corrispondenza con il motore: S di [P]/[E] (comparatore lato fisso) = comparatore A,
 * M (lato mobile) = comparatore B. Offset "lato fisso" di [R] = +TIR_A/2,
 * offset "lato mobile" = -TIR_B/2.
 */

const zero: DialReadings = { r12: 0, r3: 0, r6: 0, r9: 0 };

/** Letture con azzeramento a ore 12 (verticale) e a ore 3 (orizzontale), come in [P]. */
function dial(v6: number, h9: number): DialReadings {
  // Regola di validità rispettata: r12 + r6 = r3 + r9.
  return { r12: 0, r3: 0, r6: v6, r9: h9 };
}

describe('[P] formule PRÜFTECHNIK per i comparatori invertiti', () => {
  // Spessori = (S6 + M6)(c + s) / 2D - S6/2   (positivo = aggiungere)
  // Spostamento = (S9 + M9)(c + s) / 2D - S9/2 (positivo = verso ore 3)
  const shim = (S6: number, M6: number, c: number, D: number, s: number) =>
    ((S6 + M6) * (c + s)) / (2 * D) - S6 / 2;
  const move = (S9: number, M9: number, c: number, D: number, s: number) =>
    ((S9 + M9) * (c + s)) / (2 * D) - S9 / 2;

  it.each([
    // S6, M6, S9, M9, c (A->giunto), D (A->B), piedi anteriori, interasse piedi
    [0.3, -0.2, 0.2, -0.15, 100, 200, 200, 400],
    [-0.36, 0.28, -0.24, 0.1, 80, 230, 250, 500],
    [0.6, -1.5, 0.5, -0.9, 100, 250, 150, 500],
    [0.05, 0.12, -0.08, 0.02, 60, 180, 300, 700],
  ])('S6=%f M6=%f S9=%f M9=%f', (S6, M6, S9, M9, c, D, front, span) => {
    const r = reverseDial({
      dialA: dial(S6, S9),
      dialB: dial(M6, M9),
      couplingToA: c,
      couplingToB: D - c,
      geometry: { couplingToFrontFeet: front, frontToRearFeet: span },
    });
    expect(r.vertical.feet.front).toBeCloseTo(shim(S6, M6, c, D, front), 10);
    expect(r.vertical.feet.rear).toBeCloseTo(shim(S6, M6, c, D, front + span), 10);
    // Nel motore l'orizzontale positivo è verso ore 9: si cambia segno.
    expect(-r.horizontal.feet.front).toBeCloseTo(move(S9, M9, c, D, front), 10);
    expect(-r.horizontal.feet.rear).toBeCloseTo(move(S9, M9, c, D, front + span), 10);
  });
});

describe('[E] esempio PRÜFTECHNIK con freccia della staffa', () => {
  // Azzerato a ore 12, letto a ore 6: S = 0,60, M = -1,50, freccia -0,10 mm.
  // Pubblicato: TIR corretti S = +0,70, M = -1,40; offset S = +0,35.
  it('corregge la freccia come nel manuale', () => {
    expect(verticalTir({ ...zero, r6: 0.6 }, -0.1)).toBeCloseTo(0.7, 10);
    expect(verticalTir({ ...zero, r6: -1.5 }, -0.1)).toBeCloseTo(-1.4, 10);
  });

  it("l'offset nel piano del comparatore lato fisso è +0,35 mm", () => {
    const r = reverseDial({
      dialA: { r12: 0, r3: 0.3, r6: 0.6, r9: 0.3 },
      dialB: { r12: 0, r3: -0.75, r6: -1.5, r9: -0.75 },
      sagA: -0.1,
      sagB: -0.1,
      couplingToA: 100,
      couplingToB: 150,
      geometry: { couplingToFrontFeet: 150, frontToRearFeet: 500 },
    });
    // y(x) = offset + slope * x, piano A a x = -100.
    expect(r.vertical.line.offsetAtCoupling - r.vertical.line.slope * 100).toBeCloseTo(0.35, 10);
    // Nel piano B la mobile è a -TIR_B/2 = +0,70 mm rispetto alla fissa.
    expect(r.vertical.line.offsetAtCoupling + r.vertical.line.slope * 150).toBeCloseTo(0.7, 10);
  });
});

describe('[R] esempi "Reverse Rim" con correzioni ai piedi', () => {
  /** Costruisce l'input dagli offset pubblicati (S, M) e dalle quote A, B, C. */
  function fromOffsets(S: number, M: number, A: number, B: number, C: number, split = 0.5) {
    const couplingToA = A * split;
    const couplingToB = A - couplingToA;
    return reverseDial({
      dialA: { ...zero, r6: 2 * S },
      dialB: { ...zero, r6: -2 * M },
      couplingToA,
      couplingToB,
      geometry: { couplingToFrontFeet: couplingToB + B, frontToRearFeet: C },
    });
  }

  it.each([0.5, 0.2, 0.8])(
    'Sample Data: S=+12, M=+17,5 mils, A=5, B=7, C=24 pollici -> anteriori 25,2 e posteriori 51,6 mils troppo alti (giunto al %f di A)',
    (split) => {
      const r = fromOffsets(12, 17.5, 5, 7, 24, split);
      // Piedi troppo alti = togliere spessori (correzione negativa).
      expect(r.vertical.feet.front).toBeCloseTo(-25.2, 6);
      expect(r.vertical.feet.rear).toBeCloseTo(-51.6, 6);
    },
  );

  it('stesso esempio in mm: 0,64 e 1,31 mm', () => {
    const r = fromOffsets(0.305, 0.444, 127, 177.8, 609.6);
    expect(r.vertical.feet.front).toBeCloseTo(-0.64, 2);
    expect(r.vertical.feet.rear).toBeCloseTo(-1.31, 2);
  });

  it('esempio grafico: A=B=C=100 mm, S=-0,2, M=-0,1 -> anteriori a posto, posteriori 0,1 mm alti', () => {
    const r = fromOffsets(-0.2, -0.1, 100, 100, 100);
    expect(r.vertical.feet.front).toBeCloseTo(0, 10);
    expect(r.vertical.feet.rear).toBeCloseTo(-0.1, 10);
  });
});
