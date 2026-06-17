import { format } from "date-fns";
import { motion } from "framer-motion";

export default function ChatWindow({ messages, typing }) {
  return (
    <div className="card flex h-[70vh] flex-col overflow-hidden">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <motion.div
            key={`${message.createdAt}-${index}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
              message.role === "user"
                ? "ml-auto bg-brand-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            }`}
          >
            <p className="whitespace-pre-wrap">{message.content}</p>
            <p className="mt-2 text-[11px] opacity-70">
              {format(new Date(message.createdAt || Date.now()), "hh:mm a")}
            </p>
          </motion.div>
        ))}

        {typing && (
          <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-brand-500" />
            MindCare is typing...
          </div>
        )}
      </div>
    </div>
  );
}
