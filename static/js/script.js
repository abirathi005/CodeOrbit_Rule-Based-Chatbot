/**
 * script.js — SmartTalk Frontend Controller
 *
 * Manages navigation across all 6 views, LocalStorage persistence,
 * real-time chat communication with the Flask `/api/chat` API,
 * typing animations, quick replies, TXT export, and user preferences.
 */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    CONVERSATIONS: "smarttalk_conversations",
    ACTIVE_ID: "smarttalk_active_id",
    PREFERENCES: "smarttalk_preferences",
  };

  const DEFAULT_SUGGESTIONS = [
    "Hello",
    "Who are you?",
    "What is Python?",
    "Give me study tips",
    "Motivate me",
    "Tell me a joke",
    "What time is it?",
  ];

  const WELCOME_MESSAGE =
    "Hello! I'm SmartTalk, your rule-based assistant powered by Python & regular expressions. " +
    "Ask me about programming, study tips, today's date & time, motivation, or a fun joke!";

  // Application State
  const state = {
    conversations: [],
    activeConversationId: null,
    preferences: {
      theme: "dark",
      sound: true,
      typingAnimation: true,
    },
    isSending: false,
    currentPage: "dashboard",
  };

  // DOM References
  const el = {
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    openSidebarBtn: document.getElementById("openSidebarBtn"),
    closeSidebarBtn: document.getElementById("closeSidebarBtn"),
    navItems: document.querySelectorAll(".nav-item"),
    pages: document.querySelectorAll(".page"),
    navHistoryCount: document.getElementById("navHistoryCount"),

    statusDot: document.getElementById("statusDot"),
    statusText: document.getElementById("statusText"),

    sidebarNewChatBtn: document.getElementById("sidebarNewChatBtn"),
    mobileNewChatBtn: document.getElementById("mobileNewChatBtn"),
    dashStartChatBtn: document.getElementById("dashStartChatBtn"),
    dashSettingsBtn: document.getElementById("dashSettingsBtn"),

    dashboardDateTime: document.getElementById("dashboardDateTime"),
    dashboardGreeting: document.getElementById("dashboardGreeting"),
    totalMessagesStat: document.getElementById("totalMessagesStat"),
    totalConversationsStat: document.getElementById("totalConversationsStat"),
    dashboardRecentList: document.getElementById("dashboardRecentList"),

    activeChatTitle: document.getElementById("activeChatTitle"),
    chatMessages: document.getElementById("chatMessages"),
    quickRepliesContainer: document.getElementById("quickRepliesContainer"),
    chatForm: document.getElementById("chatForm"),
    chatInput: document.getElementById("chatInput"),
    sendBtn: document.getElementById("sendBtn"),
    charCounter: document.getElementById("charCounter"),
    chatErrorBanner: document.getElementById("chatErrorBanner"),
    chatNewBtn: document.getElementById("chatNewBtn"),
    chatExportBtn: document.getElementById("chatExportBtn"),
    chatClearBtn: document.getElementById("chatClearBtn"),

    historySearchInput: document.getElementById("historySearchInput"),
    historyList: document.getElementById("historyList"),
    clearAllHistoryBtn: document.getElementById("clearAllHistoryBtn"),

    inspectorForm: document.getElementById("inspectorForm"),
    inspectorInput: document.getElementById("inspectorInput"),
    inspRaw: document.getElementById("inspRaw"),
    inspPre: document.getElementById("inspPre"),
    inspTokens: document.getElementById("inspTokens"),
    inspRule: document.getElementById("inspRule"),
    inspPhrase: document.getElementById("inspPhrase"),
    inspCat: document.getElementById("inspCat"),

    quickThemeBtn: document.getElementById("quickThemeBtn"),
    quickThemeLabel: document.getElementById("quickThemeLabel"),
    quickSoundBtn: document.getElementById("quickSoundBtn"),
    quickSoundLabel: document.getElementById("quickSoundLabel"),

    settingThemeToggle: document.getElementById("settingThemeToggle"),
    settingThemeText: document.getElementById("settingThemeText"),
    settingSoundToggle: document.getElementById("settingSoundToggle"),
    settingTypingToggle: document.getElementById("settingTypingToggle"),
    testSoundBtn: document.getElementById("testSoundBtn"),
    settingsClearHistoryBtn: document.getElementById("settingsClearHistoryBtn"),

    toast: document.getElementById("toast"),
  };

  let toastTimer = null;

  // =========================================================================
  // Utilities
  // =========================================================================

  function generateId() {
    return "conv_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
  }

  function formatTime(date = new Date()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function formatFullDate(isoString) {
    const d = new Date(isoString);
    return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) +
      " · " + formatTime(d);
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2600);
  }

  function playNotificationChime() {
    if (!state.preferences.sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.09); // A5

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.23);
    } catch (_err) {
      // Audio playback blocked or unsupported; fail silently.
    }
  }

  function escapeTextForDownload(text) {
    return String(text || "").replace(/\r\n/g, "\n");
  }

  // =========================================================================
  // LocalStorage Persistence
  // =========================================================================

  function loadState() {
    try {
      const savedPrefs = JSON.parse(localStorage.getItem(STORAGE_KEYS.PREFERENCES) || "null");
      if (savedPrefs && typeof savedPrefs === "object") {
        state.preferences = {
          theme: savedPrefs.theme === "light" ? "light" : "dark",
          sound: typeof savedPrefs.sound === "boolean" ? savedPrefs.sound : true,
          typingAnimation:
            typeof savedPrefs.typingAnimation === "boolean" ? savedPrefs.typingAnimation : true,
        };
      }

      const savedConvs = JSON.parse(localStorage.getItem(STORAGE_KEYS.CONVERSATIONS) || "[]");
      if (Array.isArray(savedConvs)) {
        state.conversations = savedConvs;
      }

      const activeId = localStorage.getItem(STORAGE_KEYS.ACTIVE_ID);
      if (activeId && state.conversations.some((c) => c.id === activeId)) {
        state.activeConversationId = activeId;
      } else if (state.conversations.length > 0) {
        state.activeConversationId = state.conversations[0].id;
      }
    } catch (_err) {
      state.conversations = [];
    }

    if (!state.activeConversationId) {
      createNewConversation(false);
    }
  }

  function saveConversations() {
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(state.conversations));
    if (state.activeConversationId) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, state.activeConversationId);
    }
    updateDashboardStats();
  }

  function savePreferences() {
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(state.preferences));
  }

  function getActiveConversation() {
    return state.conversations.find((c) => c.id === state.activeConversationId) || null;
  }

  function createNewConversation(switchToChat = true) {
    const nowIso = new Date().toISOString();
    const conv = {
      id: generateId(),
      title: "New Conversation",
      createdAt: nowIso,
      updatedAt: nowIso,
      messages: [
        {
          id: "msg_welcome_" + Date.now(),
          sender: "bot",
          text: WELCOME_MESSAGE,
          timestamp: formatTime(),
          category: "Welcome",
          ruleId: "system_welcome",
        },
      ],
      suggestions: [...DEFAULT_SUGGESTIONS],
    };

    state.conversations.unshift(conv);
    state.activeConversationId = conv.id;
    saveConversations();

    if (switchToChat) {
      navigateTo("chat");
    }
    renderActiveChat();
    renderHistoryList();
    return conv;
  }

  // =========================================================================
  // Theme & Preferences Sync
  // =========================================================================

  function applyPreferencesUI() {
    const isLight = state.preferences.theme === "light";
    document.documentElement.setAttribute("data-theme", state.preferences.theme);

    el.settingThemeToggle.checked = isLight;
    el.settingThemeText.textContent = isLight ? "Light Mode" : "Dark Mode";
    el.quickThemeLabel.textContent = isLight ? "Light Mode" : "Dark Mode";

    el.settingSoundToggle.checked = state.preferences.sound;
    el.quickSoundLabel.textContent = state.preferences.sound ? "Sound On" : "Sound Off";

    el.settingTypingToggle.checked = state.preferences.typingAnimation;
  }

  function toggleTheme() {
    state.preferences.theme = state.preferences.theme === "dark" ? "light" : "dark";
    savePreferences();
    applyPreferencesUI();
  }

  function toggleSound() {
    state.preferences.sound = !state.preferences.sound;
    savePreferences();
    applyPreferencesUI();
    showToast(state.preferences.sound ? "Sound notifications enabled" : "Sound notifications muted");
  }

  // =========================================================================
  // Navigation
  // =========================================================================

  function closeMobileSidebar() {
    el.sidebar.classList.remove("open");
    el.sidebarBackdrop.classList.remove("open");
  }

  function openMobileSidebar() {
    el.sidebar.classList.add("open");
    el.sidebarBackdrop.classList.add("open");
  }

  function navigateTo(pageName) {
    state.currentPage = pageName;

    el.navItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.page === pageName);
    });

    el.pages.forEach((section) => {
      section.classList.toggle("active", section.id === `page-${pageName}`);
    });

    closeMobileSidebar();

    if (pageName === "dashboard") {
      updateDashboardStats();
    } else if (pageName === "chat") {
      renderActiveChat();
      setTimeout(() => el.chatInput.focus(), 60);
    } else if (pageName === "history") {
      renderHistoryList();
    }
  }

  // =========================================================================
  // Dashboard Clock, Stats, & Recent History
  // =========================================================================

  function updateClockAndGreeting() {
    const now = new Date();
    const dateStr = now.toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const timeStr = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    el.dashboardDateTime.textContent = `${dateStr} · ${timeStr}`;

    const hour = now.getHours();
    let timeGreeting = "Good evening!";
    if (hour < 12) timeGreeting = "Good morning!";
    else if (hour < 17) timeGreeting = "Good afternoon!";

    el.dashboardGreeting.textContent =
      `${timeGreeting} SmartTalk is online and ready to answer with transparent Python rules — zero external AI APIs.`;
  }

  function updateDashboardStats() {
    const totalConvs = state.conversations.length;
    const totalMsgs = state.conversations.reduce(
      (sum, conv) => sum + (Array.isArray(conv.messages) ? conv.messages.length : 0),
      0
    );

    el.totalConversationsStat.textContent = String(totalConvs);
    el.totalMessagesStat.textContent = String(totalMsgs);
    el.navHistoryCount.textContent = String(totalConvs);

    renderDashboardRecent();
  }

  function renderDashboardRecent() {
    el.dashboardRecentList.innerHTML = "";
    const recent = state.conversations.slice(0, 4);

    if (recent.length === 0) {
      el.dashboardRecentList.innerHTML =
        `<div class="empty-state">No conversations yet. Click <strong>Start New Chat</strong> to begin!</div>`;
      return;
    }

    recent.forEach((conv) => {
      const card = document.createElement("div");
      card.className = "recent-item glass-panel";
      card.tabIndex = 0;

      const main = document.createElement("div");
      main.className = "recent-item-main";

      const title = document.createElement("div");
      title.className = "recent-item-title";
      title.textContent = conv.title;

      const meta = document.createElement("div");
      meta.className = "recent-item-meta";
      meta.textContent = `${conv.messages.length} messages · ${formatFullDate(conv.updatedAt)}`;

      main.appendChild(title);
      main.appendChild(meta);

      const openBtn = document.createElement("button");
      openBtn.className = "btn btn-secondary btn-sm";
      openBtn.textContent = "Open";
      openBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openConversation(conv.id);
      });

      card.appendChild(main);
      card.appendChild(openBtn);
      card.addEventListener("click", () => openConversation(conv.id));
      el.dashboardRecentList.appendChild(card);
    });
  }

  function openConversation(convId) {
    if (!state.conversations.some((c) => c.id === convId)) return;
    state.activeConversationId = convId;
    saveConversations();
    navigateTo("chat");
  }

  // =========================================================================
  // Chat Rendering & Interactions
  // =========================================================================

  function createCopyIconSvg() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
  }

  function buildMessageElement(msg) {
    const row = document.createElement("div");
    row.className = `msg-row ${msg.sender}`;

    const avatar = document.createElement("div");
    avatar.className = `msg-avatar ${msg.sender}`;
    if (msg.sender === "bot") {
      const img = document.createElement("img");
      img.src = "/static/images/smarttalk-logo.svg";
      img.alt = "SmartTalk";
      avatar.appendChild(img);
    } else {
      avatar.textContent = "You";
    }

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";

    const textEl = document.createElement("div");
    textEl.className = "msg-text";
    textEl.textContent = msg.text;

    const footer = document.createElement("div");
    footer.className = "msg-footer";

    const metaLeft = document.createElement("div");
    metaLeft.className = "msg-meta-left";

    const timeSpan = document.createElement("span");
    timeSpan.textContent = msg.timestamp || formatTime();
    metaLeft.appendChild(timeSpan);

    if (msg.sender === "bot" && msg.category) {
      const pill = document.createElement("span");
      pill.className = "rule-pill";
      pill.textContent = msg.ruleId ? `${msg.category} · ${msg.ruleId}` : msg.category;
      metaLeft.appendChild(pill);
    }

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-msg-btn";
    copyBtn.title = "Copy message";
    copyBtn.innerHTML = `${createCopyIconSvg()}<span>Copy</span>`;
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(msg.text);
        copyBtn.querySelector("span").textContent = "Copied!";
        showToast("Message copied to clipboard");
        setTimeout(() => {
          copyBtn.querySelector("span").textContent = "Copy";
        }, 1600);
      } catch (_err) {
        showToast("Clipboard permission unavailable");
      }
    });

    footer.appendChild(metaLeft);
    footer.appendChild(copyBtn);

    bubble.appendChild(textEl);
    bubble.appendChild(footer);

    row.appendChild(avatar);
    row.appendChild(bubble);
    return row;
  }

  function createTypingIndicator() {
    const row = document.createElement("div");
    row.className = "msg-row bot";
    row.id = "typingIndicatorRow";

    const avatar = document.createElement("div");
    avatar.className = "msg-avatar bot";
    const img = document.createElement("img");
    img.src = "/static/images/smarttalk-logo.svg";
    img.alt = "SmartTalk";
    avatar.appendChild(img);

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    bubble.innerHTML = `
      <div class="typing-dots" aria-label="SmartTalk is typing">
        <span></span><span></span><span></span>
      </div>
    `;

    row.appendChild(avatar);
    row.appendChild(bubble);
    return row;
  }

  function scrollChatToBottom() {
    el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
  }

  function renderQuickReplies(suggestions) {
    el.quickRepliesContainer.innerHTML = "";
    const list = Array.isArray(suggestions) && suggestions.length > 0 ? suggestions : DEFAULT_SUGGESTIONS;
    list.forEach((promptText) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-reply-btn";
      btn.textContent = promptText;
      btn.addEventListener("click", () => {
        if (!state.isSending) {
          sendMessage(promptText);
        }
      });
      el.quickRepliesContainer.appendChild(btn);
    });
  }

  function renderActiveChat() {
    const conv = getActiveConversation();
    if (!conv) return;

    el.activeChatTitle.textContent = conv.title;
    el.chatMessages.innerHTML = "";
    conv.messages.forEach((msg) => {
      el.chatMessages.appendChild(buildMessageElement(msg));
    });
    renderQuickReplies(conv.suggestions);
    scrollChatToBottom();
  }

  function setChatError(message) {
    if (!message) {
      el.chatErrorBanner.hidden = true;
      el.chatErrorBanner.textContent = "";
      return;
    }
    el.chatErrorBanner.textContent = message;
    el.chatErrorBanner.hidden = false;
  }

  function setSendingUI(sending) {
    state.isSending = sending;
    el.sendBtn.disabled = sending;
    const textEl = el.sendBtn.querySelector(".send-btn-text");
    const iconEl = el.sendBtn.querySelector(".send-icon");
    const spinnerEl = el.sendBtn.querySelector(".btn-spinner");

    if (sending) {
      textEl.textContent = "Thinking";
      iconEl.hidden = true;
      spinnerEl.hidden = false;
    } else {
      textEl.textContent = "Send";
      iconEl.hidden = false;
      spinnerEl.hidden = true;
    }
  }

  function updateInspectorFromPipeline(pipeline) {
    if (!pipeline) return;
    el.inspRaw.textContent = pipeline.raw_input || "—";
    el.inspPre.textContent = pipeline.preprocessed_text || "—";
    el.inspTokens.textContent = Array.isArray(pipeline.tokens)
      ? `[${pipeline.tokens.join(", ")}]`
      : "—";
    el.inspRule.textContent = pipeline.matched_rule || "—";
    el.inspPhrase.textContent = pipeline.matched_phrase || "—";
    el.inspCat.textContent = pipeline.category || "—";
  }

  async function callChatApi(messageText) {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: messageText }),
    });

    let data = null;
    try {
      data = await response.json();
    } catch (_err) {
      throw new Error("Received an invalid response from the server.");
    }

    if (!response.ok || !data || data.status !== "success" || typeof data.reply !== "string") {
      throw new Error((data && data.error) || "Unable to process your message right now.");
    }

    return data;
  }

  async function sendMessage(overrideText = null) {
    if (state.isSending) return;

    const rawText = overrideText !== null ? String(overrideText) : el.chatInput.value;
    const trimmed = rawText.trim();

    // Empty input validation
    if (!trimmed) {
      setChatError("Please type a message before sending.");
      el.chatInput.focus();
      return;
    }

    if (trimmed.length > 500) {
      setChatError("Message cannot exceed 500 characters.");
      return;
    }

    setChatError(null);

    const conv = getActiveConversation();
    if (!conv) return;

    // Append user message
    const userMsg = {
      id: "msg_u_" + Date.now(),
      sender: "user",
      text: trimmed,
      timestamp: formatTime(),
    };
    conv.messages.push(userMsg);
    conv.updatedAt = new Date().toISOString();

    // Auto-title conversation from first user prompt
    if (conv.title === "New Conversation") {
      conv.title = trimmed.length > 38 ? trimmed.slice(0, 38) + "..." : trimmed;
      el.activeChatTitle.textContent = conv.title;
    }

    if (overrideText === null) {
      el.chatInput.value = "";
      updateCharCounter();
      autoResizeTextarea();
    }

    el.chatMessages.appendChild(buildMessageElement(userMsg));
    scrollChatToBottom();
    saveConversations();

    // Show loading state & typing indicator
    setSendingUI(true);
    let typingRow = null;
    if (state.preferences.typingAnimation) {
      typingRow = createTypingIndicator();
      el.chatMessages.appendChild(typingRow);
      scrollChatToBottom();
    }

    try {
      const apiPromise = callChatApi(trimmed);
      const delayMs = state.preferences.typingAnimation ? 420 : 0;
      const [data] = await Promise.all([
        apiPromise,
        new Promise((resolve) => setTimeout(resolve, delayMs)),
      ]);

      if (typingRow && typingRow.parentNode) {
        typingRow.remove();
      }

      const botMsg = {
        id: "msg_b_" + Date.now(),
        sender: "bot",
        text: data.reply,
        timestamp: data.timestamp || formatTime(),
        category: data.category,
        ruleId: data.rule_id,
      };

      conv.messages.push(botMsg);
      conv.updatedAt = new Date().toISOString();
      conv.suggestions = Array.isArray(data.suggestions) ? data.suggestions : DEFAULT_SUGGESTIONS;

      saveConversations();
      el.chatMessages.appendChild(buildMessageElement(botMsg));
      renderQuickReplies(conv.suggestions);
      scrollChatToBottom();
      playNotificationChime();
      updateInspectorFromPipeline(data.pipeline);
    } catch (err) {
      if (typingRow && typingRow.parentNode) {
        typingRow.remove();
      }
      setChatError(err.message || "Could not connect to SmartTalk server.");
    } finally {
      setSendingUI(false);
      el.chatInput.focus();
    }
  }

  function updateCharCounter() {
    const len = el.chatInput.value.length;
    el.charCounter.textContent = `${len} / 500`;
    el.charCounter.classList.toggle("warn", len >= 440);
  }

  function autoResizeTextarea() {
    el.chatInput.style.height = "auto";
    el.chatInput.style.height = Math.min(el.chatInput.scrollHeight, 130) + "px";
  }

  function exportConversationAsTxt(conv) {
    if (!conv) return;
    const lines = [
      "==================================================",
      `SmartTalk Conversation Export`,
      `Title: ${conv.title}`,
      `Exported: ${new Date().toLocaleString()}`,
      "==================================================",
      "",
    ];

    conv.messages.forEach((m) => {
      const who = m.sender === "user" ? "User" : "SmartTalk";
      const ruleInfo = m.ruleId ? ` [${m.category} / ${m.ruleId}]` : "";
      lines.push(`[${m.timestamp || ""}] ${who}${ruleInfo}:`);
      lines.push(escapeTextForDownload(m.text));
      lines.push("");
    });

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeName = conv.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    link.href = url;
    link.download = `smarttalk-${safeName || "chat"}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Conversation exported as TXT");
  }

  function clearCurrentConversation() {
    const conv = getActiveConversation();
    if (!conv) return;
    conv.title = "New Conversation";
    conv.updatedAt = new Date().toISOString();
    conv.messages = [
      {
        id: "msg_welcome_" + Date.now(),
        sender: "bot",
        text: WELCOME_MESSAGE,
        timestamp: formatTime(),
        category: "Welcome",
        ruleId: "system_welcome",
      },
    ];
    conv.suggestions = [...DEFAULT_SUGGESTIONS];
    saveConversations();
    renderActiveChat();
    renderHistoryList();
    showToast("Conversation cleared");
  }

  // =========================================================================
  // Chat History Page
  // =========================================================================

  function renderHistoryList() {
    const query = (el.historySearchInput.value || "").trim().toLowerCase();
    el.historyList.innerHTML = "";

    const filtered = state.conversations.filter((conv) => {
      if (!query) return true;
      if (conv.title.toLowerCase().includes(query)) return true;
      return conv.messages.some((m) => m.text.toLowerCase().includes(query));
    });

    if (filtered.length === 0) {
      el.historyList.innerHTML = `<div class="empty-state">No matching conversations found.</div>`;
      return;
    }

    filtered.forEach((conv) => {
      const card = document.createElement("div");
      card.className = "history-card glass-panel";

      const top = document.createElement("div");
      top.className = "history-card-top";

      const info = document.createElement("div");
      const title = document.createElement("div");
      title.className = "history-card-title";
      title.textContent = conv.title;

      const date = document.createElement("div");
      date.className = "history-card-date";
      date.textContent = `${conv.messages.length} messages · ${formatFullDate(conv.updatedAt)}`;

      info.appendChild(title);
      info.appendChild(date);
      top.appendChild(info);

      const lastMsg = conv.messages[conv.messages.length - 1];
      const preview = document.createElement("p");
      preview.className = "history-card-preview";
      preview.textContent = lastMsg ? lastMsg.text : "";

      const actions = document.createElement("div");
      actions.className = "history-card-actions";

      const openBtn = document.createElement("button");
      openBtn.className = "btn btn-primary btn-sm";
      openBtn.textContent = "Open";
      openBtn.addEventListener("click", () => openConversation(conv.id));

      const txtBtn = document.createElement("button");
      txtBtn.className = "btn btn-secondary btn-sm";
      txtBtn.textContent = "TXT";
      txtBtn.addEventListener("click", () => exportConversationAsTxt(conv));

      const delBtn = document.createElement("button");
      delBtn.className = "btn btn-danger-ghost btn-sm";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => deleteConversation(conv.id));

      actions.appendChild(openBtn);
      actions.appendChild(txtBtn);
      actions.appendChild(delBtn);

      card.appendChild(top);
      card.appendChild(preview);
      card.appendChild(actions);
      el.historyList.appendChild(card);
    });
  }

  function deleteConversation(convId) {
    state.conversations = state.conversations.filter((c) => c.id !== convId);
    if (state.conversations.length === 0) {
      createNewConversation(false);
    } else if (state.activeConversationId === convId) {
      state.activeConversationId = state.conversations[0].id;
    }
    saveConversations();
    renderHistoryList();
    renderActiveChat();
    showToast("Conversation deleted");
  }

  function clearAllChatHistory() {
    if (!confirm("Delete all saved conversations from this browser? This cannot be undone.")) {
      return;
    }
    state.conversations = [];
    state.activeConversationId = null;
    localStorage.removeItem(STORAGE_KEYS.CONVERSATIONS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
    createNewConversation(false);
    renderHistoryList();
    renderActiveChat();
    showToast("All chat history cleared");
  }

  // =========================================================================
  // Backend Health Check & Quick Prompt Launcher
  // =========================================================================

  async function checkBackendHealth() {
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      if (res.ok && data.status === "online") {
        el.statusDot.className = "status-dot online";
        el.statusText.textContent = "Online · Python Engine";
      } else {
        throw new Error("Offline");
      }
    } catch (_err) {
      el.statusDot.className = "status-dot offline";
      el.statusText.textContent = "Server Disconnected";
    }
  }

  function launchPromptInChat(promptText) {
    navigateTo("chat");
    sendMessage(promptText);
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================

  function bindEvents() {
    // Sidebar navigation
    el.navItems.forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.page));
    });

    el.openSidebarBtn.addEventListener("click", openMobileSidebar);
    el.closeSidebarBtn.addEventListener("click", closeMobileSidebar);
    el.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    // Jump buttons
    document.querySelectorAll("[data-jump-page]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.jumpPage));
    });

    // Suggestion & Category prompt cards
    document.querySelectorAll("[data-prompt]").forEach((btn) => {
      btn.addEventListener("click", () => launchPromptInChat(btn.dataset.prompt));
    });

    // New chat buttons
    el.sidebarNewChatBtn.addEventListener("click", () => createNewConversation(true));
    el.mobileNewChatBtn.addEventListener("click", () => createNewConversation(true));
    el.dashStartChatBtn.addEventListener("click", () => createNewConversation(true));
    el.chatNewBtn.addEventListener("click", () => createNewConversation(true));
    el.dashSettingsBtn.addEventListener("click", () => navigateTo("settings"));

    // Chat actions
    el.chatExportBtn.addEventListener("click", () => exportConversationAsTxt(getActiveConversation()));
    el.chatClearBtn.addEventListener("click", clearCurrentConversation);

    el.chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      sendMessage();
    });

    el.chatInput.addEventListener("input", () => {
      updateCharCounter();
      autoResizeTextarea();
      if (el.chatInput.value.trim()) {
        setChatError(null);
      }
    });

    el.chatInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });

    // History search & clear
    el.historySearchInput.addEventListener("input", renderHistoryList);
    el.clearAllHistoryBtn.addEventListener("click", clearAllChatHistory);
    el.settingsClearHistoryBtn.addEventListener("click", clearAllChatHistory);

    // Live Rule Inspector
    el.inspectorForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const val = el.inspectorInput.value.trim();
      if (!val) {
        showToast("Enter a phrase to inspect");
        return;
      }
      try {
        const data = await callChatApi(val);
        updateInspectorFromPipeline(data.pipeline);
        showToast(`Matched rule: ${data.rule_id}`);
      } catch (err) {
        showToast(err.message);
      }
    });

    // Theme & sound toggles
    el.quickThemeBtn.addEventListener("click", toggleTheme);
    el.quickSoundBtn.addEventListener("click", toggleSound);

    el.settingThemeToggle.addEventListener("change", () => {
      state.preferences.theme = el.settingThemeToggle.checked ? "light" : "dark";
      savePreferences();
      applyPreferencesUI();
    });

    el.settingSoundToggle.addEventListener("change", () => {
      state.preferences.sound = el.settingSoundToggle.checked;
      savePreferences();
      applyPreferencesUI();
    });

    el.settingTypingToggle.addEventListener("change", () => {
      state.preferences.typingAnimation = el.settingTypingToggle.checked;
      savePreferences();
      applyPreferencesUI();
    });

    el.testSoundBtn.addEventListener("click", () => {
      const prev = state.preferences.sound;
      state.preferences.sound = true;
      playNotificationChime();
      state.preferences.sound = prev;
    });
  }

  // =========================================================================
  // Initialization
  // =========================================================================

  function init() {
    loadState();
    applyPreferencesUI();
    bindEvents();
    updateClockAndGreeting();
    setInterval(updateClockAndGreeting, 1000);
    updateDashboardStats();
    renderActiveChat();
    renderHistoryList();
    checkBackendHealth();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
