from datetime import datetime, timezone
from pydantic import BaseModel, ConfigDict, field_validator, model_validator,EmailStr,Field
from typing import Optional

def _to_aware_utc(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


class TaskCreate(BaseModel):
    title: str
    note: str | None = None
    start_time: datetime
    end_time: datetime
    remind: datetime | None = None

    @field_validator("start_time", "end_time", "remind", mode="after")
    @classmethod
    def normalize_datetimes(cls, v: datetime | None) -> datetime | None:
        return _to_aware_utc(v)

    @model_validator(mode="after")
    def validate_schedule(self):
        if self.end_time <= self.start_time:
            raise ValueError("end time strictly should be after start time")
        if self.remind and self.remind > self.start_time:
            raise ValueError("remind time cannot be set after start_time")
        return self


class TaskResponse(TaskCreate):
    id: int
    is_completed: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TaskUpdate(BaseModel):
    title: str | None = None
    note: str | None = None
    is_completed: bool | None = None
    start_time: datetime | None = None
    end_time: datetime | None = None
    remind: datetime | None = None

    @field_validator("start_time", "end_time", "remind", mode="after")
    @classmethod
    def normalize_datetimes(cls, v: datetime | None) -> datetime | None:
        return _to_aware_utc(v)

    @model_validator(mode="after")
    def validate_schedule(self):
        if self.start_time and self.end_time and self.end_time <= self.start_time:
            raise ValueError("end time strictly should be after start time")
        if self.remind and self.start_time and self.remind > self.start_time:
            raise ValueError("remind time cannot be set after start_time")
        return self


class Usercreate(BaseModel):
    email:EmailStr = Field(min_length=1,max_length=200)
    password:str = Field(min_length = 8 , max_length = 72)

    @field_validator("email" , mode="before")
    @classmethod
    def email_validator(cls ,v : str) ->str:
        return v.strip().lower()
    
    @field_validator("password")
    @classmethod
    def check_password_validator(cls , v :str) -> str:
        if not v.strip():
            raise ValueError("password cannot be blank")
        if len(v.encode("utf-8")) > 72:
            raise ValueError("password too long ")
        return v
        

class UserResponse(BaseModel):
    id:int
    email:EmailStr
    is_active:bool

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None