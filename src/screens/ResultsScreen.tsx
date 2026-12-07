import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import type { Grade, Plane } from '../engine';
import { computeAlignment } from '../features/alignment/compute';
import { GRADE_COLOR } from '../features/units/format';
import type { ScreenProps } from '../navigation/types';
import { useSettings } from '../settings/SettingsContext';

const PLANES: Plane[] = ['vertical', 'horizontal'];

export default function ResultsScreen({ route, navigation }: ScreenProps<'Results'>) {
  const { machine, measurement, saved } = route.params;
  const { t } = useTranslation();
  const { fmt } = useSettings();
  const { result, evaluation, beyondTable } = computeAlignment(measurement);
  const invalid = result.validity.filter((v) => !v.ok);
  const tol = evaluation.tolerance;

  const badge = (grade: Grade) => (
    <Text style={[styles.badge, { backgroundColor: GRADE_COLOR[grade] }]}>{fmt.grade(grade)}</Text>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{machine.name}</Text>
      {saved ? (
        <Text testID="saved-info" style={styles.saved}>
          {t('results.savedInfo', {
            phase: t(`phase.${saved.phase}`),
            date: fmt.dateTime(saved.createdAt),
          })}
        </Text>
      ) : null}

      <View style={[styles.overall, { borderColor: GRADE_COLOR[evaluation.overall] }]}>
        <Text style={styles.overallLabel}>{t('results.outcomeAt', { rpm: measurement.rpm })}</Text>
        <Text
          testID="overall"
          style={[styles.overallValue, { color: GRADE_COLOR[evaluation.overall] }]}
        >
          {fmt.grade(evaluation.overall)}
        </Text>
      </View>

      {invalid.map((v) => (
        <Text key={v.dial} style={styles.warning}>
          {t('results.invalidDial', { dial: v.dial, value: fmt.readingAbs(v.discrepancy) })}
        </Text>
      ))}
      {beyondTable ? (
        <Text style={styles.warning}>{t('results.beyondTable', { rpm: tol.rpm })}</Text>
      ) : null}

      {PLANES.map((plane) => {
        const r = result[plane];
        const ev = evaluation[plane];
        const feet = plane === 'vertical' ? fmt.shim : fmt.move;
        return (
          <View key={plane} style={styles.card} testID={`plane-${plane}`}>
            <Text style={styles.cardTitle}>{t(`plane.${plane}`)}</Text>
            <View style={styles.line}>
              <Text style={styles.label}>{t('results.offset')}</Text>
              <Text style={styles.value}>{fmt.reading(r.offset)}</Text>
              {badge(ev.offset)}
            </View>
            <View style={styles.line}>
              <Text style={styles.label}>{t('results.angularity')}</Text>
              <Text style={styles.value}>{fmt.angularity(r.angularityPer100)}</Text>
              {badge(ev.angularity)}
            </View>
            <Text style={styles.feetTitle}>{t('results.corrections')}</Text>
            <Text style={styles.feet}>{t('results.frontFeet', { text: feet(r.feet.front) })}</Text>
            <Text style={styles.feet}>{t('results.rearFeet', { text: feet(r.feet.rear) })}</Text>
          </View>
        );
      })}

      <Text style={styles.note}>
        {t('results.tolerance', {
          rpm: tol.rpm,
          offEx: fmt.readingAbs(tol.offsetExcellent),
          offAcc: fmt.readingAbs(tol.offsetAcceptable),
          angEx: fmt.angularity(tol.angularityExcellent, false),
          angAcc: fmt.angularity(tol.angularityAcceptable, false),
        })}
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Report', { machine, measurement, saved })}
      >
        <Text style={styles.buttonText}>{t('results.report')}</Text>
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
