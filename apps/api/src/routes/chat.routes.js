import { Router } from "express";
import { z } from "zod";
import Conversation from "../models/Conversation.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { analyzeSentiment } from "../services/sentiment.service.js";
import { chatLimiter } from "../middleware/rateLimiters.js";
import { streamAssistantReply, summarizeConversation } from "../services/ai.service.js";

const router = Router();

const chatSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1).max(4000),
});

router.post("/stream", requireAuth, chatLimiter, validateBody(chatSchema), async (req, res) => {
  const { conversationId, message } = req.validatedBody;

  let conversation = null;

  if (conversationId) {
    conversation = await Conversation.findOne({ _id: conversationId, userId: req.user._id });
  }

  if (!conversation) {
    conversation = await Conversation.create({
      userId: req.user._id,
      title: message.slice(0, 48),
      messages: [],
    });
  }

  const sentiment = analyzeSentiment(message);

  conversation.messages.push({
    role: "user",
    content: message,
    sentimentScore: sentiment.score,
    sentimentLabel: sentiment.label,
  });

  conversation.lastActivityAt = new Date();

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let assistantReply = "";

  try {
    assistantReply = await streamAssistantReply({
      res,
      memorySummary: conversation.memorySummary,
      messages: conversation.messages,
      userMessage: message,
      sentimentLabel: sentiment.label,
    });
  } catch (error) {
    res.write(`data: ${JSON.stringify({ token: "I'm here with you. Let's pause and breathe for a moment." })}\n\n`);
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    assistantReply = "I'm here with you. Let's pause and breathe for a moment.";
  }

  conversation.messages.push({
    role: "assistant",
    content: assistantReply,
    sentimentScore: 0,
    sentimentLabel: "neutral",
  });

  conversation.memorySummary = summarizeConversation(conversation.messages);
  conversation.lastActivityAt = new Date();
  await conversation.save();

  res.write(`data: ${JSON.stringify({ conversationId: conversation._id.toString() })}\n\n`);
  res.end();
});

export default router;
