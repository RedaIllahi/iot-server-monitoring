from datetime import datetime
from typing import List
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="Server Room IoT Monitoring API")

# Izinkan akses dari React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class TelemetryIn(BaseModel):
    temperature: float = Field(..., description="Suhu dalam Celsius")
    humidity: float = Field(..., description="Kelembaban relatif (% RH)")
    smoke_detected: bool = False
    door_open: bool = False

class TelemetryRecord(TelemetryIn):
    timestamp: str
    alert: bool
    alert_reasons: List[str]

# Penyimpanan sementara di memori
history: List[TelemetryRecord] = []

def evaluate_alert(data: TelemetryIn) -> List[str]:
    reasons = []
    if data.temperature > 27.0:
        reasons.append(f"Suhu tinggi ({data.temperature}°C > 27.0°C)")
    if data.humidity > 65.0:
        reasons.append(f"Kelembaban tinggi ({data.humidity}% > 65.0%)")
    if data.smoke_detected:
        reasons.append("Asap/gas berbahaya terdeteksi")
    if data.door_open:
        reasons.append("Pintu ruang server terbuka")
    return reasons

@app.post("/api/telemetry", response_model=TelemetryRecord)
def receive_telemetry(payload: TelemetryIn):
    reasons = evaluate_alert(payload)
    record = TelemetryRecord(
        **payload.model_dump(),
        timestamp=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        alert=len(reasons) > 0,
        alert_reasons=reasons,
    )
    history.append(record)
    if len(history) > 100:
        history.pop(0)
    return record

@app.get("/api/telemetry/latest")
def get_latest():
    if not history:
        return {
            "temperature": 22.0,
            "humidity": 52.0,
            "smoke_detected": False,
            "door_open": False,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "alert": False,
            "alert_reasons": [],
        }
    return history[-1]

@app.get("/api/telemetry/history", response_model=List[TelemetryRecord])
def get_history():
    return list(reversed(history))
