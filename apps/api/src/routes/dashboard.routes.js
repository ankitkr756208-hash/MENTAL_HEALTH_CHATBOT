import { Router } from "express";
import { startOfDay, subDays } from "date-fns";
import { requireAuth } from "../middleware/auth.js";
import Conversation from "../models/Conversation.js";
import MoodEntry from "../models/MoodEntry.js";

const router = Router();

function groupConversationsByDate(conversations) {
  return conversations.reduce((acc, conversation) => {
    const key = startOfDay(conversation.lastActivityAt).toISOString().slice(0, 10);
    if (!acc[key]) acc[key] = [];
    acc[key].push(conversation);
    return acc;
  }, {});
}

router.get("/summary", requireAuth, async (req, res) => {
  const [conversations, recentMoods] = await Promise.all([
    Conversation.find({ userId: req.user._id }).sort({ lastActivityAt: -1 }).limit(100),
    MoodEntry.find({ userId: req.user._id, checkedInAt: { $gte: subDays(new Date(), 30) } }).sort({ checkedInAt: 1 }),
  ]);

  const groupedHistory = groupConversationsByDate(conversations);

  const moodTrend = recentMoods.map((mood) => ({
    date: mood.checkedInAt.toISOString().slice(0, 10),
    mood: mood.mood,
    intensity: mood.intensity,
  }));

  return res.json({
    metrics: {
      totalConversations: conversations.length,
      totalMoodCheckIns: recentMoods.length,
    },
    groupedHistory,
    moodTrend,
  });
});

export default router;
