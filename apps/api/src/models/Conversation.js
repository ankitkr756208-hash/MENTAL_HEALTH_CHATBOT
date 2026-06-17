import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "assistant", "system"], required: true },
    content: { type: String, required: true },
    sentimentScore: { type: Number, default: 0 },
    sentimentLabel: { type: String, default: "neutral" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const conversationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, default: "New Check-In" },
    messages: { type: [messageSchema], default: [] },
    memorySummary: { type: String, default: "" },
    lastActivityAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("Conversation", conversationSchema);
