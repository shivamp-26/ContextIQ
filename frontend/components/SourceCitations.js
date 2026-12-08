"use client";

import { FileText } from "lucide-react";

export default function SourceCitations({ sources }) {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {sources.map((s, i) => (
        <div
          key={i}
          title={s.snippet}
          className="group flex max-w-xs items-start gap-1.5 rounded-lg border border-amber-highlight/40 bg-amber-highlight/10 px-2.5 py-1.5 text-xs text-ink-800 dark:text-paper"
        >
          <FileText size={13} className="mt-0.5 shrink-0 text-amber-deep" />
          <div className="min-w-0">
            <div className="truncate font-medium">
              {s.document}
              {s.page ? <span className="text-ink-600 dark:text-ink-400"> · Page {s.page}</span> : null}
            </div>
            <div className="truncate text-[11px] text-ink-600 dark:text-ink-400">{s.snippet}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
