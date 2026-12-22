import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text } from 'react-native';

// tick changes on every event, so iOS repeats equal messages.
export function LiveText({
  mark,
  text,
  tick,
}: {
  mark: string;
  text: string;
  tick: number;
}) {
  useEffect(() => {
    if (tick > 0 && Platform.OS === 'ios')
      AccessibilityInfo.announceForAccessibility(text);
  }, [text, tick]);
  return (
    <Text
      testID="status"
      accessibilityLiveRegion="polite"
      accessibilityLabel={text}
      style={styles.text}
    >
      <Text aria-hidden importantForAccessibility="no">
        {mark}{' '}
      </Text>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    color: '#faf8eb',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    // Two lines reserved, so controls stay still when the message wraps.
    lineHeight: 24,
    minHeight: 48,
  },
});
