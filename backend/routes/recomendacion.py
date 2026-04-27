import os, requests, joblib, json
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import numpy as np

router = APIRouter()

# Cargar modelo e información al iniciar
MODEL    = joblib.load("ml/modelo_cultivos.pkl")
ENCODERS = joblib.load("ml/encoders.pkl")
with open("ml/info_cultivos.json", encoding="utf-8") as f:
    INFO = json.load(f)

FEATURE_COLS = ["TEMPERATURA", "HUMEDAD", "CLIMA", "ESPACIO", "CICLO MESES"]

# Mapeo de condiciones OpenWeatherMap a valores del modelo
OWM_MAP = {
    "Clear":        "Soleado",
    "Clouds":       "Nublado",
    "Rain":         "Lluvioso",
    "Drizzle":      "Lluvioso",
    "Thunderstorm": "Lluvioso",
    "Snow":         "Lluvioso",
    "Mist":         "Nublado",
    "Fog":          "Nublado",
}

def temp_categoria(t: float) -> str:
    if t < 20:  return "Baja (15-20°C)"
    if t < 25:  return "Media (20-25°C)"
    return "Alta (25-35°C)"

def humedad_categoria(h: float) -> str:
    if h < 50:  return "Baja (<50%)"
    if h < 70:  return "Media (50-70%)"
    return "Alta (>70%)"

def predecir_top3(entrada: dict) -> list:
    row    = [ENCODERS[col].transform([entrada[col]])[0] for col in FEATURE_COLS]
    probs  = MODEL.predict_proba([row])[0]
    top3_i = np.argsort(probs)[::-1][:3]
    results = []
    for i in top3_i:
        if probs[i] == 0:
            continue
        cultivo = MODEL.classes_[i]
        info    = INFO.get(cultivo, {})
        results.append({
            "cultivo":        cultivo,
            "compatibilidad": round(float(probs[i]) * 100, 1),
            "tiempo_cosecha": info.get("TIEMPO COSECHA DIAS", "N/D"),
            "riego":          info.get("RIEGO", "N/D"),
            "abono":          info.get("ABONO", "N/D"),
            "descripcion":    info.get("DESCRIPCION", ""),
        })
    return results

class ManualBody(BaseModel):
    temperatura: str
    humedad:     str
    clima:       str
    espacio:     str
    ciclo_meses: str

class AutoBody(BaseModel):
    lat:         float
    lon:         float
    espacio:     str
    ciclo_meses: str

@router.post("/manual")
def recomendar_manual(body: ManualBody):
    entrada = {
        "TEMPERATURA": body.temperatura,
        "HUMEDAD":     body.humedad,
        "CLIMA":       body.clima,
        "ESPACIO":     body.espacio,
        "CICLO MESES": body.ciclo_meses,
    }
    return {"recomendaciones": predecir_top3(entrada), "modo": "manual"}

@router.post("/auto")
def recomendar_auto(body: AutoBody):
    api_key = os.getenv("OPENWEATHER_API_KEY")
    url = (
        f"https://api.openweathermap.org/data/2.5/weather"
        f"?lat={body.lat}&lon={body.lon}&units=metric&appid={api_key}"
    )
    resp = requests.get(url, timeout=5)
    if resp.status_code != 200:
        raise HTTPException(502, "No se pudo obtener el clima de OpenWeatherMap")

    data      = resp.json()
    temp_c    = data["main"]["temp"]
    hum_pct   = data["main"]["humidity"]
    clima_raw = data["weather"][0]["main"]

    entrada = {
        "TEMPERATURA": temp_categoria(temp_c),
        "HUMEDAD":     humedad_categoria(hum_pct),
        "CLIMA":       OWM_MAP.get(clima_raw, "Soleado"),
        "ESPACIO":     body.espacio,
        "CICLO MESES": body.ciclo_meses,
    }

    return {
        "recomendaciones": predecir_top3(entrada),
        "modo": "automatico",
        "clima_detectado": {
            "temperatura_c": round(temp_c, 1),
            "humedad_pct":   hum_pct,
            "condicion":     clima_raw,
            "ciudad":        data.get("name", ""),
        },
    }
