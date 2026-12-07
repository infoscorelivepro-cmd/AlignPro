import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ScreenProps } from '../navigation/types';
import { createMachine } from '../storage/repository';
import { useDb } from '../storage/useDb';
import { Button, Card, Screen, TextField } from '../ui/components';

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
    <Screen keyboard>
      <Card>
        <TextField
          testID="machine-name"
          label={t('machineEdit.name')}
          value={name}
          onChangeText={(text) => {
            setName(text);
            setError(null);
          }}
          placeholder={t('machineEdit.namePlaceholder')}
          error={error ?? undefined}
          autoFocus
        />
        <TextField
          testID="machine-type"
          label={t('machineEdit.type')}
          value={type}
          onChangeText={setType}
          placeholder={t('machineEdit.typePlaceholder')}
        />
      </Card>
      <Button testID="save-machine" title={t('common.save')} onPress={onSave} loading={saving} />
    </Screen>
  );
}
