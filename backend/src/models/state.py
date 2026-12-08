"""
State model for the graph-based RAG system.
"""

from typing import TypedDict, Annotated, Optional, List

from langchain_core.messages import AnyMessage
from langgraph.graph import add_messages


class State(TypedDict):
    """State schema for the RAG graph."""

    messages: Annotated[list[AnyMessage], add_messages]
    binary_score: Optional[str]
    route: Optional[str]
    latest_query: Optional[str]
    doc_ids: Optional[List[str]]
