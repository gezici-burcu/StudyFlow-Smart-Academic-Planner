import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getStudySessions,
  getTodayStudyMinutes,
  getTotalStudyMinutes,
} from '@/services/studySessionService';
import { getTasks } from '@/services/taskService';
import { colors } from '@/theme/colors';

type Statistics = {
  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  completionPercentage: number;
  todayStudyMinutes: number;
  totalStudyMinutes: number;
  totalStudySessions: number;
};

const EMPTY_STATISTICS: Statistics = {
  totalTasks: 0,
  completedTasks: 0,
  activeTasks: 0,
  completionPercentage: 0,
  todayStudyMinutes: 0,
  totalStudyMinutes: 0,
  totalStudySessions: 0,
};

// Statistics ekrani: SQLite'taki yerel gorev ve Pomodoro ilerlemesini gosterir.
export default function StatisticsScreen() {
  const database = useSQLiteContext();
  const [statistics, setStatistics] = useState(EMPTY_STATISTICS);

  // Statistics aktif olunca gorev tamamlama ve calisma oturumu toplamlarini hesaplar.
  const loadStatistics = useCallback(async () => {
    const [tasks, sessions, todayMinutes, totalMinutes] = await Promise.all([
      getTasks(database),
      getStudySessions(database),
      getTodayStudyMinutes(database),
      getTotalStudyMinutes(database),
    ]);
    const completedTasks = tasks.filter((task) => task.is_completed).length;
    const totalTasks = tasks.length;

    setStatistics({
      totalTasks,
      completedTasks,
      activeTasks: totalTasks - completedTasks,
      completionPercentage: totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100),
      todayStudyMinutes: todayMinutes,
      totalStudyMinutes: totalMinutes,
      totalStudySessions: sessions.length,
    });
  }, [database]);

  useFocusEffect(
    useCallback(() => {
      void loadStatistics();
    }, [loadStatistics]),
  );

  const hasData = statistics.totalTasks > 0 || statistics.totalStudySessions > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>STUDYFLOW</Text>
        <Text style={styles.title}>Statistics</Text>
        <Text style={styles.subtitle}>Track your local study progress over time.</Text>

        {/* En az bir gorev veya tamamlanan Pomodoro olana kadar bos durum gosterilir. */}
        {!hasData ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No statistics yet</Text>
            <Text style={styles.emptyText}>Add a task or complete a Pomodoro session to see your progress.</Text>
          </View>
        ) : (
          <>
            <View style={styles.heroCard}>
              <Text style={styles.heroLabel}>TASK COMPLETION</Text>
              <Text style={styles.heroValue}>{statistics.completionPercentage}%</Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${statistics.completionPercentage}%` }]} />
              </View>
              <Text style={styles.heroCaption}>
                {statistics.completedTasks} of {statistics.totalTasks} tasks completed
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Tasks</Text>
            <View style={styles.cardGrid}>
              <MetricCard label="Total tasks" value={statistics.totalTasks} />
              <MetricCard label="Completed" value={statistics.completedTasks} />
              <MetricCard label="Active tasks" value={statistics.activeTasks} />
            </View>

            <Text style={styles.sectionTitle}>Focus time</Text>
            <View style={styles.cardGrid}>
              <MetricCard label="Today" value={statistics.todayStudyMinutes} suffix="min" />
              <MetricCard label="Total minutes" value={statistics.totalStudyMinutes} suffix="min" />
              <MetricCard label="Sessions" value={statistics.totalStudySessions} />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type MetricCardProps = {
  label: string;
  value: number;
  suffix?: string;
};

// Tek bir kompakt istatistik karti cizer.
function MetricCard({ label, suffix, value }: MetricCardProps) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricValue}>{value}{suffix ? ` ${suffix}` : ''}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  // Web icerigini yüzen gezinme cubugunun altinda tutar; mobil bosluklari SafeAreaView yonetir.
  content: { padding: 20, paddingTop: Platform.select({ web: 80, default: 20 }), paddingBottom: 112, gap: 12 },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: -4 },
  subtitle: { color: colors.textMuted, fontSize: 14, marginBottom: 8 },
  emptyCard: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 18 },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  emptyText: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 5 },
  heroCard: { backgroundColor: colors.primary, borderRadius: 24, padding: 20 },
  heroLabel: { color: colors.purpleSoft, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
  heroValue: { color: colors.white, fontSize: 36, fontWeight: '800', marginTop: 5 },
  progressTrack: { height: 7, borderRadius: 8, backgroundColor: colors.primaryDark, overflow: 'hidden', marginTop: 14 },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: colors.white },
  heroCaption: { color: colors.purpleSoft, fontSize: 12, marginTop: 9 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800', marginTop: 10 },
  cardGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metricCard: { minWidth: '47%', flexGrow: 1, backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 15 },
  metricValue: { color: colors.primary, fontSize: 22, fontWeight: '800' },
  metricLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700', marginTop: 4 },
});
