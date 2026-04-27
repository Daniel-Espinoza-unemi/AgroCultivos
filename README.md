# 🌱 AgroCultivos

Sistema inteligente de recomendación de cultivos de ciclo corto para autoconsumo, basado en condiciones agroclimáticas.

---

## ⚡ Instalación rápida

### 1. Backend (Python)
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env        # Edita con tus datos
uvicorn main:app --reload   # Corre en http://localhost:8000
```

### 2. Archivos del modelo IA
Copia estos archivos en `backend/ml/`:
- `modelo_cultivos.pkl`
- `encoders.pkl`
- `info_cultivos.json`
- `valores_validos.json`

### 3. Frontend (React)
```bash
cd frontend
npm install
npm run dev                 # Corre en http://localhost:5173
```

### 4. Base de datos
```bash
createdb agrocultivos
# Las tablas se crean automáticamente al iniciar el backend
```

---

## 🗂️ Estructura del proyecto

```
agrocultivos/
├── backend/          ← API FastAPI + modelo IA
├── frontend/         ← Aplicación React
└── docs/             ← Documentación técnica
```

---

## 📄 Documentación
Ver `docs/documentacion_tecnica.docx` para la guía técnica completa.
