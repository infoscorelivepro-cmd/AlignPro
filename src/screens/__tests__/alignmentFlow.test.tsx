import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { createMachine, listAlignments, saveAlignment } from '../../storage/repository';
import { navigationMock } from '../../test/mocks';
import { renderWithSettings } from '../../test/render';
import { resetTestDb, testDb } from '../../test/testDb';
import AlignmentScreen from '../AlignmentScreen';
import ResultsScreen from '../ResultsScreen';

jest.mock('../../storage/useDb', () => ({
  useDb: () => require('../../test/testDb').testDb.current,
}));

const input = {
  dialA: { r12: 0, r3: 0.1, r6: 0.2, r9: 0.1 },
  dialB: { r12: 0, r3: -0.3, r6: -0.6, r9: -0.3 },
  couplingToA: 100,
  couplingToB: 100,
  sagB: -0.02,
  geometry: { couplingToFrontFeet: 250, frontToRearFeet: 400 },
};

beforeEach(resetTestDb);

describe('AlignmentScreen', () => {
  it('mostra gli errori se mancano le misure e non salva nulla', async () => {
    const machine = await createMachine(testDb.current, { name: 'Pompa 1', type: '' });
    const navigation = navigationMock();
    await renderWithSettings(<AlignmentScreen route={{ params: { machine } } as any} navigation={navigation} />);
    await fireEvent.press(screen.getByTestId('calculate'));
    expect(screen.getByText('Correggi i campi evidenziati.')).toBeTruthy();
    expect(navigation.replace).not.toHaveBeenCalled();
    expect(await listAlignments(testDb.current, machine.id)).toHaveLength(0);
  });

  it('salva la misura nella fase scelta e apre i risultati', async () => {
    const machine = await createMachine(testDb.current, { name: 'Pompa 1', type: '' });
    const navigation = navigationMock();
    await renderWithSettings(<AlignmentScreen route={{ params: { machine } } as any} navigation={navigation} />);
    await fireEvent.press(screen.getByTestId('example'));
    await fireEvent.changeText(screen.getByTestId('rpm'), '3000');
    await fireEvent.press(screen.getByTestId('phase-as_left'));
    await fireEvent.press(screen.getByTestId('calculate'));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalled());
    const [route, params] = navigation.replace.mock.calls[0];
    expect(route).toBe('Results');
    expect(params.measurement.rpm).toBe(3000);
    expect(params.saved.phase).toBe('as_left');

    const history = await listAlignments(testDb.current, machine.id);
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ phase: 'as_left', rpm: 3000, method: 'reverse_dial' });
    expect(history[0].input.dialB.r6).toBeCloseTo(-0.6, 12);
  });

  it("precompila geometria e giri dall'ultima misura della macchina", async () => {
    const machine = await createMachine(testDb.current, { name: 'Pompa 1', type: '' });
    await saveAlignment(testDb.current, {
      machineId: machine.id,
      phase: 'as_found',
      method: 'reverse_dial',
      rpm: 1500,
      input,
      overall: 'out',
    });
    await renderWithSettings(
      <AlignmentScreen route={{ params: { machine } } as any} navigation={navigationMock()} />,
    );
    await waitFor(() => expect(screen.getByTestId('rpm').props.value).toBe('1500'));
    expect(screen.getByTestId('couplingToFrontFeet').props.value).toBe('250');
    expect(screen.getByTestId('sagB').props.value).toBe('-0,02');
    expect(screen.getByTestId('dialA.r6').props.value).toBe('');
  });
});

describe('ResultsScreen', () => {
  it('mostra offset, correzioni ai piedi, esito e dati di salvataggio', async () => {
    const machine = { id: 1, name: 'Pompa 1', type: '', createdAt: '' };
    const measurement = { rpm: 1500, input: { ...input, sagB: 0 } };
    await renderWithSettings(
      <ResultsScreen
        route={
          {
            params: {
              machine,
              measurement,
              saved: { createdAt: '2026-12-07T10:30:00.000Z', phase: 'as_found' },
            },
          } as any
        }
        navigation={navigationMock()}
      />,
    );
    expect(screen.getByTestId('overall')).toHaveTextContent('Fuori tolleranza');
    expect(screen.getByTestId('saved-info')).toHaveTextContent(/Come trovato/);
    expect(screen.getByText('+0,20 mm')).toBeTruthy();
    expect(screen.getByText('Piedi anteriori: togliere 0,45 mm di spessori')).toBeTruthy();
    expect(screen.getByText('Piedi posteriori: togliere 0,85 mm di spessori')).toBeTruthy();
  });
});
