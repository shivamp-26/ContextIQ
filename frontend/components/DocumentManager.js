"use client";

import { useState } from "react";
import { FileText, Trash2, Loader2, CheckSquare, Square } from "lucide-react";
import UploadDropzone from "./UploadDropzone";
import { api } from "@/lib/api";

export default function DocumentManager({ documents, selectedIds, onSelectionChange, onChanged }) {
  const [uploading, setUploading] = useState(false);
  const [progressLabel, setProgressLabel] = useState("");
  const [error, setError] = useState("");

  async function handleFiles(files) {
    setError("");
    for (const file of files) {
      setUploading(true);
      setProgressLabel(`Processing ${file.name}...`);
      try {
        await api.uploadDocument(file, file.name);
      } catch (e) {
        setError(e.message || "Upload failed");
      }
    }
    setUploading(false);
    setProgressLabel("");
    onChanged();
  }

  async function handleDelete(docId) {
    try {
      await api.deleteDocument(docId);
      onSelectionChange(selectedIds.filter((id) => id !== docId));
      onChanged();
    } catch (e) {
      setError(e.message || "Delete failed");
    }
  }

  function toggle(docId) {
    if (selectedIds.includes(docId)) {
      onSelectionChange(selectedIds.filter((id) => id !== docId));
    } else {
      onSelectionChange([...selectedIds, docId]);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <UploadDropzone onFiles={handleFiles} uploading={uploading} />
      {progressLabel && (
        <div className="flex items-center gap-2 text-[11px] text-amber-deep">
          <Loader2 size={12} className="animate-spin" /> {progressLabel}
        </div>
      )}
      {error && <div className="text-[11px] text-red-500">{error}</div>}

      <div className="flex flex-col gap-1.5">
        {documents.length === 0 && (
          <p className="px-1 text-xs text-ink-600 dark:text-ink-400">
            No documents yet — upload one to start chatting with it.
          </p>
        )}
        {documents.map((doc) => {
          const selected = selectedIds.includes(doc.id);
          return (
            <div
              key={doc.id}
              className="group flex items-start gap-2 rounded-lg border border-transparent px-2 py-1.5 hover:border-ink-200/50 dark:hover:border-ink-700"
            >
              <button onClick={() => toggle(doc.id)} className="mt-0.5 shrink-0 text-amber-deep">
                {selected ? <CheckSquare size={15} /> : <Square size={15} className="text-ink-400" />}
              </button>
              <FileText size={14} className="mt-0.5 shrink-0 text-ink-600 dark:text-ink-400" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium text-ink-900 dark:text-paper">{doc.filename}</div>
                <div className="truncate text-[10px] text-ink-600 dark:text-ink-400">
                  {doc.num_pages} page{doc.num_pages === 1 ? "" : "s"} · {doc.num_chunks} chunks
                </div>
              </div>
              <button
                onClick={() => handleDelete(doc.id)}
                className="shrink-0 rounded p-1 text-ink-400 opacity-0 transition hover:text-red-500 group-hover:opacity-100"
                title="Delete document"
              >
                <Trash2 size={13} />
              </button>
            </div>
          );
        })}
      </div>
      {documents.length > 0 && (
        <p className="px-1 text-[10px] text-ink-600 dark:text-ink-400">
          {selectedIds.length === 0
            ? "No documents selected — Inkling will search all of them."
            : `Chatting with ${selectedIds.length} selected document${selectedIds.length === 1 ? "" : "s"}.`}
        </p>
      )}
    </div>
  );
}
