"use client";

import { useEffect, useState, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import Sidebar from "@/components/Sidebar";
import ChatWindow from "@/components/ChatWindow";
import ChatInput from "@/components/ChatInput";
import ExportMenu from "@/components/ExportMenu";
import { api } from "@/lib/api";

export default function ChatPage() {
  const [sessionId, setSessionId] = useState(() => uuidv4());
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState("");
  const [sessions, setSessions] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [collapsed, setCollapsed] = useState(false);

  const refreshSessions = useCallback(async () => {
    try {
      const data = await api.listSessions();
      setSessions(data.sessions || []);
    } catch (e) {
      // Backend / Mongo may not be reachable yet — fail quietly in the UI.
    }
  }, []);

  const refreshDocuments = useCallback(async () => {
    try {
      const data = await api.listDocuments();
      setDocuments(data.documents || []);
    } catch (e) {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshSessions();
    refreshDocuments();
  }, [refreshSessions, refreshDocuments]);

  function newChat() {
    setSessionId(uuidv4());
    setMessages([]);
  }

  async function selectSession(id) {
    setSessionId(id);
    setLoadingLabel("Loading conversation...");
    try {
      const data = await api.getSession(id);
      const loaded = data.messages.map((m) => {
        const extra = m.extra || {};
        return {
          role: m.type === "human" ? "user" : "assistant",
          content: m.content,
          route: extra.route,
          sources: extra.sources,
          followUps: extra.follow_up_questions,
          latencyMs: extra.latency_ms,
          tokens: extra.tokens,
        };
      });
      setMessages(loaded);
    } catch (e) {
      setMessages([]);
    }
    setLoadingLabel("");
  }

  async function deleteSession(id) {
    await api.deleteSession(id);
    if (id === sessionId) newChat();
    refreshSessions();
  }

  async function sendMessage(text) {
    const question = (text ?? input).trim();
    if (!question || sending) return;

    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    setSending(true);
    setLoadingLabel("Thinking...");

    try {
      const data = await api.query({ query: question, sessionId, docIds: selectedDocIds });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.result,
          route: data.route,
          sources: data.sources,
          followUps: data.follow_up_questions,
          latencyMs: data.latency_ms,
          tokens: data.tokens,
        },
      ]);
      refreshSessions();
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Something went wrong: ${e.message}` },
      ]);
    } finally {
      setSending(false);
      setLoadingLabel("");
    }
  }

  async function handleFiles(files) {
    setLoadingLabel(`Processing ${files[0].name}${files.length > 1 ? ` +${files.length - 1} more` : ""}...`);
    for (const file of files) {
      try {
        await api.uploadDocument(file, file.name);
      } catch (e) {
        // surfaced via document manager on next refresh
      }
    }
    await refreshDocuments();
    setLoadingLabel("");
  }

  return (
    <div className="flex h-dvh bg-paper dark:bg-ink-950">
      <Sidebar
        sessions={sessions}
        activeSessionId={sessionId}
        onNewChat={newChat}
        onSelectSession={selectSession}
        onDeleteSession={deleteSession}
        documents={documents}
        selectedDocIds={selectedDocIds}
        onSelectionChange={setSelectedDocIds}
        onDocumentsChanged={refreshDocuments}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-ink-200/40 px-4 py-3 md:px-10 dark:border-ink-800">
          <div className="text-sm text-ink-600 dark:text-ink-400">
            {selectedDocIds.length > 0
              ? `Chatting with ${selectedDocIds.length} document${selectedDocIds.length === 1 ? "" : "s"}`
              : documents.length > 0
              ? "Chatting with all documents"
              : "No documents uploaded yet"}
          </div>
          <ExportMenu messages={messages} title="inkling-chat" />
        </div>

        <ChatWindow messages={messages} loadingLabel={loadingLabel} onFollowUp={sendMessage} />

        <div className="px-4 pb-6 pt-2 md:px-10">
          <ChatInput
            value={input}
            onChange={setInput}
            onSend={() => sendMessage()}
            onFiles={handleFiles}
            sending={sending}
          />
        </div>
      </div>
    </div>
  );
}
