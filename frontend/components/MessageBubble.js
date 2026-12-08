"use client";

import { useState } from "react";
import { Check, Copy, Zap, Hash } from "lucide-react";
import Markdown from "./Markdown";
import RouteBadge from "./RouteBadge";
import SourceCitations from "./SourceCitations";
import FollowUpChips from "./FollowUpChips";

export default function MessageBubble({ message, onFollowUp }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  function copy() {
    navigator.clipboard.writeText(message.content || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (isUser) {
    return (
      <div className="flex justify-end animate-rise">
        <div className="max-w-[75%] rounded-2xl rounded-tr-sm bg-ink-900 px-4 py-2.5 text-sm text-paper dark:bg-route-index/90 dark:text-ink-950">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start animate-rise">
      <div className="dog-ear max-w-[85%] rounded-2xl rounded-tl-sm border border-ink-200/40 bg-paper px-4 py-3 text-sm shadow-card dark:border-ink-700 dark:bg-ink-900">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {message.route && <RouteBadge route={message.route} />}
          {(message.latencyMs || message.tokens) && (
            <span className="inline-flex items-center gap-2 text-[11px] text-ink-600 dark:text-ink-400">
              {message.latencyMs != null && (
                <span className="inline-flex items-center gap-1">
                  <Zap size={11} /> {message.latencyMs}ms
                </span>
              )}
              {message.tokens != null && (
                <span className="inline-flex items-center gap-1">
                  <Hash size={11} /> {message.tokens} tokens
                </span>
              )}
            </span>
          )}
        </div>

        <Markdown content={message.content} />

        <SourceCitations sources={message.sources} />
        <FollowUpChips questions={message.followUps} onPick={onFollowUp} />

        <div className="mt-2 flex justify-end">
          <button
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-ink-600 transition hover:bg-paper-soft dark:text-ink-400 dark:hover:bg-ink-800"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}
