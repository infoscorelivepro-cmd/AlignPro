import { evaluate, reverseDial, toleranceForRpm } from '../../engine';
import type { ParsedForm } from './form';

/** Calcolo completo a partire da misure già validate. */
export function computeAlignment({ input, rpm }: ParsedForm) {
  const result = reverseDial(input);
  const { tolerance, beyondTable } = toleranceForRpm(rpm);
  return { result, evaluation: evaluate(result, tolerance), beyondTable };
}
