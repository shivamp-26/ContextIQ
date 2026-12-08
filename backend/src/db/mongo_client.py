"""
MongoDB client initialization.
"""

import os

from motor.motor_asyncio import AsyncIOMotorClient

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = "inkling"

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]
