import io

import sqlalchemy
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from PIL import Image, ImageOps
from sqlalchemy.ext.asyncio import AsyncSession

import auth
import database
from database import get_async_session
from models.models import role, users


# === Image Inversion Utility ===
def InvertImg(content) -> tuple[io.BytesIO, str]:
    img = Image.open(io.BytesIO(content))

    # Обработка альфа-канала
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        rgba = img.convert("RGBA")
        r, g, b, a = rgba.split()
        rgb = Image.merge("RGB", (r, g, b))
        inverted_rgb = ImageOps.invert(rgb)
        inverted = Image.merge("RGBA", (*inverted_rgb.split(), a))
    else:
        inverted = ImageOps.invert(img.convert("RGB"))

    buf = io.BytesIO()
    out_format = img.format if img.format else "PNG"
    inverted.save(buf, format=out_format)
    buf.seek(0)

    return buf, out_format

# === Startup Event to Initialize DB and Create Admin User ===
async def startup_event():
    async with database.async_session_maker() as db:
        try:
            # Создание таблиц
            async with database.engine.begin() as conn:
                await conn.run_sync(lambda sync_conn: role.metadata.create_all(sync_conn))
            
            # Проверяем наличие ролей
            result = await db.execute(sqlalchemy.select(role))
            roles_list = result.fetchall()
            if not roles_list:
                await db.execute(role.insert(), [
                    {"name": "admin"},
                    {"name": "user"}
                ])
                await db.commit()
            
            # Получаем id роли admin
            result = await db.execute(sqlalchemy.select(role.c.id).where(role.c.name == "admin"))
            admin_role_id = result.scalar()
            
            # Проверяем наличие admin пользователя
            result = await db.execute(sqlalchemy.select(users).where(users.c.username == "admin@example.com"))
            admin_user = result.fetchone()
            if not admin_user:
                await db.execute(users.insert().values(
                    username="admin@example.com",
                    hashed_password=auth.get_password_hash("admin_meow"),
                    role_id=admin_role_id,
                    is_active=True
                ))
                await db.commit()
        except Exception as e:
            print(f"Startup error: {e}")

# === Authentication Dependencies ===
security = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_async_session)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    token = credentials.credentials
    token_data = auth.decode_token(token)
    if token_data is None:
        raise credentials_exception

    # Поиск пользователя через SQLAlchemy Core
    result = await db.execute(
        sqlalchemy.select(users).where(users.c.username == token_data.email)
    )
    user = result.fetchone()
    if user is None:
        raise credentials_exception
    
    return user

async def get_current_admin_user(
    current_user = Depends(get_current_user),
    db: AsyncSession = Depends(get_async_session)
):
    # Проверка роли через Core-результат
    if not current_user or current_user.role_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    # Получаем роль пользователя
    # current_user - это Row, обращаемся по ключу
    role_result = await db.execute(
        sqlalchemy.select(role).where(role.c.id == current_user.role_id)
    )
    user_role = role_result.fetchone()
    if not user_role or user_role.name != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    return current_user

async def get_current_active_user(current_user = Depends(get_current_user)):
    if not current_user or not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user