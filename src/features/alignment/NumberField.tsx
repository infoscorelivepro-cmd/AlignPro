import { Platform } from 'react-native';

import { TextField } from '../../ui/components';

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  testID?: string;
};

// Su iOS il tastierino decimale non ha il segno meno: serve quello con la punteggiatura.
const KEYBOARD = Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'numeric';

export default function NumberField({ label, value, onChangeText, error, testID }: Props) {
  return (
    <TextField
      testID={testID}
      label={label}
      value={value}
      onChangeText={onChangeText}
      error={error}
      keyboardType={KEYBOARD}
      autoCorrect={false}
      selectTextOnFocus
      style={{ fontVariant: ['tabular-nums'] }}
    />
  );
}
