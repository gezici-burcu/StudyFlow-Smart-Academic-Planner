import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StudyCard } from '@/components/StudyCard';
import { calendarDays, studySessions } from '@/data/mockData';
import { colors } from '@/theme/colors';

// Shows a compact weekly calendar and the selected day's study blocks.
export default function CalendarScreen() {
  const selectedDay = calendarDays.find((day) => day.selected);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>JUNE 2026</Text>
        <Text style={styles.title}>Calendar</Text>
        <Text style={styles.subtitle}>Keep your study rhythm visible.</Text>

        <View style={styles.weekCard}>
          {calendarDays.map((day) => (
            <View key={day.label} style={[styles.day, day.selected && styles.selectedDay]}>
              <Text style={[styles.dayLabel, day.selected && styles.selectedText]}>{day.label}</Text>
              <Text style={[styles.dayNumber, day.selected && styles.selectedText]}>{day.number}</Text>
              <View style={[styles.dot, day.hasSession && styles.activeDot, day.selected && styles.selectedDot]} />
            </View>
          ))}
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>SELECTED DAY</Text>
          <Text style={styles.summaryTitle}>{selectedDay?.fullDate}</Text>
          <Text style={styles.summaryCaption}>{studySessions.length} scheduled study blocks</Text>
        </View>

        <Text style={styles.sectionTitle}>Schedule</Text>
        {studySessions.map((session) => (
          <StudyCard key={session.id} session={session} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  // Keeps web content below the floating navbar while SafeAreaView handles mobile insets.
  content: { padding: 20, paddingTop: Platform.select({ web: 80, default: 20 }), paddingBottom: 112, gap: 12 },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: -4 },
  subtitle: { color: colors.textMuted, fontSize: 14, marginBottom: 8 },
  weekCard: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.white, borderRadius: 22, padding: 10, borderWidth: 1, borderColor: colors.border },
  day: { alignItems: 'center', justifyContent: 'center', borderRadius: 16, paddingVertical: 10, width: 42 },
  selectedDay: { backgroundColor: colors.primary },
  dayLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  dayNumber: { color: colors.text, fontSize: 16, fontWeight: '800', marginTop: 7 },
  selectedText: { color: colors.white },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 8 },
  activeDot: { backgroundColor: colors.primary },
  selectedDot: { backgroundColor: colors.white },
  summaryCard: { backgroundColor: colors.primary, borderRadius: 22, padding: 18, marginTop: 6 },
  summaryLabel: { color: colors.purpleSoft, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
  summaryTitle: { color: colors.white, fontSize: 20, fontWeight: '800', marginTop: 5 },
  summaryCaption: { color: colors.purpleSoft, fontSize: 13, marginTop: 4 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800', marginTop: 10 },
});
