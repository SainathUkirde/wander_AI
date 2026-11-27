import { Router } from 'express';
import { chatWithAssistant } from '../services/geminiService.js';

export const chatRouter = Router();

chatRouter.post('/chat', async (req, res) => {
  try {
    const { message, history, tripContext } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid message for WanderAI.'
      });
    }

    const reply = await chatWithAssistant(
      message.trim(),
      Array.isArray(history) ? history : [],
      tripContext || null
    );

    return res.json({
      success: true,
      reply: reply
    });
  } catch (error) {
    console.error('[WanderAI] Error in /api/chat:', error);
    return res.status(500).json({
      success: false,
      error: 'WanderAI travel assistant encountered a brief disruption. Please try asking again.'
    });
  }
});
