import { Router } from "express";
import { z } from "zod";
import Conversation from "../models/Conversation.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";

const router = Router();

const renameSchema = z.object({
  title: z.string().min(2).max(100),
});

router.use(requireAuth);

router.get("/", async (req, res) => {
  const conversations = await Conversation.find({ userId: req.user._id })
    .sort({ lastActivityAt: -1 })
    .select("title lastActivityAt createdAt messages");

  return res.json({ conversations });
});

router.post("/", async (req, res) => {
  const conversation = await Conversation.create({ userId: req.user._id, title: "New Check-In" });
  return res.status(201).json({ conversation });
});

router.get("/:id", async (req, res) => {
  const conversation = await Conversation.findOne({ _id: req.params.id, userId: req.user._id });
  if (!conversation) return res.status(404).json({ error: "Conversation not found" });
  return res.json({ conversation });
});

router.patch("/:id", validateBody(renameSchema), async (req, res) => {
  const conversation = await Conversation.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: { title: req.validatedBody.title } },
    { new: true }
  );

  if (!conversation) return res.status(404).json({ error: "Conversation not found" });
  return res.json({ conversation });
});

router.delete("/:id", async (req, res) => {
  const deleted = await Conversation.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!deleted) return res.status(404).json({ error: "Conversation not found" });
  return res.status(204).send();
});

export default router;
