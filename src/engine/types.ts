/**
 * Convenzioni comuni a tutti i metodi di misura.
 *
 * Asse x lungo gli alberi, origine al centro del giunto, positivo verso la macchina
 * mobile. Tutte le lunghezze sono in mm.
 *
 * Per ogni piano (verticale e orizzontale) la posizione della linea d'asse della
 * macchina mobile rispetto a quella della macchina fissa è una retta:
 *   y(x) = offsetAtCoupling + slope * x
 *
 * Verticale: y positivo = macchina mobile più alta.
 * Orizzontale: y positivo = macchina mobile spostata verso il lato "ore 9", con le
 * posizioni dell'orologio viste da un osservatore dietro la macchina mobile che
 * guarda verso la macchina fissa.
 */
export type PlaneLine = {
  /** Offset al centro del giunto, mm. */
  offsetAtCoupling: number;
  /** Pendenza della macchina mobile rispetto alla fissa, mm/mm. */
  slope: number;
};

export type Plane = 'vertical' | 'horizontal';

export type MachineGeometry = {
  /** Distanza dal centro del giunto ai piedi anteriori della macchina mobile, mm. */
  couplingToFrontFeet: number;
  /** Distanza tra piedi anteriori e posteriori della macchina mobile, mm. */
  frontToRearFeet: number;
};

export type FeetCorrection = {
  /**
   * Correzione da applicare ai piedi anteriori, mm.
   * Verticale: positivo = aggiungere spessori, negativo = toglierli.
   * Orizzontale: positivo = spostare verso il lato ore 9, negativo = verso ore 3.
   */
  front: number;
  /** Come `front`, per i piedi posteriori. */
  rear: number;
};

export type PlaneResult = {
  line: PlaneLine;
  /** Offset al centro del giunto, mm. */
  offset: number;
  /** Angolarità in mm ogni 100 mm. */
  angularityPer100: number;
  feet: FeetCorrection;
};

export type AlignmentResult = {
  vertical: PlaneResult;
  horizontal: PlaneResult;
};
