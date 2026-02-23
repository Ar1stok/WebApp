from contextlib import asynccontextmanager
from datetime import timedelta
import json
from typing import List
from pathlib import Path

import httpx
import sqlalchemy
import uvicorn
from fastapi import Depends, FastAPI, File, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.responses import StreamingResponse

import auth
import schemas.schemas as schemas
import utils
from database import get_async_session
from models.models import role, users
from routers.admin_router import admin_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await utils.startup_event()
    yield

app = FastAPI(debug=True, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(admin_router)

# === User Authentication Endpoints ===
@app.post("/register", response_model=schemas.UserResponse)
async def register(
    user: schemas.UserCreate, 
    db: AsyncSession = Depends(get_async_session)
):
    # Проверяем существует ли пользователь
    result = await db.execute(
        sqlalchemy.select(users).where(users.c.username == user.email)
    )
    db_user = result.fetchone()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Находим роль user
    result = await db.execute(
        sqlalchemy.select(role.c.id, role.c.name).where(role.c.name == "user")
    )
    user_role = result.fetchone()
    if not user_role:
        raise HTTPException(status_code=500, detail="User role not found")
    
    # Создаем пользователя
    hashed_password = auth.get_password_hash(user.password)
    insert_stmt = users.insert().values(
        username=user.email,
        hashed_password=hashed_password,
        role_id=user_role.id,
        is_active=True
    ).returning(users.c.id, users.c.username, users.c.role_id)
    result = await db.execute(insert_stmt)
    new_user = result.fetchone()
    await db.commit()
    
    if not new_user:
        raise HTTPException(status_code=500, detail="Failed to create user")
    
    return schemas.UserResponse(
        id=new_user.id,
        email=new_user.username,
        role=user_role.name
    )

@app.post("/login")
async def login(
    user: schemas.UserLogin, 
    db: AsyncSession = Depends(get_async_session)
):
    # Находим пользователя
    result = await db.execute(
        sqlalchemy.select(users, role.c.name.label("role_name"))
        .join(role, users.c.role_id == role.c.id)
        .where(users.c.username == user.email)
    )
    db_user = result.fetchone()
    if not db_user or not auth.verify_password(user.password, db_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Создаем токен
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": db_user.username, "role": db_user.role_name},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer", "role": db_user.role_name}

@app.get("/me")
async def read_users_me(
    current_user = Depends(utils.get_current_active_user),
    db: AsyncSession = Depends(get_async_session)
):
    role_name = sqlalchemy.select(role.c.name).where(role.c.id == current_user.role_id)
    result = await db.execute(role_name)
    role_value = result.scalar_one_or_none()
    return {
        "id": current_user.id,
        "email": current_user.username,
        "role": role_value,
        "is_active": current_user.is_active
    }

# === External API Endpoint ===
class Post(BaseModel):
    userId: int
    id: int
    title: str
    body: str

@app.get("/posts", response_model=List[Post])
async def get_posts():
    """
    Возвращает список постов из внешнего API.
    10 секунд таймаут на запрос.
    """
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get("https://jsonplaceholder.typicode.com/posts")
        resp.raise_for_status()
        return resp.json()

class Link(BaseModel):
    id: int
    title: str
    url: str
    source: str
    description: str

# Путь к JSON файлу
JSON_FILE_PATH = Path(__file__).parent / "resources.json"

@app.get("/links", response_model=List[Link])
async def get_links():
    """
    Возвращает список ссылок из JSON файла.
    """
    with open(JSON_FILE_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data["links"]

@app.post("/invert_img")
async def invert_image(file: UploadFile = File(...)):
    """
    Принимает изображение и возвращает инвертированное изображение.
    Сохраняет альфа-канал, если он присутствует.
    """
    contents = await file.read()
    buf, out_format = utils.InvertImg(contents)

    media_type = file.content_type or f"image/{out_format.lower()}"
    return StreamingResponse(buf, media_type=media_type)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)