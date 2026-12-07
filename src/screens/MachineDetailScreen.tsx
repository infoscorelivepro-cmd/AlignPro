import type { ScreenProps } from '../navigation/types';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function MachineDetailScreen({ route, navigation }: ScreenProps<'MachineDetail'>) {
  const { machine } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{machine.name}</Text>
      <Text>Tipo: {machine.type}</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Alignment', { machine })}
      >
        <Text style={styles.buttonText}>Nuovo Allineamento</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  button: { marginTop: 30, backgroundColor: '#007AFF', padding: 15, borderRadius: 8 },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16 },
});
