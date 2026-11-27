import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { tripRouter } from './routes/trip.ts';
import { chatRouter } from './routes/chat.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  // JSON request body parser
  app.use(express.json({ limit: '5mb' }));

  // Request logger for debugging & presentation
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      console.log(`[WanderAI API] ${req.method} ${req.path}`);
    }
    next();
  });

  // Serve static assets from public (videos, images, styles)
  app.use(express.static(path.join(__dirname, 'public')));

  // REST API Routes
  app.use('/api', tripRouter);
  app.use('/api', chatRouter);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'online',
      service: 'WanderAI – Smart AI Trip Planner',
      hasApiKey: !!process.env.GEMINI_API_KEY,
      timestamp: new Date().toISOString()
    });
  });

  // Vite middleware in development mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production: serve built static files from dist
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`✈️  WanderAI Server is running at http://0.0.0.0:${PORT}`);
    console.log(`🌟 Gemini AI Integration: ${process.env.GEMINI_API_KEY ? 'Active (API Key detected)' : 'Dynamic Smart Fallback mode'}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start WanderAI server:', err);
  process.exit(1);
});
