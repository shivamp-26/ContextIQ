"""
Chat history storage using MongoDB backend.
"""

from datetime import datetime
from typing import List

from langchain_core.chat_history import BaseChatMessageHistory
from langchain_core.messages import BaseMessage

from src.db.mongo_client import db

collection = db["chat_history"]


class MongoDBChatMessageHistory(BaseChatMessageHistory):
    """Chat history backed by MongoDB."""

    def __init__(self, session_id: str):
        """
        Initialize chat history for a session.

        Args:
            session_id: Unique session identifier.
        """
        self.session_id = session_id

    async def add_message(self, message: BaseMessage, extra: dict | None = None) -> None:
        """
        Save a message to MongoDB.

        Args:
            message: The message to save.
            extra: Optional extra metadata to persist alongside the message
                (route taken, sources, latency, token usage, etc).
        """
        doc = {
            "session_id": self.session_id,
            "type": message.type,
            "content": message.content,
            "additional_kwargs": message.additional_kwargs,
            "timestamp": datetime.utcnow(),
        }
        if extra:
            doc["extra"] = extra
        await collection.insert_one(doc)

    async def get_messages(self) -> List[BaseMessage]:
        """
        Load all messages for a session from MongoDB.

        Returns:
            List of messages in chronological order.
        """
        from langchain_core.messages import messages_from_dict

        cursor = collection.find({"session_id": self.session_id}).sort("timestamp", 1)
        docs = await cursor.to_list(length=1000)

        return messages_from_dict([
            {
                "type": d["type"],
                "data": {
                    "content": d["content"],
                    "additional_kwargs": d.get("additional_kwargs", {}),
                },
            }
            for d in docs
        ])

    async def get_full_messages(self) -> List[dict]:
        """Load raw message documents (including extra metadata) for the API layer."""
        cursor = collection.find({"session_id": self.session_id}).sort("timestamp", 1)
        docs = await cursor.to_list(length=1000)
        for d in docs:
            d["_id"] = str(d["_id"])
            d["timestamp"] = d["timestamp"].isoformat()
        return docs

    async def clear(self) -> None:
        """Delete all messages for a session."""
        await collection.delete_many({"session_id": self.session_id})


class ChatHistory:
    """Factory for MongoDB-backed chat history."""

    @classmethod
    def get_session_history(
        cls,
        session_id: str,
        config: dict = None,
    ) -> MongoDBChatMessageHistory:
        """
        Get or create chat history for a session.

        Args:
            session_id: Unique session identifier.
            config: Optional configuration dictionary.

        Returns:
            MongoDBChatMessageHistory instance for the session.
        """
        return MongoDBChatMessageHistory(session_id)

    @classmethod
    async def list_sessions(cls) -> List[dict]:
        """
        List all chat sessions with a title preview and last-updated time,
        most recently updated first.
        """
        pipeline = [
            {"$sort": {"timestamp": 1}},
            {
                "$group": {
                    "_id": "$session_id",
                    "first_message": {"$first": "$content"},
                    "last_updated": {"$last": "$timestamp"},
                    "message_count": {"$sum": 1},
                }
            },
            {"$sort": {"last_updated": -1}},
        ]
        sessions = []
        async for doc in collection.aggregate(pipeline):
            title = (doc.get("first_message") or "New chat").strip()
            if len(title) > 60:
                title = title[:57] + "..."
            sessions.append({
                "session_id": doc["_id"],
                "title": title,
                "last_updated": doc["last_updated"].isoformat(),
                "message_count": doc["message_count"],
            })
        return sessions

    @classmethod
    async def delete_session(cls, session_id: str) -> None:
        await collection.delete_many({"session_id": session_id})
