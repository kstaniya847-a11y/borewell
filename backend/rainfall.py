from typing import Optional
import httpx

MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]

async def get_rainfall(location: str, latitude: Optional[float] = None, longitude: Optional[float] = None):
    if latitude is None or longitude is None:
        geo = await geocode_location(location)
        if not geo:
            return None
        latitude, longitude = geo
    url = "https://archive-api.open-meteo.com/v1/archive"
    params = {"latitude":latitude,"longitude":longitude,"start_date":"2025-01-01","end_date":"2025-12-31","daily":"precipitation_sum","timezone":"auto"}
    async with httpx.AsyncClient(timeout=12) as client:
        response = await client.get(url, params=params)
        response.raise_for_status()
        data = response.json()
        daily = data.get("daily", {})
        values = daily.get("precipitation_sum", [])
        dates = daily.get("time", [])
    monthly = [0.0]*12
    for date, value in zip(dates, values):
        try:
            month = int(date.split("-")[1]) - 1
            if 0 <= month < 12 and value is not None:
                monthly[month] += value
        except (ValueError, IndexError):
            continue
    annual = sum(monthly)
    return {"annual_mm":round(annual,1),"monthly_mm":[round(v,1) for v in monthly],"source":"Open-Meteo Historical Weather Archive","year":2025,"is_demo":False,"location":{"latitude":latitude,"longitude":longitude}}

async def geocode_location(location: str):
    if not location.strip():
        return None
    async with httpx.AsyncClient(timeout=12) as client:
        response = await client.get("https://geocoding-api.open-meteo.com/v1/search", params={"name":location,"count":1,"language":"en","format":"json"})
        response.raise_for_status()
        results = response.json().get("results", [])
    if not results:
        return None
    return results[0]["latitude"], results[0]["longitude"]
