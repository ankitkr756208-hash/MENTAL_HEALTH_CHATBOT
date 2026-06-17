import { format } from "date-fns";

export default function ConversationList({ conversations, activeId, onSelect, onCreate, onRename, onDelete }) {
  return (
    <div className="card h-full p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Conversations</h2>
        <button className="btn-primary" type="button" onClick={onCreate}>
          New
        </button>
      </div>

      <div className="space-y-2 overflow-y-auto pr-1">
        {conversations.map((conversation) => (
          <div
            key={conversation._id}
            className={`rounded-xl border p-3 ${
              activeId === conversation._id
                ? "border-brand-500 bg-brand-50 dark:border-brand-600 dark:bg-brand-950/40"
                : "border-slate-200 dark:border-slate-700"
            }`}
          >
            <button className="w-full text-left" type="button" onClick={() => onSelect(conversation._id)}>
              <p className="truncate text-sm font-medium">{conversation.title}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {format(new Date(conversation.lastActivityAt), "dd MMM, hh:mm a")}
              </p>
            </button>

            <div className="mt-3 flex gap-2">
              <button className="btn-secondary w-full" type="button" onClick={() => onRename(conversation)}>
                Rename
              </button>
              <button className="btn-secondary w-full" type="button" onClick={() => onDelete(conversation._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
