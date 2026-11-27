import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { tripRouter } from './routes/trip.js';
import { chatRouter } from './routes/chat.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '5mb' }));

app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    console.log(`[WanderAI API] ${req.method} ${req.path}`);
  }
  next();
});

// Static public directory serving
app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api', tripRouter);
app.use('/api', chatRouter);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'WanderAI – Smart AI Trip Planner',
    hasApiKey: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// Serve frontend SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`✈️  WanderAI College Mini Project Server running at http://localhost:${PORT}`);
  console.log(`🌟 Gemini AI Integration: ${process.env.GEMINI_API_KEY ? 'Active' : 'Dynamic Fallback'}`);
});
