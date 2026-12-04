from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import sqlite3
import tempfile
import os
from pathlib import Path

from calculations import harvested_water, tank_comparison, recharge_assessment
from recommendations import generate_recommendations
from rainfall import get_rainfall

app = FastAPI(title="AquaPlan AI API", version="2.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

DB = str(Path(tempfile.gettempdir()) / "aquaplan.db") if os.getenv("VERCEL") else "aquaplan.db"

def init_db():
    try:
        with sqlite3.connect(DB) as con:
            con.execute("CREATE TABLE IF NOT EXISTS history (id INTEGER PRIMARY KEY AUTOINCREMENT, location TEXT, roof_area REAL, rainfall REAL, coefficient REAL, annual_potential REAL, tank_capacity REAL, recharge_structure TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)")
    except sqlite3.Error:
        pass

init_db()

class RainfallInput(BaseModel):
    location: str = ""
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class CalculateInput(BaseModel):
    roof_area: float = Field(gt=0)
    rainfall: float = Field(gt=0)
    runoff_coefficient: float = Field(gt=0, le=1)
    monthly_rainfall: Optional[list[float]] = None

class RecommendInput(CalculateInput):
    household_members: int = Field(default=4, ge=1)
    daily_consumption: float = Field(default=135, gt=0)
    available_tank_space: float = Field(default=5000, ge=0)
    soil_type: str = "Loamy"
    infiltration_mm_hr: Optional[float] = Field(default=None, ge=0)
    groundwater_depth: float = Field(default=10, ge=0)
    waterlogging_history: str = "No"
    location: str = ""
    roof_type: str = "Concrete"

class SimulateInput(BaseModel):
    roof_area: float = Field(gt=0)
    rainfall: float = Field(gt=0)
    runoff_coefficient: float = Field(gt=0, le=1)
    household_members: int = Field(default=4, ge=1)
    daily_consumption: float = Field(default=135, gt=0)
    tank_capacity: float = Field(gt=0)

@app.get("/api/health")
def health():
    return {"status":"ok","service":"AquaPlan AI","version":"2.0.0"}

@app.post("/api/rainfall")
async def rainfall(data: RainfallInput):
    try:
        result = await get_rainfall(data.location, data.latitude, data.longitude)
        if not result:
            raise HTTPException(status_code=404, detail="Location rainfall data was unavailable. Please enter rainfall manually.")
        return result
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Rainfall provider unavailable: {exc}")

@app.post("/api/calculate")
def calculate(data: CalculateInput):
    annual = harvested_water(data.roof_area, data.rainfall, data.runoff_coefficient)
    monthly = data.monthly_rainfall
    if monthly:
        if len(monthly) != 12:
            raise HTTPException(status_code=422, detail="monthly_rainfall must contain 12 values")
        monthly_values = [round(data.roof_area * rainfall * data.runoff_coefficient, 2) for rainfall in monthly]
    else:
        monthly_values = [round(annual / 12, 2)] * 12
    return {
        "harvested_water":annual,
        "daily_estimate":round(annual/365,2),
        "monthly_estimate":monthly_values,
        "annual_estimate":annual,
        "roof_area":data.roof_area,
        "rainfall":data.rainfall,
        "runoff_coefficient":data.runoff_coefficient,
        "formula":"Roof Area (m2) x Rainfall (mm) x Runoff Coefficient",
    }

@app.post("/api/recommend")
async def recommend(data: RecommendInput):
    annual = harvested_water(data.roof_area, data.rainfall, data.runoff_coefficient)
    annual_demand = data.household_members * data.daily_consumption * 365
    target, tank_options = tank_comparison(data.roof_area, data.rainfall, data.runoff_coefficient, data.household_members, data.daily_consumption, data.available_tank_space)
    recharge = recharge_assessment(data.soil_type, data.infiltration_mm_hr, data.groundwater_depth, data.waterlogging_history, data.available_tank_space)
    recommendations, ai_used = await generate_recommendations(data, annual, target, recharge)

    monthly = [round(data.roof_area * rainfall * data.runoff_coefficient, 2) for rainfall in (data.monthly_rainfall or [data.rainfall/12]*12)]
    recharge_potential = round(annual * (0.55 if recharge["suitable"] else 0.25), 2)

    try:
        with sqlite3.connect(DB) as con:
            con.execute("INSERT INTO history (location,roof_area,rainfall,coefficient,annual_potential,tank_capacity,recharge_structure) VALUES (?,?,?,?,?,?,?)",(data.location,data.roof_area,data.rainfall,data.runoff_coefficient,annual,target,recharge["structure"]))
    except sqlite3.Error:
        pass

    return {
        "annual_potential":annual,
        "daily_potential":round(annual/365,2),
        "monthly_potential":monthly,
        "annual_demand":round(annual_demand,2),
        "recommended_tank_capacity":target,
        "tank_options":tank_options,
        "estimated_water_savings":round(min(target,annual),2),
        "recharge_potential":recharge_potential,
        "recharge_status":recharge["soil_suitability"],
        "recharge_suitable":recharge["suitable"],
        "recharge":recharge,
        "monthly_rainfall":monthly,
        "recommendations":recommendations,
        "ai_used":ai_used,
        "preliminary_note":"This is a preliminary planning assessment, not a certified engineering design.",
    }

@app.post("/api/simulate")
def simulate(data: SimulateInput):
    annual = harvested_water(data.roof_area, data.rainfall, data.runoff_coefficient)
    captured = min(annual, data.tank_capacity)
    demand = data.household_members * data.daily_consumption * 365
    return {
        "annual_potential":annual,
        "tank_capacity":round(data.tank_capacity,2),
        "captured_water":captured,
        "utilization_percent":round(captured/data.tank_capacity*100,1) if data.tank_capacity else 0,
        "unused_potential":round(max(annual-data.tank_capacity,0),2),
        "annual_demand":round(demand,2),
        "demand_coverage_percent":round(min(100,captured/demand*100),1) if demand else 0,
    }

@app.get("/api/history")
def history(limit: int = 10):
    try:
        with sqlite3.connect(DB) as con:
            con.row_factory = sqlite3.Row
            rows = con.execute("SELECT * FROM history ORDER BY created_at DESC LIMIT ?",(limit,)).fetchall()
        return [dict(row) for row in rows]
    except sqlite3.Error:
        return []

@app.get("/health")
def health_alias():
    return health()

@app.post("/api/analyze")
async def analyze_alias(payload: dict):
    values = {
        "roof_area": float(payload.get("roof_area", payload.get("roofArea", 120))),
        "rainfall": float(payload.get("rainfall", 100)),
        "runoff_coefficient": float(payload.get("runoff_coefficient", payload.get("coefficient", 0.8))),
        "household_members": int(payload.get("household_members", payload.get("members", 4))),
        "daily_consumption": float(payload.get("daily_consumption", payload.get("consumption", 135))),
        "available_tank_space": float(payload.get("available_tank_space", payload.get("tankSpace", 5000))),
        "soil_type": str(payload.get("soil_type", payload.get("soil", "Loamy"))),
        "infiltration_mm_hr": payload.get("infiltration_mm_hr", payload.get("infiltration")),
        "groundwater_depth": float(payload.get("groundwater_depth", payload.get("groundwater", 10))),
        "waterlogging_history": str(payload.get("waterlogging_history", payload.get("waterlogging", "No"))),
        "location": str(payload.get("location", "")),
        "roof_type": str(payload.get("roof_type", payload.get("roofType", "Concrete"))),
        "monthly_rainfall": payload.get("monthly_rainfall"),
    }
    return await recommend(RecommendInput(**values))
