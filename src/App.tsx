
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import {
  ArrowUp,
  Plus,
  Menu,
  X,
  MessageSquare,
  ShieldCheck,
  Wifi,
  WifiOff,
  Trash2,
  Sparkles,
} from "lucide-react";

import ChatMessage from "./components/ChatMessage";

import {
  checkBackendHealth,
  streamChatMessage,
} from "./lib/api";

import type {
  ChatMessage as Message,
  ChatRequest,
  ChatSource,
  Conversation,
} from "./types/chat";

const suggestions = [
  {
    icon: "♻️",
    title: "Waste and recycling",
    prompt:
      "What goes in the green bin, blue box, and garbage in Hamilton?",
  },
  {
    icon: "🏠",
    title: "Property and permits",
    prompt:
      "Where can I find information about property tax and paying my bill?",
  },
  {
    icon: "🚌",
    title: "Public transit",
    prompt:
      "Where can I find Hamilton Street Railway schedules and fare information?",
  },
  {
    icon: "🌳",
    title: "Parks and recreation",
    prompt:
      "How do I find recreation programs and register for activities?",
  },
];

const createId = () => crypto.randomUUID();
const getCurrentTimestamp = () => Date.now();

function createWelcomeMessage(timestamp: number): Message {
  return {
    id: createId(),
    role: "assistant",
    content:
      "Hi! I'm The Hammer, your guide to City of Hamilton services. Ask me a question and I'll look for an answer in official City information. I'll include source links when they're available.",
    createdAt: timestamp,
  };
}

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const activeConversation = useMemo(
    () =>
      conversations.find((item) => item.id === activeId) ?? null,
    [conversations, activeId],
  );

  const messages = useMemo(
    () => activeConversation?.messages ?? [],
    [activeConversation],
  );

  useEffect(() => {
    let mounted = true;

    const updateHealth = async () => {
      const result = await checkBackendHealth();

      if (mounted) {
        setOnline(result);
      }
    };

    void updateHealth();

    const interval = window.setInterval(
      () => void updateHealth(),
      30000,
    );

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const updateMessage = useCallback(
    (
      conversationId: string,
      messageId: string,
      updater: (message: Message) => Message,
    ) => {
      setConversations((current) =>
        current.map((conversation) => {
          if (conversation.id !== conversationId) {
            return conversation;
          }

          return {
            ...conversation,
            updatedAt: Date.now(),
            messages: conversation.messages.map((message) =>
              message.id === messageId
                ? updater(message)
                : message,
            ),
          };
        }),
      );
    },
    [],
  );

  function newChat() {
    if (busy) return;

    const timestamp = getCurrentTimestamp();
    const id = createId();

    const conversation: Conversation = {
      id,
      title: "New conversation",
      messages: [createWelcomeMessage(timestamp)],
      updatedAt: timestamp,
    };

    setConversations((current) => [conversation, ...current]);
    setActiveId(id);
    setInput("");
    setSidebarOpen(false);
  }

  async function submitMessage(
    event?: FormEvent,
    preset?: string,
  ) {
    event?.preventDefault();

    const question = (preset ?? input).trim();

    if (!question || busy) {
      return;
    }

    let conversation = activeConversation;

    if (!conversation) {
      const timestamp = getCurrentTimestamp();
      const id = createId();

      conversation = {
        id,
        title: question.slice(0, 42),
        messages: [createWelcomeMessage(timestamp)],
        updatedAt: timestamp,
      };

      setConversations((current) => [conversation!, ...current]);
      setActiveId(id);
    }

    const conversationId = conversation.id;
    const timestamp = getCurrentTimestamp();

    const userMessage: Message = {
      id: createId(),
      role: "user",
      content: question,
      createdAt: timestamp,
    };

    const assistantMessage: Message = {
      id: createId(),
      role: "assistant",
      content: "",
      sources: [],
      createdAt: timestamp + 1,
    };

    setConversations((current) =>
      current.map((item) => {
        if (item.id !== conversationId) {
          return item;
        }

        return {
          ...item,
          title:
            item.title === "New conversation"
              ? question.slice(0, 42)
              : item.title,
          updatedAt: timestamp,
          messages: [
            ...item.messages,
            userMessage,
            assistantMessage,
          ],
        };
      }),
    );

    setInput("");
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    // Only send the backend-issued ID. A new conversation has no
    // serverConversationId yet, so the first request omits this field.
    const request: ChatRequest = {
      message: question,
      ...(conversation.serverConversationId
        ? { conversation_id: conversation.serverConversationId }
        : {}),
    };

    try {
      await streamChatMessage(
        request,
        {
          onStart: (serverConversationId) => {
            setConversations((current) =>
              current.map((item) =>
                item.id === conversationId
                  ? { ...item, serverConversationId }
                  : item,
              ),
            );
          },

          onToken: (text) => {
            updateMessage(
              conversationId,
              assistantMessage.id,
              (message) => ({
                ...message,
                content: message.content + text,
              }),
            );
          },

          onSources: (sources: ChatSource[]) => {
            updateMessage(
              conversationId,
              assistantMessage.id,
              (message) => ({
                ...message,
                sources,
              }),
            );
          },
        },
        controller.signal,
      );
    } catch (error) {
      if (
        error instanceof DOMException &&
        error.name === "AbortError"
      ) {
        return;
      }

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      updateMessage(
        conversationId,
        assistantMessage.id,
        (message) => ({
          ...message,
          content: message.content
            ? `${message.content}\n\nNote: ${errorMessage}`
            : `I couldn't complete that request. ${errorMessage}`,
        }),
      );
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitMessage();
    }
  }

  function selectConversation(id: string) {
    if (busy) return;

    setActiveId(id);
    setSidebarOpen(false);
  }

  function deleteConversation(id: string) {
    if (busy) return;

    setConversations((current) =>
      current.filter((item) => item.id !== id),
    );

    if (activeId === id) {
      setActiveId(null);
    }
  }

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="brand">
          <div className="brand-mark">H</div>

          <div className="brand-text">
            <div className="brand-name">THE HAMMER</div>
            <div className="brand-subtitle">
              HAMILTON CITY ASSISTANT
            </div>
          </div>

          <button
            className="icon-button sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <button
          className="new-chat-button"
          onClick={newChat}
          disabled={busy}
        >
          <Plus size={18} />
          New conversation
        </button>

        <div className="sidebar-label">YOUR RECENT CHATS</div>

        <div className="conversation-list">
          {conversations.length === 0 && (
            <div className="empty-history">
              Your conversations will appear here during
              this browser session.
            </div>
          )}

          {conversations.map((conversation) => (
            <div
              className={`conversation-item ${
                activeId === conversation.id
                  ? "conversation-active"
                  : ""
              }`}
              key={conversation.id}
            >
              <button
                onClick={() => selectConversation(conversation.id)}
                disabled={busy}
              >
                <MessageSquare size={15} />
                <span>{conversation.title}</span>
              </button>

              <button
                className="delete-chat"
                aria-label="Delete conversation"
                onClick={() => deleteConversation(conversation.id)}
                disabled={busy}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="trust-note">
            <ShieldCheck size={17} />
            <span>
              Answers grounded in official City information
            </span>
          </div>

          <div className="sidebar-footer">
            An independent resident information tool
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button menu-button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="topbar-title">The Hammer</div>
              <div className="topbar-caption">
                Your Hamilton city services guide
              </div>
            </div>
          </div>

          <div
            className={`connection-pill ${
              online === true
                ? "connected"
                : online === false
                  ? "disconnected"
                  : ""
            }`}
          >
            {online === true ? (
              <Wifi size={14} />
            ) : (
              <WifiOff size={14} />
            )}

            <span>
              {online === true
                ? "Connected"
                : online === false
                  ? "Backend offline"
                  : "Checking connection"}
            </span>
          </div>
        </header>

        <div className="chat-scroll">
          {messages.length === 0 ? (
            <section className="welcome">
              <div className="welcome-kicker">
                <Sparkles size={15} />
                HAMILTON, MADE EASIER
              </div>

              <div className="welcome-emblem">H</div>

              <h1>
                How can I help
                <br />
                <span>you today?</span>
              </h1>

              <p className="welcome-description">
                Ask about City of Hamilton services,
                programs, and information. The Hammer
                uses official City sources to help you
                find your way.
              </p>

              <div className="suggestion-heading">
                HERE ARE A FEW THINGS YOU CAN ASK
              </div>

              <div className="suggestion-grid">
                {suggestions.map((item) => (
                  <button
                    className="suggestion-card"
                    key={item.title}
                    onClick={() =>
                      void submitMessage(undefined, item.prompt)
                    }
                    disabled={busy || online === false}
                  >
                    <span className="suggestion-icon">
                      {item.icon}
                    </span>

                    <span className="suggestion-copy">
                      <strong>{item.title}</strong>
                      <small>{item.prompt}</small>
                    </span>

                    <span className="suggestion-arrow">→</span>
                  </button>
                ))}
              </div>

              <div className="welcome-disclaimer">
                <ShieldCheck size={15} />
                Always check the linked City source for
                the latest details.
              </div>
            </section>
          ) : (
            <section className="messages-wrap">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                />
              ))}

              <div ref={bottomRef} />
            </section>
          )}
        </div>

        <footer className="composer-area">
          {online === false && (
            <div className="offline-warning">
              The backend is not reachable. Start the
              Hamilton Assistant API and check your API URL.
            </div>
          )}

          <form
            className="composer"
            onSubmit={(event) => void submitMessage(event)}
          >
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask The Hammer about City services..."
              rows={1}
              maxLength={4000}
              disabled={busy || online === false}
              aria-label="Your question"
            />

            <button
              className="send-button"
              type="submit"
              disabled={!input.trim() || busy || online === false}
              aria-label="Send message"
            >
              <ArrowUp size={19} />
            </button>
          </form>

          <div className="composer-hint">
            <span>
              
               send · Shift + Enter for a new line
            </span>
            <span>{input.length}/4000</span>
          </div>

          <div className="bottom-disclaimer">
            The Hammer is an AI assistant. Confirm
            important information with the City of Hamilton.
          </div>
        </footer>
      </main>
    </div>
  );
}
