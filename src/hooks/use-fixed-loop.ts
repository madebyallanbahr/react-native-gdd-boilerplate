import { useEffect, useRef } from 'react';
import { drain } from '@/game/orbit';

// Runs whole simulation steps per frame, outside React state.
export function useFixedLoop(
  running: boolean,
  onFrame: (steps: number) => void,
) {
  const callback = useRef(onFrame);
  useEffect(() => {
    callback.current = onFrame;
  });
  useEffect(() => {
    if (!running) return;
    let previous: number | undefined;
    let rest = 0;
    let frame = requestAnimationFrame(function tick(now) {
      const result = drain(rest, previous === undefined ? 0 : now - previous);
      previous = now;
      rest = result.rest;
      if (result.count > 0) callback.current(result.count);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [running]);
}
