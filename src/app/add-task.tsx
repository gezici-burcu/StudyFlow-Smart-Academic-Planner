import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { scheduleTaskDeadlineNotification } from '@/services/notificationService';
import { addTask, getOrCreateCategory } from '@/services/taskService';
import { colors } from '@/theme/colors';

// Add Task formu: SQLite'a kaydetmeden once gorev ayrintilarini toplar.
export default function AddTaskScreen() {
  const database = useSQLiteContext();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [deadline, setDeadline] = useState('');
  const [importance, setImportance] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Zorunlu basligi dogrular, gorevi/kategoriyi SQLite'a kaydeder ve Tasks'a doner.
  async function handleSave() {
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      // Kayit akisi: kategori olusturur veya kullanir, gorevi ekler ve mumkunse hatirlatici planlar.
      const categoryId = await getOrCreateCategory(database, category, colors.primary);
      const taskTitle = title.trim();
      const taskDeadline = deadline.trim() || null;
      const taskId = await addTask(database, {
        title: taskTitle,
        categoryId,
        deadline: taskDeadline,
        importance: parseNumber(importance),
        difficulty: parseNumber(difficulty),
        estimatedTime: parseNumber(estimatedTime),
      });
      const notificationResult = await scheduleTaskDeadlineNotification({
        id: taskId,
        title: taskTitle,
        deadline: taskDeadline,
      });

      if (!notificationResult.granted && notificationResult.message) {
        Alert.alert('Reminder not scheduled', notificationResult.message);
      }

      router.back();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>STUDYFLOW</Text>
        <Text style={styles.title}>Add Task</Text>
        <Text style={styles.subtitle}>Create a focused task for your study queue.</Text>

        <View style={styles.formCard}>
          <TaskInput label="Title" value={title} onChangeText={setTitle} placeholder="Complete calculus problem set" />
          <TaskInput label="Category" value={category} onChangeText={setCategory} placeholder="Mathematics" />
          <TaskInput label="Deadline" value={deadline} onChangeText={setDeadline} placeholder="2026-06-05 18:00" />
          <TaskInput label="Importance" value={importance} onChangeText={setImportance} placeholder="1-5" numeric />
          <TaskInput label="Difficulty" value={difficulty} onChangeText={setDifficulty} placeholder="1-5" numeric />
          <TaskInput label="Estimated time" value={estimatedTime} onChangeText={setEstimatedTime} placeholder="Minutes" numeric />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <View style={styles.actions}>
            <Pressable style={styles.cancelButton} onPress={() => router.back()}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
            <Pressable style={styles.saveButton} disabled={isSaving} onPress={() => void handleSave()}>
              <Text style={styles.saveButtonText}>{isSaving ? 'Saving...' : 'Save Task'}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type TaskInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  numeric?: boolean;
};

// Tutarlı stillenmis tek bir gorev formu girdisi cizer.
function TaskInput({ label, numeric = false, onChangeText, placeholder, value }: TaskInputProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType={numeric ? 'number-pad' : 'default'}
      />
    </View>
  );
}

// Istege bagli sayisal metin alanlarini SQLite uyumlu degerlere cevirir.
function parseNumber(value: string): number {
  const parsedValue = Number.parseInt(value, 10);
  return Number.isNaN(parsedValue) ? 0 : parsedValue;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingTop: Platform.select({ web: 80, default: 20 }), paddingBottom: 40, gap: 8 },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  subtitle: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginBottom: 10 },
  formCard: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 14 },
  field: { gap: 6 },
  label: { color: colors.text, fontSize: 12, fontWeight: '800' },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, color: colors.text, fontSize: 14, paddingHorizontal: 12, paddingVertical: 11 },
  errorText: { color: colors.danger, fontSize: 12, fontWeight: '700' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 4 },
  cancelButton: { borderRadius: 12, backgroundColor: colors.purplePale, paddingHorizontal: 14, paddingVertical: 11 },
  cancelButtonText: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  saveButton: { borderRadius: 12, backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 11 },
  saveButtonText: { color: colors.white, fontSize: 12, fontWeight: '800' },
});
