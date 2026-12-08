"use client";

import { useRef, useState } from "react";
import { SendHorizonal, Paperclip, Loader2 } from "lucide-react";

export default function ChatInput({ value, onChange, onSend, onFiles, sending, disabled }) {
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  function submit(e) {
    e?.preventDefault();
    if (!value.trim() || sending) return;
    onSend();
  }

  return (
    <form
      onSubmit={submit}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const files = Array.from(e.dataTransfer.files).filter(
          (f) => f.name.endsWith(".pdf") || f.name.endsWith(".txt")
        );
        if (files.length) onFiles(files);
      }}
      className={`flex items-end gap-2 rounded-2xl border px-3 py-2 shadow-card transition ${
        dragOver
          ? "border-amber-highlight bg-amber-highlight/10"
          : "border-ink-200/50 bg-paper dark:border-ink-700 dark:bg-ink-900"
      }`}
    >
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="mb-1 shrink-0 rounded-lg p-2 text-ink-600 hover:bg-paper-soft dark:text-ink-400 dark:hover:bg-ink-800"
        title="Attach a document"
      >
        <Paperclip size={17} />
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.txt"
        multiple
        className="hidden"
        onChange={(e) => e.target.files && onFiles(Array.from(e.target.files))}
      />
      <textarea
        rows={1}
        value={value}
        disabled={disabled}
        placeholder={dragOver ? "Drop your file to upload..." : "Ask something about your documents..."}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) submit(e);
        }}
        className="max-h-40 flex-1 resize-none bg-transparent py-2 text-sm outline-none placeholder:text-ink-600/60 dark:placeholder:text-ink-400/60"
      />
      <button
        type="submit"
        disabled={!value.trim() || sending || disabled}
        className="mb-1 shrink-0 rounded-lg bg-ink-900 p-2.5 text-paper transition hover:opacity-90 disabled:opacity-30 dark:bg-amber-highlight dark:text-ink-950"
      >
        {sending ? <Loader2 size={16} className="animate-spin" /> : <SendHorizonal size={16} />}
      </button>
    </form>
  );
}
