import type { Machine, ScreenProps } from '../navigation/types';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

const machines: Machine[] = [
  { id: '1', name: 'Pompa 1', type: 'Centrifuga' },
  { id: '2', name: 'Motore Principale', type: 'Elettrico' },
];

export default function HomeScreen({ navigation }: ScreenProps<'Home'>) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Macchine</Text>
      <FlatList
        data={machines}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => navigation.navigate('MachineDetail', { machine: item })}
          >
            <Text style={styles.itemTitle}>{item.name}</Text>
            <Text>{item.type}</Text>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Settings')}
      >
        <Text style={styles.buttonText}>Impostazioni</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  item: { padding: 15, borderBottomWidth: 1, borderColor: '#ccc' },
  itemTitle: { fontSize: 18 },
  button: { marginTop: 20, backgroundColor: '#007AFF', padding: 15, borderRadius: 8 },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16 },
});
