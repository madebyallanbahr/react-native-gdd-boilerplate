import { AccessibilityInfo, Platform } from 'react-native';

type Focusable = { focus?: () => void } | null;

// Moves keyboard focus on web and screen reader focus on native.
export function moveFocus(target: Focusable) {
  if (!target) return;
  if (Platform.OS === 'web') target.focus?.();
  else
    AccessibilityInfo.sendAccessibilityEvent(
      target as Parameters<typeof AccessibilityInfo.sendAccessibilityEvent>[0],
      'focus',
    );
}
