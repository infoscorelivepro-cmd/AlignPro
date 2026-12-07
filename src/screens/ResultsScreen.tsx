import type { ScreenProps } from '../navigation/types';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function ResultsScreen({ route, navigation }: ScreenProps<'Results'>) {
  const { machine, offset, angular } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Risultati - {machine.name}</Text>
      <Text style={styles.result}>Offset: {offset} mm</Text>
      <Text style={styles.result}>Errore angolare: {angular}</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Report', { machine, offset, angular })}
      >
        <Text style={styles.buttonText}>Genera Report</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  result: { fontSize: 18, marginBottom: 10 },
  button: { marginTop: 30, backgroundColor: '#34C759', padding: 15, borderRadius: 8 },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16 },
});
