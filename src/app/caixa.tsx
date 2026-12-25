import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import * as Haptics from 'expo-haptics';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { paint } from '@/components/box-colors';
import { BoxDisc, type Popped } from '@/components/box-disc';
import { BoxPanel } from '@/components/box-panel';
import { BoxStage } from '@/components/box-stage';
import { moveFocus } from '@/components/focus';
import { TapSurface } from '@/components/tap-surface';
import {
  ahead,
  angle,
  begin,
  type Box,
  describe,
  rope,
  rules,
  soon,
  step,
  tap,
  track,
} from '@/game/box';
import { levels, radii } from '@/game/box-levels';
import { parse, type Settings } from '@/game/box-save';
import { lead } from '@/game/box-tuning';
import { STEP_MS } from '@/game/orbit';
import { useAppPause } from '@/hooks/use-app-pause';
import { useFixedLoop } from '@/hooks/use-fixed-loop';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useVoices } from '@/hooks/use-voices';
import { createStore } from '@/lib/store';

type Mode = 'playing' | 'paused' | 'over';
const store = createStore(AsyncStorage, 'caixa', parse);
const native = Platform.OS !== 'web';
const early = Math.round(
  (Math.min(
    lead.most,
    Platform.OS === 'ios'
      ? lead.ios
      : Platform.OS === 'android'
        ? lead.android
        : lead.web,
  ) *
    1000) /
    STEP_MS,
);
const most = Math.max(...levels.map((level) => level.holes.length));

export default function MusicBox() {
  const [settings, setSettings] = useState<Settings>();
  useEffect(() => {
    let live = true;
    store.load().then((value) => {
      if (live) setSettings(value);
    });
    return () => {
      live = false;
    };
  }, []);
  // A missing font never blocks the game.
  const [loaded, failed] = useFonts({
    besley: require('../../assets/fonts/besley-regular.ttf'),
    'besley-bold': require('../../assets/fonts/besley-bold.ttf'),
  });
  return (
    <View style={styles.screen}>
      {/* A touch near the edge is a note, not the gesture to go back. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      {settings && (loaded || failed) ? <Game initial={settings} /> : null}
    </View>
  );
}

function buzz(kind: 'hit' | 'miss' | 'cue') {
  const done =
    kind === 'miss'
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      : Haptics.impactAsync(
          kind === 'cue'
            ? Haptics.ImpactFeedbackStyle.Heavy
            : Haptics.ImpactFeedbackStyle.Light,
        );
  done.catch(() => {});
}

function Game({ initial }: { initial: Settings }) {
  const [settings, setSettings] = useState(initial);
  const [unsaved, setUnsaved] = useState(false);
  const [mode, setMode] = useState<Mode>('playing');
  // view changes on events only. The ref holds the frame-by-frame box.
  const [view, setView] = useState(() => begin(0, initial.assisted));
  const box = useRef(view);
  const [beat, setBeat] = useState({ count: 0, next: Infinity });
  const [popped, setPopped] = useState<Popped>();
  const [spoken, setSpoken] = useState('');
  const [turning] = useState(() => new Animated.Value(angle(view) / 100));
  const [radius] = useState(() => new Animated.Value(radii[0]));
  const [flashes] = useState(() =>
    Array.from({ length: most }, () => new Animated.Value(0)),
  );
  const surface = useRef<ComponentRef<typeof View>>(null);
  const main = useRef<ComponentRef<typeof View>>(null);
  const reduced = useReducedMotion();
  const { ready, play } = useVoices(settings.sound);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const say = (text: string) => {
    if (native) AccessibilityInfo.announceForAccessibility(text);
    else setSpoken(text);
  };
  const flash = (hole: number, now: Box) => {
    const next = ahead(now) * STEP_MS;
    setBeat(({ count }) => ({ count: count + 1, next }));
    const value = flashes[hole];
    value.setValue(1);
    Animated.sequence([
      Animated.delay(reduced ? 200 : 60),
      Animated.timing(value, {
        toValue: 0,
        duration: reduced ? 0 : 320,
        useNativeDriver: native,
      }),
    ]).start();
  };
  const slide = (from: Box, to: Box) => {
    const target = radii[track(to)];
    if (target === radii[track(from)] && from.level === to.level) return;
    if (reduced) radius.setValue(target);
    else
      Animated.timing(radius, {
        toValue: target,
        duration: 140,
        useNativeDriver: native,
      }).start();
  };
  const show = (next: Box) => {
    const before = box.current;
    slide(before, next);
    box.current = next;
    turning.setValue(angle(next) / 100);
    if (
      next.pins !== before.pins ||
      next.level !== before.level ||
      next.stage !== before.stage ||
      rope(next) !== rope(before)
    )
      setView(next);
  };
  const fail = (next: Box, touched?: { at?: number }) => {
    if (settings.vibration) buzz('miss');
    if (touched) play('miss', touched.at);
    if (next.outcome === 'out') {
      play('out');
      say(`A corda acabou. ${describe(next)}`);
    } else say(`Errou. ${describe(next)}`);
  };

  const advance = (count: number) => {
    let next = box.current;
    for (let i = 0; i < count; i++) {
      const before = next;
      next = step(before);
      // The sound starts a little before the arm arrives. The picture does not.
      for (const hole of soon(next, early))
        play(
          levels[next.level].holes[hole].note,
          undefined,
          performance.now() + early * STEP_MS,
        );
      for (const hole of next.heard) flash(hole, next);
      if (next.cue && next.assisted) {
        play('cue');
        if (settings.vibration) buzz('cue');
      }
      if (next.outcome === 'out' && before.outcome !== 'out') fail(next);
      if (next.level !== before.level) say(describe(next));
    }
    show(next);
    if (next.stage === 'done') setMode('over');
  };
  const touch = (at?: number) => {
    const before = box.current;
    const next = tap(before);
    if (next === before) return;
    // Picture and vibration go first: they never wait for the audio player.
    show(next);
    if (next.outcome === 'hit') {
      const [hole] = next.heard;
      if (settings.vibration) buzz('hit');
      flash(hole, next);
      play(levels[next.level].holes[hole].note, at);
    } else {
      const hole = before.pins.at(-1);
      if (hole !== undefined) setPopped({ hole, id: next.taps.length });
      fail(next, { at });
    }
  };

  const running = mode === 'playing' && ready;
  useFixedLoop(running, advance);
  const pause = () => setMode((now) => (now === 'playing' ? 'paused' : now));
  useAppPause(pause);
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current)
      moveFocus(mode === 'playing' ? surface.current : main.current);
    opened.current = true;
  }, [mode]);

  const go = (level: number, assisted = settings.assisted) => {
    setPopped(undefined);
    show(begin(level, assisted));
    setMode('playing');
  };
  const change = (next: Settings) => {
    setSettings(next);
    store.save(next).then((ok) => setUnsaved(!ok));
    // Another speed and target: the phase starts over, still paused.
    if (next.assisted !== settings.assisted && mode === 'paused')
      show(begin(box.current.level, next.assisted));
  };

  const wide = width > height;
  const scene = {
    level: view.level,
    pins: view.pins,
    flashes,
    beat,
    gone:
      view.level === levels.length - 1 &&
      (view.stage === 'finale' || view.stage === 'done'),
    reduced,
  };
  const lit = view.pins.includes(0);
  const bar = <StatusBar style={lit ? 'light' : 'dark'} />;
  if (mode !== 'playing')
    return (
      <View style={styles.screen}>
        {bar}
        <BoxPanel
          scene={scene}
          ref={main}
          title={mode === 'over' ? 'Fim da melodia' : 'Pausa'}
          main={mode === 'over' ? 'Tocar de novo' : 'Continuar'}
          onMain={() => (mode === 'over' ? go(0) : setMode('playing'))}
          onLevel={go}
          settings={settings}
          onSettings={change}
          unsaved={unsaved}
        />
      </View>
    );

  const size = wide
    ? Math.min(width * 0.4, height * 0.84)
    : Math.min(width * 0.74, (height * 0.4 - insets.bottom) * 0.88);
  const limit = rules(view).rope;
  return (
    <View style={[styles.screen, wide && styles.wide]}>
      {bar}
      <View style={wide ? styles.half : styles.top}>
        <BoxStage
          {...scene}
          width={wide ? width / 2 : width}
          height={wide ? height : height * 0.6}
        />
      </View>
      <View
        style={[
          wide ? styles.half : styles.bottom,
          wide ? styles.edgeWide : styles.edge,
          { paddingBottom: insets.bottom },
        ]}
      >
        <BoxDisc
          size={size}
          level={levels[view.level]}
          pins={view.pins}
          rope={Number.isFinite(limit) ? rope(view) / limit : 1}
          angle={turning}
          radius={radius}
          flashes={flashes}
          popped={popped}
          reduced={reduced}
        />
      </View>
      <TapSurface
        ref={surface}
        label={`Encaixar nota. ${describe(view)}`}
        hint="Toque quando o anel passar por um furo vazio"
        onTap={touch}
      />
      <Pressable
        testID="pause"
        accessibilityRole="button"
        accessibilityLabel="Pausar"
        onPress={pause}
        style={[
          styles.pause,
          // Always over the stage.
          { top: insets.top + 8, right: wide ? width / 2 + 12 : 12 },
        ]}
      >
        <View style={styles.coin}>
          <View style={styles.bar} />
          <View style={styles.bar} />
        </View>
      </Pressable>
      {native ? null : (
        <Text
          testID="spoken"
          accessibilityLiveRegion="polite"
          style={styles.spoken}
        >
          {spoken}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: paint.paper },
  wide: { flexDirection: 'row' },
  half: { flex: 1 },
  top: { height: '60%' },
  bottom: { flex: 1 },
  edge: {
    borderTopWidth: 5,
    borderColor: paint.ink,
    backgroundColor: paint.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  edgeWide: {
    borderLeftWidth: 5,
    borderColor: paint.ink,
    backgroundColor: paint.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pause: {
    position: 'absolute',
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // A paper disc keeps the bars clear of the roofs and the leaves behind.
  coin: {
    width: 40,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1.5,
    borderRadius: 20,
    borderColor: paint.ink,
    backgroundColor: paint.paper,
  },
  bar: { width: 5, height: 16, backgroundColor: paint.ink },
  // Only for screen readers on the web. Phones receive announcements.
  spoken: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 1,
    height: 1,
    overflow: 'hidden',
    color: paint.ink,
  },
});
