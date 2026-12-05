from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

import models, schemas
from database import get_db
from utils import security
import tokenpipe

router = APIRouter(tags=["auth"])

@router.post("/login", response_model=schemas.Token)
async def login(
    form: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(models.User).where(models.User.email == form.username)
    result = await db.execute(stmt)
    user = result.scalars().first()

    if not user or not security.verify(form.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = tokenpipe.create_token({"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}