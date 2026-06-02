import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DATABASE_NAME, initDatabase } from '@/database/database';
import { colors } from '@/theme/colors';

const studyFlowTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    primary: colors.primary,
    card: colors.white,
    text: colors.text,
    border: colors.border,
  },
};

// Sets the shared providers and keeps Add Task above the tab navigator.
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={initDatabase}>
        <ThemeProvider value={studyFlowTheme}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="add-task" />
          </Stack>
        </ThemeProvider>
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}
