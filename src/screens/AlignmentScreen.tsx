import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import type { DialReadings } from '../engine';
import NumberField from '../features/alignment/NumberField';
import { computeAlignment } from '../features/alignment/compute';
import {
  emptyForm,
  parseForm,
  prefillFrom,
  type FieldKey,
  type FormErrors,
  type ReverseDialForm,
} from '../features/alignment/form';
import type { ScreenProps } from '../navigation/types';
import { PHASE_LABEL } from '../storage/labels';
import { latestAlignment, saveAlignment, type Phase } from '../storage/repository';
import { useDb } from '../storage/useDb';

const CLOCK: { key: keyof DialReadings; label: string }[] = [
  { key: 'r12', label: 'Ore 12' },
  { key: 'r3', label: 'Ore 3' },
  { key: 'r6', label: 'Ore 6' },
  { key: 'r9', label: 'Ore 9' },
];

const EXAMPLE: ReverseDialForm = {
  couplingToA: '100',
  couplingToB: '100',
  couplingToFrontFeet: '250',
  frontToRearFeet: '400',
  rpm: '1500',
  dialA: { r12: '0', r3: '0,05', r6: '0,20', r9: '0,15' },
  dialB: { r12: '0', r3: '-0,28', r6: '-0,60', r9: '-0,32' },
  sagA: '',
  sagB: '',
};

const isUntouched = (f: ReverseDialForm) => JSON.stringify(f) === JSON.stringify(emptyForm());

export default function AlignmentScreen({ route, navigation }: ScreenProps<'Alignment'>) {
  const { machine } = route.params;
  const [form, setForm] = useState<ReverseDialForm>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [phase, setPhase] = useState<Phase>('as_found');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const db = useDb();

  // Precompila la geometria con l'ultima misura salvata di questa macchina.
  useEffect(() => {
    let active = true;
    latestAlignment(db, machine.id).then((last) => {
      if (!active || !last) return;
      setForm((current) =>
        isUntouched(current) ? prefillFrom({ input: last.input, rpm: last.rpm }) : current,
      );
    });
    return () => {
      active = false;
    };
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
    const result = parseForm(form);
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
      setSaveError(e instanceof Error ? e.message : 'Salvataggio non riuscito');
      setSaving(false);
    }
  };

  const hasErrors = Object.keys(errors).length > 0;

  const dialSection = (dial: 'dialA' | 'dialB', title: string, hint: string, sag: 'sagA' | 'sagB') => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.hint}>{hint}</Text>
      <View style={styles.row}>
        {CLOCK.map(({ key, label }) => (
          <NumberField
            key={key}
            testID={`${dial}.${key}`}
            label={label}
            value={form[dial][key]}
            onChangeText={setDial(dial, key)}
            error={errors[`${dial}.${key}`]}
          />
        ))}
      </View>
      <NumberField
        testID={sag}
        label="Freccia staffa (facoltativa)"
        value={form[sag]}
        onChangeText={setField(sag)}
        error={errors[sag]}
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
        <Text style={styles.subtitle}>Comparatori invertiti · misure in mm</Text>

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
                {PHASE_LABEL[p]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Geometria</Text>
          <Text style={styles.hint}>Distanze misurate dal centro del giunto.</Text>
          <View style={styles.row}>
            <NumberField
              testID="couplingToA"
              label="Giunto → piano A"
              value={form.couplingToA}
              onChangeText={setField('couplingToA')}
              error={errors.couplingToA}
            />
            <NumberField
              testID="couplingToB"
              label="Giunto → piano B"
              value={form.couplingToB}
              onChangeText={setField('couplingToB')}
              error={errors.couplingToB}
            />
          </View>
          <View style={styles.row}>
            <NumberField
              testID="couplingToFrontFeet"
              label="Giunto → piedi anteriori"
              value={form.couplingToFrontFeet}
              onChangeText={setField('couplingToFrontFeet')}
              error={errors.couplingToFrontFeet}
            />
            <NumberField
              testID="frontToRearFeet"
              label="Piedi anteriori → posteriori"
              value={form.frontToRearFeet}
              onChangeText={setField('frontToRearFeet')}
              error={errors.frontToRearFeet}
            />
          </View>
          <NumberField
            testID="rpm"
            label="Giri al minuto"
            value={form.rpm}
            onChangeText={setField('rpm')}
            error={errors.rpm}
          />
        </View>

        {dialSection(
          'dialA',
          'Comparatore A',
          'Montato sulla macchina mobile, legge il mozzo della macchina fissa.',
          'sagA',
        )}
        {dialSection(
          'dialB',
          'Comparatore B',
          'Montato sulla macchina fissa, legge il mozzo della macchina mobile.',
          'sagB',
        )}

        <Text style={styles.hint}>
          Ore viste da dietro la macchina mobile guardando la fissa. Lettura positiva = stelo che
          rientra.
        </Text>

        {hasErrors ? (
          <Text style={styles.errorBanner}>Correggi i campi evidenziati.</Text>
        ) : null}

        {saveError ? <Text style={styles.errorBanner}>{saveError}</Text> : null}

        <TouchableOpacity
          testID="calculate"
          style={[styles.button, saving ? styles.buttonDisabled : null]}
          onPress={onCalculate}
          disabled={saving}
        >
          <Text style={styles.buttonText}>Calcola e salva</Text>
        </TouchableOpacity>
        <TouchableOpacity
          testID="example"
          style={styles.link}
          onPress={() => {
            setForm(EXAMPLE);
            setErrors({});
          }}
        >
          <Text style={styles.linkText}>Carica dati di esempio</Text>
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
