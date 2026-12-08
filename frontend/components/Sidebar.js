"use client";

import { useState } from "react";
import Link from "next/link";
import { PenLine, MessagesSquare, FileStack, Trash2, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import DocumentManager from "./DocumentManager";
import ThemeToggle from "./ThemeToggle";

export default function Sidebar({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  documents,
  selectedDocIds,
  onSelectionChange,
  onDocumentsChanged,
  collapsed,
  onToggleCollapse,
}) {
  const [tab, setTab] = useState("chats");

  if (collapsed) {
    return (
      <div className="flex h-full w-14 flex-col items-center gap-3 border-r border-ink-200/40 bg-paper-soft/60 py-4 dark:border-ink-800 dark:bg-ink-900/60">
        <button onClick={onToggleCollapse} className="rounded-lg p-2 hover:bg-paper-soft dark:hover:bg-ink-800">
          <PanelLeftOpen size={17} />
        </button>
        <button onClick={onNewChat} className="rounded-lg p-2 text-amber-deep hover:bg-paper-soft dark:hover:bg-ink-800">
          <PenLine size={17} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-72 shrink-0 flex-col border-r border-ink-200/40 bg-paper-soft/60 dark:border-ink-800 dark:bg-ink-900/60">
      <div className="flex items-center justify-between px-4 pt-4">
        <Link href="/" className="font-display text-lg font-semibold text-ink-900 dark:text-paper">
          Inkling
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button onClick={onToggleCollapse} className="rounded-lg p-2 hover:bg-paper-soft dark:hover:bg-ink-800">
            <PanelLeftClose size={16} />
          </button>
        </div>
      </div>

      <button
        onClick={onNewChat}
        className="mx-4 mt-4 flex items-center justify-center gap-2 rounded-xl bg-ink-900 px-3 py-2 text-sm font-medium text-paper transition hover:opacity-90 dark:bg-amber-highlight dark:text-ink-950"
      >
        <PenLine size={15} /> New chat
      </button>

      <div className="mx-4 mt-4 flex rounded-lg bg-paper-dim/70 p-1 text-xs dark:bg-ink-800">
        <button
          onClick={() => setTab("chats")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 transition ${
            tab === "chats" ? "bg-paper shadow-sm dark:bg-ink-950" : "text-ink-600 dark:text-ink-400"
          }`}
        >
          <MessagesSquare size={13} /> Chats
        </button>
        <button
          onClick={() => setTab("docs")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 transition ${
            tab === "docs" ? "bg-paper shadow-sm dark:bg-ink-950" : "text-ink-600 dark:text-ink-400"
          }`}
        >
          <FileStack size={13} /> Documents
        </button>
      </div>

      <div className="scrollbar-thin mt-3 flex-1 overflow-y-auto px-3 pb-4">
        {tab === "chats" ? (
          <div className="flex flex-col gap-1">
            {sessions.length === 0 && (
              <p className="px-2 py-2 text-xs text-ink-600 dark:text-ink-400">
                Your past conversations will show up here.
              </p>
            )}
            {sessions.map((s) => (
              <div
                key={s.session_id}
                className={`group flex items-center gap-1 rounded-lg px-2 py-2 text-sm transition ${
                  s.session_id === activeSessionId
                    ? "bg-paper dark:bg-ink-800"
                    : "hover:bg-paper/70 dark:hover:bg-ink-800/60"
                }`}
              >
                <button onClick={() => onSelectSession(s.session_id)} className="min-w-0 flex-1 truncate text-left">
                  {s.title}
                </button>
                <button
                  onClick={() => onDeleteSession(s.session_id)}
                  className="shrink-0 rounded p-1 text-ink-400 opacity-0 transition hover:text-red-500 group-hover:opacity-100"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <DocumentManager
            documents={documents}
            selectedIds={selectedDocIds}
            onSelectionChange={onSelectionChange}
            onChanged={onDocumentsChanged}
          />
        )}
      </div>
    </div>
  );
}
