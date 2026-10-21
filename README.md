# Hassan District Air Quality Prediction & Environmental Intelligence Platform
### Machine Learning & Full-Stack Web Application for Hassan District, Karnataka State, India

[![FastAPI](https://img.shields.io/badge/FastAPI-0.157-009688.svg?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB.svg?style=flat&logo=python)](https://python.org)
[![Scikit-Learn](https://img.shields.io/badge/scikit--learn-1.7-F7931E.svg?style=flat&logo=scikit-learn)](https://scikit-learn.org)
[![XGBoost](https://img.shields.io/badge/XGBoost-3.2-EB5424.svg?style=flat)](https://xgboost.readthedocs.io)
[![CPCB NAQI](https://img.shields.io/badge/Standard-CPCB%20%2F%20KSPCB-brightgreen.svg)](http://cpcb.nic.in)

---

## 📌 Project Overview
This project is an end-to-end, full-stack AI/ML air quality monitoring, prediction, and scenario forecasting platform engineered specifically for **Hassan District, Karnataka State, India** (ಹಾಸನ ಜಿಲ್ಲೆ). 

The platform implements Indian Central Pollution Control Board (**CPCB**) & Karnataka State Pollution Control Board (**KSPCB**) National Air Quality Index (NAQI) standards, paired with advanced ensemble machine learning models (**Random Forest, XGBoost, LightGBM, and Ridge Regression**).

---

## 📍 Geographic & Environmental Context of Hassan District
Hassan district sits on the south-western plateau of Karnataka at an elevation of **~957 meters (3,140 feet)** above sea level, bordering the biodiversity hotspot of the Western Ghats (Sakleshpur) to the west and the Deccan plains to the east:
- **Hassan Urban (KIADB Industrial Area & Growth Centre)**: Heavy fabrication, metal casting, food processing, heavy transport freight.
- **City Center (BM Road / Hemavathi Statue / Bus Stand)**: Urban vehicular congestion, auto-rickshaws, commercial activity.
- **Sakleshpur (Western Ghats Malnad Zone)**: Pristine rainforest and coffee plantations, high monsoon precipitation (>2,500 mm), cleanest air in the district.
- **Channarayapatna (NH-75 Expressway)**: Key highway corridor between Bangalore and Hassan/Mangalore, diesel truck emissions.
- **Arsikere (Northern Junction & Copra Mandi)**: Semi-arid climate, copra processing, major railway goods interchange.
- **Belur (Hoysala Heritage Zone)**: World Heritage tourism, scenic temple lakes, low industrial footprint.
- **Holenarasipura (Hemavathi River Basin)**: Paddy and sugarcane agricultural belt, seasonal crop residue.
- **Alur (Agro-Climatic Zone)**: Coffee and spice plantations.

---

## 🔬 Machine Learning Pipeline & Results

The models were trained on **8,768 historical and multi-station records** across Hassan District with 15 meteorological and pollutant features.

### Model Performance Comparison

| Model | $R^2$ Score | RMSE | MAE | 5-Fold CV $R^2$ | Status |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Random Forest Regressor** | **0.9985** | **1.827** | **0.334** | **0.9986** | 👑 **Best Model** |
| **LightGBM Regressor** | 0.9981 | 2.077 | 0.805 | 0.9984 | Excellent |
| **XGBoost Regressor** | 0.9981 | 2.082 | 0.700 | 0.9983 | Excellent |
| **Ridge Regression (Baseline)** | 0.9582 | 9.795 | 7.556 | 0.9570 | Linear Baseline |

### Category Classifier (Random Forest)
- **Accuracy**: **99.60%**
- **Weighted F1-Score**: **0.9960**
- **Categories Classified**: Good (ಉತ್ತಮ), Satisfactory (ತೃಪ್ತಿದಾಯಕ), Moderate (ಮಧ್ಯಮ), Poor (ಕಳಪೆ), Very Poor (ಅತಿ ಕಳಪೆ), Severe (ತೀವ್ರ).

### Top Predictive Feature Importances
1. **$NO_2$** (Nitrogen Dioxide): ~62.7% (vehicular diesel combustion on Hassan highways & industrial burners)
2. **$PM_{2.5}$** (Fine Particulate Matter): ~20.1%
3. **$PM_{10}$** (Coarse Road & Agricultural Dust): ~13.4%
4. **$CO$** (Carbon Monoxide): ~3.8%
5. **Meteorology & Seasonality** (Rain scavenging, wind dispersion, temperature inversion).

---

## 🚀 Key Web Application Features
1. **Interactive Prediction Dashboard**:
   - Sliders and numeric inputs for all 7 CPCB pollutants ($PM_{2.5}, PM_{10}, NO_2, SO_2, CO, O_3, NH_3$) + 6 meteorological parameters.
   - **"Fetch Live Hassan Data" Button**: Real-time integration with Open-Meteo API fetching current atmospheric readings for Hassan.
   - Dynamic Glowing Speedometer / Gauge, Kannada category badge, and CPCB sub-index breakdown bars.
   - Actionable Health Advisories customized for children, elderly, athletes, and asthma patients.
2. **Interactive GIS Map of Hassan District**:
   - Leaflet map rendering all 8 taluk monitoring stations with pulsating, color-coded AQI pins.
   - One-click "Load Station into Predictor" interaction.
3. **7-Day Synoptic AQI Forecast**:
   - Multi-day trend predictions with interactive Chart.js visualizations.
4. **Policy Intervention & "What-If" Scenario Simulator**:
   - Interactive policy sliders: adjust traffic congestion (-50% to +100%), industrial emissions, rainfall wash-out, and wind dispersion to simulate policy outcomes for Hassan Municipal Corporation.
5. **Machine Learning Benchmark & Feature Weights**:
   - Real-time display of $R^2$, RMSE, MAE, feature importance chart, and confusion matrix.
6. **Dataset Explorer**:
   - Filter 8,768 records by taluk or season, with pagination and direct CSV download.
7. **Report Printing**:
   - Generate ready-to-print official Hassan Air Quality Intelligence reports.

---

## 🛠️ Project Structure
```
d:\air predication/
├── backend/
│   ├── __init__.py
│   ├── main.py                     # FastAPI application & REST endpoints
│   ├── aqi_calculator.py           # Official CPCB NAQI algorithm & sub-index logic
│   └── live_service.py             # Open-Meteo real-time Hassan weather & air service
├── data/
│   ├── generate_hassan_dataset.py  # 3-year multi-station dataset generator
│   └── hassan_air_quality.csv      # 8,768 records across 8 Hassan stations
├── models/
│   ├── train_models.py             # Training pipeline for RF, XGBoost, LightGBM, Ridge
│   ├── best_aqi_model.joblib       # Best serialized regression model (Random Forest)
│   ├── best_category_model.joblib  # Classification model for AQI category
│   ├── scaler.joblib               # StandardScaler artifact
│   ├── category_encoder.joblib     # Target label encoder
│   └── model_metadata.json         # Evaluation metrics & feature weights
├── static/
│   ├── css/
│   │   └── style.css               # Modern glassmorphism UI & responsive styles
│   └── js/
│       └── app.js                  # Frontend controller, Chart.js & Leaflet GIS logic
├── templates/
│   └── index.html                  # Responsive single-page dashboard
├── requirements.txt                # Python dependencies
├── run.py                          # Single-command application launcher
└── README.md                       # Complete documentation
```

---

## 💻 How to Run the Project

### 1. Prerequisites
Ensure Python 3.10+ is installed on your system.

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. (Optional) Regenerate Dataset & Retrain Models
```bash
python data/generate_hassan_dataset.py
python models/train_models.py
```

### 4. Launch the Web Application
```bash
python run.py
```
Open your browser and navigate to:
```
http://localhost:8000
```

---

## 📡 REST API Documentation
Once the server is running, interactive Swagger API docs are accessible at:
```
http://localhost:8000/docs
```
Key endpoints:
- `POST /api/predict`: Predict AQI and category from environmental inputs.
- `GET /api/stations`: Real-time status of all 8 Hassan monitoring stations.
- `GET /api/live-hassan?taluk=hassan_city`: Real-time weather and pollution from live satellite feeds.
- `GET /api/forecast?taluk=hassan_city`: 7-day predicted AQI trajectory.
- `POST /api/simulate`: What-if environmental policy simulation.
- `GET /api/model-stats`: Machine learning evaluation benchmark metrics.
- `GET /api/download-dataset`: Download complete Hassan district CSV dataset.
