import { ScrollView, StyleSheet, Text } from 'react-native';

import { computeAlignment } from '../features/alignment/compute';
import { formatMm, formatPer100, GRADE_LABEL } from '../features/alignment/format';
import type { ScreenProps } from '../navigation/types';

export default function ReportScreen({ route }: ScreenProps<'Report'>) {
  const { machine, measurement } = route.params;
  const { result, evaluation } = computeAlignment(measurement);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Report Allineamento</Text>
      <Text>Macchina: {machine.name}</Text>
      <Text>Metodo: comparatori invertiti</Text>
      <Text>Giri/min: {measurement.rpm}</Text>
      <Text>Esito: {GRADE_LABEL[evaluation.overall]}</Text>
      <Text style={styles.section}>Verticale</Text>
      <Text>Offset: {formatMm(result.vertical.offset)}</Text>
      <Text>Angolarità: {formatPer100(result.vertical.angularityPer100)}</Text>
      <Text style={styles.section}>Orizzontale</Text>
      <Text>Offset: {formatMm(result.horizontal.offset)}</Text>
      <Text>Angolarità: {formatPer100(result.horizontal.angularityPer100)}</Text>
      <Text style={styles.note}>La generazione del PDF arriverà in una fase successiva.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  section: { marginTop: 16, fontWeight: '600', fontSize: 16 },
  note: { marginTop: 30, fontStyle: 'italic', color: '#666' },
});
