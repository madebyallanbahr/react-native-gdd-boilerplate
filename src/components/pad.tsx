import { Pressable, StyleSheet, Text } from "react-native";

export function Pad({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      testID={label === "Repetir" ? "replay" : `pad-${label}`}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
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
    backgroundColor: "#c6f97a",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  down: { backgroundColor: "#99ca54" },
  label: { fontSize: 24, fontWeight: "700", color: "#14251c" },
});
