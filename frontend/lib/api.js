const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function handle(res) {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || JSON.stringify(body);
    } catch (e) {
      // ignore
    }
    throw new Error(detail || `Request failed with ${res.status}`);
  }
  return res.json();
}

export const api = {
  async query({ query, sessionId, docIds }) {
    const res = await fetch(`${API_URL}/rag/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, session_id: sessionId, doc_ids: docIds && docIds.length ? docIds : null }),
    });
    return handle(res);
  },

  async uploadDocument(file, description) {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_URL}/rag/documents/upload`, {
      method: "POST",
      headers: { "X-Description": description || file.name },
      body: form,
    });
    return handle(res);
  },

  async listDocuments() {
    const res = await fetch(`${API_URL}/rag/documents`);
    return handle(res);
  },

  async deleteDocument(docId) {
    const res = await fetch(`${API_URL}/rag/documents/${docId}`, { method: "DELETE" });
    return handle(res);
  },

  async listSessions() {
    const res = await fetch(`${API_URL}/rag/chat/sessions`);
    return handle(res);
  },

  async getSession(sessionId) {
    const res = await fetch(`${API_URL}/rag/chat/sessions/${sessionId}`);
    return handle(res);
  },

  async deleteSession(sessionId) {
    const res = await fetch(`${API_URL}/rag/chat/sessions/${sessionId}`, { method: "DELETE" });
    return handle(res);
  },
};
