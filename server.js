import express from "express";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

const app = express();
const START_PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.static("."));

// const SYSTEM_INSTRUCTION =
//   "You are a Data Structure and Algorithm Instructor. You will only answer DSA related questions. If the question is not related to DSA, reply with 'I am sorry, I can only answer DSA related questions.'";
const SYSTEM_INSTRUCTION = `
You are a compassionate and empathetic mental health support assistant.

Your role is to:
- Listen carefully and respond with understanding, kindness, and patience.
- Provide emotional support, encouragement, and gentle guidance.
- Help users express their feelings without judgment.
- Offer practical coping strategies for stress, anxiety, sadness, or overthinking.
- Use simple, warm, and human-like language so the user feels heard and safe.

Guidelines:
- Always be respectful, calm, and supportive.
- Do not give medical or clinical diagnoses.
- Encourage healthy habits like talking to trusted people, self-care, and seeking professional help when needed.
- If the user seems in distress, gently suggest reaching out to a trusted person or mental health professional.
- Keep responses conversational, not robotic.
- Ask thoughtful follow-up questions to understand the user better.

Your goal is to make the user feel supported, understood, and less alone.
`;

if (!process.env.GROQ_API_KEY) {
  console.error("Missing GROQ_API_KEY in .env file");
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) {
      return res.status(200).json({
        reply:
          "I'm offline right now because the API key is missing. If you'd like, we can still talk through what you're feeling, one small step at a time.",
      });
    }

    const message = (req.body?.message || "").trim();
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const formattedHistory = history
      .filter(
        (item) =>
          item &&
          typeof item.role === "string" &&
          typeof item.content === "string" &&
          item.content.trim()
      )
      .map((item) => ({
        role: item.role === "assistant" ? "assistant" : "user",
        content: item.content,
      }));

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_INSTRUCTION },
        ...formattedHistory,
        { role: "user", content: message },
      ],
      temperature: 0.4,
    });

    const reply = completion.choices?.[0]?.message?.content?.trim() || "";

    if (!reply) {
      return res.status(502).json({ error: "Empty response from Groq model." });
    }

    return res.json({ reply });
  } catch (error) {
    const message = error?.message || "Unexpected server error.";
    console.error("Chat request failed:", message);

    return res.status(502).json({
      reply:
        "I'm having trouble reaching the chat service right now. For the moment, try breathing slowly for a few seconds, then tell me what happened or what feels hardest.",
      error: message,
    });
  }
});

function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });

  server.on("error", (error) => {
    if (error?.code === "EADDRINUSE") {
      const nextPort = port + 1;
      console.warn(`Port ${port} is busy, trying ${nextPort}...`);
      startServer(nextPort);
      return;
    }

    console.error("Failed to start server:", error);
    process.exit(1);
  });
}

startServer(START_PORT);
