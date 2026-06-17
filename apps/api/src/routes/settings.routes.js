import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import User from "../models/User.js";
import { comparePassword, hashPassword } from "../utils/password.js";

const router = Router();

const profileSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(8).max(100),
  newPassword: z.string().min(8).max(100),
});

const preferencesSchema = z.object({
  dailyInAppReminder: z.boolean(),
  dailyEmailReminder: z.boolean(),
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
});

router.use(requireAuth);

router.patch("/profile", validateBody(profileSchema), async (req, res) => {
  const existingEmail = await User.findOne({
    email: req.validatedBody.email,
    _id: { $ne: req.user._id },
  });

  if (existingEmail) {
    return res.status(409).json({ error: "Email already in use" });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: req.validatedBody },
    { new: true }
  ).select("-passwordHash");

  return res.json({ user });
});

router.patch("/password", validateBody(passwordSchema), async (req, res) => {
  const user = await User.findById(req.user._id);

  const match = await comparePassword(req.validatedBody.currentPassword, user.passwordHash);
  if (!match) {
    return res.status(400).json({ error: "Current password is incorrect" });
  }

  user.passwordHash = await hashPassword(req.validatedBody.newPassword);
  await user.save();

  return res.json({ message: "Password updated successfully" });
});

router.patch("/preferences", validateBody(preferencesSchema), async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { notificationPreferences: req.validatedBody } },
    { new: true }
  ).select("-passwordHash");

  return res.json({ user });
});

export default router;
