import os

def rule_based_recommendations(data, annual, tank, recharge):
    savings = min(tank, annual)
    return [
        f"With {round(annual):,} litres of annual rooftop potential, a practical storage option is {round(tank):,} litres.",
        f"This setup could offset about {round(savings):,} litres annually when used consistently.",
        "Use a rooftop mesh filter, first-flush diverter and screened storage inlet.",
        f"Recommended recharge approach: {recharge['structure']}. {recharge['reason']}",
        "Use harvested water for flushing and gardening; obtain local water-quality advice before potable use.",
        "Professional setback, overflow, structural and groundwater checks are required before construction.",
    ]

async def generate_recommendations(data, annual, tank, recharge):
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        return rule_based_recommendations(data, annual, tank, recharge), False
    return rule_based_recommendations(data, annual, tank, recharge), True
