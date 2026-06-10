import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DatabaseTaskCard } from '@/components/DatabaseTaskCard';
import { getTasks, type TaskRecord } from '@/services/taskService';
import { colors } from '@/theme/colors';
import { getDateKey, getTaskDeadlineDate } from '@/utils/taskPresentation';

type Density = 'Relaxed' | 'Medium' | 'Busy' | 'Critical';

// Takvim ozeti: SQLite'taki haftalik teslim tarihlerini ve secili gunun gorevlerini gosterir.
export default function CalendarScreen() {
  const database = useSQLiteContext();
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedDateKey, setSelectedDateKey] = useState(() => getDateKey(new Date()));
  const weekDays = useMemo(() => getCurrentWeekDays(), []);

  // Bu sekme aktif olunca takvim gorevlerini yeniler.
  const loadTasks = useCallback(async () => {
    setTasks(await getTasks(database));
  }, [database]);

  useFocusEffect(
    useCallback(() => {
      void loadTasks();
    }, [loadTasks]),
  );

  const selectedDay = weekDays.find((day) => day.key === selectedDateKey) ?? weekDays[0];
  // Gorev tarihleri secili gunle eslesmeden once yerel YYYY-MM-DD anahtarlarina ayrilir.
  const selectedTasks = getTasksForDate(tasks, selectedDay.key);
  const hasDeadlines = tasks.some((task) => getTaskDeadlineDate(task) !== null);
  const selectedDensity = getDensity(selectedTasks.length);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>{getMonthLabel(selectedDay.date)}</Text>
        <Text style={styles.title}>Calendar</Text>
        <Text style={styles.subtitle}>Keep your study rhythm visible.</Text>

        <View style={styles.weekCard}>
          {weekDays.map((day) => {
            const isSelected = day.key === selectedDay.key;
            const density = getDensity(getTasksForDate(tasks, day.key).length);
            return (
              <Pressable
                key={day.key}
                style={[styles.day, isSelected ? styles.selectedDay : undefined]}
                onPress={() => setSelectedDateKey(day.key)}>
                <Text style={[styles.dayLabel, isSelected ? styles.selectedText : undefined]}>{day.label}</Text>
                <Text style={[styles.dayNumber, isSelected ? styles.selectedText : undefined]}>{day.date.getDate()}</Text>
                <View style={[styles.dot, density !== 'Relaxed' ? styles.activeDot : undefined, isSelected ? styles.selectedDot : undefined]} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>SELECTED DAY</Text>
          <Text style={styles.summaryTitle}>{formatSelectedDate(selectedDay.date)}</Text>
          <Text style={styles.summaryCaption}>{selectedTasks.length} tasks - {selectedDensity}</Text>
        </View>

        <Text style={styles.sectionTitle}>Schedule</Text>
        {/* Bos durumlar teslim tarihi olmadigini veya yalnizca bu gunun bos oldugunu aciklar. */}
        {!hasDeadlines ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No deadlines yet</Text>
            <Text style={styles.emptyText}>Add a task with a deadline to see it on your weekly calendar.</Text>
          </View>
        ) : selectedTasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nothing scheduled</Text>
            <Text style={styles.emptyText}>No tasks are due on this selected day.</Text>
          </View>
        ) : (
          selectedTasks.map((task) => <DatabaseTaskCard key={task.id} task={task} showScore />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// Bugunu iceren Pazartesi-Pazar haftasini olusturur.
function getCurrentWeekDays() {
  const today = new Date();
  const mondayOffset = today.getDay() === 0 ? -6 : 1 - today.getDay();
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + mondayOffset);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
    return {
      date,
      key: getDateKey(date),
      label: date.toLocaleDateString('en-US', { weekday: 'short' }),
    };
  });
}

// Ayrilan teslim tarihi istenen gune denk gelen gorevleri dondurur.
function getTasksForDate(tasks: TaskRecord[], dateKey: string): TaskRecord[] {
  return tasks.filter((task) => {
    const deadline = getTaskDeadlineDate(task);
    return deadline ? getDateKey(deadline) === dateKey : false;
  });
}

// Gorev sayisini gerekli takvim yogunlugu etiketine cevirir.
function getDensity(taskCount: number): Density {
  if (taskCount >= 3) {
    return 'Critical';
  }
  if (taskCount === 2) {
    return 'Busy';
  }
  if (taskCount === 1) {
    return 'Medium';
  }
  return 'Relaxed';
}

// Secili tarihi takvim ozet karti icin bicimlendirir.
function formatSelectedDate(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

// Secili ayi takvim ust etiketi icin bicimlendirir.
function getMonthLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  // Web icerigini yüzen gezinme cubugunun altinda tutar; mobil bosluklari SafeAreaView yonetir.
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
  emptyCard: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 16 },
  emptyTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  emptyText: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 5 },
});
