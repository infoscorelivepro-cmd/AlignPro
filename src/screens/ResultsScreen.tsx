import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import type { Grade, Plane } from '../engine';
import { computeAlignment } from '../features/alignment/compute';
import {
  formatMm,
  formatPer100,
  GRADE_COLOR,
  GRADE_LABEL,
  moveText,
  shimText,
} from '../features/alignment/format';
import type { ScreenProps } from '../navigation/types';
import { formatDateTime, PHASE_LABEL } from '../storage/labels';

const PLANES: { plane: Plane; title: string; feetText: (v: number) => string }[] = [
  { plane: 'vertical', title: 'Verticale', feetText: shimText },
  { plane: 'horizontal', title: 'Orizzontale', feetText: moveText },
];

function GradeBadge({ grade }: { grade: Grade }) {
  return (
    <Text style={[styles.badge, { backgroundColor: GRADE_COLOR[grade] }]}>{GRADE_LABEL[grade]}</Text>
  );
}

export default function ResultsScreen({ route, navigation }: ScreenProps<'Results'>) {
  const { machine, measurement, saved } = route.params;
  const { result, evaluation, beyondTable } = computeAlignment(measurement);
  const invalid = result.validity.filter((v) => !v.ok);
  const tol = evaluation.tolerance;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{machine.name}</Text>
      {saved ? (
        <Text testID="saved-info" style={styles.saved}>
          {PHASE_LABEL[saved.phase]} · {formatDateTime(saved.createdAt)} · salvato nello storico
        </Text>
      ) : null}

      <View style={[styles.overall, { borderColor: GRADE_COLOR[evaluation.overall] }]}>
        <Text style={styles.overallLabel}>Esito a {measurement.rpm} giri/min</Text>
        <Text testID="overall" style={[styles.overallValue, { color: GRADE_COLOR[evaluation.overall] }]}>
          {GRADE_LABEL[evaluation.overall]}
        </Text>
      </View>

      {invalid.map((v) => (
        <Text key={v.dial} style={styles.warning}>
          Letture del comparatore {v.dial} incoerenti: alto + basso e sinistra + destra differiscono
          di {formatMm(Math.abs(v.discrepancy))}. Ripeti la misura.
        </Text>
      ))}
      {beyondTable ? (
        <Text style={styles.warning}>
          Velocità oltre la tabella: uso la tolleranza di {tol.rpm} giri/min.
        </Text>
      ) : null}

      {PLANES.map(({ plane, title, feetText }) => {
        const r = result[plane];
        const ev = evaluation[plane];
        return (
          <View key={plane} style={styles.card} testID={`plane-${plane}`}>
            <Text style={styles.cardTitle}>{title}</Text>
            <View style={styles.line}>
              <Text style={styles.label}>Offset al giunto</Text>
              <Text style={styles.value}>{formatMm(r.offset)}</Text>
              <GradeBadge grade={ev.offset} />
            </View>
            <View style={styles.line}>
              <Text style={styles.label}>Angolarità</Text>
              <Text style={styles.value}>{formatPer100(r.angularityPer100)}</Text>
              <GradeBadge grade={ev.angularity} />
            </View>
            <Text style={styles.feetTitle}>Correzioni macchina mobile</Text>
            <Text style={styles.feet}>Piedi anteriori: {feetText(r.feet.front)}</Text>
            <Text style={styles.feet}>Piedi posteriori: {feetText(r.feet.rear)}</Text>
          </View>
        );
      })}

      <Text style={styles.note}>
        Tolleranze indicative per {tol.rpm} giri/min (giunti flessibili corti): offset ottimo ≤{' '}
        {formatMm(tol.offsetExcellent).replace('+', '')}, accettabile ≤{' '}
        {formatMm(tol.offsetAcceptable).replace('+', '')}; angolarità ottima ≤{' '}
        {formatPer100(tol.angularityExcellent).replace('+', '')}, accettabile ≤{' '}
        {formatPer100(tol.angularityAcceptable).replace('+', '')}. I valori del costruttore hanno
        la precedenza.
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Report', { machine, measurement, saved })}
      >
        <Text style={styles.buttonText}>Genera Report</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  saved: { color: '#666', marginBottom: 12 },
  overall: { borderWidth: 2, borderRadius: 10, padding: 14, marginBottom: 12 },
  overallLabel: { color: '#555' },
  overallValue: { fontSize: 24, fontWeight: 'bold' },
  warning: {
    backgroundColor: '#FDECEA',
    color: '#8A1C1C',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  card: { backgroundColor: '#F4F6F8', borderRadius: 10, padding: 14, marginBottom: 12 },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  line: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 8 },
  label: { flex: 1, color: '#444' },
  value: { fontSize: 16, fontWeight: '600', fontVariant: ['tabular-nums'] },
  badge: {
    color: 'white',
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
  },
  feetTitle: { marginTop: 8, fontWeight: '600' },
  feet: { marginTop: 2 },
  note: { fontSize: 12, color: '#666', marginBottom: 16 },
  button: { backgroundColor: '#34C759', padding: 15, borderRadius: 8 },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16 },
});
