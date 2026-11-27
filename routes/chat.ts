import { Router, Request, Response } from 'express';
import { chatWithAssistant } from '../services/geminiService.ts';

export const chatRouter = Router();

// POST /api/chat
chatRouter.post('/chat', async (req: Request, res: Response): Promise<void> => {
  try {
    const { message, history, tripContext } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      res.status(400).json({
        success: false,
        error: 'Please enter a valid message for WanderAI.'
      });
      return;
    }

    const reply = await chatWithAssistant(
      message.trim(),
      Array.isArray(history) ? history : [],
      tripContext || null
    );

    res.json({
      success: true,
      reply: reply
    });
  } catch (error: any) {
    console.error('[WanderAI] Error in /api/chat:', error);
    res.status(500).json({
      success: false,
      error: 'WanderAI travel assistant encountered a brief disruption. Please try asking again.'
    });
  }
});
