<<<<<<< HEAD
# ContextIQ

Ask your documents anything, and get an answer with the exact page it came from.

ContextIQ is an adaptive RAG app: it reads your uploaded PDFs, and for every question decides
=======
# ContextIQ

Ask your documents anything, and get an answer with the exact page it came from.

ContextIQ is an adaptive RAG app: it reads your uploaded PDFs, and for every question decides
>>>>>>> 0d248504b04b428f7ab3584f869fece7b040548a
whether to answer from your **documents**, a live **web search**, or its own **general
knowledge** — then shows you which one it used.

## What's inside

- **`backend/`** — FastAPI + LangGraph adaptive RAG pipeline (FAISS vector store, **Gemini** for
  the LLM and embeddings — free tier, no billing required — plus Tavily web search and
  MongoDB-backed chat history).
- **`frontend/`** — Next.js 14 + Tailwind chat UI (App Router, JavaScript).

## Features

- Modern chat UI with a sidebar, in place of the old Streamlit app
- Multi-PDF upload with a document manager (view, select, delete)
- Drag & drop upload, from the sidebar or straight into the chat box
- Citations after every answer — document name **and** page number
- A route badge showing whether the answer came from your documents, the web, or general
  knowledge
- Chat history sidebar — every conversation is saved and reopenable
- Export any conversation as PDF, Markdown, or plain text
- Response time + token count shown under every answer
- Landing page with a "Start chat" call to action
- Dark mode
- Markdown + syntax-highlighted code rendering in responses
- Copy button on every response
- 2–3 suggested follow-up questions after each answer
- Upload/processing/thinking progress states instead of a blank screen
- One-command Docker setup

## Getting free API keys

You need two keys, both free with no credit card required:

- **Gemini** (`GOOGLE_API_KEY`) — go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey),
  sign in with a Google account, click "Create API key". The free tier covers `gemini-2.0-flash`
  (chat) and `text-embedding-004` (embeddings), which is what this app uses. Free tier has rate
  limits (roughly 15 requests/minute, 1500/day) — fine for personal use, but you'll hit them if
  you hammer it with rapid-fire requests.
- **Tavily** (`TAVILY_API_KEY`) — go to [tavily.com](https://tavily.com), sign up, and grab your
  key from the dashboard. Free tier is 1,000 searches/month, no card needed. This powers the
  "web search" route only; the app still works without it, it'll just fail if a question ever
  routes to web search.

## Run it with Docker (recommended)

1. Copy `backend/.env.example` to `backend/.env` and fill in your keys:

   ```
   GOOGLE_API_KEY=...
   TAVILY_API_KEY=tvly-...
   ```

2. From the project root:

   ```bash
   docker compose up --build
   ```

3. Open **http://localhost:3000**. The API runs on **http://localhost:8000**, and MongoDB is
   started for you automatically.

## Run it locally without Docker

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # fill in GOOGLE_API_KEY and TAVILY_API_KEY
# a local MongoDB instance must be running on mongodb://localhost:27017
uvicorn src.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Visit **http://localhost:3000**.

## Notes / known limitations

- The FAISS index and uploaded document text live in the backend process's memory — restarting
  the backend clears uploaded documents (chat history persists in MongoDB, though).
- Document-scoped retrieval filters the citation lookup and the agent's own document search tool;
  very large document libraries may want a persistent vector DB (e.g. Qdrant, which the original
  codebase had wired up and commented out in `backend/src/rag/retriever_setup.py`) instead of
  in-memory FAISS.
- Token counts fall back to a rough estimate when the LLM response doesn't include usage
  metadata.
- Gemini's free tier is rate-limited. If you see 429 errors while testing, slow down or wait a
  minute — no code change needed.
