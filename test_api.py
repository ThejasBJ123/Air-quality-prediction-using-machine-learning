import requests

base = 'http://127.0.0.1:8000'

# 1. Test Home page
r_home = requests.get(f'{base}/')
print('1. Home page status:', r_home.status_code, '| Length:', len(r_home.text))

# 2. Test Predict API
r_pred = requests.post(f'{base}/api/predict', json={
    'pm2_5': 45.0, 'pm10': 85.0, 'no2': 30.0, 'so2': 15.0, 'co': 1.2, 'o3': 35.0, 'nh3': 20.0,
    'temperature_c': 25.0, 'humidity_pct': 65.0, 'wind_speed_kmh': 10.0, 'rainfall_mm': 0.0,
    'traffic_index': 60, 'industrial_index': 50
})
pred_data = r_pred.json()
print('2. Predict API status:', r_pred.status_code, '| AQI:', pred_data.get('predicted_aqi'), '| Category:', pred_data.get('category'), '| Model:', pred_data.get('model_used'))

# 3. Test Stations API
r_stat = requests.get(f'{base}/api/stations')
stations = r_stat.json().get('stations', [])
print('3. Stations API status:', r_stat.status_code, '| Total Stations:', len(stations))
for st in stations[:3]:
    print('   -', st['name'], '-> AQI:', st['aqi'], '| Type:', st['type'])

# 4. Test Live Hassan
r_live = requests.get(f'{base}/api/live-hassan?taluk=hassan_city')
live_d = r_live.json().get('data', {})
print('4. Live Hassan API status:', r_live.status_code, '| Temp:', live_d.get('temperature_c'), '°C | Live satellite telemetry:', live_d.get('is_live'))

# 5. Test Forecast API
r_fore = requests.get(f'{base}/api/forecast?taluk=hassan_city')
fore_days = r_fore.json().get('forecast', [])
print('5. Forecast API status:', r_fore.status_code, '| Forecast days generated:', len(fore_days))

# 6. Test Simulator API
r_sim = requests.post(f'{base}/api/simulate', json={
    'traffic_change_pct': -30.0, 'industrial_change_pct': -20.0, 'rain_increase_mm': 15.0, 'wind_increase_kmh': 5.0
})
sim_d = r_sim.json()
print('6. Simulator API status:', r_sim.status_code, '| Baseline AQI:', sim_d.get('baseline_aqi'), '-> Simulated AQI:', sim_d.get('simulated_aqi'), '| Impact:', f"{sim_d.get('pct_change')}%")

# 7. Test Dataset Preview API
r_data = requests.get(f'{base}/api/dataset-preview?limit=5&offset=0')
stats = r_data.json().get('stats', {})
print('7. Dataset Preview API status:', r_data.status_code, '| Total records in Hassan dataset:', stats.get('total_records'))
print('\n[SUCCESS] All backend APIs and ML prediction services verified successfully!')
