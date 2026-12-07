import { useState } from 'react';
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
import { formatMm, formatPer100, GRADE_LABEL } from '../features/alignment/format';
import { createAndSharePdf } from '../features/report/sharePdf';
import type { ScreenProps } from '../navigation/types';
import { formatDateTime, PHASE_LABEL } from '../storage/labels';

export default function ReportScreen({ route }: ScreenProps<'Report'>) {
  const { machine, measurement, saved } = route.params;
  const { result, evaluation } = computeAlignment(measurement);
  const [technician, setTechnician] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onShare = async () => {
    setBusy(true);
    setError(null);
    try {
      await createAndSharePdf({
        machine,
        measurement,
        saved,
        technician,
        notes,
        generatedAt: new Date().toISOString(),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Creazione del PDF non riuscita');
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
        <Text style={styles.title}>Report Allineamento</Text>
        <Text>Macchina: {machine.name}</Text>
        {saved ? <Text>Data: {formatDateTime(saved.createdAt)}</Text> : null}
        {saved ? <Text>Fase: {PHASE_LABEL[saved.phase]}</Text> : null}
        <Text>Metodo: comparatori invertiti</Text>
        <Text>Giri/min: {measurement.rpm}</Text>
        <Text>Esito: {GRADE_LABEL[evaluation.overall]}</Text>
        <Text style={styles.section}>Verticale</Text>
        <Text>Offset: {formatMm(result.vertical.offset)}</Text>
        <Text>Angolarità: {formatPer100(result.vertical.angularityPer100)}</Text>
        <Text style={styles.section}>Orizzontale</Text>
        <Text>Offset: {formatMm(result.horizontal.offset)}</Text>
        <Text>Angolarità: {formatPer100(result.horizontal.angularityPer100)}</Text>

        <Text style={styles.label}>Tecnico</Text>
        <TextInput
          testID="technician"
          accessibilityLabel="Tecnico"
          style={styles.input}
          value={technician}
          onChangeText={setTechnician}
          placeholder="Nome e cognome"
        />
        <Text style={styles.label}>Note (facoltative)</Text>
        <TextInput
          testID="notes"
          accessibilityLabel="Note"
          style={[styles.input, styles.notes]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Es. stato del giunto, interventi eseguiti"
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
            <Text style={styles.buttonText}>Crea PDF e condividi</Text>
          )}
        </TouchableOpacity>
        <Text style={styles.hint}>
          Dal menu di condivisione puoi inviarlo via mail, salvarlo in File o stamparlo.
        </Text>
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
