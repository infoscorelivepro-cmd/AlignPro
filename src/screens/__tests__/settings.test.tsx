import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { createMachine, listAlignments } from '../../storage/repository';
import { loadSettings, saveSetting } from '../../storage/settings';
import { navigationMock } from '../../test/mocks';
import { renderWithSettings } from '../../test/render';
import { resetTestDb, testDb } from '../../test/testDb';
import AlignmentScreen from '../AlignmentScreen';
import SettingsScreen from '../SettingsScreen';

jest.mock('../../storage/useDb', () => ({
  useDb: () => require('../../test/testDb').testDb.current,
}));

beforeEach(resetTestDb);

describe('SettingsScreen', () => {
  it('cambia lingua e unità e le salva', async () => {
    await renderWithSettings(<SettingsScreen />);
    await waitFor(() => expect(screen.getByText('Unità di misura')).toBeTruthy());

    await fireEvent.press(screen.getByTestId('units-imperial'));
    await fireEvent.press(screen.getByTestId('language-en'));

    await waitFor(() => expect(screen.getByText('Units')).toBeTruthy());
    expect(screen.getByTestId('units-imperial').props.accessibilityState.selected).toBe(true);
    expect(await loadSettings(testDb.current)).toEqual({ language: 'en', units: 'imperial' });
  });
});

describe('AlignmentScreen con unità imperiali', () => {
  it('mostra le etichette in inglese e salva le misure convertite in mm', async () => {
    await saveSetting(testDb.current, 'language', 'en');
    await saveSetting(testDb.current, 'units', 'imperial');
    const machine = await createMachine(testDb.current, { name: 'Pump', type: '' });
    const navigation = navigationMock();
    await renderWithSettings(
      <AlignmentScreen route={{ params: { machine } } as any} navigation={navigation} />,
    );
    await waitFor(() => expect(screen.getByText('Indicator A (mils)')).toBeTruthy());
    await fireEvent.press(screen.getByTestId('example'));
    expect(screen.getByTestId('dialB.r6').props.value).toBe('-23.622'); // -0,60 mm
    await fireEvent.press(screen.getByTestId('calculate'));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalled());
    const [saved] = await listAlignments(testDb.current, machine.id);
    expect(saved.input.dialB.r6).toBeCloseTo(-0.6, 4);
    expect(saved.input.geometry.couplingToFrontFeet).toBeCloseTo(250, 2);
  });
});
