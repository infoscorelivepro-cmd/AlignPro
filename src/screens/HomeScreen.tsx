import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import type { ScreenProps } from '../navigation/types';
import { listMachines, type Machine } from '../storage/repository';
import { useDb } from '../storage/useDb';

export default function HomeScreen({ navigation }: ScreenProps<'Home'>) {
  const db = useDb();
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
    <View style={styles.container}>
      <Text style={styles.title}>Macchine</Text>
      <FlatList
        data={machines ?? []}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          machines ? (
            <Text style={styles.empty}>
              Nessuna macchina salvata. Aggiungi la prima per iniziare un allineamento.
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            testID={`machine-${item.id}`}
            style={styles.item}
            onPress={() => navigation.navigate('MachineDetail', { machineId: item.id })}
          >
            <Text style={styles.itemTitle}>{item.name}</Text>
            {item.type ? <Text style={styles.itemType}>{item.type}</Text> : null}
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity
        testID="add-machine"
        style={styles.button}
        onPress={() => navigation.navigate('MachineEdit')}
      >
        <Text style={styles.buttonText}>Aggiungi macchina</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Settings')}>
        <Text style={styles.linkText}>Impostazioni</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  empty: { color: '#666', marginTop: 20, textAlign: 'center' },
  item: { paddingVertical: 14, borderBottomWidth: 1, borderColor: '#ddd' },
  itemTitle: { fontSize: 18 },
  itemType: { color: '#666', marginTop: 2 },
  button: { marginTop: 16, backgroundColor: '#007AFF', padding: 15, borderRadius: 8 },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16, fontWeight: '600' },
  link: { padding: 12 },
  linkText: { color: '#007AFF', textAlign: 'center' },
});
