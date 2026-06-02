import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  GEMINI_REQUEST_ERROR_MESSAGE,
  generateAIRecommendation,
  MISSING_GEMINI_API_KEY_MESSAGE,
} from '@/services/aiRecommendationService';
import { getStudySessions, getTodayStudyMinutes } from '@/services/studySessionService';
import { getTasks, type TaskRecord } from '@/services/taskService';
import { colors } from '@/theme/colors';
import { getTaskPriorityScore } from '@/utils/taskPresentation';

// Displays SQLite-aware Gemini study recommendations.
export default function AIRecommendationScreen() {
  const database = useSQLiteContext();
  const [activeTasks, setActiveTasks] = useState<TaskRecord[]>([]);
  const [todayStudyMinutes, setTodayStudyMinutes] = useState(0);
  const [totalSessions, setTotalSessions] = useState(0);
  const [recommendation, setRecommendation] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Refreshes the local context used to build the Gemini prompt.
  const loadRecommendationContext = useCallback(async () => {
    const [tasks, sessions, todayMinutes] = await Promise.all([
      getTasks(database),
      getStudySessions(database),
      getTodayStudyMinutes(database),
    ]);

    setActiveTasks(tasks.filter((task) => !task.is_completed));
    setTodayStudyMinutes(todayMinutes);
    setTotalSessions(sessions.length);
  }, [database]);

  useFocusEffect(
    useCallback(() => {
      void loadRecommendationContext();
    }, [loadRecommendationContext]),
  );

  // Sends current SQLite task context to Gemini and displays its recommendation.
  async function handleGenerateRecommendation() {
    setIsLoading(true);
    setError('');

    try {
      const tasks = (await getTasks(database)).filter((task) => !task.is_completed);
      const [sessions, todayMinutes] = await Promise.all([
        getStudySessions(database),
        getTodayStudyMinutes(database),
      ]);

      setActiveTasks(tasks);
      setTodayStudyMinutes(todayMinutes);
      setTotalSessions(sessions.length);
      setRecommendation(await generateAIRecommendation(buildRecommendationPrompt(tasks, todayMinutes, sessions.length)));
    } catch (requestError) {
      setRecommendation('');
      setError(getUserFacingError(requestError));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>STUDYFLOW AI</Text>
        <Text style={styles.title}>AI Recommendation</Text>
        <Text style={styles.subtitle}>Generate a focused study suggestion from your local task data.</Text>

        <View style={styles.summaryGrid}>
          <SummaryCard label="Active tasks" value={activeTasks.length} />
          <SummaryCard label="Today" value={todayStudyMinutes} suffix="min" />
          <SummaryCard label="Sessions" value={totalSessions} />
        </View>

        <Pressable
          disabled={isLoading}
          onPress={() => void handleGenerateRecommendation()}
          style={[styles.generateButton, isLoading ? styles.generateButtonDisabled : undefined]}>
          <Text style={styles.generateButtonText}>
            {isLoading ? 'Generating...' : 'Generate Recommendation'}
          </Text>
        </Pressable>

        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Recommendation unavailable</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {recommendation ? (
          <View style={styles.recommendationCard}>
            <Text style={styles.cardLabel}>YOUR STUDY PLAN</Text>
            <Text style={styles.recommendationText}>{recommendation}</Text>
          </View>
        ) : (
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Ready when you are</Text>
            <Text style={styles.infoText}>
              Gemini will suggest a priority task, study duration, and short strategy based on your current workload.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type SummaryCardProps = {
  label: string;
  value: number;
  suffix?: string;
};

// Renders one compact local context metric.
function SummaryCard({ label, suffix, value }: SummaryCardProps) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryValue}>{value}{suffix ? ` ${suffix}` : ''}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

// Builds a short structured prompt from active SQLite tasks and today's focus time.
function buildRecommendationPrompt(tasks: TaskRecord[], todayMinutes: number, totalSessions: number): string {
  const taskSummary = tasks.length === 0
    ? '- No active tasks'
    : tasks.map((task) => (
      `- ${task.title} | deadline: ${task.deadline || 'none'} | priority score: ${getTaskPriorityScore(task)}`
    )).join('\n');

  return [
    'You are a concise academic study planner.',
    'Use the data below to recommend a practical plan for today.',
    '',
    'Active tasks:',
    taskSummary,
    `Today studied minutes: ${todayMinutes}`,
    `Completed study sessions: ${totalSessions}`,
    '',
    'Reply with exactly three short sections:',
    '1. Priority task',
    '2. Recommended study minutes',
    '3. Short study strategy',
  ].join('\n');
}

// Converts service failures into a stable user-facing message.
function getUserFacingError(error: unknown): string {
  if (error instanceof Error && error.message === MISSING_GEMINI_API_KEY_MESSAGE) {
    return error.message;
  }

  return GEMINI_REQUEST_ERROR_MESSAGE;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  // Keeps web content below the floating navbar while SafeAreaView handles mobile insets.
  content: { padding: 20, paddingTop: Platform.select({ web: 80, default: 20 }), paddingBottom: 112, gap: 12 },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: -4 },
  subtitle: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginBottom: 8 },
  summaryGrid: { flexDirection: 'row', gap: 8 },
  summaryCard: { flex: 1, backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 12 },
  summaryValue: { color: colors.primary, fontSize: 20, fontWeight: '800' },
  summaryLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700', marginTop: 3 },
  generateButton: { alignItems: 'center', borderRadius: 14, backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 13, marginTop: 4 },
  generateButtonDisabled: { opacity: 0.55 },
  generateButtonText: { color: colors.white, fontSize: 13, fontWeight: '800' },
  errorCard: { backgroundColor: colors.dangerPale, borderRadius: 18, padding: 16 },
  errorTitle: { color: colors.danger, fontSize: 15, fontWeight: '800' },
  errorText: { color: colors.danger, fontSize: 13, lineHeight: 19, marginTop: 5 },
  recommendationCard: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 18 },
  cardLabel: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
  recommendationText: { color: colors.text, fontSize: 14, lineHeight: 21, marginTop: 9 },
  infoCard: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 18 },
  infoTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  infoText: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 5 },
});
