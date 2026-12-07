import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import type { UnitSystem } from '../features/units/units';
import { LANGUAGE_NAMES, LANGUAGES } from '../i18n';
import { useSettings } from '../settings/SettingsContext';
import type { LanguagePreference } from '../storage/settings';

type Option<T> = { value: T; label: string; hint?: string };

function Choice<T extends string>({
  options,
  selected,
  onSelect,
  testPrefix,
}: {
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
  testPrefix: string;
}) {
  return (
    <View style={styles.group}>
      {options.map((o, i) => {
        const active = o.value === selected;
        return (
          <TouchableOpacity
            key={o.value}
            testID={`${testPrefix}-${o.value}`}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[styles.option, i > 0 ? styles.optionBorder : null]}
            onPress={() => onSelect(o.value)}
          >
            <View style={styles.optionText}>
              <Text style={styles.optionLabel}>{o.label}</Text>
              {o.hint ? <Text style={styles.optionHint}>{o.hint}</Text> : null}
            </View>
            <Text style={styles.check}>{active ? '✓' : ''}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { language, units, setLanguage, setUnits } = useSettings();

  const languageOptions: Option<LanguagePreference>[] = [
    { value: 'system', label: t('settings.languageSystem') },
    ...LANGUAGES.map((l) => ({ value: l, label: LANGUAGE_NAMES[l] })),
  ];
  const unitOptions: Option<UnitSystem>[] = [
    { value: 'metric', label: t('settings.metric'), hint: t('settings.metricHint') },
    { value: 'imperial', label: t('settings.imperial'), hint: t('settings.imperialHint') },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.section}>{t('settings.language')}</Text>
      <Choice
        testPrefix="language"
        options={languageOptions}
        selected={language}
        onSelect={setLanguage}
      />
      <Text style={styles.section}>{t('settings.units')}</Text>
      <Choice testPrefix="units" options={unitOptions} selected={units} onSelect={setUnits} />
      <Text style={styles.note}>{t('settings.unitsNote')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  section: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    marginTop: 16,
    marginBottom: 6,
  },
  group: { backgroundColor: '#F4F6F8', borderRadius: 10, overflow: 'hidden' },
  option: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  optionBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#ccc' },
  optionText: { flex: 1 },
  optionLabel: { fontSize: 16 },
  optionHint: { fontSize: 13, color: '#666', marginTop: 2 },
  check: { fontSize: 18, color: '#007AFF', width: 24, textAlign: 'right' },
  note: { marginTop: 12, color: '#666', fontSize: 13 },
});
