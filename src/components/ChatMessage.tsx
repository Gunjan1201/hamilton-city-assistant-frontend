
import {
  ExternalLink,
  UserRound,
  Landmark,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import type {
  ChatMessage as MessageType,
} from "../types/chat";

interface Props {
  message: MessageType;
}

function safeUrl(value?: string): string | null {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);

    if (
      url.protocol === "https:" ||
      url.protocol === "http:"
    ) {
      return url.toString();
    }
  } catch {
    return null;
  }

  return null;
}

function removeSourcesSection(content: string): string {
  return content
    .replace(
      /\n\s*Sources:\s*(?:\n\s*\[S\d+\]\s*)*$/i,
      "",
    )
    .trim();
}

export default function ChatMessage({ message }: Props) {
  const isUser = message.role === "user";

  const displayContent = isUser
    ? message.content
    : removeSourcesSection(message.content);

  return (
    <article
      className={`message-row ${
        isUser ? "user-row" : "assistant-row"
      }`}
    >
      <div
        className={`message-avatar ${
          isUser ? "user-avatar" : "assistant-avatar"
        }`}
      >
        {isUser ? (
          <UserRound size={18} />
        ) : (
          <Landmark size={18} />
        )}
      </div>

      <div className="message-content">
        <div className="message-author">
          {isUser ? "You" : "The Hammer"}
        </div>

        <div className="message-text">
          {displayContent ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ href, children }) => {
                  const url = safeUrl(href);

                  if (!url) {
                    return <>{children}</>;
                  }

                  return (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {children}
                    </a>
                  );
                },
              }}
            >
              {displayContent}
            </ReactMarkdown>
          ) : (
            <span className="typing-indicator">
              <i />
              <i />
              <i />
            </span>
          )}
        </div>

        {!isUser &&
          message.sources &&
          message.sources.length > 0 && (
            <div className="sources-section">
              <div className="sources-heading">
                Official City sources
              </div>

              {message.sources.map((source, index) => {
                const url = safeUrl(source.url);

                const title =
                  source.title ||
                  source.label ||
                  `Source ${index + 1}`;

                return (
                  <div
                    className="source-item"
                    key={`${title}-${index}`}
                  >
                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>{title}</span>
                        <ExternalLink size={14} />
                      </a>
                    ) : (
                      <span>{title}</span>
                    )}

                    {source.category && (
                      <span className="source-category">
                        {source.category}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
      </div>
    </article>
  );
}
