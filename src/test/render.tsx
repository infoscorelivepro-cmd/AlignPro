import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import '../i18n';
import { SettingsProvider } from '../settings/SettingsContext';

/** Render con le impostazioni (lingua, unità) lette dal database di test. */
export function renderWithSettings(ui: ReactElement) {
  return render(<SettingsProvider>{ui}</SettingsProvider>);
}
