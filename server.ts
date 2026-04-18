import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import Database from 'better-sqlite3';

const app = express();
const PORT = 3000;
app.use(express.json());

// Initialize SQLite database
const db = new Database('kurdish_app.db');

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    total_xp INTEGER DEFAULT 0,
    current_streak INTEGER DEFAULT 0,
    hearts INTEGER DEFAULT 5,
    gems INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS user_progress (
    user_id INTEGER,
    unit_id INTEGER,
    lesson_id INTEGER,
    completed BOOLEAN DEFAULT 0,
    PRIMARY KEY (user_id, unit_id, lesson_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Seed a default user if none exists
const defaultUser = db.prepare('SELECT * FROM users WHERE id = 1').get();
if (!defaultUser) {
  db.prepare('INSERT INTO users (username) VALUES (?)').run('learner_1');
}

// API Routes

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    hasApiKey: !!process.env.GEMINI_API_KEY,
    nodeEnv: process.env.NODE_ENV
  });
});

// Get user profile
app.get('/api/user', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = 1').get();
  res.json({
    ...user,
    debug: {
      hasKey: !!process.env.GEMINI_API_KEY,
      keyPrefix: process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.substring(0, 4) : 'none',
      nodeEnv: process.env.NODE_ENV,
      version: 'v2'
    }
  });
});

// Update user stats (XP, hearts, etc.)
app.post('/api/user/update', (req, res) => {
  const { xp_gain, hearts_change } = req.body;
  
  db.prepare(`
    UPDATE users 
    SET total_xp = total_xp + ?, 
        hearts = MAX(0, hearts + ?)
    WHERE id = 1
  `).run(xp_gain || 0, hearts_change || 0);
  
  const updatedUser = db.prepare('SELECT * FROM users WHERE id = 1').get();
  res.json(updatedUser);
});

// Get leaderboard
app.get('/api/leaderboard', (req, res) => {
  const leaderboard = db.prepare('SELECT username, total_xp, current_streak FROM users ORDER BY total_xp DESC LIMIT 30').all();
  res.json(leaderboard);
});

// Generate lesson via Gemini
app.post('/api/lessons/generate', async (req, res) => {
  const { topic, level } = req.body;
  
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing in environment');
    }
    const ai = new GoogleGenAI({ apiKey });
    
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
              type: { type: Type.STRING, description: "Type of exercise: 'fill_blank', 'word_meaning', or 'translate'" },
              question: { type: Type.STRING, description: "The question or sentence to translate/fill" },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Array of 4 options (for fill_blank and word_meaning)"
              },
              correctAnswer: { type: Type.STRING, description: "The correct answer" },
              translation: { type: Type.STRING, description: "English translation of the sentence/word" },
              grammarNote: { type: Type.STRING, description: "Brief grammar note (optional)" }
            },
            required: ["type", "question", "correctAnswer"]
          }
        }
      }
    });

    if (!response.text) {
      throw new Error('Gemini returned empty response');
    }

    const exercises = JSON.parse(response.text);
    res.json(exercises);
  } catch (error: any) {
    console.error('Error generating lesson:', error);
    res.status(500).json({ 
      error: 'Failed to generate lesson', 
      msg: error.message || 'no message',
      err: String(error)
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
