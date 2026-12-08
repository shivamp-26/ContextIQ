"use client";

import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import { BookOpenText } from "lucide-react";

export default function ChatWindow({ messages, loadingLabel, onFollowUp }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loadingLabel]);

  if (messages.length === 0 && !loadingLabel) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <div className="rounded-full bg-amber-highlight/15 p-4 text-amber-deep">
          <BookOpenText size={26} />
        </div>
        <h2 className="font-display text-xl text-ink-900 dark:text-paper">Ask your documents anything</h2>
        <p className="max-w-sm text-sm text-ink-600 dark:text-ink-400">
          Upload a PDF from the sidebar, then ask a question — Inkling will answer with citations
          straight from the page.
        </p>
      </div>
    );
  }

  return (
    <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-4 py-6 md:px-10">
      {messages.map((m, i) => (
        <MessageBubble key={i} message={m} onFollowUp={onFollowUp} />
      ))}
      {loadingLabel && <TypingIndicator label={loadingLabel} />}
      <div ref={bottomRef} />
    </div>
  );
}
