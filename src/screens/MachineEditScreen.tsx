import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import type { ScreenProps } from '../navigation/types';
import { createMachine } from '../storage/repository';
import { useDb } from '../storage/useDb';

export default function MachineEditScreen({ navigation }: ScreenProps<'MachineEdit'>) {
  const db = useDb();
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    if (!name.trim()) {
      setError(t('machineEdit.nameRequired'));
      return;
    }
    setSaving(true);
    try {
      const machine = await createMachine(db, { name, type });
      navigation.replace('MachineDetail', { machineId: machine.id });
    } catch (e) {
      setError(e instanceof Error ? e.message : t('machineEdit.saveFailed'));
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{t('machineEdit.name')}</Text>
      <TextInput
        testID="machine-name"
        accessibilityLabel={t('machineEdit.name')}
        style={[styles.input, error ? styles.inputError : null]}
        value={name}
        onChangeText={(t) => {
          setName(t);
          setError(null);
        }}
        placeholder={t('machineEdit.namePlaceholder')}
        autoFocus
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Text style={styles.label}>{t('machineEdit.type')}</Text>
      <TextInput
        testID="machine-type"
        accessibilityLabel={t('machineEdit.type')}
        style={styles.input}
        value={type}
        onChangeText={setType}
        placeholder={t('machineEdit.typePlaceholder')}
      />
      <TouchableOpacity
        testID="save-machine"
        style={[styles.button, saving ? styles.buttonDisabled : null]}
        onPress={onSave}
        disabled={saving}
      >
        <Text style={styles.buttonText}>{t('common.save')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  label: { fontSize: 14, color: '#444', marginBottom: 4, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  inputError: { borderColor: '#C5221F' },
  error: { color: '#C5221F', marginTop: 4 },
  button: { marginTop: 24, backgroundColor: '#007AFF', padding: 15, borderRadius: 8 },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16, fontWeight: '600' },
});
