import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import type { Plane } from '../engine';
import { computeAlignment } from '../features/alignment/compute';
import MachineChart from '../features/chart/MachineChart';
import type { ScreenProps } from '../navigation/types';
import { useSettings } from '../settings/SettingsContext';
import {
  Banner,
  Button,
  Card,
  Column,
  Columns,
  GradeBadge,
  Screen,
  Title,
} from '../ui/components';
import { radius, spacing, type, useTheme } from '../ui/theme';

const PLANES: Plane[] = ['vertical', 'horizontal'];

export default function ResultsScreen({ route, navigation }: ScreenProps<'Results'>) {
  const { machine, measurement, saved } = route.params;
  const { t } = useTranslation();
  const { fmt } = useSettings();
  const { colors } = useTheme();
  const { result, evaluation, beyondTable } = computeAlignment(measurement);
  const invalid = result.validity.filter((v) => !v.ok);
  const tol = evaluation.tolerance;
  const overallColor = colors.grade[evaluation.overall];

  return (
    <Screen>
      <Title
        subtitle={
          saved ? (
            <Text testID="saved-info">
              {t('results.savedInfo', {
                phase: t(`phase.${saved.phase}`),
                date: fmt.dateTime(saved.createdAt),
              })}
            </Text>
          ) : undefined
        }
      >
        {machine.name}
      </Title>

      <View
        style={[styles.overall, { borderColor: overallColor, backgroundColor: colors.surface }]}
      >
        <Text style={[type.body, { color: colors.textMuted }]}>
          {t('results.outcomeAt', { rpm: measurement.rpm })}
        </Text>
        <Text testID="overall" style={[styles.overallValue, { color: overallColor }]}>
          {fmt.grade(evaluation.overall)}
        </Text>
      </View>

      {invalid.map((v) => (
        <Banner key={v.dial}>
          {t('results.invalidDial', { dial: v.dial, value: fmt.readingAbs(v.discrepancy) })}
        </Banner>
      ))}
      {beyondTable ? <Banner>{t('results.beyondTable', { rpm: tol.rpm })}</Banner> : null}

      <Columns>
        {PLANES.map((plane) => {
          const r = result[plane];
          const ev = evaluation[plane];
          const feet = plane === 'vertical' ? fmt.shim : fmt.move;
          return (
            <Column key={plane}>
              <Card title={t(`plane.${plane}`)} testID={`plane-${plane}`}>
                <View style={[styles.line, { borderColor: colors.border }]}>
                  <Text style={[type.body, styles.label, { color: colors.textMuted }]}>
                    {t('results.offset')}
                  </Text>
                  <Text style={[type.value, { color: colors.text }]}>{fmt.reading(r.offset)}</Text>
                  <GradeBadge grade={ev.offset} label={fmt.grade(ev.offset)} />
                </View>
                <View style={[styles.line, { borderColor: colors.border }]}>
                  <Text style={[type.body, styles.label, { color: colors.textMuted }]}>
                    {t('results.angularity')}
                  </Text>
                  <Text style={[type.value, { color: colors.text }]}>
                    {fmt.angularity(r.angularityPer100)}
                  </Text>
                  <GradeBadge grade={ev.angularity} label={fmt.grade(ev.angularity)} />
                </View>

                <MachineChart plane={plane} line={r.line} geometry={measurement.input.geometry} />

                <View style={[styles.feetBox, { backgroundColor: colors.primarySoft }]}>
                  <Text style={[type.label, { color: colors.text }]}>
                    {t('results.corrections')}
                  </Text>
                  <Text style={[type.body, styles.feet, { color: colors.text }]}>
                    {t('results.frontFeet', { text: feet(r.feet.front) })}
                  </Text>
                  <Text style={[type.body, styles.feet, { color: colors.text }]}>
                    {t('results.rearFeet', { text: feet(r.feet.rear) })}
                  </Text>
                </View>
              </Card>
            </Column>
          );
        })}
      </Columns>

      <Text style={[type.small, styles.note, { color: colors.textMuted }]}>
        {t('results.tolerance', {
          rpm: tol.rpm,
          offEx: fmt.readingAbs(tol.offsetExcellent),
          offAcc: fmt.readingAbs(tol.offsetAcceptable),
          angEx: fmt.angularity(tol.angularityExcellent, false),
          angAcc: fmt.angularity(tol.angularityAcceptable, false),
        })}
      </Text>

      <Button
        testID="open-report"
        title={t('results.report')}
        onPress={() => navigation.navigate('Report', { machine, measurement, saved })}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  overall: {
    borderWidth: 3,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  overallValue: { fontSize: 32, fontWeight: '800', marginTop: spacing.xs },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  label: { flex: 1 },
  feetBox: { borderRadius: radius.sm, padding: spacing.md, marginTop: spacing.sm },
  feet: { marginTop: spacing.xs },
  note: { marginBottom: spacing.sm },
});
