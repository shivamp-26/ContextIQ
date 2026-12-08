"""
ReAct agent setup for document retrieval and question answering.
"""

import os
from typing import List, Optional

from langchain.agents import create_react_agent, AgentExecutor
from langchain_core.prompts import ChatPromptTemplate

from src.config.settings import Config
from src.llms.gemini import llm
from src.rag.retriever_setup import get_retriever

config = Config()

# Load document description if available
if os.path.exists("description.txt"):
    with open("description.txt", "r", encoding="utf-8") as f:
        description = f.read()
else:
    description = None

# Create ReAct agent prompt
prompt = ChatPromptTemplate.from_messages([
    ("system", config.prompt("system_prompt")),
    ("human", "{input}"),
    ("ai", "{agent_scratchpad}"),
])


def build_agent_executor(doc_ids: Optional[List[str]] = None) -> AgentExecutor:
    """
    Build a ReAct agent executor whose retriever tool is scoped to the
    given document ids (or every uploaded document when None).
    """
    tools = [get_retriever(doc_ids=doc_ids)]
    react_agent = create_react_agent(llm, tools, prompt)
    return AgentExecutor(
        agent=react_agent,
        tools=tools,
        handle_parsing_errors=True,
        max_iterations=2,
        verbose=True,
        return_intermediate_steps=True,
    )


# Default, unscoped agent kept for backward compatibility / simple imports.
agent_executor = build_agent_executor()
