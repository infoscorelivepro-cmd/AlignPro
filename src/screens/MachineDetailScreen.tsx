import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Text } from 'react-native';

import type { ScreenProps } from '../navigation/types';
import { useSettings } from '../settings/SettingsContext';
import {
  deleteMachine,
  getMachine,
  listAlignments,
  type AlignmentRecord,
  type Machine,
} from '../storage/repository';
import { useDb } from '../storage/useDb';
import { Button, Card, GradeBadge, ListRow, Screen, SectionLabel, Title } from '../ui/components';
import { type, useTheme } from '../ui/theme';

export default function MachineDetailScreen({ route, navigation }: ScreenProps<'MachineDetail'>) {
  const { machineId } = route.params;
  const db = useDb();
  const { t } = useTranslation();
  const { fmt } = useSettings();
  const { colors } = useTheme();
  const [machine, setMachine] = useState<Machine | null>(null);
  const [history, setHistory] = useState<AlignmentRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getMachine(db, machineId), listAlignments(db, machineId)]).then(([m, h]) => {
        if (!active) return;
        setMachine(m);
        setHistory(h);
        setLoaded(true);
      });
      return () => {
        active = false;
      };
    }, [db, machineId]),
  );

  if (!loaded) return null;
  if (!machine) {
    return (
      <Screen>
        <Text style={[type.body, { color: colors.text }]}>{t('machineDetail.notFound')}</Text>
      </Screen>
    );
  }

  const confirmDelete = () =>
    Alert.alert(
      t('machineDetail.deleteTitle'),
      t('machineDetail.deleteMessage', { count: history.length }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            await deleteMachine(db, machine.id);
            navigation.popToTop();
          },
        },
      ],
    );

  return (
    <Screen>
      <Title subtitle={machine.type || undefined}>{machine.name}</Title>

      <Button
        testID="new-alignment"
        title={t('machineDetail.newAlignment')}
        onPress={() => navigation.navigate('Alignment', { machine })}
      />

      <SectionLabel>{t('machineDetail.history')}</SectionLabel>
      {history.length === 0 ? (
        <Card>
          <Text style={[type.body, { color: colors.textMuted }]}>
            {t('machineDetail.noHistory')}
          </Text>
        </Card>
      ) : null}
      {history.map((item) => (
        <ListRow
          key={item.id}
          testID={`alignment-${item.id}`}
          title={fmt.dateTime(item.createdAt)}
          subtitle={`${t(`phase.${item.phase}`)} · ${t('common.rpm', { rpm: item.rpm })}`}
          right={<GradeBadge grade={item.overall} label={fmt.grade(item.overall)} />}
          onPress={() =>
            navigation.navigate('Results', {
              machine,
              measurement: { input: item.input, rpm: item.rpm },
              saved: { createdAt: item.createdAt, phase: item.phase },
            })
          }
        />
      ))}

      <Button
        testID="delete-machine"
        variant="danger"
        title={t('machineDetail.deleteMachine')}
        onPress={confirmDelete}
      />
    </Screen>
  );
}
