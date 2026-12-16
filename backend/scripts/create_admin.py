import asyncio
from getpass import getpass
from sqlalchemy import select

from app.db.database import AsyncSessionLocal, init_db
from app.models.user import User
from app.core.security import hash_password


async def main():
    await init_db()

    name = input("Admin name: ").strip()
    email = input("Admin email: ").strip().lower()
    password = getpass("Admin password (minimum 8 characters): ")

    if len(password) < 8:
        print("Password must contain at least 8 characters.")
        return

    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.email == email))
        existing = result.scalar_one_or_none()

        if existing:
            print("An account with this email already exists.")
            return

        admin = User(
            name=name,
            email=email,
            hashed_password=hash_password(password),
            role="admin",
        )
        db.add(admin)
        await db.commit()

    print("Admin account created successfully.")


if __name__ == "__main__":
    asyncio.run(main())
