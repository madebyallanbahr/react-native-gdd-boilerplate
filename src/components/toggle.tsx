import { Pressable, StyleSheet, Text, View } from 'react-native';

export function Toggle({
  label,
  detail,
  value,
  onChange,
  testID,
}: {
  label: string;
  detail?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={detail}
      aria-checked={value}
      onPress={() => onChange(!value)}
      style={({ pressed }) => [styles.row, pressed && styles.down]}
    >
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
      <Text style={[styles.state, value && styles.on]}>
        {value ? 'Ligado' : 'Desligado'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 56,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#53676c',
  },
  down: { backgroundColor: '#17292e' },
  copy: { flex: 1, gap: 4 },
  label: { color: '#faf8eb', fontSize: 18, fontWeight: '600' },
  detail: { color: '#ccdada', fontSize: 15 },
  state: { color: '#ccdada', fontSize: 16 },
  on: { color: '#c6f97a', fontWeight: '700' },
});
