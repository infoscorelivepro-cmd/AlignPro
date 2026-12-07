import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { GRADE_COLOR } from '../features/units/format';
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

export default function MachineDetailScreen({ route, navigation }: ScreenProps<'MachineDetail'>) {
  const { machineId } = route.params;
  const db = useDb();
  const { t } = useTranslation();
  const { fmt } = useSettings();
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
      <View style={styles.container}>
        <Text>{t('machineDetail.notFound')}</Text>
      </View>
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
    <View style={styles.container}>
      <Text style={styles.title}>{machine.name}</Text>
      {machine.type ? <Text style={styles.type}>{machine.type}</Text> : null}

      <TouchableOpacity
        testID="new-alignment"
        style={styles.button}
        onPress={() => navigation.navigate('Alignment', { machine })}
      >
        <Text style={styles.buttonText}>{t('machineDetail.newAlignment')}</Text>
      </TouchableOpacity>

      <Text style={styles.section}>{t('machineDetail.history')}</Text>
      <FlatList
        data={history}
        keyExtractor={(a) => String(a.id)}
        ListEmptyComponent={<Text style={styles.empty}>{t('machineDetail.noHistory')}</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            testID={`alignment-${item.id}`}
            style={styles.item}
            onPress={() =>
              navigation.navigate('Results', {
                machine,
                measurement: { input: item.input, rpm: item.rpm },
                saved: { createdAt: item.createdAt, phase: item.phase },
              })
            }
          >
            <View style={styles.itemText}>
              <Text style={styles.itemDate}>{fmt.dateTime(item.createdAt)}</Text>
              <Text style={styles.itemMeta}>
                {t(`phase.${item.phase}`)} · {t('common.rpm', { rpm: item.rpm })}
              </Text>
            </View>
            <Text style={[styles.badge, { backgroundColor: GRADE_COLOR[item.overall] }]}>
              {fmt.grade(item.overall)}
            </Text>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <TouchableOpacity testID="delete-machine" style={styles.link} onPress={confirmDelete}>
            <Text style={styles.deleteText}>{t('machineDetail.deleteMachine')}</Text>
          </TouchableOpacity>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold' },
  type: { color: '#666', marginTop: 2 },
  button: { marginTop: 20, backgroundColor: '#007AFF', padding: 15, borderRadius: 8 },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16, fontWeight: '600' },
  section: { fontSize: 18, fontWeight: '600', marginTop: 24, marginBottom: 6 },
  empty: { color: '#666', marginTop: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#ddd',
    gap: 8,
  },
  itemText: { flex: 1 },
  itemDate: { fontSize: 16 },
  itemMeta: { color: '#666', marginTop: 2 },
  badge: {
    color: 'white',
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
  },
  link: { padding: 16, marginTop: 12 },
  deleteText: { color: '#C5221F', textAlign: 'center' },
});
