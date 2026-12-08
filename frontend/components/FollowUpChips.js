"use client";

import { ArrowUpRight } from "lucide-react";

export default function FollowUpChips({ questions, onPick }) {
  if (!questions || questions.length === 0) return null;

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {questions.map((q, i) => (
        <button
          key={i}
          onClick={() => onPick(q)}
          className="inline-flex items-center gap-1 rounded-full border border-ink-200/50 px-3 py-1.5 text-xs text-ink-800 transition hover:border-amber-highlight hover:bg-amber-highlight/10 dark:border-ink-700 dark:text-paper dark:hover:border-amber-highlight"
        >
          {q}
          <ArrowUpRight size={12} />
        </button>
      ))}
    </div>
  );
}
