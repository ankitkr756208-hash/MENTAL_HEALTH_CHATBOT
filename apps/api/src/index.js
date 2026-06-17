import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { connectDatabase } from "./config/db.js";
import { assertCriticalEnv, env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import conversationRoutes from "./routes/conversation.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import moodRoutes from "./routes/mood.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import reminderRoutes from "./routes/reminder.routes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { authLimiter, globalLimiter } from "./middleware/rateLimiters.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: false,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use(globalLimiter);

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "mindcare-api" });
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/moods", moodRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reminders", reminderRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function bootstrap() {
  try {
    assertCriticalEnv();
    await connectDatabase(env.mongoUri);

    app.listen(env.port, () => {
      console.log(`MindCare API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start API", error);
    process.exit(1);
  }
}

bootstrap();
