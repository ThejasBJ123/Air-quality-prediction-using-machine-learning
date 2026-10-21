"""
Machine Learning Training & Comparative Evaluation Pipeline
Trains Random Forest, XGBoost, LightGBM, and Ridge Regression on Hassan Air Quality data.
Saves the best-performing models and exportable evaluation metadata (R2, RMSE, MAE, Feature Importance).
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.linear_model import Ridge
from sklearn.metrics import (
    r2_score, mean_squared_error, mean_absolute_error,
    accuracy_score, precision_recall_fscore_support, confusion_matrix
)
import xgboost as xgb
import lightgbm as lgb

def train_and_evaluate():
    data_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'data'))
    csv_path = os.path.join(data_dir, "hassan_air_quality.csv")
    
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"Dataset not found at {csv_path}. Run generate_hassan_dataset.py first.")
        
    print(f"Loading Hassan District dataset from {csv_path}...")
    df = pd.read_csv(csv_path)
    
    # Feature columns
    feature_cols = [
        'pm2_5', 'pm10', 'no2', 'so2', 'co', 'o3', 'nh3',
        'temperature_c', 'humidity_pct', 'wind_speed_kmh', 'rainfall_mm', 'surface_pressure_hpa',
        'traffic_index', 'industrial_index', 'month'
    ]
    
    X = df[feature_cols].copy()
    y_reg = df['aqi'].values
    y_clf_raw = df['aqi_category'].values
    
    # Encode classification targets
    cat_encoder = LabelEncoder()
    y_clf = cat_encoder.fit_transform(y_clf_raw)
    classes_list = list(cat_encoder.classes_)
    
    # Train test split (80% train, 20% test)
    X_train, X_test, y_reg_train, y_reg_test, y_clf_train, y_clf_test = train_test_split(
        X, y_reg, y_clf, test_size=0.20, random_state=42, stratify=y_clf
    )
    
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    print("\n--- Training Regression Models for Hassan AQI Prediction ---")
    models = {
        "Random Forest Regressor": RandomForestRegressor(n_estimators=100, max_depth=16, random_state=42, n_jobs=-1),
        "XGBoost Regressor": xgb.XGBRegressor(n_estimators=120, learning_rate=0.08, max_depth=6, random_state=42, n_jobs=-1),
        "LightGBM Regressor": lgb.LGBMRegressor(n_estimators=120, learning_rate=0.08, max_depth=6, random_state=42, verbose=-1),
        "Ridge Regression (Baseline)": Ridge(alpha=1.0)
    }
    
    model_results = {}
    best_reg_name = None
    best_reg_r2 = -float("inf")
    best_reg_model = None
    
    for name, model in models.items():
        print(f"Training {name}...")
        if "Ridge" in name:
            model.fit(X_train_scaled, y_reg_train)
            preds = model.predict(X_test_scaled)
        else:
            model.fit(X_train, y_reg_train)
            preds = model.predict(X_test)
            
        r2 = r2_score(y_reg_test, preds)
        rmse = np.sqrt(mean_squared_error(y_reg_test, preds))
        mae = mean_absolute_error(y_reg_test, preds)
        
        # 5-fold cross validation score
        cv_scores = cross_val_score(model, X_train if "Ridge" not in name else X_train_scaled, y_reg_train, cv=5, scoring='r2')
        cv_r2 = cv_scores.mean()
        
        print(f"  -> R2 Score: {r2:.4f} | RMSE: {rmse:.3f} | MAE: {mae:.3f} | CV R2: {cv_r2:.4f}")
        
        model_results[name] = {
            "r2_score": round(float(r2), 4),
            "rmse": round(float(rmse), 3),
            "mae": round(float(mae), 3),
            "cv_r2_mean": round(float(cv_r2), 4)
        }
        
        if r2 > best_reg_r2:
            best_reg_r2 = r2
            best_reg_name = name
            best_reg_model = model
            
    print(f"\nBest Regression Model: {best_reg_name} (R2 = {best_reg_r2:.4f})")
    
    # Feature Importances from Best Tree Model
    if hasattr(best_reg_model, 'feature_importances_'):
        importances = best_reg_model.feature_importances_
    else:
        rf = models["Random Forest Regressor"]
        importances = rf.feature_importances_
        
    feat_importance_dict = {
        col: round(float(imp) * 100, 2)
        for col, imp in sorted(zip(feature_cols, importances), key=lambda x: x[1], reverse=True)
    }
    
    # Train Category Classifier
    print("\n--- Training Random Forest Classifier for Air Quality Category ---")
    clf = RandomForestClassifier(n_estimators=100, max_depth=12, random_state=42, n_jobs=-1)
    clf.fit(X_train, y_clf_train)
    clf_preds = clf.predict(X_test)
    
    acc = accuracy_score(y_clf_test, clf_preds)
    prec, rec, f1, _ = precision_recall_fscore_support(y_clf_test, clf_preds, average='weighted', zero_division=0)
    cm = confusion_matrix(y_clf_test, clf_preds).tolist()
    
    print(f"Classifier Accuracy: {acc*100:.2f}% | F1-Score: {f1:.4f}")
    
    clf_results = {
        "accuracy": round(float(acc) * 100, 2),
        "precision": round(float(prec) * 100, 2),
        "recall": round(float(rec) * 100, 2),
        "f1_score": round(float(f1), 4),
        "classes": classes_list,
        "confusion_matrix": cm
    }
    
    # Save artifacts
    models_dir = os.path.dirname(os.path.abspath(__file__))
    
    joblib.dump(best_reg_model, os.path.join(models_dir, "best_aqi_model.joblib"))
    joblib.dump(clf, os.path.join(models_dir, "best_category_model.joblib"))
    joblib.dump(scaler, os.path.join(models_dir, "scaler.joblib"))
    joblib.dump(cat_encoder, os.path.join(models_dir, "category_encoder.joblib"))
    
    metadata = {
        "dataset_name": "Hassan District Air Quality (KSPCB Standards)",
        "total_records": len(df),
        "stations_count": df['station_name'].nunique(),
        "feature_columns": feature_cols,
        "best_regression_model": best_reg_name,
        "regression_models": model_results,
        "feature_importances": feat_importance_dict,
        "classification_metrics": clf_results,
        "sample_means": {col: round(float(df[col].mean()), 2) for col in feature_cols}
    }
    
    meta_path = os.path.join(models_dir, "model_metadata.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=4)
        
    print(f"All models & metadata saved successfully to {models_dir}")
    return metadata

if __name__ == "__main__":
    train_and_evaluate()
