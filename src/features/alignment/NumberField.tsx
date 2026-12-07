import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';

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
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        testID={testID}
        accessibilityLabel={label}
        style={[styles.input, error ? styles.inputError : null]}
        value={value}
        onChangeText={onChangeText}
        keyboardType={KEYBOARD}
        autoCorrect={false}
        selectTextOnFocus
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, minWidth: 70, marginBottom: 12 },
  label: { fontSize: 13, color: '#444', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: 'white',
  },
  inputError: { borderColor: '#C5221F' },
  error: { color: '#C5221F', fontSize: 12, marginTop: 2 },
});
