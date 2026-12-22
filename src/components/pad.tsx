import type { ComponentRef, Ref } from 'react';
import { Pressable, StyleSheet, Text, type View } from 'react-native';

export const minTarget = 48;

export function Pad({
  label,
  hint,
  onPress,
  ref,
  testID,
}: {
  label: string;
  hint?: string;
  onPress: () => void;
  ref?: Ref<ComponentRef<typeof View>>;
  testID?: string;
}) {
  return (
    <Pressable
      ref={ref}
      testID={testID ?? (label === 'Repetir' ? 'replay' : `pad-${label}`)}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.key, pressed && styles.down]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  key: {
    flexGrow: 1,
    minWidth: 64,
    minHeight: 80,
    borderRadius: 22,
    backgroundColor: '#c6f97a',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  down: { backgroundColor: '#99ca54' },
  label: { fontSize: 24, fontWeight: '700', color: '#14251c' },
});
