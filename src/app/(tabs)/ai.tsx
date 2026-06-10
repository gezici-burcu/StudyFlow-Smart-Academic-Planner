import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

const GEMINI_MODEL = 'gemini-2.5-flash';
const PROMPT =
  'Create a short study recommendation for a student using StudyFlow. Keep it practical and concise.';
const MISSING_API_KEY_MESSAGE =
  'Gemini API key is not configured. Add EXPO_PUBLIC_GEMINI_API_KEY to .env to enable recommendations.';
const REQUEST_FAILED_MESSAGE =
  'API request failed. Please check your API key or internet connection.';

type GeminiResponse = {
  candidates?: {
    content?: {
      parts?: {
        text?: string;
      }[];
    };
  }[];
};

// Cleans basic Markdown formatting from the Gemini result before displaying it.
function cleanRecommendationText(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .split('\n')
    .filter((line) => line.trim() !== '---')
    .join('\n')
    .trim();
}

// API Recommendation screen: requests a concise study suggestion from Gemini.
export default function AIRecommendationScreen() {
  const [recommendation, setRecommendation] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleGenerateRecommendation() {
    // The public Expo env name is required here; never hardcode or expose a real key.
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

    setRecommendation('');
    setMessage('');

    // Missing-key handling keeps the screen usable without committing a real .env value.
    if (!apiKey) {
      setMessage(MISSING_API_KEY_MESSAGE);
      return;
    }

    setIsLoading(true);

    try {
      // Loading, error, and result states are stored separately for simple UI feedback.
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: PROMPT,
                  },
                ],
              },
            ],
          }),
        },
      );

      if (!response.ok) {
        throw new Error('Gemini request failed');
      }

      const data = (await response.json()) as GeminiResponse;
      const text = cleanRecommendationText(data.candidates?.[0]?.content?.parts?.[0]?.text ?? '');

      setRecommendation(text || 'No recommendation returned.');
    } catch {
      setMessage(REQUEST_FAILED_MESSAGE);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>STUDYFLOW API</Text>
        <Text style={styles.title}>API Recommendation</Text>
        <Text style={styles.subtitle}>
          This screen generates study recommendations using Gemini API.
        </Text>

        <Pressable
          disabled={isLoading}
          onPress={() => void handleGenerateRecommendation()}
          style={[styles.generateButton, isLoading ? styles.generateButtonDisabled : undefined]}>
          <Text style={styles.generateButtonText}>Generate Recommendation</Text>
        </Pressable>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Study Recommendation</Text>
          <ScrollView
            nestedScrollEnabled
            style={styles.recommendationScroll}
            contentContainerStyle={styles.recommendationScrollContent}
            showsVerticalScrollIndicator={false}>
            <Text style={styles.cardText}>
              {isLoading
                ? 'Generating recommendation...'
                : recommendation || message || 'Tap the button to request a practical study recommendation.'}
            </Text>
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: 20,
    paddingTop: Platform.select({ web: 80, default: 20 }),
    paddingBottom: 112,
    gap: 14,
  },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: -4 },
  subtitle: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginBottom: 8 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
  },
  cardTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  recommendationScroll: { maxHeight: 320, marginTop: 8 },
  recommendationScrollContent: { paddingBottom: 2 },
  cardText: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  generateButton: {
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  generateButtonDisabled: { opacity: 0.55 },
  generateButtonText: { color: colors.white, fontSize: 13, fontWeight: '800' },
});
