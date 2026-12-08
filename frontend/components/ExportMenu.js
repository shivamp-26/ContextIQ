"use client";

import { useState, useRef, useEffect } from "react";
import { Download, FileDown, FileText, File } from "lucide-react";

function toMarkdown(messages) {
  return messages
    .map((m) => `**${m.role === "user" ? "You" : "Inkling"}:**\n\n${m.content}\n`)
    .join("\n---\n\n");
}

function toPlainText(messages) {
  return messages.map((m) => `${m.role === "user" ? "You" : "Inkling"}: ${m.content}`).join("\n\n");
}

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function exportPdf(messages, title) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(title, margin, y);
  y += 28;

  messages.forEach((m) => {
    if (y > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(m.role === "user" ? "#1d4ed8" : "#b45309");
    doc.text(m.role === "user" ? "You" : "Inkling", margin, y);
    y += 16;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor("#1a1a1a");
    const lines = doc.splitTextToSize(m.content || "", maxWidth);
    lines.forEach((line) => {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += 14;
    });
    y += 12;
  });

  doc.save(`${title}.pdf`);
}

export default function ExportMenu({ messages, title = "inkling-chat" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const disabled = !messages || messages.length === 0;

  return (
    <div className="relative" ref={ref}>
      <button
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-full border border-ink-200/50 px-3 py-1.5 text-xs font-medium text-ink-800 transition hover:bg-paper-soft disabled:opacity-40 dark:border-ink-700 dark:text-paper dark:hover:bg-ink-800"
      >
        <Download size={13} />
        Export
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-xl border border-ink-200/50 bg-paper shadow-card dark:border-ink-700 dark:bg-ink-900">
          <button
            onClick={() => { exportPdf(messages, title); setOpen(false); }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-paper-soft dark:hover:bg-ink-800"
          >
            <FileDown size={14} /> PDF
          </button>
          <button
            onClick={() => { download(`${title}.md`, toMarkdown(messages), "text/markdown"); setOpen(false); }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-paper-soft dark:hover:bg-ink-800"
          >
            <FileText size={14} /> Markdown
          </button>
          <button
            onClick={() => { download(`${title}.txt`, toPlainText(messages), "text/plain"); setOpen(false); }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-paper-soft dark:hover:bg-ink-800"
          >
            <File size={14} /> Plain text
          </button>
        </div>
      )}
    </div>
  );
}
