import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';

import { useColorScheme } from '@/hooks/use-color-scheme';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* iOS: react-native-screens owns the bar and ignores expo-status-bar (expo/expo#55664). */}
      <Stack screenOptions={{ headerShown: false, statusBarStyle: 'light' }} />
    </ThemeProvider>
  );
}
