import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/layout/AppShell";
import ConversationList from "../components/chat/ConversationList";
import ChatWindow from "../components/chat/ChatWindow";
import ChatComposer from "../components/chat/ChatComposer";
import { apiRequest, createStreamUrl } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function ChatPage() {
  const { token } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [sending, setSending] = useState(false);

  async function refreshConversations(selectLatest = false) {
    const result = await apiRequest("/conversations", { token });
    setConversations(result.conversations);

    if (selectLatest && result.conversations.length) {
      setActiveId(result.conversations[0]._id);
    }
  }

  useEffect(() => {
    refreshConversations(true);
  }, [token]);

  useEffect(() => {
    async function loadConversation() {
      if (!activeId) {
        setMessages([]);
        return;
      }

      const result = await apiRequest(`/conversations/${activeId}`, { token });
      setMessages(result.conversation.messages || []);
    }

    loadConversation();
  }, [activeId, token]);

  const activeConversation = useMemo(
    () => conversations.find((item) => item._id === activeId) || null,
    [conversations, activeId]
  );

  async function handleCreateConversation() {
    const result = await apiRequest("/conversations", { method: "POST", token });
    await refreshConversations();
    setActiveId(result.conversation._id);
  }

  async function handleRename(conversation) {
    const title = window.prompt("Rename conversation", conversation.title);
    if (!title?.trim()) return;

    await apiRequest(`/conversations/${conversation._id}`, {
      method: "PATCH",
      token,
      body: { title: title.trim() },
    });

    await refreshConversations();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this conversation?")) return;

    await apiRequest(`/conversations/${id}`, { method: "DELETE", token });
    await refreshConversations(true);
  }

  async function handleSend(message) {
    setSending(true);
    setTyping(true);

    const localUserMessage = {
      role: "user",
      content: message,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, localUserMessage]);

    let conversationId = activeId;
    let aiText = "";

    setMessages((prev) => [...prev, { role: "assistant", content: "", createdAt: new Date().toISOString() }]);

    try {
      const response = await fetch(createStreamUrl("/chat/stream"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          conversationId: conversationId || undefined,
          message,
        }),
      });

      if (!response.body || !response.ok) {
        throw new Error("Unable to start stream");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = JSON.parse(line.slice(6));

          if (payload.token) {
            aiText += payload.token;
            setMessages((prev) => {
              const copy = [...prev];
              const idx = copy.length - 1;
              if (idx >= 0 && copy[idx].role === "assistant") {
                copy[idx] = { ...copy[idx], content: aiText };
              }
              return copy;
            });
          }

          if (payload.conversationId) {
            conversationId = payload.conversationId;
          }
        }
      }

      if (conversationId && conversationId !== activeId) {
        setActiveId(conversationId);
      }

      await refreshConversations();
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "system",
          content: error.message,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setTyping(false);
      setSending(false);
    }
  }

  return (
    <AppShell>
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <ConversationList
          conversations={conversations}
          activeId={activeId}
          onSelect={setActiveId}
          onCreate={handleCreateConversation}
          onRename={handleRename}
          onDelete={handleDelete}
        />

        <div>
          <div className="mb-3 px-1 text-sm text-slate-500 dark:text-slate-400">
            {activeConversation ? `Active: ${activeConversation.title}` : "Create a conversation to begin"}
          </div>
          <ChatWindow messages={messages} typing={typing} />
          <ChatComposer onSend={handleSend} disabled={sending} />
        </div>
      </div>
    </AppShell>
  );
}
