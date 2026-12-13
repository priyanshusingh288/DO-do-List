from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

import models
import schemas
from database import get_db
from schemas import TaskCreate, TaskResponse
from tokenpipe import get_current_user

Router = APIRouter(
    prefix="/tasks",
    tags=["tasks"],
)


async def _get_user_task(task_id: int, owner_id: int, db: AsyncSession) -> models.Task:
    stmt = select(models.Task).where(
        models.Task.id == task_id,
        models.Task.owner_id == owner_id,
    )
    result = await db.execute(stmt)
    task = result.scalars().first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with id {task_id} not found",
        )
    return task


@Router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def Create_tasks(
    task_in: TaskCreate,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    new_task = models.Task(**task_in.model_dump(), owner_id=current_user.id)
    db.add(new_task)
    await db.commit()
    await db.refresh(new_task)
    return new_task


@Router.get("/", response_model=List[TaskResponse])
async def get_tasks(
    start_date: Optional[datetime] = Query(None, description="start of calendar splice"),
    end_date: Optional[datetime] = Query(None, description="end of calendar splice"),
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    stmt = select(models.Task).where(models.Task.owner_id == current_user.id)

    if start_date:
        start_date = schemas._to_aware_utc(start_date)
        stmt = stmt.where(models.Task.end_time >= start_date)
    if end_date:
        end_date = schemas._to_aware_utc(end_date)
        stmt = stmt.where(models.Task.start_time <= end_date)

    stmt = stmt.order_by(models.Task.start_time.asc())

    result = await db.execute(stmt)
    return result.scalars().all()


@Router.get("/{task_id}", response_model=TaskResponse)
async def get_task(
    task_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return await _get_user_task(task_id, current_user.id, db)


@Router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    task = await _get_user_task(task_id, current_user.id, db)
    await db.delete(task)
    await db.commit()
    return None


@Router.patch("/{task_id}/toggle", response_model=schemas.TaskResponse)
async def toggle_tasks(
    task_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    toggle_task = await _get_user_task(task_id, current_user.id, db)
    toggle_task.is_completed = not toggle_task.is_completed
    await db.commit()
    await db.refresh(toggle_task)
    return toggle_task

@Router.patch("/{task_id}", response_model=schemas.TaskResponse)
async def update_task(
    task_id: int,
    task_update: schemas.TaskUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    task = await _get_user_task(task_id, current_user.id, db)

    update_data = task_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if value is None and key not in ("note", "remind"):
            continue
        setattr(task, key, value)

    if task.end_time <= task.start_time:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="end time strictly should be after start time",
        )
    if task.remind and task.remind > task.start_time:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="remind time cannot be set after start_time",
        )

    await db.commit()
    await db.refresh(task)
    return task