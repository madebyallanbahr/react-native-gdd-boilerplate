import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Feedback } from '@/components/feedback';
import { moveFocus } from '@/components/focus';
import { Pad } from '@/components/pad';
import { useAppResume } from '@/hooks/use-app-resume';
import { play, restart, resume, route, start } from '@/game/track';

export default function Index() {
  // tick counts real transitions so unchanged turns do not replay feedback.
  const [{ turn, tick }, setSession] = useState({ turn: start, tick: 0 });
  const replayRef = useRef<ComponentRef<typeof View>>(null);
  const firstRef = useRef<ComponentRef<typeof View>>(null);
  const done = turn.step === route.length;
  const update = (next: (current: typeof turn) => typeof turn) =>
    setSession((session) => {
      const turn = next(session.turn);
      return turn === session.turn ? session : { turn, tick: session.tick + 1 };
    });
  useAppResume(() => update(resume));
  useEffect(() => {
    if (tick === 0) return;
    if (done) moveFocus(replayRef.current);
    else if (turn.round > 1 && turn.feedback === 'ready')
      moveFocus(firstRef.current);
  }, [done, tick, turn.round, turn.feedback]);
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.panel}>
          <Text style={styles.brand}>ESTAÇÃO / 01 · PARTIDA {turn.round}</Text>
          <Text accessibilityRole="header" style={styles.heading}>
            {done ? 'Sinal enviado' : 'Siga o sinal'}
          </Text>
          <Text style={styles.copy}>
            {done
              ? 'Toque em Repetir para jogar outra partida.'
              : 'Toque na ordem indicada. Um erro reinicia a sequência.'}
          </Text>
          <View
            testID="route"
            style={styles.row}
            accessible
            accessibilityLabel={`Sequência ${route.join(', ')}. ${turn.step} de ${route.length} concluídos.`}
          >
            {route.map((n, i) => (
              <Text key={n} style={[styles.note, i < turn.step && styles.hit]}>
                {i < turn.step ? `✓${n}` : n}
              </Text>
            ))}
          </View>
          <Text style={styles.copy}>
            {turn.step} de {route.length}
          </Text>
          <Feedback kind={turn.feedback} tick={tick} />
          <View style={styles.row}>
            {done ? (
              <Pad
                ref={replayRef}
                label="Repetir"
                hint="Inicia uma nova partida"
                onPress={() => update(restart)}
              />
            ) : (
              [1, 2, 3].map((n) => (
                <Pad
                  key={n}
                  ref={n === 1 ? firstRef : undefined}
                  label={String(n)}
                  hint="Toque na ordem da sequência"
                  onPress={() => update((current) => play(current, n))}
                />
              ))
            )}
          </View>
          <View style={styles.links}>
            <Link href="/orbita" testID="open-orbit" style={styles.link}>
              Jogar Órbita
            </Link>
            <Link href="/caixa" testID="open-box" style={styles.link}>
              Caixa de Música
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#101e23' },
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  panel: { width: '100%', maxWidth: 420, gap: 20 },
  brand: {
    color: '#c6f97a',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 3,
  },
  heading: {
    color: '#faf8eb',
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -1,
  },
  copy: { color: '#ccdada', fontSize: 18 },
  row: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  note: {
    fontSize: 36,
    color: '#faf8eb',
    textAlign: 'center',
    flexGrow: 1,
    paddingVertical: 30,
    minWidth: 64,
    borderBottomWidth: 4,
    borderColor: '#53676c',
  },
  links: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 24 },
  link: {
    color: '#c6f97a',
    fontSize: 18,
    paddingVertical: 12,
    textDecorationLine: 'underline',
  },
  hit: { borderColor: '#c6f97a', color: '#c6f97a', borderBottomWidth: 8 },
});
