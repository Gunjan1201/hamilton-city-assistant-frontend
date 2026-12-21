export interface ChatRequest {
  message: string;
  conversation_id?: string;
}

export interface ChatSource {
  label?: string;
  title?: string;
  url?: string;
  category?: string;
}

export interface ChatResponse {
  conversation_id: string;
  answer: string;
  status: string;
  sources?: ChatSource[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
  createdAt: number;
}

export interface Conversation {
  // Frontend-only ID used for sidebar and UI state.
  id: string;

  // Backend-issued ID used for API requests.
  serverConversationId?: string;

  title: string;
  messages: ChatMessage[];
  updatedAt: number;
}