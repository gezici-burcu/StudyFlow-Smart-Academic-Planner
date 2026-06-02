import { DefaultTheme, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppTabs from '@/components/app-tabs';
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

// Sets the shared theme and renders the Home, Tasks, and Calendar tabs.
export default function TabLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider value={studyFlowTheme}>
        <StatusBar style="dark" />
        <AppTabs />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
