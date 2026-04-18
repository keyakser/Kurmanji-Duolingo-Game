import { GoogleGenAI, Type } from '@google/genai';

async function test() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('GEMINI_API_KEY is missing');
    return;
  }

  const ai = new GoogleGenAI({ apiKey });
  const topic = 'Basic Greetings';
  const level = 'A1';

  const prompt = `
    You are a Kurdish (Kurmanji) language teacher. Generate a lesson with 5 exercises for the topic: "${topic}".
    The CEFR Level is: ${level}.
    Always use Latin script for Kurmanji Kurdish.
    
    Generate a mix of these exercise types:
    1. fill_blank: A Kurdish sentence with one missing word. Provide 4 options (1 correct, 3 distractors), the correct answer, an English translation, and a brief grammar note.
    2. word_meaning: A Kurdish word and 4 English meanings (1 correct, 3 distractors), or vice versa.
    3. translate: An English sentence to translate to Kurdish, or vice versa. Provide the sentence and the correct translation.
    
    Return ONLY a JSON array of 5 exercise objects.
  `;

  try {
    console.log('Generating content...');
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.STRING },
              translation: { type: Type.STRING },
              grammarNote: { type: Type.STRING }
            },
            required: ["type", "question", "correctAnswer"]
          }
        }
      }
    });

    console.log('Response received:');
    console.log(response.text);
  } catch (error) {
    console.error('Error:', error);
  }
}

test();
