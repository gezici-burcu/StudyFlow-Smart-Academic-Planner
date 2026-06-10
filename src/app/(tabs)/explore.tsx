import { useFocusEffect, useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IntensityBadge } from '@/components/IntensityBadge';
import { cancelTaskNotification } from '@/services/notificationService';
import { deleteTask, getTasks, type TaskRecord, toggleTaskCompleted } from '@/services/taskService';
import { colors } from '@/theme/colors';
import { getTaskIntensity, getTaskPriorityScore } from '@/utils/taskPresentation';

// Gorev listesi ekrani: kayitli SQLite gorevlerini oncelik sirasiyla gosterir.
export default function TasksScreen() {
  const database = useSQLiteContext();
  const router = useRouter();
  const [tasks, setTasks] = useState<TaskRecord[]>([]);

  // Bu sekme yeniden aktif olunca gorevleri yeniler.
  const loadTasks = useCallback(async () => {
    setTasks(await getTasks(database));
  }, [database]);

  useFocusEffect(
    useCallback(() => {
      void loadTasks();
    }, [loadTasks]),
  );

  const sortedTasks = [...tasks].sort(
    (left, right) => getTaskPriorityScore(right) - getTaskPriorityScore(left),
  );
  const openTaskCount = tasks.filter((task) => !task.is_completed).length;
  const highFocusCount = tasks.filter((task) => getTaskIntensity(task) === 'High').length;

  // Tamamlanma durumunu degistirir, tamamlanan gorev hatirlaticilarini iptal eder ve listeyi yeniler.
  async function handleToggleTask(task: TaskRecord) {
    await toggleTaskCompleted(database, task.id);
    if (!task.is_completed) {
      await cancelTaskNotification(task.id);
    }
    await loadTasks();
  }

  // Bir gorevi siler, hatirlaticisini iptal eder ve listeyi yeniler.
  async function handleDeleteTask(taskId: number) {
    await cancelTaskNotification(taskId);
    await deleteTask(database, taskId);
    await loadTasks();
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>STUDYFLOW</Text>
        <View style={styles.titleRow}>
          <View style={styles.titleCopy}>
            <Text style={styles.title}>Tasks</Text>
            <Text style={styles.subtitle}>Your next actions, ordered by urgency and effort.</Text>
          </View>
          <Pressable style={styles.addButton} onPress={() => router.push('/add-task' as Href)}>
            <Text style={styles.addButtonText}>Add Task</Text>
          </Pressable>
        </View>

        <View style={styles.stats}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{openTaskCount}</Text>
            <Text style={styles.statLabel}>Open tasks</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{highFocusCount}</Text>
            <Text style={styles.statLabel}>High focus</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Priority queue</Text>
          <Text style={styles.sectionCaption}>Highest first</Text>
        </View>
        {/* Ogrenci ilk gorevi ekleyene kadar bos durum gosterilir. */}
        {sortedTasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptyText}>Add a task to start building your priority queue.</Text>
          </View>
        ) : (
          sortedTasks.map((task) => (
            <SQLiteTaskCard
              key={task.id}
              task={task}
              onDelete={() => void handleDeleteTask(task.id)}
              onToggle={() => void handleToggleTask(task)}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type SQLiteTaskCardProps = {
  task: TaskRecord;
  onDelete: () => void;
  onToggle: () => void;
};

// Kayitli bir odevi tamamlama ve silme eylemleriyle gosterir.
function SQLiteTaskCard({ task, onDelete, onToggle }: SQLiteTaskCardProps) {
  const intensity = getTaskIntensity(task);

  return (
    <Pressable style={styles.taskCard} onPress={onToggle}>
      <View style={[styles.checkCircle, task.is_completed ? styles.checkCircleCompleted : undefined]}>
        {task.is_completed ? <Text style={styles.checkText}>{'\u2713'}</Text> : null}
      </View>
      <View style={styles.taskBody}>
        <View style={styles.taskTopRow}>
          <Text style={styles.course}>{task.category_name ?? 'Uncategorized'}</Text>
          <Text style={styles.score}>Score {getTaskPriorityScore(task)}</Text>
        </View>
        <Text style={[styles.taskTitle, task.is_completed ? styles.taskTitleCompleted : undefined]}>
          {task.title}
        </Text>
        <View style={styles.taskFooter}>
          <Text style={styles.due}>Due {task.deadline || 'No deadline'}</Text>
          <IntensityBadge intensity={intensity} />
        </View>
        <Pressable
          style={styles.deleteButton}
          onPress={(event: GestureResponderEvent) => {
            event.stopPropagation();
            onDelete();
          }}>
          <Text style={styles.deleteButtonText}>Delete</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  // Web icerigini yüzen gezinme cubugunun altinda tutar; mobil bosluklari SafeAreaView yonetir.
  content: { padding: 20, paddingTop: Platform.select({ web: 80, default: 20 }), paddingBottom: 112, gap: 12 },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  titleCopy: { flex: 1 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: -4 },
  subtitle: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 4, marginBottom: 8 },
  addButton: { backgroundColor: colors.primary, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
  addButtonText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  stats: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: colors.primary, borderRadius: 20, padding: 16 },
  statValue: { color: colors.white, fontSize: 26, fontWeight: '800' },
  statLabel: { color: colors.purpleSoft, fontSize: 12, fontWeight: '700', marginTop: 3 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  sectionCaption: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  emptyCard: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 16 },
  emptyTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  emptyText: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 5 },
  taskCard: { flexDirection: 'row', gap: 12, backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 15 },
  checkCircle: { width: 19, height: 19, borderRadius: 10, borderWidth: 2, borderColor: colors.primary, marginTop: 2, alignItems: 'center', justifyContent: 'center' },
  checkCircleCompleted: { backgroundColor: colors.primary },
  checkText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  taskBody: { flex: 1 },
  taskTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  course: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  score: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  taskTitle: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 5 },
  taskTitleCompleted: { color: colors.textMuted, textDecorationLine: 'line-through' },
  taskFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  due: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  deleteButton: { alignSelf: 'flex-end', marginTop: 10, borderRadius: 10, backgroundColor: colors.dangerPale, paddingHorizontal: 10, paddingVertical: 6 },
  deleteButtonText: { color: colors.danger, fontSize: 11, fontWeight: '800' },
});
