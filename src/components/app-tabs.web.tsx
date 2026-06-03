import { TabList, TabSlot, Tabs, TabTrigger, TabTriggerSlotProps } from 'expo-router/ui';
import type { Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

// Configures the StudyFlow tab bar for web builds.
export default function AppTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <View style={StyleSheet.flatten([styles.tabList, { top: insets.top + 12 }])}>
          <Text style={styles.brand}>StudyFlow</Text>
          <TabTrigger name="home" href="/" asChild><TabButton>Home</TabButton></TabTrigger>
          <TabTrigger name="tasks" href="/explore" asChild><TabButton>Tasks</TabButton></TabTrigger>
          <TabTrigger name="calendar" href={'/calendar' as Href} asChild><TabButton>Calendar</TabButton></TabTrigger>
          <TabTrigger name="pomodoro" href={'/pomodoro' as Href} asChild><TabButton>Pomodoro</TabButton></TabTrigger>
          <TabTrigger name="statistics" href={'/statistics' as Href} asChild><TabButton>Statistics</TabButton></TabTrigger>
          <TabTrigger name="ai" href={'/ai' as Href} asChild><TabButton>AI</TabButton></TabTrigger>
          <TabTrigger name="settings" href={'/settings' as Href} asChild><TabButton>Settings</TabButton></TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

// Renders one focus-aware navigation button in the web tab bar.
function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...props} style={StyleSheet.flatten([styles.tabButton, isFocused && styles.tabButtonSelected])}>
      <Text style={StyleSheet.flatten([styles.tabText, isFocused && styles.tabTextSelected])}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabList: { position: 'absolute', top: 12, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 20, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, padding: 7 },
  brand: { color: colors.primary, fontSize: 16, fontWeight: '800', paddingHorizontal: 12 },
  tabButton: { borderRadius: 14, paddingVertical: 8, paddingHorizontal: 12 },
  tabButtonSelected: { backgroundColor: colors.purplePale },
  tabText: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  tabTextSelected: { color: colors.primary },
});
