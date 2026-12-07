import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { ParsedForm } from '../features/alignment/form';
import type { Machine, Phase } from '../storage/repository';

export type { Machine };

/** Misure valide pronte per il motore di calcolo, con i dati di salvataggio. */
export type Measurement = {
  machine: Machine;
  measurement: ParsedForm;
  /** Presente se la misura è salvata nello storico. */
  saved?: { createdAt: string; phase: Phase };
};

export type RootStackParamList = {
  Home: undefined;
  MachineEdit: undefined;
  MachineDetail: { machineId: number };
  Alignment: { machine: Machine };
  Results: Measurement;
  Report: Measurement;
  Settings: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;
