import { machineChartLayout } from '../machineChart';

const geometry = { couplingToFrontFeet: 250, frontToRearFeet: 400 };
const size = { width: 400, height: 200, padding: 20 };

describe('machineChartLayout', () => {
  it('macchine allineate: entrambi gli assi sulla linea dello zero', () => {
    const l = machineChartLayout({ offsetAtCoupling: 0, slope: 0 }, geometry, size);
    expect(l.zeroY).toBe(100);
    expect(l.movable[0].y).toBe(100);
    expect(l.movable[1].y).toBe(100);
    expect(l.stationary[0].x).toBe(20);
    expect(l.movable[1].x).toBeCloseTo(380);
  });

  it('la mobile più alta viene disegnata sopra (y pixel minore)', () => {
    // offset 0,2 mm, angolarità 0,1 mm/100 mm: piedi a +0,45 e +0,85 mm.
    const l = machineChartLayout({ offsetAtCoupling: 0.2, slope: 0.001 }, geometry, size);
    expect(l.feet.front.y).toBeLessThan(l.zeroY);
    expect(l.feet.rear.y).toBeLessThan(l.feet.front.y);
    // Il punto più lontano tocca il margine superiore.
    expect(l.feet.rear.y).toBeCloseTo(20);
    // Il giunto è nella stessa ascissa per fissa e mobile.
    expect(l.stationary[1].x).toBeCloseTo(l.movable[0].x);
    expect(l.couplingX).toBeCloseTo(l.movable[0].x);
  });

  it('scostamenti minimi non vengono ingranditi oltre la scala minima', () => {
    const l = machineChartLayout({ offsetAtCoupling: -0.01, slope: 0 }, geometry, size);
    // 0,01 mm su ampiezza minima di 0,1 mm: un decimo della semialtezza utile (80 px).
    expect(l.movable[0].y).toBeCloseTo(108);
  });

  it('le ascisse dei piedi rispettano le distanze', () => {
    const l = machineChartLayout({ offsetAtCoupling: 0, slope: 0 }, geometry, size);
    const ratio = (l.feet.front.x - l.couplingX) / (l.feet.rear.x - l.couplingX);
    expect(ratio).toBeCloseTo(250 / 650);
  });
});
