import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import type { DialReadings, ReverseDialInput } from '../engine';
import NumberField from '../features/alignment/NumberField';
import { computeAlignment } from '../features/alignment/compute';
import {
  emptyForm,
  parseForm,
  prefillFrom,
  type FieldKey,
  type FormErrors,
  type InputFormatter,
  type ReverseDialForm,
} from '../features/alignment/form';
import type { ScreenProps } from '../navigation/types';
import { useSettings } from '../settings/SettingsContext';
import { latestAlignment, saveAlignment, type Phase } from '../storage/repository';
import { useDb } from '../storage/useDb';
import {
  Banner,
  Button,
  Card,
  Column,
  Columns,
  Screen,
  Segmented,
  Title,
  useIsWide,
} from '../ui/components';
import { spacing, type, useTheme } from '../ui/theme';

const CLOCK: (keyof DialReadings)[] = ['r12', 'r3', 'r6', 'r9'];

/** Dati di esempio in mm, convertiti nell'unità scelta quando vengono caricati. */
const EXAMPLE_MM: ReverseDialInput = {
  couplingToA: 100,
  couplingToB: 100,
  geometry: { couplingToFrontFeet: 250, frontToRearFeet: 400 },
  dialA: { r12: 0, r3: 0.05, r6: 0.2, r9: 0.15 },
  dialB: { r12: 0, r3: -0.28, r6: -0.6, r9: -0.32 },
};

function exampleForm(input: InputFormatter): ReverseDialForm {
  const dial = (d: DialReadings) => ({
    r12: input(d.r12, 'reading'),
    r3: input(d.r3, 'reading'),
    r6: input(d.r6, 'reading'),
    r9: input(d.r9, 'reading'),
  });
  return {
    ...prefillFrom({ input: EXAMPLE_MM, rpm: 1500 }, input),
    dialA: dial(EXAMPLE_MM.dialA),
    dialB: dial(EXAMPLE_MM.dialB),
  };
}

const isUntouched = (f: ReverseDialForm) => JSON.stringify(f) === JSON.stringify(emptyForm());

export default function AlignmentScreen({ route, navigation }: ScreenProps<'Alignment'>) {
  const { machine } = route.params;
  const [form, setForm] = useState<ReverseDialForm>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [phase, setPhase] = useState<Phase>('as_found');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const db = useDb();
  const { t } = useTranslation();
  const { fmt, units } = useSettings();
  const { colors } = useTheme();
  const wide = useIsWide();

  // Precompila la geometria con l'ultima misura salvata di questa macchina.
  useEffect(() => {
    let active = true;
    latestAlignment(db, machine.id).then((last) => {
      if (!active || !last) return;
      setForm((current) =>
        isUntouched(current)
          ? prefillFrom({ input: last.input, rpm: last.rpm }, fmt.input)
          : current,
      );
    });
    return () => {
      active = false;
    };
    // Solo all'apertura della schermata: non va ripetuto se cambia il formatter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, machine.id]);

  const setField = (key: Exclude<keyof ReverseDialForm, 'dialA' | 'dialB'>) => (text: string) => {
    setForm((f) => ({ ...f, [key]: text }));
    clearError(key);
  };

  const setDial = (dial: 'dialA' | 'dialB', pos: keyof DialReadings) => (text: string) => {
    setForm((f) => ({ ...f, [dial]: { ...f[dial], [pos]: text } }));
    clearError(`${dial}.${pos}`);
  };

  const clearError = (key: FieldKey) =>
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });

  const onCalculate = async () => {
    const result = parseForm(form, units);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSaveError(null);
    setSaving(true);
    try {
      const measurement = result.value;
      const { evaluation } = computeAlignment(measurement);
      const record = await saveAlignment(db, {
        machineId: machine.id,
        phase,
        method: 'reverse_dial',
        rpm: measurement.rpm,
        input: measurement.input,
        overall: evaluation.overall,
      });
      navigation.replace('Results', {
        machine,
        measurement,
        saved: { createdAt: record.createdAt, phase: record.phase },
      });
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : t('alignment.saveFailed'));
      setSaving(false);
    }
  };

  const hasErrors = Object.keys(errors).length > 0;
  const err = (key: FieldKey) => (errors[key] ? t(`errors.${errors[key]}`) : undefined);
  const r = fmt.symbols.reading;
  const d = fmt.symbols.distance;

  const dialSection = (dial: 'dialA' | 'dialB', title: string, hint: string, sag: 'sagA' | 'sagB') => (
    <Card title={title} hint={hint}>
      <View style={styles.grid}>
        {CLOCK.map((key) => (
          <View key={key} style={styles.cell}>
            <NumberField
              testID={`${dial}.${key}`}
              label={t(`alignment.clock.${key}`)}
              value={form[dial][key]}
              onChangeText={setDial(dial, key)}
              error={err(`${dial}.${key}`)}
            />
          </View>
        ))}
      </View>
      <NumberField
        testID={sag}
        label={`${t('alignment.sag')} (${r})`}
        value={form[sag]}
        onChangeText={setField(sag)}
        error={err(sag)}
      />
    </Card>
  );

  return (
    <Screen keyboard>
      <Title subtitle={t('alignment.subtitle', { reading: r, distance: d })}>{machine.name}</Title>

      <Segmented
        testPrefix="phase"
        value={phase}
        onChange={setPhase}
        options={(['as_found', 'as_left'] as const).map((p) => ({
          value: p,
          label: t(`phase.${p}`),
        }))}
      />

      <Card title={t('alignment.geometry')} hint={t('alignment.geometryHint')}>
        <View style={styles.grid}>
          {(
            ['couplingToA', 'couplingToB', 'couplingToFrontFeet', 'frontToRearFeet'] as const
          ).map((key) => (
            <View key={key} style={wide ? styles.cellWide : styles.cell}>
              <NumberField
                testID={key}
                label={`${t(`alignment.${key}`)} (${d})`}
                value={form[key]}
                onChangeText={setField(key)}
                error={err(key)}
              />
            </View>
          ))}
          <View style={wide ? styles.cellWide : styles.cell}>
            <NumberField
              testID="rpm"
              label={t('alignment.rpm')}
              value={form.rpm}
              onChangeText={setField('rpm')}
              error={err('rpm')}
            />
          </View>
        </View>
      </Card>

      <Columns>
        <Column>
          {dialSection('dialA', `${t('alignment.dialA')} (${r})`, t('alignment.dialAHint'), 'sagA')}
        </Column>
        <Column>
          {dialSection('dialB', `${t('alignment.dialB')} (${r})`, t('alignment.dialBHint'), 'sagB')}
        </Column>
      </Columns>

      <Text style={[type.small, styles.note, { color: colors.textMuted }]}>
        {t('alignment.convention')}
      </Text>

      {hasErrors ? <Banner>{t('alignment.fixErrors')}</Banner> : null}
      {saveError ? <Banner>{saveError}</Banner> : null}

      <Button
        testID="calculate"
        title={t('alignment.calculate')}
        onPress={onCalculate}
        loading={saving}
      />
      <Button
        testID="example"
        variant="link"
        title={t('alignment.example')}
        onPress={() => {
          setForm(exampleForm(fmt.input));
          setErrors({});
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Due campi per riga su telefono (12/3 e 6/9), tutti in fila su iPad nelle letture.
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -spacing.sm / 2 },
  cell: { width: '50%', paddingHorizontal: spacing.sm / 2 },
  cellWide: { width: '33.33%', paddingHorizontal: spacing.sm / 2 },
  note: { marginBottom: spacing.md },
});
