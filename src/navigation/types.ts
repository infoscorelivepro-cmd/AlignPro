import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type Machine = {
  id: string;
  name: string;
  type: string;
};

/** Valori ancora inseriti a mano: verranno sostituiti dalle letture dei comparatori. */
export type ManualReading = {
  machine: Machine;
  offset: string;
  angular: string;
};

export type RootStackParamList = {
  Home: undefined;
  MachineDetail: { machine: Machine };
  Alignment: { machine: Machine };
  Results: ManualReading;
  Report: ManualReading;
  Settings: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;
