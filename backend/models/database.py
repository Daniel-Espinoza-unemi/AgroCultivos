import os
from dotenv import load_dotenv
import psycopg2

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "..", ".env"), encoding="utf-8")

def get_connection():
    url = os.getenv("DATABASE_URL")
    return psycopg2.connect(url)

def init_db():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS usuarios (
            id SERIAL PRIMARY KEY,
            nombre VARCHAR(100) NOT NULL,
            email VARCHAR(150) UNIQUE NOT NULL,
            contrasena VARCHAR(255) NOT NULL,
            creado_en TIMESTAMP DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS historial (
            id SERIAL PRIMARY KEY,
            usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
            temperatura VARCHAR(50),
            humedad VARCHAR(50),
            clima VARCHAR(50),
            espacio VARCHAR(50),
            ciclo_meses VARCHAR(20),
            cultivos_json TEXT,
            fecha TIMESTAMP DEFAULT NOW()
        );
    """)
    conn.commit()
    cur.close()
    conn.close()
