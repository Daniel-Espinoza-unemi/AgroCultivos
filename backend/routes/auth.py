from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from models.usuario import crear_usuario, obtener_por_email, verify_password
from jose import jwt
import os, datetime

router = APIRouter()
SECRET = os.getenv("SECRET_KEY", "dev_secret_cambiar")

class RegisterBody(BaseModel):
    nombre:   str
    email:    str
    password: str

class LoginBody(BaseModel):
    email:    str
    password: str

def crear_token(data: dict) -> str:
    payload = data.copy()
    payload["exp"] = datetime.datetime.utcnow() + datetime.timedelta(days=7)
    return jwt.encode(payload, SECRET, algorithm="HS256")

@router.post("/register")
def register(body: RegisterBody):
    if obtener_por_email(body.email):
        raise HTTPException(400, "El email ya está registrado")
    uid   = crear_usuario(body.nombre, body.email, body.password)
    token = crear_token({"sub": str(uid), "nombre": body.nombre})
    return {"token": token, "nombre": body.nombre}

@router.post("/login")
def login(body: LoginBody):
    user = obtener_por_email(body.email)
    if not user or not verify_password(body.password, user["contrasena"]):
        raise HTTPException(401, "Credenciales incorrectas")
    token = crear_token({"sub": str(user["id"]), "nombre": user["nombre"]})
    return {"token": token, "nombre": user["nombre"]}
