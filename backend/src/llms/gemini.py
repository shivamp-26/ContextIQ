"""
Gemini LLM initialization and configuration.

Uses Google's free-tier Gemini API (no billing/credit card required to get
an API key at https://aistudio.google.com/apikey).
"""

import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

load_dotenv()
os.environ["GOOGLE_API_KEY"] = os.getenv("GOOGLE_API_KEY", "")

# gemini-2.0-flash is on Google AI Studio's free tier.
llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash", temperature=0)
