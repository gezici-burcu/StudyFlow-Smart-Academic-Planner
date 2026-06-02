import { StyleSheet, Text, View } from 'react-native';

import { IntensityBadge } from '@/components/IntensityBadge';
import type { StudyTask } from '@/data/mockData';
import { colors } from '@/theme/colors';
import { calculatePriorityScore } from '@/utils/calculatePriorityScore';

type TaskCardProps = {
  task: StudyTask;
  showScore?: boolean;
};

// Presents one assignment with its due date and calculated importance.
export function TaskCard({ task, showScore = false }: TaskCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.checkCircle} />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.course}>{task.course}</Text>
          {showScore && <Text style={styles.score}>Score {calculatePriorityScore(task)}</Text>}
        </View>
        <Text style={styles.title}>{task.title}</Text>
        <View style={styles.footer}>
          <Text style={styles.due}>Due {task.due}</Text>
          <IntensityBadge intensity={task.intensity} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 15 },
  checkCircle: { width: 19, height: 19, borderRadius: 10, borderWidth: 2, borderColor: colors.primary, marginTop: 2 },
  body: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  course: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  score: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  title: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 5 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  due: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
});
