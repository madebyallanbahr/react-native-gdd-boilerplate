// Pure motion plans keep reduce motion testable outside React Native.
import type { Feedback } from '@/game/track';

export type Keyframe = { x: number; scale: number; ms: number };

export function motion(feedback: Feedback, reduced: boolean): Keyframe[] {
  if (reduced) return [];
  if (feedback === 'miss')
    return [-10, 10, -6, 6, 0].map((x) => ({ x, scale: 1, ms: 50 }));
  if (feedback === 'hit' || feedback === 'win')
    return [
      { x: 0, scale: 1.04, ms: 90 },
      { x: 0, scale: 1, ms: 120 },
    ];
  return [];
}
