"""
API routes for RAG operations.
"""

import time

from fastapi import APIRouter, UploadFile, File, Header, HTTPException
from langchain_core.messages import HumanMessage, AIMessage

from src.memory.chat_history_mongo import ChatHistory
from src.models.query_request import QueryRequest
from src.rag.document_registry import registry
from src.rag.document_upload import documents
from src.rag.graph_builder import builder
from src.rag.retriever_setup import rebuild_index, similarity_search_with_sources
from src.llms.gemini import llm

router = APIRouter()


def _estimate_tokens(text: str) -> int:
    """Rough token estimate (~4 chars/token) used when real usage metadata isn't available."""
    return max(1, len(text) // 4)


def _build_sources(query: str, doc_ids: list[str] | None) -> list[dict]:
    if registry.is_empty():
        return []
    try:
        results = similarity_search_with_sources(query, doc_ids=doc_ids, k=4)
    except Exception as e:
        print(f"Citation lookup failed: {e}")
        return []

    sources = []
    seen = set()
    for doc, score in results:
        filename = doc.metadata.get("filename", "Unknown document")
        page = doc.metadata.get("page")
        key = (filename, page)
        if key in seen:
            continue
        seen.add(key)
        snippet = doc.page_content.strip().replace("\n", " ")
        if len(snippet) > 220:
            snippet = snippet[:217] + "..."
        sources.append({
            "document": filename,
            "doc_id": doc.metadata.get("doc_id"),
            "page": page,
            "snippet": snippet,
            "relevance": round(max(0.0, 1 - float(score)), 3),
        })
    return sources


def _suggest_follow_ups(question: str, answer: str) -> list[str]:
    try:
        prompt = (
            "Given this Q&A exchange, suggest exactly 3 short natural follow-up "
            "questions the user might ask next. Reply with ONLY the 3 questions, "
            "one per line, no numbering, no extra text.\n\n"
            f"Question: {question}\nAnswer: {answer[:800]}"
        )
        result = llm.invoke(prompt)
        lines = [l.strip("-*0123456789. ").strip() for l in result.content.split("\n")]
        return [l for l in lines if l][:3]
    except Exception as e:
        print(f"Follow-up suggestion failed: {e}")
        return []


@router.post("/rag/query")
async def rag_query(req: QueryRequest):
    """
    Process a RAG query and return the result, along with the retrieval
    route taken, source citations, suggested follow-ups, and basic
    latency/token analytics.
    """
    start = time.perf_counter()

    chat_history = ChatHistory.get_session_history(req.session_id)
    await chat_history.add_message(HumanMessage(content=req.query))

    messages = await chat_history.get_messages()
    result = builder.invoke({
        "messages": messages,
        "doc_ids": req.doc_ids,
    })

    ai_message = result["messages"][-1]
    output_text = ai_message.content
    route = result.get("route", "general")

    latency_ms = round((time.perf_counter() - start) * 1000)

    usage = getattr(ai_message, "usage_metadata", None) or {}
    tokens = usage.get("total_tokens") if usage else None
    if not tokens:
        tokens = _estimate_tokens(req.query) + _estimate_tokens(output_text)

    sources = _build_sources(req.query, req.doc_ids) if route == "index" else []
    follow_ups = _suggest_follow_ups(req.query, output_text)

    await chat_history.add_message(
        AIMessage(content=output_text),
        extra={
            "route": route,
            "sources": sources,
            "follow_up_questions": follow_ups,
            "latency_ms": latency_ms,
            "tokens": tokens,
        },
    )

    return {
        "result": output_text,
        "route": route,
        "sources": sources,
        "follow_up_questions": follow_ups,
        "latency_ms": latency_ms,
        "tokens": tokens,
        "session_id": req.session_id,
    }


@router.post("/rag/documents/upload")
async def upload_file(
    file: UploadFile = File(...),
    description: str = Header("", alias="X-Description"),
):
    """
    Upload a document for RAG processing.

    Args:
        file: The file to upload (PDF or TXT).
        description: Optional document description provided via header.

    Returns:
        The registered document's metadata.
    """
    record = documents(description, file)
    return record.public()


@router.get("/rag/documents")
async def list_documents():
    """List all uploaded documents."""
    return {"documents": [d.public() for d in registry.list()]}


@router.delete("/rag/documents/{doc_id}")
async def delete_document(doc_id: str):
    """Delete an uploaded document and remove it from the search index."""
    removed = registry.remove(doc_id)
    if not removed:
        raise HTTPException(status_code=404, detail="Document not found")
    rebuild_index()
    return {"status": "deleted", "id": doc_id}


@router.get("/rag/chat/sessions")
async def list_chat_sessions():
    """List all chat sessions, most recently active first."""
    sessions = await ChatHistory.list_sessions()
    return {"sessions": sessions}


@router.get("/rag/chat/sessions/{session_id}")
async def get_chat_session(session_id: str):
    """Get the full message history (with metadata) for a chat session."""
    chat_history = ChatHistory.get_session_history(session_id)
    messages = await chat_history.get_full_messages()
    return {"session_id": session_id, "messages": messages}


@router.delete("/rag/chat/sessions/{session_id}")
async def delete_chat_session(session_id: str):
    """Delete a chat session and all its messages."""
    await ChatHistory.delete_session(session_id)
    return {"status": "deleted", "session_id": session_id}
