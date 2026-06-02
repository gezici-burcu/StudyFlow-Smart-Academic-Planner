import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaskCard } from '@/components/TaskCard';
import { tasks } from '@/data/mockData';
import { colors } from '@/theme/colors';
import { calculatePriorityScore } from '@/utils/calculatePriorityScore';

// Displays all study tasks in priority order.
export default function TasksScreen() {
  const sortedTasks = [...tasks].sort(
    (left, right) => calculatePriorityScore(right) - calculatePriorityScore(left),
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>STUDYFLOW</Text>
        <Text style={styles.title}>Tasks</Text>
        <Text style={styles.subtitle}>Your next actions, ordered by urgency and effort.</Text>

        <View style={styles.stats}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{tasks.length}</Text>
            <Text style={styles.statLabel}>Open tasks</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{tasks.filter((task) => task.intensity === 'High').length}</Text>
            <Text style={styles.statLabel}>High focus</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Priority queue</Text>
          <Text style={styles.sectionCaption}>Highest first</Text>
        </View>
        {sortedTasks.map((task) => (
          <TaskCard key={task.id} task={task} showScore />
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
  subtitle: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginBottom: 8 },
  stats: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: colors.primary, borderRadius: 20, padding: 16 },
  statValue: { color: colors.white, fontSize: 26, fontWeight: '800' },
  statLabel: { color: colors.purpleSoft, fontSize: 12, fontWeight: '700', marginTop: 3 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  sectionCaption: { color: colors.primary, fontSize: 12, fontWeight: '700' },
});
