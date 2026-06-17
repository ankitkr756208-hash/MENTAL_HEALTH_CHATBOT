import { Router } from "express";
import { z } from "zod";
import User from "../models/User.js";
import { validateBody } from "../middleware/validate.js";
import { comparePassword, hashPassword } from "../utils/password.js";
import { signToken } from "../utils/tokens.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const signupSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

router.post("/signup", validateBody(signupSchema), async (req, res) => {
  const { name, email, password } = req.validatedBody;

  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(409).json({ error: "Email already exists" });
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({ name, email, passwordHash });

  const token = signToken({ userId: user._id.toString() });

  return res.status(201).json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      notificationPreferences: user.notificationPreferences,
    },
  });
});

router.post("/login", validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.validatedBody;

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const match = await comparePassword(password, user.passwordHash);
  if (!match) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = signToken({ userId: user._id.toString() });

  return res.json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      notificationPreferences: user.notificationPreferences,
    },
  });
});

router.get("/me", requireAuth, async (req, res) => {
  return res.json({ user: req.user });
});

router.post("/google", async (req, res) => {
  return res.status(501).json({
    error: "Google OAuth endpoint scaffolded. Integrate passport-google-oauth20 in production.",
  });
});

export default router;
