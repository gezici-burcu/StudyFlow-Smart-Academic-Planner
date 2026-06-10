import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

const SETTINGS_ITEMS = [
  { label: 'Application', value: 'StudyFlow' },
  { label: 'Theme', value: 'Purple + White' },
  { label: 'Pomodoro focus', value: '60 minutes' },
  { label: 'Break', value: '10 minutes' },
  { label: 'Gemini API', value: getGeminiApiStatus() },
  { label: 'Deadline reminders', value: '1 hour before deadline' },
  { label: 'Offline-first', value: 'Tasks are stored on this device with SQLite.' },
];

// Settings/bilgi ekrani: final demosu icin salt okunur uygulama bilgisini gosterir.
export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>STUDYFLOW</Text>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Read-only app information for the current demo build.</Text>

        <View style={styles.infoCard}>
          {SETTINGS_ITEMS.map((item) => (
            <SettingRow key={item.label} label={item.label} value={item.value} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type SettingRowProps = {
  label: string;
  value: string;
};

// Tek bir salt okunur ayar satiri cizer.
function SettingRow({ label, value }: SettingRowProps) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <Text style={styles.settingValue}>{value}</Text>
    </View>
  );
}

// Gercek API anahtarini aciga cikarmadan Gemini'nin kullanilip kullanilamayacagini bildirir.
function getGeminiApiStatus(): string {
  return process.env.EXPO_PUBLIC_GEMINI_API_KEY ? 'Configured' : 'Missing API Key';
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  // Web icerigini yüzen gezinme cubugunun altinda tutar; mobil bosluklari SafeAreaView yonetir.
  content: { padding: 20, paddingTop: Platform.select({ web: 80, default: 20 }), paddingBottom: 112, gap: 12 },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: -4 },
  subtitle: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginBottom: 8 },
  infoCard: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 16 },
  settingRow: { borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 13 },
  settingLabel: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  settingValue: { color: colors.text, fontSize: 15, fontWeight: '700', lineHeight: 21, marginTop: 4 },
});
