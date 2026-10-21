"""
Synthetic & High-Fidelity Historical Dataset Generator for Hassan District, Karnataka
Modeled after Karnataka State Pollution Control Board (KSPCB) & CPCB standards.
Encompasses 8 major monitoring zones across Hassan over a 3-year period (2023 - 2025).
"""

import os
import sys
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

# Import CPCB calculation logic from backend
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from backend.aqi_calculator import compute_cpcb_aqi, get_aqi_category_info

STATIONS = [
    {
        "station_name": "KIADB Industrial Area, Hassan",
        "taluk": "Hassan Urban",
        "lat": 13.0381,
        "lon": 76.1245,
        "type": "Industrial",
        "base_pm25": 48.0,
        "base_pm10": 85.0,
        "base_no2": 32.0,
        "base_so2": 26.0,
        "base_co": 1.25,
        "base_o3": 38.0,
        "base_nh3": 22.0,
        "traffic_weight": 65,
        "ind_weight": 90,
    },
    {
        "station_name": "City Center (BM Road / Bus Stand)",
        "taluk": "Hassan Urban",
        "lat": 13.0068,
        "lon": 76.0968,
        "type": "Commercial / Urban",
        "base_pm25": 42.0,
        "base_pm10": 78.0,
        "base_no2": 38.0,
        "base_so2": 16.0,
        "base_co": 1.60,
        "base_o3": 44.0,
        "base_nh3": 18.0,
        "traffic_weight": 92,
        "ind_weight": 35,
    },
    {
        "station_name": "Sakleshpur Eco-Station (Western Ghats)",
        "taluk": "Sakleshpur",
        "lat": 12.9436,
        "lon": 75.7876,
        "type": "Forest / Hill Station",
        "base_pm25": 16.0,
        "base_pm10": 30.0,
        "base_no2": 12.0,
        "base_so2": 6.0,
        "base_co": 0.45,
        "base_o3": 28.0,
        "base_nh3": 12.0,
        "traffic_weight": 25,
        "ind_weight": 10,
    },
    {
        "station_name": "Channarayapatna Highway Corridor (NH-75)",
        "taluk": "Channarayapatna",
        "lat": 12.9066,
        "lon": 76.3920,
        "type": "Highway / Commercial",
        "base_pm25": 44.0,
        "base_pm10": 82.0,
        "base_no2": 36.0,
        "base_so2": 18.0,
        "base_co": 1.40,
        "base_o3": 42.0,
        "base_nh3": 25.0,
        "traffic_weight": 85,
        "ind_weight": 40,
    },
    {
        "station_name": "Arsikere Junction & Copra Market",
        "taluk": "Arsikere",
        "lat": 13.3134,
        "lon": 76.2570,
        "type": "Semi-Arid / Railway Hub",
        "base_pm25": 38.0,
        "base_pm10": 74.0,
        "base_no2": 26.0,
        "base_so2": 15.0,
        "base_co": 1.10,
        "base_o3": 48.0,
        "base_nh3": 28.0,
        "traffic_weight": 60,
        "ind_weight": 45,
    },
    {
        "station_name": "Belur Temple Heritage Zone",
        "taluk": "Belur",
        "lat": 13.1623,
        "lon": 75.8596,
        "type": "Tourism / Heritage",
        "base_pm25": 24.0,
        "base_pm10": 45.0,
        "base_no2": 18.0,
        "base_so2": 9.0,
        "base_co": 0.65,
        "base_o3": 35.0,
        "base_nh3": 14.0,
        "traffic_weight": 40,
        "ind_weight": 15,
    },
    {
        "station_name": "Holenarasipura Hemavathi Basin",
        "taluk": "Holenarasipura",
        "lat": 12.7885,
        "lon": 76.2442,
        "type": "Agricultural / Riverine",
        "base_pm25": 27.0,
        "base_pm10": 52.0,
        "base_no2": 20.0,
        "base_so2": 10.0,
        "base_co": 0.75,
        "base_o3": 36.0,
        "base_nh3": 35.0, # Higher agricultural ammonia from fertilizers
        "traffic_weight": 35,
        "ind_weight": 20,
    },
    {
        "station_name": "Alur Agro-Climatic Station",
        "taluk": "Alur",
        "lat": 12.9867,
        "lon": 75.9864,
        "type": "Rural Plantation",
        "base_pm25": 22.0,
        "base_pm10": 42.0,
        "base_no2": 15.0,
        "base_so2": 8.0,
        "base_co": 0.55,
        "base_o3": 32.0,
        "base_nh3": 20.0,
        "traffic_weight": 30,
        "ind_weight": 12,
    }
]

def generate_dataset(start_date="2023-01-01", end_date="2025-12-31", random_seed=42):
    np.random.seed(random_seed)
    
    start = datetime.strptime(start_date, "%Y-%m-%d")
    end = datetime.strptime(end_date, "%Y-%m-%d")
    total_days = (end - start).days + 1
    
    records = []
    
    for day_idx in range(total_days):
        current_date = start + timedelta(days=day_idx)
        month = current_date.month
        day_of_year = current_date.timetuple().tm_yday
        day_of_week = current_date.weekday() # 5,6 are weekend
        
        # Seasonality factors for Hassan, Karnataka
        # Monsoon: June - Sept (months 6, 7, 8, 9) -> High rain, high humidity, wash-out of dust
        # Winter: Dec - Feb (months 12, 1, 2) -> Low temp, low boundary layer, temperature inversion, higher particulate
        # Summer: March - May (months 3, 4, 5) -> High temp, dry, convective dust
        # Post-Monsoon: Oct - Nov (months 10, 11) -> Pleasant, mild
        
        if month in [6, 7, 8, 9]:
            season = "Monsoon"
            temp_mean, temp_std = 23.5, 2.0
            humidity_mean, humidity_std = 86.0, 6.0
            wind_mean, wind_std = 14.0, 3.5
            rain_prob = 0.70
            rain_amount = np.random.exponential(18.0) if np.random.rand() < rain_prob else 0.0
            pollution_factor = 0.58 # Strong rain scavenging
        elif month in [12, 1, 2]:
            season = "Winter"
            temp_mean, temp_std = 19.5, 2.5
            humidity_mean, humidity_std = 62.0, 7.0
            wind_mean, wind_std = 6.5, 2.0
            rain_amount = np.random.exponential(2.0) if np.random.rand() < 0.06 else 0.0
            pollution_factor = 1.35 # Atmospheric inversion, dust accumulation
        elif month in [3, 4, 5]:
            season = "Summer"
            temp_mean, temp_std = 31.0, 2.8
            humidity_mean, humidity_std = 50.0, 8.0
            wind_mean, wind_std = 9.5, 2.5
            rain_amount = np.random.exponential(8.0) if np.random.rand() < 0.22 else 0.0 # Pre-monsoon showers
            pollution_factor = 1.10
        else:
            season = "Post-Monsoon"
            temp_mean, temp_std = 24.0, 2.2
            humidity_mean, humidity_std = 72.0, 6.0
            wind_mean, wind_std = 8.0, 2.0
            rain_amount = np.random.exponential(10.0) if np.random.rand() < 0.35 else 0.0
            pollution_factor = 0.88
            
        # Daily regional meteorological variation
        day_temp = float(np.clip(np.random.normal(temp_mean, temp_std), 14.0, 38.5))
        day_humidity = float(np.clip(np.random.normal(humidity_mean, humidity_std), 25.0, 99.0))
        day_wind_speed = float(np.clip(np.random.normal(wind_mean, wind_std), 1.5, 28.0))
        day_wind_dir = float(np.random.uniform(0, 360))
        day_pressure = float(np.clip(np.random.normal(912.0, 3.0), 900.0, 925.0))
        
        # Weekend traffic reduction
        traffic_multiplier = 0.85 if day_of_week in [5, 6] else 1.05
        
        for st in STATIONS:
            # Sakleshpur micro-climate: cooler, wetter, higher wind
            is_sakleshpur = "Sakleshpur" in st["station_name"]
            st_temp = day_temp - (2.5 if is_sakleshpur else 0.0) + np.random.normal(0, 0.5)
            st_humidity = np.clip(day_humidity + (10.0 if is_sakleshpur else 0.0) + np.random.normal(0, 2.0), 30.0, 100.0)
            st_rain = rain_amount * (1.6 if is_sakleshpur else 1.0)
            
            # Scavenging effect of rain on particulates
            rain_scavenging = 1.0 - min(0.65, (st_rain / 40.0) * 0.65)
            
            # Wind dispersion factor: higher wind disperses pollutants
            wind_dispersion = max(0.65, 1.25 - (day_wind_speed / 20.0) * 0.45)
            
            # Traffic and industrial indices with daily noise
            traffic_idx = float(np.clip(st["traffic_weight"] * traffic_multiplier + np.random.normal(0, 6.0), 5.0, 100.0))
            ind_idx = float(np.clip(st["ind_weight"] * (0.6 if day_of_week == 6 else 1.0) + np.random.normal(0, 5.0), 5.0, 100.0))
            
            # Synthetic pollutant concentrations
            pm25 = (st["base_pm25"] * pollution_factor * rain_scavenging * wind_dispersion * 
                    (0.7 + 0.3 * (traffic_idx / 60.0) + 0.2 * (ind_idx / 60.0)) + np.random.normal(0, 4.0))
            pm25 = float(np.clip(pm25, 4.0, 280.0))
            
            pm10 = (pm25 * np.random.uniform(1.65, 2.15) + (ind_idx * 0.25) + np.random.normal(0, 6.0))
            pm10 = float(np.clip(pm10, 8.0, 460.0))
            
            no2 = (st["base_no2"] * pollution_factor * wind_dispersion * (traffic_idx / 60.0) + np.random.normal(0, 3.0))
            no2 = float(np.clip(no2, 3.0, 195.0))
            
            so2 = (st["base_so2"] * pollution_factor * (ind_idx / 55.0) + np.random.normal(0, 2.0))
            so2 = float(np.clip(so2, 1.5, 120.0))
            
            co = (st["base_co"] * (0.8 + 0.4 * (traffic_idx / 60.0)) + np.random.normal(0, 0.12))
            co = float(np.clip(co, 0.1, 8.5))
            
            o3 = (st["base_o3"] * (1.0 + (day_temp - 25.0) * 0.02) * (1.0 - st_humidity / 200.0) + np.random.normal(0, 4.0))
            o3 = float(np.clip(o3, 5.0, 160.0))
            
            nh3 = (st["base_nh3"] * (1.1 if season in ["Post-Monsoon", "Winter"] else 0.9) + np.random.normal(0, 2.5))
            nh3 = float(np.clip(nh3, 2.0, 110.0))
            
            # Compute CPCB NAQI
            pollutants_dict = {
                'pm2_5': pm25,
                'pm10': pm10,
                'no2': no2,
                'so2': so2,
                'co': co,
                'o3': o3,
                'nh3': nh3
            }
            aqi, prominent, sub_indices = compute_cpcb_aqi(pollutants_dict)
            cat_info = get_aqi_category_info(aqi)
            
            records.append({
                "date": current_date.strftime("%Y-%m-%d"),
                "year": current_date.year,
                "month": current_date.month,
                "day": current_date.day,
                "day_of_week": current_date.strftime("%A"),
                "season": season,
                "station_name": st["station_name"],
                "taluk": st["taluk"],
                "latitude": st["lat"],
                "longitude": st["lon"],
                "temperature_c": round(st_temp, 1),
                "humidity_pct": round(st_humidity, 1),
                "wind_speed_kmh": round(day_wind_speed, 1),
                "wind_direction_deg": round(day_wind_dir, 1),
                "rainfall_mm": round(st_rain, 1),
                "surface_pressure_hpa": round(day_pressure, 1),
                "traffic_index": round(traffic_idx, 1),
                "industrial_index": round(ind_idx, 1),
                "pm2_5": round(pm25, 1),
                "pm10": round(pm10, 1),
                "no2": round(no2, 1),
                "so2": round(so2, 1),
                "co": round(co, 2),
                "o3": round(o3, 1),
                "nh3": round(nh3, 1),
                "aqi": round(aqi, 1),
                "aqi_category": cat_info["category"],
                "prominent_pollutant": prominent.upper()
            })
            
    df = pd.DataFrame(records)
    out_dir = os.path.dirname(os.path.abspath(__file__))
    out_path = os.path.join(out_dir, "hassan_air_quality.csv")
    df.to_csv(out_path, index=False)
    print(f"Successfully generated Hassan District dataset with {len(df)} records across {len(STATIONS)} stations.")
    print(f"Saved to: {out_path}")
    print(df[['station_name', 'season', 'pm2_5', 'pm10', 'aqi', 'aqi_category']].head())
    print("\nAQI Category Distribution:")
    print(df['aqi_category'].value_counts())
    return df

if __name__ == "__main__":
    generate_dataset()
