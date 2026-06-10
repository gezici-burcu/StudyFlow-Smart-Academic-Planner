import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DatabaseTaskCard } from '@/components/DatabaseTaskCard';
import { IntensityBadge } from '@/components/IntensityBadge';
import { StudyCard } from '@/components/StudyCard';
import { studySessions } from '@/data/mockData';
import { getTodayStudyMinutes, getTotalStudyMinutes } from '@/services/studySessionService';
import { getTasks, type TaskRecord } from '@/services/taskService';
import { colors } from '@/theme/colors';
import { getTaskPriorityScore, isApproachingTask } from '@/utils/taskPresentation';

// Home paneli: gorev ilerlemesini, haftalik odagi ve hizli gezinmeyi birlestirir.
export default function HomeScreen() {
  const database = useSQLiteContext();
  const router = useRouter();
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [todayStudyMinutes, setTodayStudyMinutes] = useState(0);
  const [totalStudyMinutes, setTotalStudyMinutes] = useState(0);

  // Home aktif olunca gorev metriklerini ve Pomodoro toplamlarini yeniler.
  const loadDashboard = useCallback(async () => {
    const [savedTasks, todayMinutes, totalMinutes] = await Promise.all([
      getTasks(database),
      getTodayStudyMinutes(database),
      getTotalStudyMinutes(database),
    ]);
    setTasks(savedTasks);
    setTodayStudyMinutes(todayMinutes);
    setTotalStudyMinutes(totalMinutes);
  }, [database]);

  useFocusEffect(
    useCallback(() => {
      void loadDashboard();
    }, [loadDashboard]),
  );

  const activeTaskCount = tasks.filter((task) => !task.is_completed).length;
  const approachingTaskCount = tasks.filter((task) => isApproachingTask(task)).length;
  const completedTaskCount = tasks.filter((task) => task.is_completed).length;
  const highestPriorityTask = [...tasks]
    .filter((task) => !task.is_completed)
    .sort((left, right) => getTaskPriorityScore(right) - getTaskPriorityScore(left))[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>STUDYFLOW</Text>
            <Text style={styles.title}>Good morning, Burcu</Text>
            <Text style={styles.subtitle}>Build momentum with a focused plan.</Text>
          </View>
          <View style={styles.headerActions}>
            {/* Settings dugmesi gizli ayarlar/bilgi ekranini panelden acar. */}
            <Pressable
              accessibilityLabel="Open Settings"
              style={styles.settingsButton}
              onPress={() => router.push('/settings' as Href)}>
              <Ionicons name="settings-outline" size={22} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        {/* Haftalik odak ozeti SQLite'taki kayitli Pomodoro dakikalarini kullanir. */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View>
              <Text style={styles.heroLabel}>WEEKLY FOCUS</Text>
              <Text style={styles.heroValue}>{todayStudyMinutes} min today</Text>
            </View>
            <IntensityBadge intensity="High" />
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.min((todayStudyMinutes / 120) * 100, 100)}%` }]} />
          </View>
          <Text style={styles.heroCaption}>{totalStudyMinutes} total focused minutes completed</Text>
        </View>

        {/* Ozet kartlari aktif, acil ve tamamlanan gorev sayilarini gosterir. */}
        <View style={styles.taskStats}>
          <TaskMetric label="Active" value={activeTaskCount} />
          <TaskMetric label="Due soon" value={approachingTaskCount} />
          <TaskMetric label="Completed" value={completedTaskCount} />
        </View>

        {tasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptyDescription}>Add your first study task to see priorities, deadlines, and progress here.</Text>
          </View>
        ) : null}

        {/* Demo calisma plani bolumu sunum icin ornek calisma bloklarindan gelir. */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's study plan</Text>
          <Text style={styles.sectionAction}>{studySessions.length} blocks</Text>
        </View>
        {studySessions.slice(0, 3).map((session) => (
          <StudyCard key={session.id} session={session} />
        ))}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top priority</Text>
          <Text style={styles.sectionAction}>Score based</Text>
        </View>
        {highestPriorityTask ? (
          <DatabaseTaskCard task={highestPriorityTask} showScore />
        ) : (
          <Text style={styles.emptyText}>No active tasks yet. Add a task to build your plan.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type TaskMetricProps = {
  label: string;
  value: number;
};

// Tek bir kompakt SQLite gorev metrigini cizer.
function TaskMetric({ label, value }: TaskMetricProps) {
  return (
    <View style={styles.taskStatCard}>
      <Text style={styles.taskStatValue}>{value}</Text>
      <Text style={styles.taskStatLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  // Web icerigini yüzen gezinme cubugunun altinda tutar; mobil bosluklari SafeAreaView yonetir.
  content: { padding: 20, paddingTop: Platform.select({ web: 80, default: 20 }), paddingBottom: 112, gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 8 },
  headerCopy: { flex: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 27, fontWeight: '800', marginTop: 5 },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 5 },
  settingsButton: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  heroCard: { backgroundColor: colors.primary, borderRadius: 24, padding: 20, marginTop: 8, marginBottom: 8 },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroLabel: { color: colors.purpleSoft, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
  heroValue: { color: colors.white, fontSize: 24, fontWeight: '800', marginTop: 5 },
  progressTrack: { height: 7, borderRadius: 8, backgroundColor: colors.primaryDark, overflow: 'hidden', marginTop: 18 },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: colors.white },
  heroCaption: { color: colors.purpleSoft, fontSize: 12, marginTop: 9 },
  taskStats: { flexDirection: 'row', gap: 8 },
  taskStatCard: { flex: 1, backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 12 },
  taskStatValue: { color: colors.primary, fontSize: 22, fontWeight: '800' },
  taskStatLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700', marginTop: 3 },
  emptyCard: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 16 },
  emptyTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  emptyDescription: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 5 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  sectionAction: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  emptyText: { color: colors.textMuted, fontSize: 14, paddingVertical: 12 },
});
