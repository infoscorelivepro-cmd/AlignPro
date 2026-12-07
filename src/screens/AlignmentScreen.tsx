import type { ScreenProps } from '../navigation/types';
import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

export default function AlignmentScreen({ route, navigation }: ScreenProps<'Alignment'>) {
  const { machine } = route.params;
  const [offset, setOffset] = useState('');
  const [angular, setAngular] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Allineamento - {machine.name}</Text>
      <TextInput
        style={styles.input}
        placeholder="Offset (mm)"
        value={offset}
        onChangeText={setOffset}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Errore angolare"
        value={angular}
        onChangeText={setAngular}
        keyboardType="numeric"
      />
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Results', { machine, offset, angular })}
      >
        <Text style={styles.buttonText}>Calcola</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 12, marginBottom: 15, borderRadius: 8 },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8 },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16 },
});
