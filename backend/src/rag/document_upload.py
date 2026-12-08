"""
Document upload and processing module.
"""

import os
import tempfile

from fastapi import UploadFile, File, HTTPException
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

from src.rag.document_registry import registry, DocumentRecord
from src.rag.retriever_setup import retriever_chain
from src.tools.common_tools import enhance_description_with_llm


def documents(description: str, file: UploadFile = File(...)) -> DocumentRecord:
    """
    Process and register an uploaded document for RAG.

    Validates file type, loads content, enhances description, chunks the
    document, stores the chunks in the vector database, and registers the
    document so it shows up in the document manager.

    Args:
        description: User-provided document description.
        file: The uploaded file (PDF or TXT).

    Returns:
        The DocumentRecord created for this upload.

    Raises:
        HTTPException: If file type is not supported or loading fails.
    """
    filename = file.filename

    if not filename.endswith(".pdf") and not filename.endswith(".txt"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF and TXT files are supported",
        )

    file_bytes = file.file.read()

    with tempfile.NamedTemporaryFile(
        delete=False,
        suffix=os.path.splitext(filename)[1],
    ) as tmp_file:
        tmp_file.write(file_bytes)
        tmp_path = tmp_file.name

    if filename.endswith(".pdf"):
        loader = PyPDFLoader(tmp_path)
    else:
        loader = TextLoader(tmp_path, encoding="utf-8")

    try:
        docs = loader.load()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading file: {e}")
    finally:
        os.unlink(tmp_path)

    # Enhance description using LLM (falls back to the raw description on failure).
    try:
        description_llm = enhance_description_with_llm(description) if description else filename
    except Exception:
        description_llm = description or filename

    # Split documents into chunks
    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)
    chunks = splitter.split_documents(docs)

    # 1-index pages for a nicer citation display ("Page 1" instead of "Page 0").
    for chunk in chunks:
        if "page" in chunk.metadata and isinstance(chunk.metadata["page"], int):
            chunk.metadata["page"] = chunk.metadata["page"] + 1

    record = registry.add(filename=filename, description=description_llm, chunks=chunks)

    ok = retriever_chain(registry.all_chunks())
    if not ok:
        registry.remove(record.doc_id)
        raise HTTPException(status_code=500, detail="Failed to index document")

    return record
