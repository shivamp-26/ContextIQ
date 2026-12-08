"""
Query request model.
"""

from typing import List, Optional

from pydantic import BaseModel


class QueryRequest(BaseModel):
    """Request model for RAG queries."""

    query: str
    session_id: str
    doc_ids: Optional[List[str]] = None
