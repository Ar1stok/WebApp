from typing import Optional

from pydantic import BaseModel


# === Page and KPI Schemas ===
class Page(BaseModel):
    title: str = ""
    content: str = ""

class KPI(BaseModel):
    page_id: int = 0
    counter: int = 0
    time_spent: float = 0.0

class TrackVisit(BaseModel):
    page_id: int = 0
    time_spent: float = 0.0


# === User Authentication Schemas ===
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

class UserCreate(BaseModel):
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    role: str