import { type ComponentRef, type Ref, useRef } from 'react';
import {
  type GestureResponderEvent,
  Platform,
  Pressable,
  StyleSheet,
  type View,
} from 'react-native';

// The whole screen is the button. Every finger acts the moment it lands, even
// while another is still down. Screen readers and keyboards send only a press,
// so that path acts when no finger started it.
export function TapSurface({
  label,
  hint,
  onTap,
  ref,
}: {
  label: string;
  hint: string;
  onTap: (at?: number) => void;
  ref?: Ref<ComponentRef<typeof View>>;
}) {
  const touched = useRef(false);
  const land = (event: { timeStamp?: number }) => {
    touched.current = true;
    onTap(event.timeStamp);
  };
  const lift = () => {
    // Runs after the press of the same touch, whatever their order.
    setTimeout(() => {
      touched.current = false;
    }, 0);
  };
  return (
    <Pressable
      ref={ref}
      testID="surface"
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      {...(Platform.OS === 'web'
        ? { onPointerDown: land }
        : { onTouchStart: (event: GestureResponderEvent) => land(event) })}
      onPress={() => {
        if (!touched.current) onTap();
      }}
      onPressOut={lift}
      style={styles.fill}
    />
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
});
