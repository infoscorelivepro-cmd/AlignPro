import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';

import { computeAlignment } from '../features/alignment/compute';
import { createAndSharePdf } from '../features/report/sharePdf';
import type { ScreenProps } from '../navigation/types';
import { useSettings } from '../settings/SettingsContext';

export default function ReportScreen({ route }: ScreenProps<'Report'>) {
  const { machine, measurement, saved } = route.params;
  const { result, evaluation } = computeAlignment(measurement);
  const { t } = useTranslation();
  const { fmt } = useSettings();
  const [technician, setTechnician] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onShare = async () => {
    setBusy(true);
    setError(null);
    try {
      await createAndSharePdf(
        {
          machine,
        measurement,
        saved,
        technician,
        notes,
          generatedAt: new Date().toISOString(),
        },
        fmt,
        t,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t('report.pdfFailed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t('report.title')}</Text>
        <Text>
          {t('report.machine')}: {machine.name}
        </Text>
        {saved ? (
          <Text>
            {t('report.date')}: {fmt.dateTime(saved.createdAt)}
          </Text>
        ) : null}
        {saved ? (
          <Text>
            {t('report.phase')}: {t(`phase.${saved.phase}`)}
          </Text>
        ) : null}
        <Text>
          {t('report.method')}: {t('method.reverse_dial')}
        </Text>
        <Text>
          {t('report.speed')}: {t('common.rpm', { rpm: measurement.rpm })}
        </Text>
        <Text>
          {t('report.outcome')}: {fmt.grade(evaluation.overall)}
        </Text>
        {(['vertical', 'horizontal'] as const).map((plane) => (
          <Text key={plane} style={styles.section}>
            {t(`plane.${plane}`)}: {fmt.reading(result[plane].offset)} ·{' '}
            {fmt.angularity(result[plane].angularityPer100)}
          </Text>
        ))}

        <Text style={styles.label}>{t('report.technician')}</Text>
        <TextInput
          testID="technician"
          accessibilityLabel={t('report.technician')}
          style={styles.input}
          value={technician}
          onChangeText={setTechnician}
          placeholder={t('report.technicianPlaceholder')}
        />
        <Text style={styles.label}>{t('report.notes')}</Text>
        <TextInput
          testID="notes"
          accessibilityLabel={t('report.notes')}
          style={[styles.input, styles.notes]}
          value={notes}
          onChangeText={setNotes}
          placeholder={t('report.notesPlaceholder')}
          multiline
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          testID="share-pdf"
          style={[styles.button, busy ? styles.buttonDisabled : null]}
          onPress={onShare}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>{t('report.share')}</Text>
          )}
        </TouchableOpacity>
        <Text style={styles.hint}>{t('report.shareHint')}</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  section: { marginTop: 16, fontWeight: '600', fontSize: 16 },
  label: { fontSize: 14, color: '#444', marginTop: 20, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  notes: { minHeight: 80, textAlignVertical: 'top' },
  error: { color: '#C5221F', marginTop: 12 },
  button: {
    marginTop: 20,
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  hint: { marginTop: 8, color: '#666', fontSize: 13, textAlign: 'center' },
});
