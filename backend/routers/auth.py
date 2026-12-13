from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import models, schemas, tokenpipe
from database import get_db
from utils import security

router = APIRouter(tags=["auth"])

@router.post("/login", response_model=schemas.Token)
async def login(
    user_credentials: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(models.User).where(models.User.email == user_credentials.username.strip().lower())
    )
    user = result.scalar_one_or_none()

    if not user or not security.verify(user_credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code = status.HTTP_403_FORBIDDEN,
            detail = "user is not active"
        )

    access_token = tokenpipe.create_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}