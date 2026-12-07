import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { ParsedForm } from '../features/alignment/form';

export type Machine = {
  id: string;
  name: string;
  type: string;
};

/** Misure valide pronte per il motore di calcolo. */
export type Measurement = {
  machine: Machine;
  measurement: ParsedForm;
};

export type RootStackParamList = {
  Home: undefined;
  MachineDetail: { machine: Machine };
  Alignment: { machine: Machine };
  Results: Measurement;
  Report: Measurement;
  Settings: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;
