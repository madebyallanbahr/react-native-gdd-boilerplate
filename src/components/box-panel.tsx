import type { ComponentRef, Ref } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { gray } from '@/components/box-colors';
import { levels } from '@/game/box-levels';
import type { Settings } from '@/game/box-save';

// Pause and end share one plain list. Nothing here shows during the music.
export function BoxPanel({
  title,
  main,
  onMain,
  onLevel,
  settings,
  onSettings,
  unsaved,
  ref,
}: {
  title: string;
  main: string;
  onMain: () => void;
  onLevel: (level: number) => void;
  settings: Settings;
  onSettings: (settings: Settings) => void;
  unsaved: boolean;
  ref?: Ref<ComponentRef<typeof View>>;
}) {
  const router = useRouter();
  const flip = (key: keyof Settings) => () =>
    onSettings({ ...settings, [key]: !settings[key] });
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.body}>
      <View style={styles.list}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Row ref={ref} testID="main" label={main} onPress={onMain} strong />
        {levels.map((_, i) => (
          <Row
            key={i}
            testID={`level-${i + 1}`}
            label={`Tocar a fase ${i + 1}`}
            onPress={() => onLevel(i)}
          />
        ))}
        <Row
          testID="assisted"
          label="Modo assistido"
          detail="Mais lento, alvo maior, corda sem fim e aviso na hora do toque. Mudar recomeça a fase."
          value={settings.assisted}
          onPress={flip('assisted')}
        />
        <Row
          testID="sound"
          label="Som"
          value={settings.sound}
          onPress={flip('sound')}
        />
        <Row
          testID="vibration"
          label="Vibração"
          value={settings.vibration}
          onPress={flip('vibration')}
        />
        {settings.assisted && !settings.sound && !settings.vibration ? (
          <Text style={styles.detail}>
            Ligue som ou vibração para receber o aviso.
          </Text>
        ) : null}
        {unsaved ? (
          <Text style={styles.detail}>
            Não foi possível salvar neste aparelho. Você pode continuar jogando.
          </Text>
        ) : null}
        <Row
          testID="home"
          label="Voltar ao início"
          onPress={() => router.dismissTo('/')}
        />
      </View>
    </ScrollView>
  );
}

function Row({
  label,
  detail,
  value,
  onPress,
  strong,
  testID,
  ref,
}: {
  label: string;
  detail?: string;
  value?: boolean;
  onPress: () => void;
  strong?: boolean;
  testID: string;
  ref?: Ref<ComponentRef<typeof View>>;
}) {
  const isSwitch = value !== undefined;
  return (
    <Pressable
      ref={ref}
      testID={testID}
      accessibilityRole={isSwitch ? 'switch' : 'button'}
      accessibilityLabel={label}
      accessibilityHint={detail}
      aria-checked={value}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        strong && styles.strong,
        pressed && styles.down,
      ]}
    >
      <View style={styles.copy}>
        <Text style={[styles.label, strong && styles.strongLabel]}>
          {label}
        </Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
      {isSwitch ? (
        <Text style={styles.label}>{value ? 'Ligado' : 'Desligado'}</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: gray.night },
  body: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  list: { width: '100%', maxWidth: 420 },
  title: {
    color: gray.light,
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 52,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: gray.mid,
  },
  strong: {
    backgroundColor: gray.paper,
    borderBottomWidth: 0,
    paddingHorizontal: 16,
    minHeight: 60,
  },
  down: { opacity: 0.6 },
  copy: { flex: 1, gap: 4 },
  label: { color: gray.light, fontSize: 18 },
  strongLabel: { color: gray.ink, fontWeight: '700' },
  detail: { color: gray.disc, fontSize: 15, lineHeight: 21 },
});
