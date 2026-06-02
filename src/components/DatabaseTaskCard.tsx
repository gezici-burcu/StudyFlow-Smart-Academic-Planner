import { StyleSheet, Text, View } from 'react-native';

import { IntensityBadge } from '@/components/IntensityBadge';
import type { TaskRecord } from '@/services/taskService';
import { colors } from '@/theme/colors';
import { getTaskIntensity, getTaskPriorityScore } from '@/utils/taskPresentation';

type DatabaseTaskCardProps = {
  task: TaskRecord;
  showScore?: boolean;
};

// Presents one SQLite task without adding editing actions.
export function DatabaseTaskCard({ showScore = false, task }: DatabaseTaskCardProps) {
  return (
    <View style={styles.card}>
      <View style={[styles.checkCircle, task.is_completed ? styles.checkCircleCompleted : undefined]}>
        {task.is_completed ? <Text style={styles.checkText}>{'\u2713'}</Text> : null}
      </View>
      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.course}>{task.category_name ?? 'Uncategorized'}</Text>
          {showScore ? <Text style={styles.score}>Score {getTaskPriorityScore(task)}</Text> : null}
        </View>
        <Text style={[styles.title, task.is_completed ? styles.titleCompleted : undefined]}>{task.title}</Text>
        <View style={styles.footer}>
          <Text style={styles.due}>Due {task.deadline || 'No deadline'}</Text>
          <IntensityBadge intensity={getTaskIntensity(task)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 15 },
  checkCircle: { width: 19, height: 19, borderRadius: 10, borderWidth: 2, borderColor: colors.primary, marginTop: 2, alignItems: 'center', justifyContent: 'center' },
  checkCircleCompleted: { backgroundColor: colors.primary },
  checkText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  body: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  course: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  score: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  title: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 5 },
  titleCompleted: { color: colors.textMuted, textDecorationLine: 'line-through' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  due: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
});
