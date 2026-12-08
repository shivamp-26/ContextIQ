"use client";

import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";

export default function UploadDropzone({ onFiles, uploading }) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  function handleFiles(fileList) {
    const files = Array.from(fileList).filter(
      (f) => f.name.endsWith(".pdf") || f.name.endsWith(".txt")
    );
    if (files.length) onFiles(files);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-3 py-5 text-center text-xs transition ${
        dragOver
          ? "border-amber-highlight bg-amber-highlight/10"
          : "border-ink-200/50 hover:border-amber-highlight/60 dark:border-ink-700"
      }`}
    >
      <UploadCloud size={18} className={uploading ? "animate-bounce text-amber-deep" : "text-ink-600 dark:text-ink-400"} />
      <div className="text-ink-800 dark:text-paper">
        {uploading ? "Uploading..." : "Drop PDFs here, or click to browse"}
      </div>
      <div className="text-ink-600 dark:text-ink-400">PDF or TXT</div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.txt"
        multiple
        className="hidden"
        onChange={(e) => e.target.files && handleFiles(e.target.files)}
      />
    </div>
  );
}
