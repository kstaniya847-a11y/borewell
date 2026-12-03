
# AquaPlan AI

A smart rainwater harvesting and groundwater recharge planning application.

## Features

- Rainwater harvesting potential calculator
- Monthly and annual rainfall analysis
- Smart water storage tank recommendations
- Soil and groundwater recharge suitability assessment
- Interactive 3D rainwater harvesting system visualization
- Personalized rainwater management recommendations

## Run the frontend

```powershell
npm install
npm run dev
```

Open http://localhost:3000

## Run the FastAPI backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API documentation: http://127.0.0.1:8000/docs

## Test example

- Roof area: 120 m²
- Rainfall: 100 mm
- Runoff coefficient: 0.8
- Harvested potential: 9,600 litres

Recharge outputs are preliminary planning information and not certified engineering designs.
