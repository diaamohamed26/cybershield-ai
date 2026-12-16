from pymongo import AsyncMongoClient, ASCENDING

from app.core.config import settings

client = AsyncMongoClient(
    settings.MONGODB_URL,
    serverSelectionTimeoutMS=10000,
)

database = client[settings.MONGODB_DATABASE]

users_collection = database["users"]
refresh_sessions_collection = database["refresh_sessions"]


async def connect_to_mongodb():
    await client.admin.command("ping")

    await users_collection.create_index(
        [("email", ASCENDING)],
        unique=True,
    )

    await refresh_sessions_collection.create_index(
        [("token_hash", ASCENDING)],
        unique=True,
    )

    await refresh_sessions_collection.create_index(
        [("family_id", ASCENDING)]
    )

    await refresh_sessions_collection.create_index(
        [("expires_at", ASCENDING)],
        expireAfterSeconds=0,
    )

    print("MongoDB connected successfully.")


async def close_mongodb_connection():
    await client.close()
