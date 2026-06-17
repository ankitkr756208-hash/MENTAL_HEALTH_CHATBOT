import Groq from "groq-sdk";
import { env } from "../config/env.js";

const SYSTEM_PROMPT = `You are MindCare AI, a warm and supportive mental wellness companion.
- Be empathetic and practical.
- Never provide medical diagnosis.
- Encourage healthy coping and professional help for crisis.
- Keep responses concise but caring.
- Use context from prior conversation when useful.`;

const groq = env.groqApiKey
  ? new Groq({ apiKey: env.groqApiKey })
  : null;

function buildMessages(memorySummary, messages, incomingMessage) {
  const history = messages.slice(-12).map((message) => ({
    role: message.role === "assistant" ? "assistant" : "user",
    content: message.content,
  }));

  const memory = memorySummary
    ? [{ role: "system", content: `Conversation memory: ${memorySummary}` }]
    : [];

  return [
    { role: "system", content: SYSTEM_PROMPT },
    ...memory,
    ...history,
    { role: "user", content: incomingMessage },
  ];
}

function fallbackReply(userMessage, sentimentLabel) {
  const emotionPrefix =
    sentimentLabel === "negative"
      ? "I hear that this feels heavy right now."
      : sentimentLabel === "positive"
        ? "I'm glad you shared this."
        : "Thank you for sharing this.";

  return `${emotionPrefix} Let's take one small step: tell me what happened, what you're feeling in your body, and what support would help you most right now.`;
}

export async function streamAssistantReply({ res, memorySummary, messages, userMessage, sentimentLabel }) {
  const llmMessages = buildMessages(memorySummary, messages, userMessage);

  if (!groq) {
    const reply = fallbackReply(userMessage, sentimentLabel);
    const chunks = reply.match(/.{1,30}/g) || [reply];

    for (const token of chunks) {
      res.write(`data: ${JSON.stringify({ token })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    return reply;
  }

  const stream = await groq.chat.completions.create({
    model: env.groqModel,
    messages: llmMessages,
    temperature: 0.5,
    stream: true,
  });

  let fullReply = "";

  for await (const chunk of stream) {
    const token = chunk.choices?.[0]?.delta?.content || "";

    if (!token) continue;

    fullReply += token;
    res.write(`data: ${JSON.stringify({ token })}\n\n`);
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  return fullReply.trim();
}

export function summarizeConversation(messages) {
  if (!messages.length) return "";

  const lastUserMessages = messages
    .filter((message) => message.role === "user")
    .slice(-3)
    .map((message) => message.content)
    .join(" | ");

  return lastUserMessages.slice(0, 300);
}
