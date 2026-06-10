import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { addStudySession } from '@/services/studySessionService';
import { getTasks, type TaskRecord } from '@/services/taskService';
import { colors } from '@/theme/colors';

const FOCUS_DURATION_MINUTES = 60;
const BREAK_DURATION_MINUTES = 10;
const FOCUS_DURATION_SECONDS = FOCUS_DURATION_MINUTES * 60;
const BREAK_DURATION_SECONDS = BREAK_DURATION_MINUTES * 60;

type TimerMode = 'work' | 'break';

// Pomodoro zamanlayici: odak/mola oturumlarini calistirir ve tamamlanan odak suresini kaydeder.
export default function PomodoroScreen() {
  const database = useSQLiteContext();
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [mode, setMode] = useState<TimerMode>('work');
  const [secondsRemaining, setSecondsRemaining] = useState(FOCUS_DURATION_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const workStartedAt = useRef<string | null>(null);
  const workTaskId = useRef<number | null>(null);
  const isCompleting = useRef(false);

  // Pomodoro sekmesi gorunur olunca aktif gorevleri yeniden yukler.
  const loadTasks = useCallback(async () => {
    const activeTasks = (await getTasks(database)).filter((task) => !task.is_completed);
    setTasks(activeTasks);
    setSelectedTaskId((currentTaskId) => (
      activeTasks.some((task) => task.id === currentTaskId) ? currentTaskId : activeTasks[0]?.id ?? null
    ));
  }, [database]);

  useFocusEffect(
    useCallback(() => {
      void loadTasks();
    }, [loadTasks]),
  );

  // Calisma zamanlayicisi bitince mola modundan once calisma oturumunu SQLite'a kaydeder.
  const completeCurrentMode = useCallback(async () => {
    if (isCompleting.current) {
      return;
    }

    isCompleting.current = true;
    setIsRunning(false);

    if (mode === 'work') {
      try {
        if (workTaskId.current && workStartedAt.current) {
          await addStudySession(database, {
            taskId: workTaskId.current,
            startTime: workStartedAt.current,
            duration: FOCUS_DURATION_MINUTES,
          });
        }
      } finally {
        workStartedAt.current = null;
        workTaskId.current = null;
        setMode('break');
        setSecondsRemaining(BREAK_DURATION_SECONDS);
        isCompleting.current = false;
      }
      return;
    }

    setMode('work');
    setSecondsRemaining(FOCUS_DURATION_SECONDS);
    isCompleting.current = false;
  }, [database, mode]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining((currentSeconds) => Math.max(currentSeconds - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && secondsRemaining === 0) {
      void completeCurrentMode();
    }
  }, [completeCurrentMode, isRunning, secondsRemaining]);

  // Zamanlayiciyi baslatir veya surdurur; calisma modu secili aktif gorev ister.
  function handleStart() {
    if (mode === 'work' && !selectedTaskId) {
      return;
    }
    if (mode === 'work' && !workStartedAt.current) {
      workStartedAt.current = new Date().toISOString();
      workTaskId.current = selectedTaskId;
    }
    setIsRunning(true);
  }

  // Mevcut geri sayimi kaybetmeden zamanlayiciyi duraklatir.
  function handlePause() {
    setIsRunning(false);
  }

  // Aktif modun geri sayimini sifirlar ve kaydedilmemis calisma baslangicini temizler.
  function handleReset() {
    setIsRunning(false);
    workStartedAt.current = null;
    workTaskId.current = null;
    setSecondsRemaining(mode === 'work' ? FOCUS_DURATION_SECONDS : BREAK_DURATION_SECONDS);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>STUDYFLOW</Text>
        <Text style={styles.title}>Pomodoro</Text>
        <Text style={styles.subtitle}>Focus deeply, then take a short break.</Text>

        <View style={styles.timerCard}>
          <Text style={styles.modeLabel}>{mode === 'work' ? 'FOCUS SESSION' : 'SHORT BREAK'}</Text>
          <Text style={styles.timerText}>{formatTime(secondsRemaining)}</Text>
          <Text style={styles.timerCaption}>
            {mode === 'work' ? `${FOCUS_DURATION_MINUTES} minute study block` : `${BREAK_DURATION_MINUTES} minute recovery block`}
          </Text>
          <View style={styles.actions}>
            <TimerButton label="Start" onPress={handleStart} disabled={isRunning || (mode === 'work' && !selectedTaskId)} />
            <TimerButton label="Pause" onPress={handlePause} disabled={!isRunning} secondary />
            <TimerButton label="Reset" onPress={handleReset} secondary />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Active task</Text>
        {tasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No active task</Text>
            <Text style={styles.emptyText}>Add a task before starting a focus session.</Text>
          </View>
        ) : (
          tasks.map((task) => {
            const isSelected = task.id === selectedTaskId;
            return (
              <Pressable
                key={task.id}
                style={[styles.taskCard, isSelected ? styles.selectedTaskCard : undefined]}
                onPress={() => {
                  if (!isRunning) {
                    setSelectedTaskId(task.id);
                  }
                }}>
                <View style={[styles.radio, isSelected ? styles.radioSelected : undefined]} />
                <View style={styles.taskCopy}>
                  <Text style={styles.taskCategory}>{task.category_name ?? 'Uncategorized'}</Text>
                  <Text style={styles.taskTitle}>{task.title}</Text>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type TimerButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
};

// Ortak StudyFlow dugme stiliyle tek bir zamanlayici kontrolu cizer.
function TimerButton({ disabled = false, label, onPress, secondary = false }: TimerButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[styles.timerButton, secondary ? styles.secondaryButton : undefined, disabled ? styles.disabledButton : undefined]}>
      <Text style={[styles.timerButtonText, secondary ? styles.secondaryButtonText : undefined]}>{label}</Text>
    </Pressable>
  );
}

// Saniyeleri iki basamakli dakika ve saniye zamanlayicisi olarak bicimlendirir.
function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  // Web icerigini yüzen gezinme cubugunun altinda tutar; mobil bosluklari SafeAreaView yonetir.
  content: { padding: 20, paddingTop: Platform.select({ web: 80, default: 20 }), paddingBottom: 112, gap: 12 },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: -4 },
  subtitle: { color: colors.textMuted, fontSize: 14, marginBottom: 8 },
  timerCard: { alignItems: 'center', backgroundColor: colors.primary, borderRadius: 24, padding: 24 },
  modeLabel: { color: colors.purpleSoft, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  timerText: { color: colors.white, fontSize: 68, fontWeight: '800', letterSpacing: 2, marginTop: 12 },
  timerCaption: { color: colors.purpleSoft, fontSize: 13, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 22 },
  timerButton: { borderRadius: 12, backgroundColor: colors.white, paddingHorizontal: 16, paddingVertical: 11 },
  secondaryButton: { backgroundColor: colors.primaryDark },
  disabledButton: { opacity: 0.45 },
  timerButtonText: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  secondaryButtonText: { color: colors.white },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800', marginTop: 10 },
  emptyCard: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 16 },
  emptyTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  emptyText: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginTop: 5 },
  taskCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 15 },
  selectedTaskCard: { borderColor: colors.primary, backgroundColor: colors.purplePale },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.primary },
  radioSelected: { borderWidth: 5 },
  taskCopy: { flex: 1 },
  taskCategory: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  taskTitle: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 4 },
});
