import { Animated, StyleSheet, View } from 'react-native';
import { gray } from '@/components/box-colors';

// One flat block per note, in the order of the holes: left, top, width and
// height in percent of the stage, then the tone it takes with its note.
type Block = [number, number, number, number, string];
const scenes: Block[][] = [
  [
    [37, 10, 26, 20, '#e3e3e3'],
    [0, 34, 34, 54, '#a9a9a9'],
    [66, 26, 34, 62, '#bcbcbc'],
    [10, 48, 14, 16, '#f7f7f7'],
  ],
  [
    [37, 8, 26, 18, '#e3e3e3'],
    [0, 24, 23, 64, '#a3a3a3'],
    [23, 36, 13, 52, '#c4c4c4'],
    [64, 32, 13, 56, '#b0b0b0'],
    [77, 20, 23, 68, '#cfcfcf'],
    [0, 88, 100, 12, '#959595'],
    [43, 52, 15, 36, '#f7f7f7'],
    [40, 42, 10, 10, '#dadada'],
  ],
  [
    [8, 10, 9, 6, '#e3e3e3'],
    [30, 20, 9, 6, '#cfcfcf'],
    [55, 9, 9, 6, '#f0f0f0'],
    [0, 34, 30, 7, '#a9a9a9'],
    [68, 28, 32, 7, '#bcbcbc'],
    [30, 46, 38, 4, '#dadada'],
    [0, 88, 100, 12, '#8f8f8f'],
    [76, 56, 14, 32, '#b0b0b0'],
    [42, 58, 15, 30, '#f7f7f7'],
  ],
];

export function BoxStage({
  level,
  pins,
  flashes,
}: {
  level: number;
  pins: readonly number[];
  flashes: readonly Animated.Value[];
}) {
  // Darkens with each note, so light blocks change as clearly as dark ones.
  const shades = flashes.map((value) => Animated.multiply(value, 0.45));
  return (
    <View
      testID="stage"
      style={styles.stage}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {scenes[level].map(([left, top, width, height, tone], i) => (
        <View
          key={`${level}-${i}`}
          style={[
            styles.block,
            {
              left: `${left}%`,
              top: `${top}%`,
              width: `${width}%`,
              height: `${height}%`,
              backgroundColor: pins.includes(i) ? tone : gray.off,
            },
          ]}
        >
          <Animated.View style={[styles.flash, { opacity: shades[i] }]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, overflow: 'hidden', backgroundColor: gray.night },
  block: { position: 'absolute' },
  flash: { flex: 1, backgroundColor: gray.ink },
});
