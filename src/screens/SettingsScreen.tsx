import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { UnitSystem } from '../features/units/units';
import { LANGUAGE_NAMES, LANGUAGES } from '../i18n';
import { useSettings } from '../settings/SettingsContext';
import type { LanguagePreference } from '../storage/settings';
import { Screen, SectionLabel } from '../ui/components';
import { radius, spacing, TOUCH, type, useTheme } from '../ui/theme';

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
  const { colors } = useTheme();
  return (
    <View
      style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}
      accessibilityRole="radiogroup"
    >
      {options.map((o, i) => {
        const active = o.value === selected;
        return (
          <Pressable
            key={o.value}
            testID={`${testPrefix}-${o.value}`}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              styles.option,
              i > 0 ? [styles.optionBorder, { borderColor: colors.border }] : null,
              active ? { backgroundColor: colors.primarySoft } : null,
              pressed ? styles.pressed : null,
            ]}
            onPress={() => onSelect(o.value)}
          >
            <View style={styles.optionText}>
              <Text style={[type.body, styles.optionLabel, { color: colors.text }]}>{o.label}</Text>
              {o.hint ? (
                <Text style={[type.small, { color: colors.textMuted }]}>{o.hint}</Text>
              ) : null}
            </View>
            <View
              style={[
                styles.radio,
                { borderColor: active ? colors.primary : colors.border },
              ]}
            >
              {active ? <View style={[styles.radioDot, { backgroundColor: colors.primary }]} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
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
    <Screen>
      <SectionLabel>{t('settings.language')}</SectionLabel>
      <Choice
        testPrefix="language"
        options={languageOptions}
        selected={language}
        onSelect={setLanguage}
      />
      <SectionLabel>{t('settings.units')}</SectionLabel>
      <Choice testPrefix="units" options={unitOptions} selected={units} onSelect={setUnits} />
      <Text style={[type.small, styles.note, { color: colors.textMuted }]}>
        {t('settings.unitsNote')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TOUCH + 8,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  optionBorder: { borderTopWidth: StyleSheet.hairlineWidth },
  optionText: { flex: 1 },
  optionLabel: { fontWeight: '600' },
  radio: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 14, height: 14, borderRadius: 7 },
  pressed: { opacity: 0.75 },
  note: { marginTop: spacing.md },
});
