const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent';

// Service responsible for calling Gemini without exposing API keys in source code.
export const MISSING_GEMINI_API_KEY_MESSAGE =
  'Gemini API key bulunamad\u0131. .env dosyas\u0131na EXPO_PUBLIC_GEMINI_API_KEY ekleyin.';
export const GEMINI_REQUEST_ERROR_MESSAGE =
  'AI recommendation olu\u015fturulamad\u0131. \u0130nternet ba\u011flant\u0131n\u0131z\u0131 ve Gemini API ayarlar\u0131n\u0131 kontrol edin.';

type GeminiResponse = {
  candidates?: {
    content?: {
      parts?: {
        text?: string;
      }[];
    };
  }[];
};

// Main export: requests one concise study recommendation from the Gemini REST API.
export async function generateAIRecommendation(prompt: string): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(MISSING_GEMINI_API_KEY_MESSAGE);
  }

  try {
    const response = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API responded with ${response.status}`);
    }

    const data = await response.json() as GeminiResponse;
    const recommendation = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text)
      .filter(Boolean)
      .join('\n')
      .trim();

    if (!recommendation) {
      throw new Error('Gemini API returned an empty recommendation');
    }

    return recommendation;
  } catch (error) {
    if (error instanceof Error && error.message === MISSING_GEMINI_API_KEY_MESSAGE) {
      throw error;
    }

    throw new Error(GEMINI_REQUEST_ERROR_MESSAGE);
  }
}
