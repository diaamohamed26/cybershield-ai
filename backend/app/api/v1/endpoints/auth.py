from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Response, Request, Header, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_token,
    create_csrf_token,
)
from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.refresh_session import RefreshSession
from app.schemas.auth import RegisterRequest, LoginRequest, AuthResponse, UserResponse


router = APIRouter(prefix="/auth", tags=["Authentication"])


def set_auth_cookies(response: Response, refresh_token: str, csrf_token: str):
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/",
    )
    response.set_cookie(
        key="csrf_token",
        value=csrf_token,
        httponly=False,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/",
    )


def clear_auth_cookies(response: Response):
    response.delete_cookie("refresh_token", path="/")
    response.delete_cookie("csrf_token", path="/")


def validate_csrf(request: Request, csrf_header: str | None):
    csrf_cookie = request.cookies.get("csrf_token")
    if not csrf_cookie or not csrf_header or csrf_cookie != csrf_header:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid CSRF token",
        )


async def issue_session(
    user: User,
    response: Response,
    db: AsyncSession,
):
    refresh_token = create_refresh_token(user.id)
    csrf_token = create_csrf_token()

    payload = decode_token(refresh_token)
    expires_at = datetime.utcfromtimestamp(payload["exp"])

    db.add(
        RefreshSession(
            user_id=user.id,
            token_hash=hash_token(refresh_token),
            expires_at=expires_at,
        )
    )
    await db.commit()

    set_auth_cookies(response, refresh_token, csrf_token)

    return AuthResponse(
        access_token=create_access_token(user.id, user.role),
        user=UserResponse.model_validate(user),
    )


@router.post("/register", response_model=AuthResponse, status_code=201)
async def register(
    data: RegisterRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    email = data.email.lower()

    result = await db.execute(select(User).where(User.email == email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Email already registered")

    user = User(
        name=data.name.strip(),
        email=email,
        hashed_password=hash_password(data.password),
        role="user",
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    return await issue_session(user, response, db)


@router.post("/login", response_model=AuthResponse)
async def login(
    data: LoginRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    email = data.email.lower()

    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is disabled")

    return await issue_session(user, response, db)


@router.get("/me", response_model=UserResponse)
async def me(user: User = Depends(get_current_user)):
    return user


@router.post("/refresh", response_model=AuthResponse)
async def refresh(
    request: Request,
    response: Response,
    x_csrf_token: str | None = Header(default=None),
    db: AsyncSession = Depends(get_db),
):
    validate_csrf(request, x_csrf_token)

    old_token = request.cookies.get("refresh_token")
    if not old_token:
        raise HTTPException(status_code=401, detail="Refresh token missing")

    try:
        payload = decode_token(old_token)
        if payload.get("type") != "refresh":
            raise ValueError("Wrong token type")
        user_id = payload.get("sub")
        if not user_id:
            raise ValueError("Missing user ID")
    except Exception:
        clear_auth_cookies(response)
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    result = await db.execute(
        select(RefreshSession).where(
            RefreshSession.token_hash == hash_token(old_token),
            RefreshSession.user_id == user_id,
            RefreshSession.revoked.is_(False),
        )
    )
    session = result.scalar_one_or_none()

    if not session or session.expires_at <= datetime.utcnow():
        clear_auth_cookies(response)
        raise HTTPException(status_code=401, detail="Refresh session expired")

    user_result = await db.execute(select(User).where(User.id == user_id))
    user = user_result.scalar_one_or_none()

    if not user or not user.is_active:
        session.revoked = True
        await db.commit()
        clear_auth_cookies(response)
        raise HTTPException(status_code=401, detail="Account unavailable")

    # Rotate the refresh token and revoke the previous one.
    session.revoked = True

    new_refresh = create_refresh_token(user.id)
    new_csrf = create_csrf_token()
    new_payload = decode_token(new_refresh)

    db.add(
        RefreshSession(
            user_id=user.id,
            token_hash=hash_token(new_refresh),
            expires_at=datetime.utcfromtimestamp(new_payload["exp"]),
        )
    )
    await db.commit()

    set_auth_cookies(response, new_refresh, new_csrf)

    return AuthResponse(
        access_token=create_access_token(user.id, user.role),
        user=UserResponse.model_validate(user),
    )


@router.post("/logout")
async def logout(
    request: Request,
    response: Response,
    x_csrf_token: str | None = Header(default=None),
    db: AsyncSession = Depends(get_db),
):
    validate_csrf(request, x_csrf_token)

    refresh_token = request.cookies.get("refresh_token")
    if refresh_token:
        result = await db.execute(
            select(RefreshSession).where(
                RefreshSession.token_hash == hash_token(refresh_token),
                RefreshSession.revoked.is_(False),
            )
        )
        session = result.scalar_one_or_none()
        if session:
            session.revoked = True
            await db.commit()

    clear_auth_cookies(response)
    return {"message": "Logged out successfully"}
