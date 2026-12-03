ROOF_COEFFICIENTS = {"concrete": 0.80, "tiled": 0.75, "tile": 0.75, "metal": 0.90, "gravel": 0.55}
SOIL_INFILTRATION = {"sandy": 25.0, "loamy": 15.0, "clay": 5.0, "gravel": 35.0}

def harvested_water(area, annual_rainfall, coefficient):
    return round(area * annual_rainfall * coefficient, 2)

def tank_comparison(area, rainfall, coefficient, members, daily_consumption, available_space):
    annual = harvested_water(area, rainfall, coefficient)
    demand = members * daily_consumption * 365
    target = min(annual * 0.35, demand * 0.25)
    options = [
        ("Small", max(1000, target * 0.55)),
        ("Medium", max(1000, target)),
        ("Large", max(1000, target * 1.50)),
    ]
    comparisons = []
    for name, capacity in options:
        usable = min(capacity, annual)
        capacity = min(capacity, available_space) if available_space > 0 else capacity
        comparisons.append({
            "size": name,
            "capacity": round(capacity, 0),
            "estimated_usefulness": round(min(usable, demand), 0),
            "coverage_percent": round(min(100, usable / demand * 100), 1) if demand else 0,
        })
    return round(target, 0), comparisons

def recharge_assessment(soil, infiltration, groundwater_depth, waterlogging, available_space):
    soil_key = soil.lower()
    measured = infiltration if infiltration is not None else SOIL_INFILTRATION.get(soil_key)
    low_risk = waterlogging.lower() in {"no", "none", "never"}
    suitable = measured is not None and measured >= 10 and groundwater_depth >= 3 and low_risk
    if suitable and measured >= 25 and available_space >= 2:
        structure, reason = "Recharge pit", "High infiltration and sufficient depth make a recharge pit suitable for concentrated rooftop runoff."
    elif suitable and measured >= 10:
        structure, reason = "Recharge trench", "Moderate infiltration and available linear space are appropriate for a recharge trench."
    elif suitable:
        structure, reason = "Recharge well", "Lower permeability may require a deeper recharge well, subject to hydrogeological review."
    else:
        structure, reason = "Professional assessment required", "Waterlogging risk, shallow groundwater, low infiltration or uncertain soil data requires site investigation."
    return {
        "soil_suitability": "Suitable" if suitable else "Review required",
        "structure": structure,
        "reason": reason,
        "infiltration_mm_hr": measured,
        "suitable": suitable,
        "professional_testing_required": not suitable or groundwater_depth < 5 or measured is None,
        "warning": "Do not recharge where contaminated runoff, shallow groundwater or local restrictions may pose a risk.",
    }
