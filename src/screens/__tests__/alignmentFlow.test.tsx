import { fireEvent, render, screen } from '@testing-library/react-native';

import AlignmentScreen from '../AlignmentScreen';
import ResultsScreen from '../ResultsScreen';

const machine = { id: '1', name: 'Pompa 1', type: 'Centrifuga' };

function navigationMock() {
  return { navigate: jest.fn() } as any;
}

describe('AlignmentScreen', () => {
  it('mostra gli errori se mancano le misure', async () => {
    const navigation = navigationMock();
    await render(<AlignmentScreen route={{ params: { machine } } as any} navigation={navigation} />);
    await fireEvent.press(screen.getByTestId('calculate'));
    expect(screen.getByText('Correggi i campi evidenziati.')).toBeTruthy();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it('con dati validi passa le misure ai risultati', async () => {
    const navigation = navigationMock();
    await render(<AlignmentScreen route={{ params: { machine } } as any} navigation={navigation} />);
    await fireEvent.press(screen.getByTestId('example'));
    await fireEvent.changeText(screen.getByTestId('rpm'), '3000');
    await fireEvent.press(screen.getByTestId('calculate'));
    expect(navigation.navigate).toHaveBeenCalledWith(
      'Results',
      expect.objectContaining({
        machine,
        measurement: expect.objectContaining({ rpm: 3000 }),
      }),
    );
    const { measurement } = navigation.navigate.mock.calls[0][1];
    expect(measurement.input.dialB.r6).toBeCloseTo(-0.6, 12);
  });
});

describe('ResultsScreen', () => {
  it('mostra offset, correzioni ai piedi ed esito', async () => {
    const measurement = {
      rpm: 1500,
      input: {
        dialA: { r12: 0, r3: 0.1, r6: 0.2, r9: 0.1 },
        dialB: { r12: 0, r3: -0.3, r6: -0.6, r9: -0.3 },
        couplingToA: 100,
        couplingToB: 100,
        geometry: { couplingToFrontFeet: 250, frontToRearFeet: 400 },
      },
    };
    await render(
      <ResultsScreen
        route={{ params: { machine, measurement } } as any}
        navigation={navigationMock()}
      />,
    );
    expect(screen.getByTestId('overall')).toHaveTextContent('Fuori tolleranza');
    expect(screen.getByText('+0,20 mm')).toBeTruthy();
    expect(screen.getByText('Piedi anteriori: togliere 0,45 mm di spessori')).toBeTruthy();
    expect(screen.getByText('Piedi posteriori: togliere 0,85 mm di spessori')).toBeTruthy();
  });
});
