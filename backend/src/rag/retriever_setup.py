"""
Retriever setup and vector store configuration.
"""

import os
from typing import List, Optional

from dotenv import load_dotenv
from langchain_core.documents import Document
from langchain_core.tools import create_retriever_tool
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import FAISS

from src.rag.document_registry import registry

load_dotenv()

# text-embedding-004 is on Google AI Studio's free tier.
embeddings = GoogleGenerativeAIEmbeddings(
    model="models/gemini-embedding-001",
    google_api_key=os.getenv("GOOGLE_API_KEY", ""),
)

# Global variable to store the FAISS vectorstore instance.
_faiss_vectorstore: Optional[FAISS] = None

_DUMMY_TEXT = "No documents have been uploaded yet. Please upload a document first."


def _build_vectorstore(chunks: List[Document]) -> FAISS:
    if not chunks:
        chunks = [Document(page_content=_DUMMY_TEXT, metadata={"source": "initialization"})]
    return FAISS.from_documents(documents=chunks, embedding=embeddings)


def retriever_chain(chunks: List[Document]) -> bool:
    """
    Add new document chunks to the FAISS vector database (rebuilding the
    index from the full registry so previously uploaded documents stay
    searchable alongside the new one).
    """
    global _faiss_vectorstore

    try:
        all_chunks = registry.all_chunks()
        _faiss_vectorstore = _build_vectorstore(all_chunks)
        print(f"FAISS vector store rebuilt with {len(all_chunks)} total chunks")
        return True
    except Exception as e:
        print(f"Error storing documents in FAISS: {e}")
        return False


def rebuild_index() -> bool:
    """Rebuild the FAISS index from whatever remains in the registry (used after a delete)."""
    global _faiss_vectorstore
    try:
        _faiss_vectorstore = _build_vectorstore(registry.all_chunks())
        return True
    except Exception as e:
        print(f"Error rebuilding FAISS index: {e}")
        return False


def get_vectorstore() -> FAISS:
    global _faiss_vectorstore
    if _faiss_vectorstore is None:
        _faiss_vectorstore = _build_vectorstore(registry.all_chunks())
    return _faiss_vectorstore


def get_retriever(doc_ids: Optional[List[str]] = None):
    """
    Get a retriever tool connected to the FAISS vector store.

    Args:
        doc_ids: Optional list of document ids to restrict retrieval to.
            When omitted, all uploaded documents are searchable.
    """
    vectorstore = get_vectorstore()

    if doc_ids:
        wanted = set(doc_ids)
        search_kwargs = {"k": 4, "filter": {"doc_id": list(wanted)} if len(wanted) > 1 else {"doc_id": next(iter(wanted))}}
    else:
        search_kwargs = {"k": 4}

    retriever = vectorstore.as_retriever(search_kwargs=search_kwargs)

    return create_retriever_tool(
        retriever,
        name="document_search",
        description=(
            "Search the user's uploaded documents for content relevant to their question. "
            "Only use this for questions about the uploaded documents."
        ),
    )


def similarity_search_with_sources(query: str, doc_ids: Optional[List[str]] = None, k: int = 4):
    """Run a direct similarity search and return (document, score) pairs for citations."""
    vectorstore = get_vectorstore()
    if registry.is_empty():
        return []

    # Fetch extra results and filter in Python for compatibility across
    # langchain_community FAISS versions (filter syntax has changed between
    # releases and callables aren't universally supported).
    fetch_k = k * 5 if doc_ids else k
    results = vectorstore.similarity_search_with_score(query, k=fetch_k)

    if doc_ids:
        wanted = set(doc_ids)
        results = [r for r in results if r[0].metadata.get("doc_id") in wanted]

    return results[:k]
