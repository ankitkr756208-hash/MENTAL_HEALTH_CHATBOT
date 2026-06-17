import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { buildDailyReminder, queueEmailReminder } from "../services/reminder.service.js";

const router = Router();

router.use(requireAuth);

router.get("/daily", async (req, res) => {
  const reminder = buildDailyReminder(req.user);
  return res.json({ reminder });
});

router.post("/daily/email", async (req, res) => {
  const reminder = buildDailyReminder(req.user);
  const queueResult = queueEmailReminder(req.user, reminder);
  return res.json({ queueResult, reminder });
});

export default router;
