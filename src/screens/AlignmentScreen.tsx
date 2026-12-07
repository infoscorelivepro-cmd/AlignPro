import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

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
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.hint}>{hint}</Text>
      <View style={styles.row}>
        {CLOCK.map((key) => (
          <NumberField
            key={key}
            testID={`${dial}.${key}`}
            label={t(`alignment.clock.${key}`)}
            value={form[dial][key]}
            onChangeText={setDial(dial, key)}
            error={err(`${dial}.${key}`)}
          />
        ))}
      </View>
      <NumberField
        testID={sag}
        label={`${t('alignment.sag')} (${r})`}
        value={form[sag]}
        onChangeText={setField(sag)}
        error={err(sag)}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{machine.name}</Text>
        <Text style={styles.subtitle}>
          {t('alignment.subtitle', { reading: r, distance: d })}
        </Text>

        <View style={styles.segment}>
          {(['as_found', 'as_left'] as const).map((p) => (
            <TouchableOpacity
              key={p}
              testID={`phase-${p}`}
              accessibilityRole="button"
              accessibilityState={{ selected: phase === p }}
              style={[styles.segmentItem, phase === p ? styles.segmentActive : null]}
              onPress={() => setPhase(p)}
            >
              <Text style={[styles.segmentText, phase === p ? styles.segmentTextActive : null]}>
                {t(`phase.${p}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('alignment.geometry')}</Text>
          <Text style={styles.hint}>{t('alignment.geometryHint')}</Text>
          <View style={styles.row}>
            <NumberField
              testID="couplingToA"
              label={`${t('alignment.couplingToA')} (${d})`}
              value={form.couplingToA}
              onChangeText={setField('couplingToA')}
              error={err('couplingToA')}
            />
            <NumberField
              testID="couplingToB"
              label={`${t('alignment.couplingToB')} (${d})`}
              value={form.couplingToB}
              onChangeText={setField('couplingToB')}
              error={err('couplingToB')}
            />
          </View>
          <View style={styles.row}>
            <NumberField
              testID="couplingToFrontFeet"
              label={`${t('alignment.couplingToFrontFeet')} (${d})`}
              value={form.couplingToFrontFeet}
              onChangeText={setField('couplingToFrontFeet')}
              error={err('couplingToFrontFeet')}
            />
            <NumberField
              testID="frontToRearFeet"
              label={`${t('alignment.frontToRearFeet')} (${d})`}
              value={form.frontToRearFeet}
              onChangeText={setField('frontToRearFeet')}
              error={err('frontToRearFeet')}
            />
          </View>
          <NumberField
            testID="rpm"
            label={t('alignment.rpm')}
            value={form.rpm}
            onChangeText={setField('rpm')}
            error={err('rpm')}
          />
        </View>

        {dialSection('dialA', `${t('alignment.dialA')} (${r})`, t('alignment.dialAHint'), 'sagA')}
        {dialSection('dialB', `${t('alignment.dialB')} (${r})`, t('alignment.dialBHint'), 'sagB')}

        <Text style={styles.hint}>{t('alignment.convention')}</Text>

        {hasErrors ? (
          <Text style={styles.errorBanner}>{t('alignment.fixErrors')}</Text>
        ) : null}

        {saveError ? <Text style={styles.errorBanner}>{saveError}</Text> : null}

        <TouchableOpacity
          testID="calculate"
          style={[styles.button, saving ? styles.buttonDisabled : null]}
          onPress={onCalculate}
          disabled={saving}
        >
          <Text style={styles.buttonText}>{t('alignment.calculate')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          testID="example"
          style={styles.link}
          onPress={() => {
            setForm(exampleForm(fmt.input));
            setErrors({});
          }}
        >
          <Text style={styles.linkText}>{t('alignment.example')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: 'bold' },
  subtitle: { color: '#666', marginBottom: 16 },
  section: {
    backgroundColor: '#F4F6F8',
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 17, fontWeight: '600', marginBottom: 2 },
  hint: { fontSize: 13, color: '#666', marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10 },
  errorBanner: { color: '#C5221F', marginBottom: 10, fontWeight: '600' },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8, marginTop: 6 },
  buttonDisabled: { opacity: 0.5 },
  segment: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  segmentItem: { flex: 1, paddingVertical: 10 },
  segmentActive: { backgroundColor: '#007AFF' },
  segmentText: { textAlign: 'center', color: '#007AFF', fontWeight: '600' },
  segmentTextActive: { color: 'white' },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16, fontWeight: '600' },
  link: { padding: 12 },
  linkText: { color: '#007AFF', textAlign: 'center' },
});
