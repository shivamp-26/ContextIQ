"use client";

export default function TypingIndicator({ label = "Thinking" }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm bg-paper-soft px-4 py-3 text-sm text-ink-600 dark:bg-ink-800 dark:text-ink-400 w-fit">
      <span>{label}</span>
      <span className="flex gap-1">
        <span className="h-1.5 w-1.5 rounded-full bg-current animate-blink1" />
        <span className="h-1.5 w-1.5 rounded-full bg-current animate-blink2" />
        <span className="h-1.5 w-1.5 rounded-full bg-current animate-blink3" />
      </span>
    </div>
  );
}
