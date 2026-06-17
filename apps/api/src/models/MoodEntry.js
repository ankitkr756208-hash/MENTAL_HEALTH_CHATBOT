import mongoose from "mongoose";

const moodEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    mood: { type: String, enum: ["happy", "sad", "anxious", "calm", "stressed", "angry"], required: true },
    intensity: { type: Number, min: 1, max: 10, required: true },
    note: { type: String, default: "" },
    checkedInAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("MoodEntry", moodEntrySchema);
