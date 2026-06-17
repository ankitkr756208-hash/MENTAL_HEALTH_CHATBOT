import { Router } from "express";
import { z } from "zod";
import MoodEntry from "../models/MoodEntry.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";

const router = Router();

const moodSchema = z.object({
  mood: z.enum(["happy", "sad", "anxious", "calm", "stressed", "angry"]),
  intensity: z.number().int().min(1).max(10),
  note: z.string().max(400).optional().default(""),
});

router.use(requireAuth);

router.post("/check-in", validateBody(moodSchema), async (req, res) => {
  const moodEntry = await MoodEntry.create({
    userId: req.user._id,
    mood: req.validatedBody.mood,
    intensity: req.validatedBody.intensity,
    note: req.validatedBody.note,
  });

  return res.status(201).json({ moodEntry });
});

router.get("/history", async (req, res) => {
  const moodHistory = await MoodEntry.find({ userId: req.user._id }).sort({ checkedInAt: -1 }).limit(120);
  return res.json({ moodHistory });
});

export default router;
