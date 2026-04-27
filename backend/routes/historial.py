import json
from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel
from models.database import get_connection
from jose import jwt, JWTError
import os

router = APIRouter()
SECRET = os.getenv("SECRET_KEY", "dev_secret_cambiar")

def get_user_id(authorization: str) -> int:
    try:
        token   = authorization.replace("Bearer ", "")
        payload = jwt.decode(token, SECRET, algorithms=["HS256"])
        return int(payload["sub"])
    except JWTError:
        raise HTTPException(401, "Token inválido o expirado")

class GuardarBody(BaseModel):
    temperatura: str
    humedad:     str
    clima:       str
    espacio:     str
    ciclo_meses: str
    cultivos:    list

@router.post("/guardar")
def guardar(body: GuardarBody, authorization: str = Header(...)):
    uid  = get_user_id(authorization)
    conn = get_connection()
    cur  = conn.cursor()
    cur.execute("""
        INSERT INTO historial
            (usuario_id, temperatura, humedad, clima, espacio, ciclo_meses, cultivos_json)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
    """, (uid, body.temperatura, body.humedad, body.clima,
          body.espacio, body.ciclo_meses,
          json.dumps(body.cultivos, ensure_ascii=False)))
    conn.commit()
    cur.close()
    conn.close()
    return {"ok": True, "mensaje": "Consulta guardada en historial"}

@router.get("/mis-consultas")
def mis_consultas(authorization: str = Header(...)):
    uid  = get_user_id(authorization)
    conn = get_connection()
    cur  = conn.cursor()
    cur.execute("""
        SELECT id, temperatura, humedad, clima, espacio, ciclo_meses, cultivos_json, fecha
        FROM historial
        WHERE usuario_id = %s
        ORDER BY fecha DESC
        LIMIT 20
    """, (uid,))
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [
        {
            "id":          r[0],
            "temperatura": r[1],
            "humedad":     r[2],
            "clima":       r[3],
            "espacio":     r[4],
            "ciclo_meses": r[5],
            "cultivos":    json.loads(r[6]),
            "fecha":       str(r[7]),
        }
        for r in rows
    ]
