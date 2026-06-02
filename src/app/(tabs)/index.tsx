import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IntensityBadge } from '@/components/IntensityBadge';
import { StudyCard } from '@/components/StudyCard';
import { TaskCard } from '@/components/TaskCard';
import { studySessions, tasks, weeklyProgress } from '@/data/mockData';
import { colors } from '@/theme/colors';
import { calculatePriorityScore } from '@/utils/calculatePriorityScore';

// Renders the StudyFlow dashboard with the next study blocks and urgent work.
export default function HomeScreen() {
  const totalMinutes = weeklyProgress.reduce((total, day) => total + day.minutes, 0);
  const urgentTasks = [...tasks]
    .sort((left, right) => calculatePriorityScore(right) - calculatePriorityScore(left))
    .slice(0, 2);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>TUESDAY, JUNE 2</Text>
            <Text style={styles.title}>Good morning, Burcu</Text>
            <Text style={styles.subtitle}>Build momentum with a focused plan.</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>B</Text>
          </View>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View>
              <Text style={styles.heroLabel}>WEEKLY FOCUS</Text>
              <Text style={styles.heroValue}>{Math.round(totalMinutes / 60)}h studied</Text>
            </View>
            <IntensityBadge intensity="High" />
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.min((totalMinutes / 600) * 100, 100)}%` }]} />
          </View>
          <Text style={styles.heroCaption}>{totalMinutes} of 600 planned minutes completed</Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's study plan</Text>
          <Text style={styles.sectionAction}>{studySessions.length} blocks</Text>
        </View>
        {studySessions.slice(0, 3).map((session) => (
          <StudyCard key={session.id} session={session} />
        ))}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top priorities</Text>
          <Text style={styles.sectionAction}>Score based</Text>
        </View>
        {urgentTasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  // Keeps web content below the floating navbar while SafeAreaView handles mobile insets.
  content: { padding: 20, paddingTop: Platform.select({ web: 80, default: 20 }), paddingBottom: 112, gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 27, fontWeight: '800', marginTop: 5 },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 5 },
  avatar: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  avatarText: { color: colors.white, fontSize: 18, fontWeight: '800' },
  heroCard: { backgroundColor: colors.primary, borderRadius: 24, padding: 20, marginTop: 8, marginBottom: 8 },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroLabel: { color: colors.purpleSoft, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
  heroValue: { color: colors.white, fontSize: 24, fontWeight: '800', marginTop: 5 },
  progressTrack: { height: 7, borderRadius: 8, backgroundColor: colors.primaryDark, overflow: 'hidden', marginTop: 18 },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: colors.white },
  heroCaption: { color: colors.purpleSoft, fontSize: 12, marginTop: 9 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  sectionAction: { color: colors.primary, fontSize: 12, fontWeight: '700' },
});
