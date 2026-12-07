import type { ScreenProps } from '../navigation/types';
import { View, Text, StyleSheet } from 'react-native';

export default function ReportScreen({ route }: ScreenProps<'Report'>) {
  const { machine, offset, angular } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Report Allineamento</Text>
      <Text>Macchina: {machine.name}</Text>
      <Text>Offset: {offset} mm</Text>
      <Text>Errore angolare: {angular}</Text>
      <Text style={styles.note}>{"Report PDF pronto per l'esportazione"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  note: { marginTop: 30, fontStyle: 'italic', color: '#666' },
});
