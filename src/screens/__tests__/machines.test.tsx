import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { createMachine, listMachines, saveAlignment } from '../../storage/repository';
import { navigationMock } from '../../test/mocks';
import { renderWithSettings } from '../../test/render';
import { resetTestDb, testDb } from '../../test/testDb';
import HomeScreen from '../HomeScreen';
import MachineDetailScreen from '../MachineDetailScreen';
import MachineEditScreen from '../MachineEditScreen';

jest.mock('../../storage/useDb', () => ({
  useDb: () => require('../../test/testDb').testDb.current,
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: require('../../test/mocks').useFocusEffectMock,
}));

beforeEach(resetTestDb);

const input = {
  dialA: { r12: 0, r3: 0, r6: 0, r9: 0 },
  dialB: { r12: 0, r3: 0, r6: 0, r9: 0 },
  couplingToA: 100,
  couplingToB: 100,
  geometry: { couplingToFrontFeet: 250, frontToRearFeet: 400 },
};

describe('HomeScreen', () => {
  it('senza macchine mostra il messaggio iniziale', async () => {
    await renderWithSettings(<HomeScreen route={{} as any} navigation={navigationMock()} />);
    await waitFor(() => expect(screen.getByText(/Nessuna macchina salvata/)).toBeTruthy());
  });

  it('elenca le macchine salvate e apre il dettaglio', async () => {
    const m = await createMachine(testDb.current, { name: 'Pompa P-101', type: 'Centrifuga' });
    const navigation = navigationMock();
    await renderWithSettings(<HomeScreen route={{} as any} navigation={navigation} />);
    await waitFor(() => expect(screen.getByText('Pompa P-101')).toBeTruthy());
    await fireEvent.press(screen.getByTestId(`machine-${m.id}`));
    expect(navigation.navigate).toHaveBeenCalledWith('MachineDetail', { machineId: m.id });
  });
});

describe('MachineEditScreen', () => {
  it('richiede il nome', async () => {
    const navigation = navigationMock();
    await renderWithSettings(<MachineEditScreen route={{} as any} navigation={navigation} />);
    await fireEvent.press(screen.getByTestId('save-machine'));
    expect(screen.getByText('Inserisci il nome della macchina')).toBeTruthy();
    expect(await listMachines(testDb.current)).toHaveLength(0);
  });

  it('salva la macchina e apre il dettaglio', async () => {
    const navigation = navigationMock();
    await renderWithSettings(<MachineEditScreen route={{} as any} navigation={navigation} />);
    await fireEvent.changeText(screen.getByTestId('machine-name'), 'Motore M1');
    await fireEvent.changeText(screen.getByTestId('machine-type'), 'Elettrico');
    await fireEvent.press(screen.getByTestId('save-machine'));
    await waitFor(() => expect(navigation.replace).toHaveBeenCalled());
    const [saved] = await listMachines(testDb.current);
    expect(saved).toMatchObject({ name: 'Motore M1', type: 'Elettrico' });
    expect(navigation.replace).toHaveBeenCalledWith('MachineDetail', { machineId: saved.id });
  });
});

describe('MachineDetailScreen', () => {
  it('mostra lo storico e apre un risultato salvato', async () => {
    const m = await createMachine(testDb.current, { name: 'Pompa', type: '' });
    const a = await saveAlignment(testDb.current, {
      machineId: m.id,
      phase: 'as_left',
      method: 'reverse_dial',
      rpm: 1500,
      input,
      overall: 'excellent',
    });
    const navigation = navigationMock();
    await renderWithSettings(
      <MachineDetailScreen route={{ params: { machineId: m.id } } as any} navigation={navigation} />,
    );
    await waitFor(() => expect(screen.getByText(/Come lasciato · 1500 giri\/min/)).toBeTruthy());
    expect(screen.getByText('Ottimo')).toBeTruthy();
    await fireEvent.press(screen.getByTestId(`alignment-${a.id}`));
    expect(navigation.navigate).toHaveBeenCalledWith('Results', {
      machine: m,
      measurement: { input, rpm: 1500 },
      saved: { createdAt: a.createdAt, phase: 'as_left' },
    });
  });

  it('elimina la macchina dopo la conferma', async () => {
    const m = await createMachine(testDb.current, { name: 'Pompa', type: '' });
    const alertSpy = jest.spyOn(Alert, 'alert');
    const navigation = navigationMock();
    await renderWithSettings(
      <MachineDetailScreen route={{ params: { machineId: m.id } } as any} navigation={navigation} />,
    );
    await waitFor(() => expect(screen.getByTestId('delete-machine')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('delete-machine'));
    const buttons = alertSpy.mock.calls[0][2]!;
    await buttons.find((b) => b.text === 'Elimina')!.onPress!();
    expect(await listMachines(testDb.current)).toHaveLength(0);
    expect(navigation.popToTop).toHaveBeenCalled();
  });
});
