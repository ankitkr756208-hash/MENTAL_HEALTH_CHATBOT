import mongoose from "mongoose";

const notificationPreferencesSchema = new mongoose.Schema(
  {
    dailyInAppReminder: { type: Boolean, default: true },
    dailyEmailReminder: { type: Boolean, default: false },
    reminderTime: { type: String, default: "09:00" },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    googleId: { type: String, default: "" },
    notificationPreferences: { type: notificationPreferencesSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
