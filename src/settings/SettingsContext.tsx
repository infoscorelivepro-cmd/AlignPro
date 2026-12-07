import { getLocales } from 'expo-localization';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';

import { createFormatter, type Formatter } from '../features/units/format';
import type { UnitSystem } from '../features/units/units';
import i18n, { languageFromLocale, type Language } from '../i18n';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSetting,
  type LanguagePreference,
  type Settings,
} from '../storage/settings';
import { useDb } from '../storage/useDb';

type SettingsValue = Settings & {
  /** Lingua effettiva, risolta da 'system'. */
  resolvedLanguage: Language;
  setLanguage: (language: LanguagePreference) => Promise<void>;
  setUnits: (units: UnitSystem) => Promise<void>;
  fmt: Formatter;
};

const SettingsContext = createContext<SettingsValue | null>(null);

function deviceLanguage(): Language {
  try {
    return languageFromLocale(getLocales()[0]?.languageCode);
  } catch {
    return 'it';
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const db = useDb();
  const { t } = useTranslation();
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    let active = true;
    loadSettings(db)
      .catch(() => DEFAULT_SETTINGS)
      .then((s) => {
        if (active) setSettings(s);
      });
    return () => {
      active = false;
    };
  }, [db]);

  const resolvedLanguage: Language =
    !settings || settings.language === 'system' ? deviceLanguage() : settings.language;

  useEffect(() => {
    if (i18n.language !== resolvedLanguage) i18n.changeLanguage(resolvedLanguage);
  }, [resolvedLanguage]);

  const setLanguage = useCallback(
    async (language: LanguagePreference) => {
      await saveSetting(db, 'language', language);
      setSettings((s) => ({ ...(s ?? DEFAULT_SETTINGS), language }));
    },
    [db],
  );

  const setUnits = useCallback(
    async (units: UnitSystem) => {
      await saveSetting(db, 'units', units);
      setSettings((s) => ({ ...(s ?? DEFAULT_SETTINGS), units }));
    },
    [db],
  );

  const value = useMemo<SettingsValue | null>(() => {
    if (!settings) return null;
    return {
      ...settings,
      resolvedLanguage,
      setLanguage,
      setUnits,
      // t cambia riferimento quando cambia la lingua: il formatter si aggiorna.
      fmt: createFormatter(resolvedLanguage, settings.units, t),
    };
  }, [settings, resolvedLanguage, setLanguage, setUnits, t]);

  // Niente schermate finché le impostazioni non sono caricate: evita testi nella lingua sbagliata.
  if (!value || i18n.language !== resolvedLanguage) return null;
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsValue {
  const value = useContext(SettingsContext);
  if (!value) throw new Error('useSettings va usato dentro SettingsProvider');
  return value;
}
