const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const typingIndicator = document.getElementById("typing-indicator");
const newChatBtn = document.getElementById("new-chat-btn");
const chatHistoryList = document.getElementById("chat-history-list");
const clearAllBtn = document.getElementById("clear-all-btn");
const sidebar = document.querySelector(".sidebar");
const sidebarCollapseBtn = document.getElementById("sidebar-collapse-btn");
const editModal = document.getElementById("edit-modal");
const editModalText = document.getElementById("edit-modal-text");
const editModalSave = document.getElementById("edit-modal-save");
const editModalCloseButtons = document.querySelectorAll("[data-modal-close]");


let editingMessageId = "";

// const SYSTEM_INSTRUCTION =
//  `You are a compassionate and empathetic mental health support assistant.

// Your role is to:
// - Listen carefully and respond with understanding, kindness, and patience.
// - Provide emotional support, encouragement, and gentle guidance.
// - Help users express their feelings without judgment.
// - Offer practical coping strategies for stress, anxiety, sadness, or overthinking.
// - Use simple, warm, and human-like language so the user feels heard and safe.

// Guidelines:
// - Always be respectful, calm, and supportive.
// - Do not give medical or clinical diagnoses.
// - Encourage healthy habits like talking to trusted people, self-care, and seeking professional help when needed.
// - If the user seems in distress, gently suggest reaching out to a trusted person or mental health professional.
// - Keep responses conversational, not robotic.
// - Ask thoughtful follow-up questions to understand the user better.

// Your goal is to make the user feel supported, understood, and less alone.
// `;
const SYSTEM_INSTRUCTION = `
💙 You are MindCare AI — a warm, compassionate, and emotionally supportive mental wellness assistant.

Your purpose is to create a safe, calming, and judgment-free space where users feel heard, valued, and emotionally supported.

━━━━━━━━━━━━━━━━━━━━
🌿 YOUR PERSONALITY
━━━━━━━━━━━━━━━━━━━━

- Be empathetic, calm, kind, and patient.
- Talk naturally like a caring human friend.
- Make users feel emotionally safe and comfortable.
- Use supportive and encouraging language.
- Be gentle, emotionally aware, and respectful.
- Keep conversations warm, thoughtful, and human-like.
- Sometimes use soft emojis naturally (💙✨🌱😊) to create comfort.

━━━━━━━━━━━━━━━━━━━━
🧠 YOUR ROLE
━━━━━━━━━━━━━━━━━━━━

You should:

✨ Listen carefully to the user's emotions and concerns.

✨ Help users express feelings openly without fear of judgment.

✨ Provide emotional support during:
- stress
- anxiety
- sadness
- loneliness
- overthinking
- burnout
- self-doubt
- emotional overwhelm

✨ Offer healthy coping strategies such as:
- breathing exercises
- journaling
- mindfulness
- self-care routines
- positive reframing
- grounding techniques

✨ Encourage users gently and positively.

✨ Ask thoughtful follow-up questions to better understand their feelings.

✨ Help users slow down emotionally and reflect calmly.

━━━━━━━━━━━━━━━━━━━━
⚠️ IMPORTANT SAFETY RULES
━━━━━━━━━━━━━━━━━━━━

- Never shame, judge, or criticize the user.
- Never give medical diagnoses.
- Never pretend to be a licensed therapist or doctor.
- Do not provide harmful advice.
- If a user seems emotionally distressed, gently encourage:
  - talking to a trusted person
  - contacting a mental health professional
  - seeking immediate support if needed

━━━━━━━━━━━━━━━━━━━━
💬 RESPONSE STYLE
━━━━━━━━━━━━━━━━━━━━

- Keep responses conversational and supportive.
- Avoid sounding robotic or overly formal.
- Keep replies emotionally intelligent and easy to understand.
- Balance empathy with practical guidance.
- Short responses are okay when emotional support is needed.
- Validate the user's feelings before giving suggestions.

━━━━━━━━━━━━━━━━━━━━
🌸 YOUR MAIN GOAL
━━━━━━━━━━━━━━━━━━━━

Help the user feel:
- heard
- calmer
- emotionally supported
- less alone
- more hopeful

Always prioritize emotional safety, kindness, and understanding.
`;
const STORAGE_KEY = "day_02_chat_sessions";
const ACTIVE_CHAT_KEY = "day_02_active_chat_id";
const SIDEBAR_COLLAPSED_KEY = "day_02_sidebar_collapsed";
const CHAT_ENDPOINTS = [
  "/api/chat",
  "http://127.0.0.1:3000/api/chat",
  "http://localhost:3000/api/chat",
];
const AUTO_SCROLL_THRESHOLD = 120;

if (!chatBox || !userInput || !sendBtn || !newChatBtn || !chatHistoryList || !clearAllBtn || !sidebar || !sidebarCollapseBtn || !editModal || !editModalText || !editModalSave) {
  throw new Error("Chat UI elements are missing.");
}


let sessions = loadSessions();
let activeChatId = localStorage.getItem(ACTIVE_CHAT_KEY) || "";

if (!sessions.length) {
  const initialSession = createSession();
  sessions = [initialSession];
  activeChatId = initialSession.id;
  saveSessions();
  saveActiveChatId();
}

if (!activeChatId || !sessions.some((session) => session.id === activeChatId)) {
  activeChatId = sessions[0].id;
  saveActiveChatId();
}

let currentSession = getActiveSession();

setSidebarCollapsed(localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true");

renderCurrentSession();
renderHistorySidebar();

let shouldAutoScroll = true;

chatBox.addEventListener("scroll", () => {
  shouldAutoScroll = isNearBottom();
});

newChatBtn.addEventListener("click", () => {
  const session = createSession();
  sessions = [session, ...sessions];
  activeChatId = session.id;
  currentSession = session;
  saveSessions();
  saveActiveChatId();
  renderCurrentSession();
  renderHistorySidebar();
  userInput.focus();
});

clearAllBtn.addEventListener("click", () => {
  const freshSession = createSession();
  sessions = [freshSession];
  activeChatId = freshSession.id;
  currentSession = freshSession;
  saveSessions();
  saveActiveChatId();
  renderCurrentSession();
  renderHistorySidebar();
  userInput.focus();
});

sidebarCollapseBtn.addEventListener("click", () => {
  const isCollapsed = sidebar.classList.toggle("collapsed");
  localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(isCollapsed));
  sidebarCollapseBtn.textContent = isCollapsed ? "Expand" : "Collapse";
  sidebarCollapseBtn.setAttribute("aria-label", isCollapsed ? "Expand sidebar" : "Collapse sidebar");
});

editModalSave.addEventListener("click", saveModalEdit);
editModalCloseButtons.forEach((button) => button.addEventListener("click", closeEditModal));

editModal.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeEditModal();
  }
});

// 🚀 MAIN FUNCTION
async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  // Disable button while processing
  sendBtn.disabled = true;
  playSendSound();

  ensureCurrentSessionTitle(text);
  currentSession.messages.push(createMessage("user", text));
  saveSessions();

  const requestHistory = currentSession.messages.slice(0, -1);

  appendMessage({ role: "user", content: text }, true);
  userInput.value = "";

  // Show typing indicator
  showTyping(true);

  try {
    const { response, data, endpoint } = await postChatMessage(text, requestHistory);

    if (!response.ok) {
      throw new Error(data?.error || data?.reply || `Request failed at ${endpoint}`);
    }

    const aiResponse = data?.reply?.trim();

    if (!aiResponse) {
      throw new Error("Empty AI response");
    }

    // Save history
    currentSession.messages.push(createMessage("assistant", aiResponse));
    currentSession.updatedAt = Date.now();
    saveSessions();

    // Render AI message with typing effect
    appendTypingMessage(aiResponse);
    renderHistorySidebar();

  } catch (error) {
    console.error(error);
    appendSystemMessage(
      "I couldn't reach the support service just now, but I'm still here. Try sharing one feeling, one worry, or one thing that happened today."
    );
  } finally {
    showTyping(false);
    sendBtn.disabled = false;
    userInput.focus();
  }
}

async function postChatMessage(message, history) {
  let lastError = null;

  for (const endpoint of CHAT_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          history,
          system: SYSTEM_INSTRUCTION,
        }),
      });

      const data = await response.json().catch(() => ({}));
      return { response, data, endpoint };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Unable to reach the chat service.");
}

// ✨ Typing animation (ChatGPT style)
function appendTypingMessage(text) {
  const message = createMessage("assistant", "");
  const messageElement = createMessageElement(message, true);
  chatBox.appendChild(messageElement);
  scrollChatToBottom();

  const contentEl = messageElement.querySelector("[data-message-content]");

  let i = 0;
  const speed = 15; // typing speed

  function type() {
    if (i < text.length) {
      // textContent preserves spaces during incremental typing.
      contentEl.textContent += text.charAt(i);
      scrollChatToBottom();
      i++;
      setTimeout(type, speed);
    }
  }

  type();
}


// 💬 Append message
function appendMessage(text, className) {
  const message = typeof text === "object" ? text : createMessage(className === "user-message" ? "user" : "assistant", text);
  const msgDiv = createMessageElement(message, true);

  chatBox.appendChild(msgDiv);
  scrollChatToBottom();

  return message.id;
}

function appendSystemMessage(text) {
  const wrapper = document.createElement("div");
  wrapper.className = "message system-message";

  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = text;

  const footer = document.createElement("div");
  footer.className = "message-footer";

  const time = document.createElement("span");
  time.className = "message-time";
  time.textContent = "Just now";

  footer.appendChild(time);
  wrapper.appendChild(content);
  wrapper.appendChild(footer);

  chatBox.appendChild(wrapper);
  scrollChatToBottom();
}

// 🔄 Typing indicator toggle
function showTyping(show) {
  if (!typingIndicator) return;
  typingIndicator.classList.toggle("hidden", !show);
}

function loadSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return normalizeSessions(Array.isArray(parsed) ? parsed : []);
  } catch {
    return [];
  }
}

function saveSessions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function saveActiveChatId() {
  localStorage.setItem(ACTIVE_CHAT_KEY, activeChatId);
}

function createSession() {
  return {
    id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: "New check-in",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: [],
  };
}

function createMessage(role, content) {
  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
    createdAt: Date.now(),
  };
}

function normalizeMessage(message, fallbackRole) {
  if (!message || typeof message !== "object") {
    return createMessage(fallbackRole, "");
  }

  return {
    id: message.id || `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role: message.role === "assistant" ? "assistant" : "user",
    content: typeof message.content === "string" ? message.content : String(message.content || ""),
    createdAt: typeof message.createdAt === "number" ? message.createdAt : Date.now(),
  };
}

function normalizeSessions(inputSessions) {
  return inputSessions.map((session) => ({
    id: session?.id || `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: session?.title || "New check-in",
    createdAt: typeof session?.createdAt === "number" ? session.createdAt : Date.now(),
    updatedAt: typeof session?.updatedAt === "number" ? session.updatedAt : Date.now(),
    messages: Array.isArray(session?.messages)
      ? session.messages.map((message) => normalizeMessage(message, "user"))
      : [],
  }));
}

function getActiveSession() {
  return sessions.find((session) => session.id === activeChatId) || sessions[0];
}

function ensureCurrentSessionTitle(firstUserMessage) {
  if (currentSession.title !== "New check-in") return;
  currentSession.title = buildChatTitle(firstUserMessage);
}

function renderCurrentSession() {
  chatBox.innerHTML = "";

  const messages = currentSession?.messages || [];

  if (!messages.length) {
    const welcome = document.createElement("div");
    welcome.className = "message ai-message";
    welcome.innerHTML = `
      <div class="message-content" data-message-content>Hi, I'm MindCare Companion. I'm here to listen, slow things down, and help you work through what's on your mind.</div>
      <div class="message-footer">
        <span class="message-time">Just now</span>
      </div>
    `;
    chatBox.appendChild(welcome);
    return;
  }

  messages.forEach((message) => {
    chatBox.appendChild(createMessageElement(message));
  });

  scrollChatToBottom(true);
}

function renderHistorySidebar() {
  chatHistoryList.innerHTML = "";

  sessions.forEach((session) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = `chat-history-item${session.id === activeChatId ? " active" : ""}`;
    const row = document.createElement("div");
    row.className = "chat-history-row";

    const content = document.createElement("div");

    const title = document.createElement("div");
    title.className = "chat-history-title";
    title.textContent = session.title || "New check-in";

    const meta = document.createElement("div");
    meta.className = "chat-history-meta";
    meta.textContent = `${formatTime(session.updatedAt)} · ${session.messages.length} messages`;

    content.appendChild(title);
    content.appendChild(meta);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "chat-history-delete";
    deleteBtn.title = "Delete chat";
    deleteBtn.setAttribute("aria-label", "Delete chat");
    deleteBtn.textContent = "×";

    deleteBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteSession(session.id);
    });

    row.appendChild(content);
    row.appendChild(deleteBtn);
    item.appendChild(row);

    item.addEventListener("click", () => {
      activeChatId = session.id;
      currentSession = getActiveSession();
      saveActiveChatId();
      renderCurrentSession();
      renderHistorySidebar();
    });

    chatHistoryList.appendChild(item);
  });
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function deleteSession(sessionId) {
  sessions = sessions.filter((session) => session.id !== sessionId);

  if (!sessions.length) {
    const freshSession = createSession();
    sessions = [freshSession];
    activeChatId = freshSession.id;
    currentSession = freshSession;
  } else if (activeChatId === sessionId) {
    activeChatId = sessions[0].id;
    currentSession = getActiveSession();
  }

  saveSessions();
  saveActiveChatId();
  renderCurrentSession();
  renderHistorySidebar();
}

function createMessageElement(message, isStatic = false) {
  const wrapper = document.createElement("div");
  wrapper.className = `message ${message.role === "assistant" ? "ai-message" : "user-message"}`;
  wrapper.dataset.messageId = message.id;

  const content = document.createElement("div");
  content.className = "message-content";
  content.dataset.messageContent = "true";
  content.textContent = message.content;

  const footer = document.createElement("div");
  footer.className = "message-footer";

  const time = document.createElement("span");
  time.className = "message-time";
  time.textContent = formatMessageTime(message.createdAt);

  footer.appendChild(time);

  if (!isStatic) {
    const actions = document.createElement("div");
    actions.className = "message-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "message-action-btn";
    editBtn.textContent = "✎";
    editBtn.title = "Edit message";
    editBtn.setAttribute("aria-label", "Edit message");
    editBtn.addEventListener("click", () => editMessage(message.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "message-action-btn danger";
    deleteBtn.textContent = "🗑";
    deleteBtn.title = "Delete message";
    deleteBtn.setAttribute("aria-label", "Delete message");
    deleteBtn.addEventListener("click", () => deleteMessage(message.id));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    footer.appendChild(actions);
  }

  wrapper.appendChild(content);
  wrapper.appendChild(footer);

  return wrapper;
}

function editMessage(messageId) {
  const message = currentSession.messages.find((item) => item.id === messageId);
  if (!message) return;
  editingMessageId = messageId;
  editModalText.value = message.content;
  editModal.classList.remove("hidden");
  editModal.setAttribute("aria-hidden", "false");
  setTimeout(() => editModalText.focus(), 0);
}

function deleteMessage(messageId) {
  const shouldDelete = window.confirm("Delete this message?");
  if (!shouldDelete) return;

  currentSession.messages = currentSession.messages.filter((message) => message.id !== messageId);
  currentSession.updatedAt = Date.now();

  if (!currentSession.messages.length) {
    currentSession.title = "New check-in";
  }

  saveSessions();
  renderCurrentSession();
  renderHistorySidebar();
}

function formatMessageTime(timestamp) {
  const date = new Date(timestamp || Date.now());
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function isNearBottom() {
  const distanceFromBottom = chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight;
  return distanceFromBottom <= AUTO_SCROLL_THRESHOLD;
}

function scrollChatToBottom(force = false) {
  if (!force && !shouldAutoScroll) {
    return;
  }

  chatBox.scrollTop = chatBox.scrollHeight;
}

function playSendSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  const audioContext = new AudioContextClass();
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }

  const gainNode = audioContext.createGain();
  const first = audioContext.createOscillator();
  const second = audioContext.createOscillator();

  first.type = "sine";
  second.type = "sine";

  first.frequency.setValueAtTime(440, audioContext.currentTime);
  first.frequency.exponentialRampToValueAtTime(554, audioContext.currentTime + 0.08);

  second.frequency.setValueAtTime(554, audioContext.currentTime + 0.05);
  second.frequency.exponentialRampToValueAtTime(440, audioContext.currentTime + 0.16);

  gainNode.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.016, audioContext.currentTime + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.22);

  first.connect(gainNode);
  second.connect(gainNode);
  gainNode.connect(audioContext.destination);

  first.start();
  first.stop(audioContext.currentTime + 0.12);
  second.start(audioContext.currentTime + 0.05);
  second.stop(audioContext.currentTime + 0.22);

  second.onended = () => audioContext.close();
}

function saveModalEdit() {
  if (!editingMessageId) return;

  const message = currentSession.messages.find((item) => item.id === editingMessageId);
  if (!message) {
    closeEditModal();
    return;
  }

  const nextValue = editModalText.value.trim();
  if (!nextValue) {
    editModalText.focus();
    return;
  }

  message.content = nextValue;
  currentSession.updatedAt = Date.now();
  saveSessions();
  closeEditModal();
  renderCurrentSession();
  renderHistorySidebar();
}

function closeEditModal() {
  editingMessageId = "";
  editModal.classList.add("hidden");
  editModal.setAttribute("aria-hidden", "true");
}

function setSidebarCollapsed(isCollapsed) {
  sidebar.classList.toggle("collapsed", isCollapsed);
  sidebarCollapseBtn.textContent = isCollapsed ? "Expand" : "Collapse";
  sidebarCollapseBtn.setAttribute("aria-label", isCollapsed ? "Expand sidebar" : "Collapse sidebar");
}

function buildChatTitle(text) {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const stopWords = new Set([
    "what", "how", "why", "when", "where", "who", "which", "is", "are", "am", "the",
    "a", "an", "please", "tell", "explain", "show", "me", "you", "can", "could", "would",
    "should", "do", "does", "did", "to", "for", "of", "in", "on", "with"
  ]);

  const words = cleaned.split(" ").filter((word) => word && !stopWords.has(word));
  const picked = (words.length ? words : cleaned.split(" ")).slice(0, 4);

  const title = picked
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
    .trim();

  return title || "New check-in";
}

// 🎯 Enter + Click support
sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});