import type { ComponentRef, Ref } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { paint, type } from '@/components/box-colors';
import { BoxStage, type StageProps } from '@/components/box-stage';
import { levels, radii } from '@/game/box-levels';
import type { Settings } from '@/game/box-save';

// Pause and end: the stage stays open above and the disc gives way to the sheet
// of the box. A red pin marks what is on, as on the disc.
export function BoxPanel({
  scene,
  title,
  main,
  onMain,
  onLevel,
  settings,
  onSettings,
  unsaved,
  ref,
}: {
  scene: Omit<StageProps, 'width' | 'height'>;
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
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const wide = width > height;
  const flip = (key: keyof Settings) => () =>
    onSettings({ ...settings, [key]: !settings[key] });
  return (
    <View style={[styles.screen, wide && styles.wide]}>
      <View style={!wide && styles.stage}>
        <BoxStage
          {...scene}
          width={wide ? width / 2 : width}
          height={wide ? height : Math.round(height * 0.33)}
        />
      </View>
      <ScrollView
        style={styles.sheet}
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 16 },
        ]}
      >
        <View style={styles.list}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <Pressable
            ref={ref}
            testID="main"
            accessibilityRole="button"
            accessibilityLabel={main}
            onPress={onMain}
            style={({ pressed }) => [styles.main, pressed && styles.down]}
          >
            <Text style={styles.mainText}>{main}</Text>
          </Pressable>
          <View style={styles.discs}>
            {levels.map((level, i) => (
              <Pressable
                key={i}
                testID={`level-${i + 1}`}
                accessibilityRole="button"
                accessibilityLabel={`Tocar a fase ${i + 1}`}
                onPress={() => onLevel(i)}
                style={({ pressed }) => [styles.pick, pressed && styles.down]}
              >
                <View style={styles.disc}>
                  {level.holes.map(({ at, track }) => {
                    const angle = ((at - 90) * Math.PI) / 180;
                    const reach = radii[track] / 2;
                    return (
                      <View
                        key={`${track}-${at}`}
                        style={[
                          styles.hole,
                          i === scene.level && styles.filled,
                          {
                            left: `${50 + reach * Math.cos(angle)}%`,
                            top: `${50 + reach * Math.sin(angle)}%`,
                          },
                        ]}
                      />
                    );
                  })}
                </View>
                <Text style={styles.label}>{`Fase ${i + 1}`}</Text>
              </Pressable>
            ))}
          </View>
          <Toggle
            testID="assisted"
            label="Modo assistido"
            detail="Mais lento, corda sem fim e aviso na hora do toque. Recomeça a fase."
            value={settings.assisted}
            onPress={flip('assisted')}
          />
          <Toggle
            testID="sound"
            label="Som"
            value={settings.sound}
            onPress={flip('sound')}
          />
          <Toggle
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
              Não foi possível salvar neste aparelho. Você pode continuar
              jogando.
            </Text>
          ) : null}
          <Pressable
            testID="home"
            accessibilityRole="button"
            accessibilityLabel="Voltar ao início"
            onPress={() => router.dismissTo('/')}
            style={({ pressed }) => [styles.row, pressed && styles.down]}
          >
            <Text style={styles.label}>Voltar ao início</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function Toggle({
  label,
  detail,
  value,
  onPress,
  testID,
}: {
  label: string;
  detail?: string;
  value: boolean;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={detail}
      aria-checked={value}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.down]}
    >
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
      <Text style={styles.state}>{value ? 'Ligado' : 'Desligado'}</Text>
      <View style={[styles.pin, value && styles.filled]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: paint.paper },
  wide: { flexDirection: 'row' },
  stage: { borderBottomWidth: 5, borderColor: paint.ink },
  sheet: { flex: 1 },
  body: { flexGrow: 1, alignItems: 'center', padding: 24, paddingTop: 12 },
  list: { width: '100%', maxWidth: 420 },
  title: { fontFamily: type.strong, color: paint.ink, fontSize: 32 },
  main: {
    alignSelf: 'flex-start',
    minHeight: 48,
    justifyContent: 'center',
  },
  mainText: {
    fontFamily: type.strong,
    color: paint.red,
    fontSize: 24,
    textDecorationLine: 'underline',
  },
  discs: { flexDirection: 'row', gap: 20, marginTop: 8, marginBottom: 8 },
  pick: { flex: 1, maxWidth: 104, alignItems: 'center', gap: 6 },
  disc: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: paint.ink,
    backgroundColor: paint.disc,
  },
  hole: {
    position: 'absolute',
    width: 9,
    height: 9,
    marginLeft: -5,
    marginTop: -5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: paint.ink,
    backgroundColor: paint.hole,
  },
  filled: { backgroundColor: paint.red },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: paint.hole,
  },
  pin: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: paint.ink,
    backgroundColor: paint.hole,
  },
  down: { opacity: 0.55 },
  copy: { flex: 1, gap: 2 },
  label: { fontFamily: type.text, color: paint.ink, fontSize: 18 },
  state: { fontFamily: type.text, color: paint.soft, fontSize: 15 },
  detail: {
    fontFamily: type.text,
    color: paint.soft,
    fontSize: 15,
    lineHeight: 21,
  },
});
