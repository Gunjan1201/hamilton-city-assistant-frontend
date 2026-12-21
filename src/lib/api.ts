import type {
  ChatRequest,
  ChatResponse,
  ChatSource,
} from "../types/chat";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

interface StreamCallbacks {
  onStart: (conversationId: string) => void;
  onToken: (text: string) => void;
  onSources: (sources: ChatSource[]) => void;
}

function getErrorMessage(
  data: unknown,
  fallback: string,
): string {
  if (typeof data === "object" && data !== null) {
    if ("detail" in data) {
      const detail = (data as { detail: unknown }).detail;

      if (typeof detail === "string") {
        return detail;
      }
    }

    if (
      "message" in data &&
      typeof (data as { message: unknown }).message === "string"
    ) {
      return (data as { message: string }).message;
    }
  }

  return fallback;
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      signal: AbortSignal.timeout(5000),
    });

    return response.ok;
  } catch {
    return false;
  }
}

export async function sendChatMessage(
  request: ChatRequest,
): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      getErrorMessage(data, `Request failed (${response.status}).`),
    );
  }

  return data as ChatResponse;
}

export async function streamChatMessage(
  request: ChatRequest,
  callbacks: StreamCallbacks,
  signal: AbortSignal,
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/chat/stream`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify(request),
      signal,
    },
  );

  if (!response.ok) {
    const data: unknown = await response.json().catch(() => null);

    throw new Error(
      getErrorMessage(data, `Request failed (${response.status}).`),
    );
  }

  if (!response.body) {
    throw new Error("The server did not return a response stream.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";

  function processEvent(rawEvent: string) {
    let eventName = "message";
    const dataLines: string[] = [];

    for (const line of rawEvent.split(/\r?\n/)) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length === 0) {
      return;
    }

    const rawData = dataLines.join("\n");

    let data: Record<string, unknown>;

    try {
      data = JSON.parse(rawData) as Record<string, unknown>;
    } catch {
      data = { text: rawData };
    }

    if (eventName === "start") {
      if (typeof data.conversation_id === "string") {
        callbacks.onStart(data.conversation_id);
      }
    }

    if (eventName === "token") {
      if (typeof data.text === "string") {
        callbacks.onToken(data.text);
      }
    }

    if (eventName === "sources") {
      if (Array.isArray(data.sources)) {
        callbacks.onSources(data.sources as ChatSource[]);
      }
    }

    if (eventName === "done") {
      if (Array.isArray(data.sources)) {
        callbacks.onSources(data.sources as ChatSource[]);
      }
    }

    if (eventName === "error") {
      throw new Error(
        typeof data.message === "string"
          ? data.message
          : "The streaming request failed.",
      );
    }
  }

  try {
    while (true) {
      const { value, done } = await reader.read();

      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split(/\r?\n\r?\n/);

      buffer = events.pop() ?? "";

      for (const event of events) {
        processEvent(event);
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      processEvent(buffer);
    }
  } finally {
    reader.releaseLock();
  }
}