import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { GRADE_COLOR, GRADE_LABEL } from '../features/alignment/format';
import type { ScreenProps } from '../navigation/types';
import { formatDateTime, PHASE_LABEL } from '../storage/labels';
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
        <Text>Macchina non trovata.</Text>
      </View>
    );
  }

  const confirmDelete = () =>
    Alert.alert(
      'Eliminare la macchina?',
      `Verranno eliminati anche ${history.length} allineamenti salvati. L'operazione non si può annullare.`,
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Elimina',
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
        <Text style={styles.buttonText}>Nuovo allineamento</Text>
      </TouchableOpacity>

      <Text style={styles.section}>Storico</Text>
      <FlatList
        data={history}
        keyExtractor={(a) => String(a.id)}
        ListEmptyComponent={<Text style={styles.empty}>Nessun allineamento salvato.</Text>}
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
              <Text style={styles.itemDate}>{formatDateTime(item.createdAt)}</Text>
              <Text style={styles.itemMeta}>
                {PHASE_LABEL[item.phase]} · {item.rpm} giri/min
              </Text>
            </View>
            <Text style={[styles.badge, { backgroundColor: GRADE_COLOR[item.overall] }]}>
              {GRADE_LABEL[item.overall]}
            </Text>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <TouchableOpacity testID="delete-machine" style={styles.link} onPress={confirmDelete}>
            <Text style={styles.deleteText}>Elimina macchina</Text>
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
