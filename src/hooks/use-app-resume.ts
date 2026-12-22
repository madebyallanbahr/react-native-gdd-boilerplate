import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

// Calls onResume once per background → active transition.
export function useAppResume(onResume: () => void) {
  const callback = useRef(onResume);
  useEffect(() => {
    callback.current = onResume;
  });
  useEffect(() => {
    let previous: string | null | undefined = AppState.currentState;
    const subscription = AppState.addEventListener('change', (next) => {
      if (previous !== 'active' && next === 'active') callback.current();
      previous = next;
    });
    return () => subscription?.remove();
  }, []);
}
