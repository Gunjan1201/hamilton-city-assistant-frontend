
import {
  ExternalLink,
  UserRound,
  FileText,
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

function getDomain(value: string): string {
  try {
    return new URL(value).hostname.replace(/^www\./, "");
  } catch {
    return "Official source";
  }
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
          <div className="chat-widget-mark">H</div>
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
            <section className="sources-section">
              <div className="sources-heading">
                <div className="chat-widget-mark sources-mark">H</div>
                <span>Official City of Hamilton sources</span>
              </div>

              <div className="sources-list">
                {message.sources.map((source, index) => {
                  const url = safeUrl(source.url);

                  const title =
                    source.title ||
                    source.label ||
                    `Source ${index + 1}`;

                  const domain = url
                    ? getDomain(url)
                    : "Official City information";

                  return (
                    <div
                      className="source-item"
                      key={`${title}-${index}`}
                    >
                      <FileText
                        className="source-icon"
                        size={18}
                      />

                      <div className="source-details">
                        {url ? (
                          <a
                            className="source-link"
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {title}
                          </a>
                        ) : (
                          <span className="source-title">
                            {title}
                          </span>
                        )}

                        <span className="source-domain">
                          {domain}
                        </span>
                      </div>

                      {url && (
                        <ExternalLink
                          className="source-external-icon"
                          size={15}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
      </div>
    </article>
  );
}
