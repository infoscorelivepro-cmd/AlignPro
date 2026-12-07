import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text } from 'react-native';

import { computeAlignment } from '../features/alignment/compute';
import { createAndSharePdf } from '../features/report/sharePdf';
import type { ScreenProps } from '../navigation/types';
import { useSettings } from '../settings/SettingsContext';
import {
  Banner,
  Button,
  Card,
  Column,
  Columns,
  Screen,
  TextField,
  Title,
  ValueRow,
} from '../ui/components';
import { spacing, type, useTheme } from '../ui/theme';

export default function ReportScreen({ route }: ScreenProps<'Report'>) {
  const { machine, measurement, saved } = route.params;
  const { result, evaluation } = computeAlignment(measurement);
  const { t } = useTranslation();
  const { fmt } = useSettings();
  const { colors } = useTheme();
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
    <Screen keyboard>
      <Title>{t('report.title')}</Title>
      <Columns>
        <Column>
          <Card>
            <ValueRow label={t('report.machine')} value={machine.name} />
            {saved ? (
              <ValueRow label={t('report.date')} value={fmt.dateTime(saved.createdAt)} />
            ) : null}
            {saved ? <ValueRow label={t('report.phase')} value={t(`phase.${saved.phase}`)} /> : null}
            <ValueRow label={t('report.method')} value={t('method.reverse_dial')} />
            <ValueRow
              label={t('report.speed')}
              value={t('common.rpm', { rpm: measurement.rpm })}
            />
            <ValueRow label={t('report.outcome')} value={fmt.grade(evaluation.overall)} />
            {(['vertical', 'horizontal'] as const).map((plane) => (
              <ValueRow
                key={plane}
                label={t(`plane.${plane}`)}
                value={`${fmt.reading(result[plane].offset)} · ${fmt.angularity(
                  result[plane].angularityPer100,
                )}`}
              />
            ))}
          </Card>
        </Column>
        <Column>
          <Card>
            <TextField
              testID="technician"
              label={t('report.technician')}
              value={technician}
              onChangeText={setTechnician}
              placeholder={t('report.technicianPlaceholder')}
            />
            <TextField
              testID="notes"
              label={t('report.notes')}
              value={notes}
              onChangeText={setNotes}
              placeholder={t('report.notesPlaceholder')}
              multiline
              style={styles.notes}
            />
          </Card>
        </Column>
      </Columns>

      {error ? <Banner>{error}</Banner> : null}

      <Button testID="share-pdf" title={t('report.share')} onPress={onShare} loading={busy} />
      <Text style={[type.small, styles.hint, { color: colors.textMuted }]}>
        {t('report.shareHint')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  notes: { minHeight: 120, paddingTop: spacing.md, textAlignVertical: 'top', fontSize: 17 },
  hint: { marginTop: spacing.sm, textAlign: 'center' },
});
