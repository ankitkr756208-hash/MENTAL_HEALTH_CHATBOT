export function buildDailyReminder(user) {
  const reminderTime = user?.notificationPreferences?.reminderTime || "09:00";
  const [hours, minutes] = reminderTime.split(":").map(Number);

  const now = new Date();
  const nextReminder = new Date(now);
  nextReminder.setHours(hours, minutes, 0, 0);

  if (nextReminder <= now) {
    nextReminder.setDate(nextReminder.getDate() + 1);
  }

  return {
    title: "MindCare Daily Check-In",
    message: "Take 2 minutes to check in with your feelings and breathe intentionally.",
    nextReminderAt: nextReminder,
    emailEnabled: Boolean(user?.notificationPreferences?.dailyEmailReminder),
    inAppEnabled: Boolean(user?.notificationPreferences?.dailyInAppReminder),
  };
}

export function queueEmailReminder(user, reminderPayload) {
  if (!reminderPayload.emailEnabled) {
    return { queued: false, reason: "Email reminders disabled" };
  }

  return {
    queued: true,
    reason: "Stub implementation: plug in SendGrid/Resend here in production",
    to: user.email,
  };
}
