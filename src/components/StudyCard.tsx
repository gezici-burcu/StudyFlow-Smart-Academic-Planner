import { StyleSheet, Text, View } from 'react-native';

import { IntensityBadge } from '@/components/IntensityBadge';
import type { StudySession } from '@/data/mockData';
import { colors } from '@/theme/colors';

type StudyCardProps = {
  session: StudySession;
};

// Presents one scheduled focus block as a reusable dashboard card.
export function StudyCard({ session }: StudyCardProps) {
  return (
    <View style={styles.card}>
      <View style={[styles.accent, { backgroundColor: session.accent }]} />
      <View style={styles.body}>
        <Text style={styles.subject}>{session.subject}</Text>
        <Text style={styles.topic}>{session.topic}</Text>
        <View style={styles.footer}>
          <Text style={styles.time}>{session.time} - {session.duration} min</Text>
          <IntensityBadge intensity={session.intensity} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', overflow: 'hidden', backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border },
  accent: { width: 6 },
  body: { flex: 1, padding: 15 },
  subject: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  topic: { color: colors.text, fontSize: 16, fontWeight: '700', marginTop: 4 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  time: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
});
