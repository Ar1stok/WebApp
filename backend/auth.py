import base64
import hashlib
from datetime import datetime, timedelta
from typing import Optional

from jose import JWTError, jwt

from schemas.schemas import TokenData

# Конфигурация JWT
SECRET_KEY = "supersecretkey"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Функции для работы с паролями (SHA256)
def verify_password(plain_password, hashed_password):
    # Сравниваем хэши
    return get_password_hash(plain_password) == hashed_password

def get_password_hash(password):
    salt = "neural-network-salt"
    password_salted = password + salt
    return base64.b64encode(hashlib.sha256(password_salted.encode()).digest()).decode()

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def decode_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: Optional[str] = payload.get("sub")
        role: Optional[str] = payload.get("role")
        if email is None:
            return None
        return TokenData(email=email, role=role)
    except JWTError:
        return None