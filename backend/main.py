from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import auth, recomendacion, historial
from models.database import init_db

app = FastAPI(title="AgroCultivos API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,          prefix="/api/auth",          tags=["Autenticación"])
app.include_router(recomendacion.router, prefix="/api/recomendacion", tags=["Recomendación"])
app.include_router(historial.router,     prefix="/api/historial",     tags=["Historial"])

@app.on_event("startup")
def startup():
    init_db()

@app.get("/")
def root():
    return {"message": "AgroCultivos API activa ✅"}
