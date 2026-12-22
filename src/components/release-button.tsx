import { type ComponentRef, type Ref, useRef } from 'react';
import { Pressable, StyleSheet, Text, type View } from 'react-native';

// Touch acts on press in for precise timing. Screen readers send only a press,
// so that path acts when no touch started it.
export function ReleaseButton({
  onRelease,
  ref,
}: {
  onRelease: () => void;
  ref?: Ref<ComponentRef<typeof View>>;
}) {
  const touched = useRef(false);
  return (
    <Pressable
      ref={ref}
      testID="release"
      accessibilityRole="button"
      accessibilityLabel="Liberar"
      onPressIn={() => {
        touched.current = true;
        onRelease();
      }}
      onPress={() => {
        if (!touched.current) onRelease();
      }}
      onPressOut={() => {
        // Runs after the press of the same touch, whatever their order.
        setTimeout(() => {
          touched.current = false;
        }, 0);
      }}
      style={({ pressed }) => [styles.key, pressed && styles.down]}
    >
      <Text style={styles.label}>Liberar</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  key: {
    alignSelf: 'stretch',
    minHeight: 96,
    borderRadius: 22,
    backgroundColor: '#c6f97a',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  down: { backgroundColor: '#99ca54' },
  label: { fontSize: 26, fontWeight: '800', color: '#14251c' },
});
