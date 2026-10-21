"""
Official CPCB (Central Pollution Control Board - India) NAQI Calculation Logic
Adapted specifically for Karnataka State Pollution Control Board (KSPCB) monitoring standards.
"""

from typing import Dict, Any, Tuple

# CPCB Breakpoints for Sub-index Calculation
# Format: [(C_low, C_high, I_low, I_high), ...]
BREAKPOINTS = {
    'pm2_5': [
        (0.0, 30.0, 0, 50),
        (30.1, 60.0, 51, 100),
        (60.1, 90.0, 101, 200),
        (90.1, 120.0, 201, 300),
        (120.1, 250.0, 301, 400),
        (250.1, 500.0, 401, 500),
    ],
    'pm10': [
        (0.0, 50.0, 0, 50),
        (50.1, 100.0, 51, 100),
        (100.1, 250.0, 101, 200),
        (250.1, 350.0, 201, 300),
        (350.1, 430.0, 301, 400),
        (430.1, 600.0, 401, 500),
    ],
    'no2': [
        (0.0, 40.0, 0, 50),
        (40.1, 80.0, 51, 100),
        (80.1, 180.0, 101, 200),
        (180.1, 280.0, 201, 300),
        (280.1, 400.0, 301, 400),
        (400.1, 600.0, 401, 500),
    ],
    'so2': [
        (0.0, 40.0, 0, 50),
        (40.1, 80.0, 51, 100),
        (80.1, 380.0, 101, 200),
        (380.1, 800.0, 201, 300),
        (800.1, 1600.0, 301, 400),
        (1600.1, 2000.0, 401, 500),
    ],
    'co': [ # in mg/m3
        (0.0, 1.0, 0, 50),
        (1.01, 2.0, 51, 100),
        (2.01, 10.0, 101, 200),
        (10.01, 17.0, 201, 300),
        (17.01, 34.0, 301, 400),
        (34.01, 50.0, 401, 500),
    ],
    'o3': [
        (0.0, 50.0, 0, 50),
        (50.1, 100.0, 51, 100),
        (100.1, 168.0, 101, 200),
        (168.1, 208.0, 201, 300),
        (208.1, 748.0, 301, 400),
        (748.1, 1000.0, 401, 500),
    ],
    'nh3': [
        (0.0, 200.0, 0, 50),
        (200.1, 400.0, 51, 100),
        (400.1, 800.0, 101, 200),
        (800.1, 1200.0, 201, 300),
        (1200.1, 1800.0, 301, 400),
        (1800.1, 2400.0, 401, 500),
    ]
}

def calculate_sub_index(pollutant: str, concentration: float) -> float:
    """Calculate sub-index for a single pollutant based on CPCB formula."""
    if pollutant not in BREAKPOINTS or concentration is None or concentration < 0:
        return 0.0
    
    ranges = BREAKPOINTS[pollutant]
    for c_low, c_high, i_low, i_high in ranges:
        if c_low <= concentration <= c_high:
            sub = i_low + ((i_high - i_low) / (c_high - c_low)) * (concentration - c_low)
            return round(sub, 1)
            
    # If exceeding max range
    max_c_low, max_c_high, max_i_low, max_i_high = ranges[-1]
    if concentration > max_c_high:
        return 500.0
        
    return 0.0

def get_aqi_category_info(aqi: float) -> Dict[str, Any]:
    """Return category name, color codes, health impact and recommendations based on CPCB scale."""
    aqi_round = round(aqi)
    if aqi_round <= 50:
        return {
            "category": "Good",
            "kannada": "ಉತ್ತಮ (Good)",
            "color": "#10b981", # Emerald
            "light_color": "rgba(16, 185, 129, 0.15)",
            "impact": "Minimal impact. Air quality is considered satisfactory, and air pollution poses little or no risk.",
            "advisory": "Ideal for outdoor activities, morning walks, and sports in Hassan's fresh climate.",
            "sensitive_groups": "No special precautions needed."
        }
    elif aqi_round <= 100:
        return {
            "category": "Satisfactory",
            "kannada": "ತೃಪ್ತಿದಾಯಕ (Satisfactory)",
            "color": "#84cc16", # Lime green
            "light_color": "rgba(132, 204, 22, 0.15)",
            "impact": "Minor breathing discomfort to sensitive people.",
            "advisory": "Acceptable air quality. Most people can continue normal outdoor routines.",
            "sensitive_groups": "Unusually sensitive people should consider reducing prolonged heavy outdoor exertion."
        }
    elif aqi_round <= 200:
        return {
            "category": "Moderate",
            "kannada": "ಮಧ್ಯಮ (Moderate)",
            "color": "#f59e0b", # Amber
            "light_color": "rgba(245, 158, 11, 0.15)",
            "impact": "Breathing discomfort to the people with lungs, asthma and heart diseases.",
            "advisory": "Children, elderly, and individuals with respiratory issues should limit prolonged outdoor exertion around busy Hassan roads (BM Road, Bus Stand).",
            "sensitive_groups": "Wear a mask if travelling through heavy traffic corridors."
        }
    elif aqi_round <= 300:
        return {
            "category": "Poor",
            "kannada": "ಕಳಪೆ (Poor)",
            "color": "#f97316", # Orange
            "light_color": "rgba(249, 115, 22, 0.15)",
            "impact": "Breathing discomfort to most people on prolonged exposure.",
            "advisory": "Reduce high-exertion outdoor activities. Keep windows closed during peak industrial/traffic hours in KIADB and Hassan City.",
            "sensitive_groups": "Sensitive individuals must stay indoors and use N95 masks if venturing outside."
        }
    elif aqi_round <= 400:
        return {
            "category": "Very Poor",
            "kannada": "ಅತಿ ಕಳಪೆ (Very Poor)",
            "color": "#ef4444", # Red
            "light_color": "rgba(239, 68, 68, 0.15)",
            "impact": "Respiratory illness on prolonged exposure. Significant health effects for vulnerable groups.",
            "advisory": "Avoid morning jogs and outdoor workouts. Use air purifiers indoors where possible.",
            "sensitive_groups": "Strictly avoid outdoor exposure. Keep asthma inhalers handy."
        }
    else:
        return {
            "category": "Severe",
            "kannada": "ತೀವ್ರ (Severe)",
            "color": "#7f1d1d", # Deep Maroon
            "light_color": "rgba(127, 29, 29, 0.25)",
            "impact": "Affects healthy people and seriously impacts those with existing diseases.",
            "advisory": "Health emergency warning. Everyone must stay indoors. KSPCB emergency protocols recommended.",
            "sensitive_groups": "Emergency advisory in place."
        }

def compute_cpcb_aqi(pollutants: Dict[str, float]) -> Tuple[float, str, Dict[str, float]]:
    """
    Computes overall Indian NAQI and identifies the prominent pollutant.
    """
    sub_indices = {}
    for pol, val in pollutants.items():
        pol_key = pol.lower().replace('.', '_').replace('-', '_')
        if pol_key in BREAKPOINTS and val is not None:
            sub = calculate_sub_index(pol_key, float(val))
            sub_indices[pol_key] = sub
            
    if not sub_indices:
        return 0.0, "None", {}
        
    prominent = max(sub_indices, key=sub_indices.get)
    overall_aqi = max(sub_indices.values())
    
    return round(overall_aqi, 1), prominent, sub_indices
