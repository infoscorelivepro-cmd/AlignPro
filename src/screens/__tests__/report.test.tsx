import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { navigationMock } from '../../test/mocks';
import { renderWithSettings } from '../../test/render';
import { resetTestDb } from '../../test/testDb';
import ReportScreen from '../ReportScreen';

jest.mock('../../storage/useDb', () => ({
  useDb: () => require('../../test/testDb').testDb.current,
}));
jest.mock('expo-print', () => ({ printToFileAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(), shareAsync: jest.fn() }));

const printMock = Print.printToFileAsync as jest.Mock;
const availableMock = Sharing.isAvailableAsync as jest.Mock;
const shareMock = Sharing.shareAsync as jest.Mock;

const params = {
  machine: { id: 1, name: 'Pompa 1', type: '', createdAt: '' },
  measurement: {
    rpm: 1500,
    input: {
      dialA: { r12: 0, r3: 0.1, r6: 0.2, r9: 0.1 },
      dialB: { r12: 0, r3: -0.3, r6: -0.6, r9: -0.3 },
      couplingToA: 100,
      couplingToB: 100,
      geometry: { couplingToFrontFeet: 250, frontToRearFeet: 400 },
    },
  },
  saved: { createdAt: '2026-12-07T10:30:00.000Z', phase: 'as_found' as const },
};

beforeEach(async () => {
  await resetTestDb();
  jest.clearAllMocks();
  printMock.mockResolvedValue({ uri: 'file:///tmp/report.pdf' });
  availableMock.mockResolvedValue(true);
  shareMock.mockResolvedValue(undefined);
});

describe('ReportScreen', () => {
  it('crea il PDF con tecnico e note e apre la condivisione', async () => {
    await renderWithSettings(<ReportScreen route={{ params } as any} navigation={navigationMock()} />);
    await fireEvent.changeText(screen.getByTestId('technician'), 'Mario Rossi');
    await fireEvent.changeText(screen.getByTestId('notes'), 'Giunto da sostituire');
    await fireEvent.press(screen.getByTestId('share-pdf'));

    await waitFor(() => expect(shareMock).toHaveBeenCalled());
    const { html, width, height } = printMock.mock.calls[0][0];
    expect(html).toContain('Mario Rossi');
    expect(html).toContain('Giunto da sostituire');
    expect([width, height]).toEqual([595, 842]);
    expect(shareMock).toHaveBeenCalledWith(
      'file:///tmp/report.pdf',
      expect.objectContaining({ mimeType: 'application/pdf' }),
    );
  });

  it('mostra un errore se la condivisione non è disponibile', async () => {
    availableMock.mockResolvedValue(false);
    await renderWithSettings(<ReportScreen route={{ params } as any} navigation={navigationMock()} />);
    await fireEvent.press(screen.getByTestId('share-pdf'));
    await waitFor(() =>
      expect(screen.getByText('La condivisione non è disponibile su questo dispositivo')).toBeTruthy(),
    );
    expect(shareMock).not.toHaveBeenCalled();
  });
});
