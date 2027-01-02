
import {
  ArrowUp,
  Check,
  ChevronDown,
  MessageCircle,
  Minus,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import ChatMessage from "./ChatMessage";
import {
  checkBackendHealth,
  streamChatMessage,
} from "../lib/api";
import type {
  ChatMessage as Message,
  ChatRequest,
  ChatSource,
} from "../types/chat";
import "./ChatWidget.css";

const makeId = () => crypto.randomUUID();

const welcomeMessage: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I’m The Hammer. Ask me about City of Hamilton services and information.",
  createdAt: Date.now(),
};

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let mounted = true;

    const check = async () => {
      const result = await checkBackendHealth();
      if (mounted) setOnline(result);
    };

    void check();

    const interval = window.setInterval(() => void check(), 30000);

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function submitMessage(event?: FormEvent, preset?: string) {
    event?.preventDefault();

    const question = (preset ?? input).trim();

    if (!question || busy) return;

    const timestamp = Date.now();

    const userMessage: Message = {
      id: makeId(),
      role: "user",
      content: question,
      createdAt: timestamp,
    };

    const assistantMessage: Message = {
      id: makeId(),
      role: "assistant",
      content: "",
      sources: [],
      createdAt: timestamp + 1,
    };

    setMessages((current) => [...current, userMessage, assistantMessage]);
    setInput("");
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const request: ChatRequest = {
      message: question,
      ...(conversationId ? { conversation_id: conversationId } : {}),
    };

    const updateAssistant = (updater: (message: Message) => Message) => {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantMessage.id ? updater(message) : message,
        ),
      );
    };

    try {
      await streamChatMessage(
        request,
        {
          onStart: (id) => setConversationId(id),

          onToken: (token) =>
            updateAssistant((message) => ({
              ...message,
              content: message.content + token,
            })),

          onSources: (sources: ChatSource[]) =>
            updateAssistant((message) => ({ ...message, sources })),
        },
        controller.signal,
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;

      const message =
        error instanceof Error ? error.message : "Please try again.";

      updateAssistant((assistant) => ({
        ...assistant,
        content: assistant.content
          ? `${assistant.content}\n\nNote: ${message}`
          : `I couldn’t complete that request. ${message}`,
      }));
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitMessage();
    }
  }

  function closeWidget() {
    if (busy) abortRef.current?.abort();
    setIsOpen(false);
  }

  return (
    <>
      {isOpen && (
        <section
          className="chat-widget-panel"
          aria-label="Hamilton City Assistant chat"
        >
          <header className="chat-widget-header">
            <div className="chat-widget-brand">
              <div className="chat-widget-mark">H</div>

              <div>
                <strong>The Hammer</strong>

                <span>
                  {online === true ? (
                    <>
                      <i className="status-dot online" /> Ready to help
                    </>
                  ) : online === false ? (
                    <>
                      <i className="status-dot offline" /> Service unavailable
                    </>
                  ) : (
                    "Checking connection…"
                  )}
                </span>
              </div>
            </div>

            <div className="chat-widget-controls">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize chat"
              >
                <Minus size={17} />
              </button>

              <button
                type="button"
                onClick={closeWidget}
                aria-label="Close chat"
              >
                <X size={18} />
              </button>
            </div>
          </header>

          <div className="chat-widget-messages">
            <div className="chat-widget-intro">
              <span>HAMILTON CITY ASSISTANT</span>

              <p>
                The Hammer is still under development and may provide inaccurate or incomplete answers. Please verify all
                information with the official City of Hamilton website.
              </p>
            </div>

            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}

            <div ref={bottomRef} />
          </div>

          <div className="chat-widget-composer-wrap">
            {online === false && (
              <div className="chat-widget-offline">
                <WifiOff size={14} /> The assistant API is currently unreachable. Please Wait 30 seconds and refresh.
              </div>
            )}

            <form
              className="chat-widget-composer"
              onSubmit={(event) => void submitMessage(event)}
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a question…"
                rows={1}
                disabled={busy}
                aria-label="Your question"
              />

              <button
                type="submit"
                disabled={!input.trim() || busy}
                aria-label="Send message"
              >
                {busy ? <span className="send-spinner" /> : <ArrowUp size={18} />}
              </button>
            </form>

            <div className="chat-widget-footnote">
              <span>
                <Wifi size={12} /> Responses may take a moment
              </span>

              <span>Independent project · Not a City service</span>
            </div>
          </div>
        </section>
      )}

      <button
        type="button"
        className={`chat-widget-launcher ${isOpen ? "launcher-open" : ""}`}
        onClick={() => setIsOpen((current) => !current)}
        aria-label={
          isOpen ? "Hide Hamilton City Assistant" : "Open Hamilton City Assistant"
        }
        aria-expanded={isOpen}
      >
        {isOpen ? <ChevronDown size={23} /> : <MessageCircle size={23} />}

        {!isOpen && <span>Ask about Hamilton</span>}
        {isOpen && <span>Chat</span>}

        <Check className="launcher-check" size={14} />
      </button>
    </>
  );
}
