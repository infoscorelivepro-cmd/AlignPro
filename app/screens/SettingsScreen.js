import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Impostazioni</Text>
      <Text>Lingua: Italiano / English</Text>
      <Text>Unità: mm</Text>
      <Text style={styles.note}>Multilingue attivo</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  note: { marginTop: 20, color: '#666' },
});
