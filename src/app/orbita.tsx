import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { moveFocus } from '@/components/focus';
import { LiveText } from '@/components/live-text';
import { OrbitDial } from '@/components/orbit-dial';
import { Pad } from '@/components/pad';
import { ReleaseButton } from '@/components/release-button';
import { Toggle } from '@/components/toggle';
import { begin, halfGap, LIVES, release, report, step } from '@/game/orbit';
import { parse, record, type Save } from '@/game/orbit-save';
import { useAppPause } from '@/hooks/use-app-pause';
import { useCues } from '@/hooks/use-cues';
import { useFixedLoop } from '@/hooks/use-fixed-loop';
import { createStore } from '@/lib/store';

type Mode = 'menu' | 'playing' | 'paused' | 'over';
const store = createStore(AsyncStorage, 'orbita', parse);

export default function Orbit() {
  const [save, setSave] = useState<Save>();
  useEffect(() => {
    let live = true;
    store.load().then((value) => {
      if (live) setSave(value);
    });
    return () => {
      live = false;
    };
  }, []);
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      {save ? (
        <Game initial={save} />
      ) : (
        <View style={styles.body}>
          <Text style={styles.copy}>Carregando…</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

function Game({ initial }: { initial: Save }) {
  const [save, setSave] = useState(initial);
  const [unsaved, setUnsaved] = useState(false);
  const [mode, setMode] = useState<Mode>('menu');
  // view is the last event; the ref below holds the frame-by-frame run.
  const [view, setView] = useState(() => begin(0, initial.assisted));
  const [isRecord, setRecord] = useState(false);
  const run = useRef(view);
  const [angle] = useState(() => new Animated.Value(0));
  const action = useRef<ComponentRef<typeof View>>(null);
  const play = useCues(save.sound, save.vibration);
  const { width, height } = useWindowDimensions();
  const wide = width > height;
  const size = Math.max(
    180,
    Math.min(320, width - 48, height * (wide ? 0.72 : 0.42)),
  );

  const persist = (next: Save) => {
    if (next === save) return;
    setSave(next);
    store.save(next).then((ok) => setUnsaved(!ok));
  };
  const start = () => {
    run.current = begin(Date.now(), save.assisted);
    angle.setValue(0);
    setView(run.current);
    setRecord(false);
    setMode('playing');
  };
  const finish = () => {
    const next = record(save, run.current.score, run.current.assisted);
    setRecord(next !== save);
    persist(next);
    setView(run.current);
    setMode('over');
  };
  const pause = () => {
    if (mode === 'playing') setMode('paused');
  };
  const tap = () => {
    const next = release(run.current);
    if (next === run.current) return;
    run.current = next;
    if (next.outcome !== 'start') play(next.outcome);
    if (next.outcome === 'over') finish();
    else setView(next);
  };

  useFixedLoop(mode === 'playing', (steps) => {
    const before = run.current.cues;
    for (let i = 0; i < steps; i++) run.current = step(run.current);
    angle.setValue(run.current.angle / 100);
    if (run.current.assisted && run.current.cues > before) play('cue');
  });
  useAppPause(pause);
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) moveFocus(action.current);
    opened.current = true;
  }, [mode]);

  const best = save.best[view.assisted ? 'assisted' : 'normal'];
  if (mode === 'menu')
    return (
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.panel}>
          <Text accessibilityRole="header" style={styles.heading}>
            Órbita
          </Text>
          <Text style={styles.copy}>
            O sinal gira. Libere quando ele cruzar a abertura. Três erros
            encerram a partida.
          </Text>
          <Text style={styles.copy}>
            Recorde {save.best.normal}. No modo assistido {save.best.assisted}.
          </Text>
          <View style={styles.row}>
            <Pad ref={action} testID="start" label="Jogar" onPress={start} />
          </View>
          <View>
            <Toggle
              testID="assisted"
              label="Modo assistido"
              detail="Mais lento, abertura maior e aviso na hora de liberar"
              value={save.assisted}
              onChange={(assisted) => persist({ ...save, assisted })}
            />
            <Toggle
              testID="sound"
              label="Som"
              value={save.sound}
              onChange={(sound) => persist({ ...save, sound })}
            />
            <Toggle
              testID="vibration"
              label="Vibração"
              value={save.vibration}
              onChange={(vibration) => persist({ ...save, vibration })}
            />
          </View>
          {save.assisted && !save.sound && !save.vibration ? (
            <Text style={styles.copy}>
              Ligue som ou vibração para receber o aviso.
            </Text>
          ) : null}
          {unsaved ? <Unsaved /> : null}
          <Link href="/" testID="home" style={styles.link}>
            Voltar ao início
          </Link>
        </View>
      </ScrollView>
    );

  if (mode === 'over')
    return (
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.panel}>
          <Text accessibilityRole="header" style={styles.heading}>
            Fim da partida
          </Text>
          <Text testID="total" style={styles.total}>
            {view.score}{' '}
            {view.score === 1 ? 'sinal enviado' : 'sinais enviados'}
          </Text>
          <Text style={styles.copy}>
            {isRecord ? 'Novo recorde.' : `Recorde ${best}.`}
          </Text>
          {unsaved ? <Unsaved /> : null}
          <View style={styles.row}>
            <Pad
              ref={action}
              testID="again"
              label="Jogar de novo"
              onPress={start}
            />
            <Pad
              quiet
              testID="menu"
              label="Ajustes"
              onPress={() => setMode('menu')}
            />
          </View>
        </View>
      </ScrollView>
    );

  const paused = mode === 'paused';
  const status = paused
    ? { mark: 'Ⅱ', text: 'Partida pausada.' }
    : report(view);
  return (
    <ScrollView contentContainerStyle={[styles.body, wide && styles.wide]}>
      <OrbitDial
        size={size}
        angle={angle}
        gap={view.gap / 100}
        half={halfGap(view.assisted) / 100}
        score={view.score}
      />
      <View style={[styles.panel, wide && styles.side]}>
        <Text
          testID="lives"
          accessibilityLabel={`${view.lives} de ${LIVES} vidas`}
          style={styles.lives}
        >
          Vidas {'●'.repeat(view.lives)}
          {'○'.repeat(LIVES - view.lives)}
        </Text>
        <LiveText {...status} tick={view.taps.length + (paused ? 1 : 0)} />
        {paused ? (
          <View style={styles.row}>
            <Pad
              ref={action}
              testID="continue"
              label="Continuar"
              onPress={() => setMode('playing')}
            />
            <Pad quiet testID="finish" label="Encerrar" onPress={finish} />
          </View>
        ) : (
          <>
            <ReleaseButton ref={action} onRelease={tap} />
            <View style={styles.row}>
              <Pad quiet testID="pause" label="Pausar" onPress={pause} />
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

function Unsaved() {
  return (
    <Text style={styles.copy}>
      Não foi possível salvar neste aparelho. Você pode continuar jogando.
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#101e23' },
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 24,
  },
  wide: { flexDirection: 'row', gap: 40, padding: 16 },
  panel: { width: '100%', maxWidth: 420, gap: 20 },
  side: { flex: 1, width: 'auto', gap: 14 },
  heading: {
    color: '#faf8eb',
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -1,
  },
  copy: { color: '#ccdada', fontSize: 18, lineHeight: 26 },
  total: { color: '#c6f97a', fontSize: 28, fontWeight: '700' },
  lives: { color: '#ccdada', fontSize: 18, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  link: {
    color: '#c6f97a',
    fontSize: 18,
    paddingVertical: 12,
    textDecorationLine: 'underline',
  },
});
