from passlib.context import CryptContext
from models.database import get_connection

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def crear_usuario(nombre: str, email: str, password: str):
    conn = get_connection()
    cur  = conn.cursor()
    hashed = hash_password(password)
    cur.execute(
        "INSERT INTO usuarios (nombre, email, contrasena) VALUES (%s, %s, %s) RETURNING id",
        (nombre, email, hashed)
    )
    user_id = cur.fetchone()[0]
    conn.commit()
    cur.close()
    conn.close()
    return user_id

def obtener_por_email(email: str):
    conn = get_connection()
    cur  = conn.cursor()
    cur.execute("SELECT id, nombre, email, contrasena FROM usuarios WHERE email = %s", (email,))
    row = cur.fetchone()
    cur.close()
    conn.close()
    if row:
        return {"id": row[0], "nombre": row[1], "email": row[2], "contrasena": row[3]}
    return None
