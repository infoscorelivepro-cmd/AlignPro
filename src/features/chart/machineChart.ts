import { positionAt, type MachineGeometry, type PlaneLine } from '../../engine';

export type Point = { x: number; y: number };

export type ChartLayout = {
  width: number;
  height: number;
  /** Ordinata in pixel della linea d'asse della macchina fissa (y = 0 mm). */
  zeroY: number;
  /** Ascissa in pixel del centro del giunto. */
  couplingX: number;
  /** Asse della macchina fissa: dal bordo sinistro al giunto. */
  stationary: [Point, Point];
  /** Asse della macchina mobile: dal giunto ai piedi posteriori. */
  movable: [Point, Point];
  feet: { front: Point; rear: Point };
  /** Pixel per mm in verticale: la scala è esagerata rispetto all'orizzontale. */
  yScale: number;
};

type Options = { width: number; height: number; padding?: number };

/** Ampiezza minima mostrata, mm: evita di ingigantire scostamenti trascurabili. */
const MIN_SPAN_MM = 0.1;
/** Quota della macchina fissa visibile a sinistra del giunto, rispetto alla mobile. */
const STATIONARY_SHARE = 0.35;

/**
 * Calcola le coordinate in pixel del grafico della posizione della macchina mobile
 * rispetto alla fissa, in un piano. Funzione pura, senza dipendenze grafiche.
 */
export function machineChartLayout(
  line: PlaneLine,
  geometry: MachineGeometry,
  { width, height, padding = 24 }: Options,
): ChartLayout {
  const frontX = geometry.couplingToFrontFeet;
  const rearX = frontX + geometry.frontToRearFeet;
  const leftX = -STATIONARY_SHARE * rearX;

  const yCoupling = positionAt(line, 0);
  const yFront = positionAt(line, frontX);
  const yRear = positionAt(line, rearX);
  const maxAbs = Math.max(MIN_SPAN_MM, Math.abs(yCoupling), Math.abs(yFront), Math.abs(yRear));

  const xScale = (width - 2 * padding) / (rearX - leftX);
  const yScale = (height / 2 - padding) / maxAbs;
  const zeroY = height / 2;
  const px = (x: number) => padding + (x - leftX) * xScale;
  const py = (y: number) => zeroY - y * yScale;

  return {
    width,
    height,
    zeroY,
    couplingX: px(0),
    stationary: [
      { x: px(leftX), y: zeroY },
      { x: px(0), y: zeroY },
    ],
    movable: [
      { x: px(0), y: py(yCoupling) },
      { x: px(rearX), y: py(yRear) },
    ],
    feet: {
      front: { x: px(frontX), y: py(yFront) },
      rear: { x: px(rearX), y: py(yRear) },
    },
    yScale,
  };
}
