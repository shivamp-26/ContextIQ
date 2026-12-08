import Link from "next/link";
import {
  BookOpenText,
  FileStack,
  Route,
  History,
  Download,
  Code2,
  Sparkles,
  MousePointerClick,
  ArrowRight,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const FEATURES = [
  {
    icon: FileStack,
    title: "Multi-document library",
    body: "Drag in as many PDFs as you like, then pick exactly which ones a conversation should draw from.",
  },
  {
    icon: BookOpenText,
    title: "Citations you can check",
    body: "Every answer links back to the exact document and page it came from — no more taking the model's word for it.",
  },
  {
    icon: Route,
    title: "See how it answered",
    body: "A route badge shows whether Inkling used your documents, a live web search, or general knowledge.",
  },
  {
    icon: History,
    title: "Full conversation history",
    body: "Every chat is saved and reopenable from the sidebar, so you never lose a thread.",
  },
  {
    icon: Download,
    title: "Export anywhere",
    body: "Download a conversation as a PDF, Markdown, or plain text file in one click.",
  },
  {
    icon: Code2,
    title: "Real formatting",
    body: "Tables, headings, and syntax-highlighted code blocks render properly, not as a wall of plain text.",
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-dvh bg-paper text-ink-900 dark:bg-ink-950 dark:text-paper">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="font-display text-lg font-semibold">Inkling</div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/chat"
            className="rounded-full bg-ink-900 px-4 py-2 text-sm font-medium text-paper transition hover:opacity-90 dark:bg-amber-highlight dark:text-ink-950"
          >
            Start chat
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 pb-20 pt-10 text-center md:pt-16">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-200/50 px-3 py-1 text-xs text-ink-600 dark:border-ink-700 dark:text-ink-400">
          <Sparkles size={12} /> Adaptive retrieval, page-level citations
        </span>
        <h1 className="mt-6 font-display text-4xl font-semibold leading-tight md:text-6xl">
          Ask your documents
          <br />
          <span className="highlight-swipe">anything</span>, get the receipts.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-ink-600 dark:text-ink-400 md:text-lg">
          Upload a stack of PDFs. Inkling reads them, decides when it needs the web or its own
          knowledge instead, and always shows you exactly which page an answer came from.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/chat"
            className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-6 py-3 text-sm font-medium text-paper shadow-card transition hover:opacity-90 dark:bg-amber-highlight dark:text-ink-950"
          >
            Start chat <ArrowRight size={15} />
          </Link>
          <a
            href="#features"
            className="inline-flex items-center gap-2 rounded-full border border-ink-200/60 px-6 py-3 text-sm font-medium transition hover:bg-paper-soft dark:border-ink-700 dark:hover:bg-ink-800"
          >
            See what it does
          </a>
        </div>
      </section>

      {/* Product preview mock */}
      <section className="mx-auto max-w-4xl px-6 pb-24">
        <div className="overflow-hidden rounded-2xl border border-ink-200/50 bg-paper-soft shadow-card dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center gap-1.5 border-b border-ink-200/50 px-4 py-3 dark:border-ink-800">
            <span className="h-2.5 w-2.5 rounded-full bg-route-search/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-highlight/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-route-general/70" />
            <span className="ml-3 text-xs text-ink-600 dark:text-ink-400">inkling — Q3-strategy.pdf</span>
          </div>
          <div className="grid gap-4 p-5 md:grid-cols-[1fr_2fr]">
            <div className="hidden flex-col gap-2 rounded-xl bg-paper p-3 dark:bg-ink-950 md:flex">
              <div className="text-[11px] font-medium text-ink-600 dark:text-ink-400">Documents</div>
              {["Q3-strategy.pdf", "market-notes.pdf", "roadmap.txt"].map((f) => (
                <div key={f} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs">
                  <FileStack size={12} className="text-amber-deep" /> {f}
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-3">
              <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-ink-900 px-3 py-2 text-xs text-paper dark:bg-route-index/90 dark:text-ink-950">
                What's our projected runway after the Q3 hires?
              </div>
              <div className="dog-ear max-w-[85%] rounded-2xl rounded-tl-sm border border-ink-200/50 bg-paper px-3 py-2.5 text-xs dark:border-ink-700 dark:bg-ink-950">
                <span className="mb-1.5 inline-flex items-center gap-1 rounded-full border border-route-index/30 bg-route-index/10 px-2 py-0.5 text-[10px] text-route-index">
                  <BookOpenText size={10} /> Indexed documents
                </span>
                <p>Roughly 14 months, assuming the two senior hires start in October...</p>
                <div className="mt-2 inline-flex items-center gap-1 rounded-md border border-amber-highlight/40 bg-amber-highlight/10 px-2 py-1 text-[10px]">
                  Q3-strategy.pdf · Page 4
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="mb-10 text-center font-display text-2xl font-semibold md:text-3xl">
          Everything you'd want from a document assistant
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-2xl border border-ink-200/50 bg-paper-soft/60 p-5 transition hover:border-amber-highlight/50 dark:border-ink-800 dark:bg-ink-900/60"
            >
              <div className="mb-3 inline-flex rounded-lg bg-amber-highlight/15 p-2 text-amber-deep">
                <Icon size={18} />
              </div>
              <h3 className="mb-1.5 font-medium">{title}</h3>
              <p className="text-sm text-ink-600 dark:text-ink-400">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Secondary CTA */}
      <section className="mx-auto max-w-3xl px-6 pb-24 text-center">
        <div className="rounded-2xl border border-ink-200/50 bg-paper-soft/60 px-8 py-12 dark:border-ink-800 dark:bg-ink-900/60">
          <MousePointerClick className="mx-auto mb-4 text-amber-deep" size={26} />
          <h2 className="font-display text-2xl font-semibold">Drop in a PDF and try it now</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-600 dark:text-ink-400">
            No setup beyond the upload — start a conversation and see the citations for yourself.
          </p>
          <Link
            href="/chat"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink-900 px-6 py-3 text-sm font-medium text-paper transition hover:opacity-90 dark:bg-amber-highlight dark:text-ink-950"
          >
            Start chat <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-ink-200/40 px-6 py-8 text-center text-xs text-ink-600 dark:border-ink-800 dark:text-ink-400">
        Inkling — built on an adaptive RAG pipeline (LangGraph + FAISS).
      </footer>
    </main>
  );
}
