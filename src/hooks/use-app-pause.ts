import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

// Calls onPause when the app leaves the foreground, including overlays on iOS.
export function useAppPause(onPause: () => void) {
  const callback = useRef(onPause);
  useEffect(() => {
    callback.current = onPause;
  });
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'active') callback.current();
    });
    return () => subscription?.remove();
  }, []);
}
