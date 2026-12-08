"""
In-memory registry that tracks uploaded documents and their chunks.

This keeps enough information (filename, description, page count, and the
actual chunk objects) so the API can list documents, delete a single
document without losing the others, and re-filter retrieval to a chosen
subset of documents.
"""

from __future__ import annotations

import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Dict, List, Optional

from langchain_core.documents import Document


@dataclass
class DocumentRecord:
    doc_id: str
    filename: str
    description: str
    uploaded_at: str
    num_pages: int
    num_chunks: int
    chunks: List[Document] = field(repr=False, default_factory=list)

    def public(self) -> dict:
        """Serialize without the raw chunks (not needed by the client)."""
        return {
            "id": self.doc_id,
            "filename": self.filename,
            "description": self.description,
            "uploaded_at": self.uploaded_at,
            "num_pages": self.num_pages,
            "num_chunks": self.num_chunks,
        }


class DocumentRegistry:
    """Process-wide store of uploaded documents."""

    def __init__(self) -> None:
        self._docs: Dict[str, DocumentRecord] = {}

    def add(self, filename: str, description: str, chunks: List[Document]) -> DocumentRecord:
        doc_id = uuid.uuid4().hex[:12]
        pages = {c.metadata.get("page") for c in chunks if c.metadata.get("page") is not None}
        for chunk in chunks:
            chunk.metadata["doc_id"] = doc_id
            chunk.metadata["filename"] = filename
        record = DocumentRecord(
            doc_id=doc_id,
            filename=filename,
            description=description,
            uploaded_at=datetime.now(timezone.utc).isoformat(),
            num_pages=len(pages) if pages else 1,
            num_chunks=len(chunks),
            chunks=chunks,
        )
        self._docs[doc_id] = record
        return record

    def remove(self, doc_id: str) -> bool:
        return self._docs.pop(doc_id, None) is not None

    def get(self, doc_id: str) -> Optional[DocumentRecord]:
        return self._docs.get(doc_id)

    def list(self) -> List[DocumentRecord]:
        return sorted(self._docs.values(), key=lambda d: d.uploaded_at)

    def all_chunks(self, doc_ids: Optional[List[str]] = None) -> List[Document]:
        """Return chunks for the given doc_ids, or every document if None."""
        records = self.list()
        if doc_ids:
            wanted = set(doc_ids)
            records = [r for r in records if r.doc_id in wanted]
        chunks: List[Document] = []
        for r in records:
            chunks.extend(r.chunks)
        return chunks

    def is_empty(self) -> bool:
        return not self._docs


registry = DocumentRegistry()
