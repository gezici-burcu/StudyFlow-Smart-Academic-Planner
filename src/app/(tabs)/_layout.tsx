import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { colors } from '@/theme/colors';

type TabIconName = ComponentProps<typeof Ionicons>['name'];

// Maps every visible tab to a valid Ionicons icon name.
function getTabIconName(routeName: string, focused: boolean): TabIconName {
  switch (routeName) {
    case 'index':
      return focused ? 'home' : 'home-outline';
    case 'explore':
      return focused ? 'checkbox' : 'checkbox-outline';
    case 'calendar':
      return focused ? 'calendar' : 'calendar-outline';
    case 'pomodoro':
      return focused ? 'timer' : 'timer-outline';
    case 'statistics':
      return focused ? 'stats-chart' : 'stats-chart-outline';
    case 'ai':
      return focused ? 'sparkles' : 'sparkles-outline';
    default:
      return 'ellipse-outline';
  }
}

// Defines the bottom tab navigation for the main StudyFlow screens.
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ color, focused }) => (
          <Ionicons name={getTabIconName(route.name, focused)} size={24} color={color} />
        ),
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          height: 68,
          paddingBottom: 8,
          paddingTop: 6,
        },
      })}>
      {/* Android bottom navigation is kept at 6 visible tabs for the emulator demo. */}
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="explore" options={{ title: 'Tasks' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar' }} />
      <Tabs.Screen name="pomodoro" options={{ title: 'Pomodoro' }} />
      <Tabs.Screen name="statistics" options={{ title: 'Statistics' }} />
      <Tabs.Screen name="ai" options={{ title: 'API' }} />
      {/* Settings stays reachable from Home but hidden from the tab bar with href: null. */}
      <Tabs.Screen name="settings" options={{ href: null, title: 'Settings' }} />
    </Tabs>
  );
}
