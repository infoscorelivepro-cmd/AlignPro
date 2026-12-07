import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';

import type { ScreenProps } from '../navigation/types';
import { listMachines, type Machine } from '../storage/repository';
import { useDb } from '../storage/useDb';
import { Button, Card, ListRow, Screen, Title } from '../ui/components';
import { type, useTheme } from '../ui/theme';

export default function HomeScreen({ navigation }: ScreenProps<'Home'>) {
  const db = useDb();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [machines, setMachines] = useState<Machine[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      listMachines(db).then((list) => {
        if (active) setMachines(list);
      });
      return () => {
        active = false;
      };
    }, [db]),
  );

  return (
    <Screen>
      <Title>{t('home.title')}</Title>
      {machines && machines.length === 0 ? (
        <Card>
          <Text style={[type.body, { color: colors.textMuted }]}>{t('home.empty')}</Text>
        </Card>
      ) : null}
      {(machines ?? []).map((item) => (
        <ListRow
          key={item.id}
          testID={`machine-${item.id}`}
          title={item.name}
          subtitle={item.type || undefined}
          onPress={() => navigation.navigate('MachineDetail', { machineId: item.id })}
        />
      ))}
      <Button
        testID="add-machine"
        title={t('home.add')}
        onPress={() => navigation.navigate('MachineEdit')}
      />
      <Button
        testID="open-settings"
        variant="link"
        title={t('home.settings')}
        onPress={() => navigation.navigate('Settings')}
      />
    </Screen>
  );
}
